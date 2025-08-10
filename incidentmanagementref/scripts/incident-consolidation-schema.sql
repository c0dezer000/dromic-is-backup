-- Add consolidation support to incident table
ALTER TABLE incident 
ADD COLUMN IF NOT EXISTS is_consolidated boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS consolidated_from jsonb DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS consolidation_reason text,
ADD COLUMN IF NOT EXISTS consolidated_by uuid REFERENCES account(id),
ADD COLUMN IF NOT EXISTS consolidated_at timestamp without time zone;

-- Create consolidation log table
CREATE TABLE IF NOT EXISTS incident_consolidation_log (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    consolidated_incident_id uuid NOT NULL REFERENCES incident(id),
    source_incident_ids jsonb NOT NULL,
    consolidation_reason text,
    consolidated_by uuid NOT NULL REFERENCES account(id),
    consolidated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    consolidation_metadata jsonb DEFAULT '{}'::jsonb
);

-- Create indexes for consolidation queries
CREATE INDEX IF NOT EXISTS idx_incident_consolidated FROM ON incident(is_consolidated);
CREATE INDEX IF NOT EXISTS idx_incident_consolidation_log_incident ON incident_consolidation_log(consolidated_incident_id);
CREATE INDEX IF NOT EXISTS idx_incident_consolidation_log_date ON incident_consolidation_log(consolidated_at);

-- Function to consolidate incidents
CREATE OR REPLACE FUNCTION consolidate_incidents(
    source_incident_ids uuid[],
    consolidated_name varchar(255),
    consolidation_reason text,
    consolidated_by_user uuid
)
RETURNS uuid AS $$
DECLARE
    new_incident_id uuid;
    source_incident record;
    total_families integer := 0;
    total_individuals integer := 0;
    regions text[] := '{}';
    disaster_types text[] := '{}';
    primary_incident record;
BEGIN
    -- Get primary incident (first in array) for base data
    SELECT * INTO primary_incident 
    FROM incident 
    WHERE id = source_incident_ids[1];
    
    -- Calculate totals and collect metadata from source incidents
    FOR source_incident IN 
        SELECT * FROM incident WHERE id = ANY(source_incident_ids)
    LOOP
        -- Add to totals (from validated details only)
        SELECT 
            COALESCE(SUM(CASE WHEN id_details.detail_status = 'Validated' THEN id_details.affected_families ELSE 0 END), 0),
            COALESCE(SUM(CASE WHEN id_details.detail_status = 'Validated' THEN id_details.affected_individuals ELSE 0 END), 0)
        INTO total_families, total_individuals
        FROM incident_details id_details 
        WHERE id_details.incident_id = source_incident.id;
        
        -- Collect unique regions and disaster types
        regions := array_append(regions, source_incident.region);
        disaster_types := array_append(disaster_types, source_incident.disaster_type);
    END LOOP;
    
    -- Remove duplicates
    regions := ARRAY(SELECT DISTINCT unnest(regions));
    disaster_types := ARRAY(SELECT DISTINCT unnest(disaster_types));
    
    -- Create consolidated incident
    INSERT INTO incident (
        incident_name,
        disaster_type,
        category,
        sub_category,
        region,
        province,
        city_municipality,
        barangay,
        reported_datetime,
        overall_status,
        created_by,
        is_consolidated,
        consolidated_from,
        consolidation_reason,
        consolidated_by,
        consolidated_at
    ) VALUES (
        consolidated_name,
        CASE WHEN array_length(disaster_types, 1) = 1 THEN disaster_types[1] ELSE 'Multi-Hazard' END,
        primary_incident.category,
        'Consolidated Incident',
        CASE WHEN array_length(regions, 1) = 1 THEN regions[1] ELSE 'Multi-Region' END,
        'Multiple',
        'Multiple',
        'Multiple',
        CURRENT_TIMESTAMP,
        'Active',
        consolidated_by_user,
        true,
        array_to_json(source_incident_ids)::jsonb,
        consolidation_reason,
        consolidated_by_user,
        CURRENT_TIMESTAMP
    ) RETURNING id INTO new_incident_id;
    
    -- Log the consolidation
    INSERT INTO incident_consolidation_log (
        consolidated_incident_id,
        source_incident_ids,
        consolidation_reason,
        consolidated_by,
        consolidation_metadata
    ) VALUES (
        new_incident_id,
        array_to_json(source_incident_ids)::jsonb,
        consolidation_reason,
        consolidated_by_user,
        jsonb_build_object(
            'total_source_incidents', array_length(source_incident_ids, 1),
            'regions_affected', regions,
            'disaster_types', disaster_types,
            'total_families', total_families,
            'total_individuals', total_individuals
        )
    );
    
    -- Update source incidents to mark them as consolidated
    UPDATE incident 
    SET 
        overall_status = 'Consolidated',
        updated_at = CURRENT_TIMESTAMP
    WHERE id = ANY(source_incident_ids);
    
    -- Log activity
    INSERT INTO activity_log (
        account_id,
        activity_type,
        activity_category,
        target_table,
        target_id,
        action_details
    ) VALUES (
        consolidated_by_user,
        'create',
        'incident consolidation',
        'incident',
        new_incident_id,
        jsonb_build_object(
            'action', 'consolidate_incidents',
            'source_incidents', source_incident_ids,
            'consolidated_name', consolidated_name,
            'reason', consolidation_reason
        )
    );
    
    RETURN new_incident_id;
END;
$$ LANGUAGE plpgsql;

-- Function to get consolidation history
CREATE OR REPLACE FUNCTION get_consolidation_history(incident_id uuid)
RETURNS TABLE (
    consolidation_date timestamp without time zone,
    consolidated_by_name text,
    source_incidents jsonb,
    reason text,
    metadata jsonb
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        icl.consolidated_at,
        COALESCE(p.firstname || ' ' || p.lastname, a.username) as consolidated_by_name,
        icl.source_incident_ids,
        icl.consolidation_reason,
        icl.consolidation_metadata
    FROM incident_consolidation_log icl
    JOIN account a ON icl.consolidated_by = a.id
    LEFT JOIN profile p ON a."profileId" = p.id
    WHERE icl.consolidated_incident_id = incident_id
    ORDER BY icl.consolidated_at DESC;
END;
$$ LANGUAGE plpgsql;

-- View for consolidated incident summary
CREATE OR REPLACE VIEW consolidated_incidents_view AS
SELECT 
    i.id,
    i.incident_name,
    i.disaster_type,
    i.region,
    i.overall_status,
    i.consolidated_at,
    i.consolidation_reason,
    COALESCE(p.firstname || ' ' || p.lastname, a.username) as consolidated_by_name,
    jsonb_array_length(i.consolidated_from) as source_incident_count,
    i.consolidated_from as source_incident_ids,
    -- Aggregated data from all incident details
    COUNT(id_details.id) as total_detail_reports,
    COUNT(CASE WHEN id_details.detail_status = 'Validated' THEN 1 END) as validated_reports,
    COUNT(CASE WHEN id_details.detail_status = 'For Validation' THEN 1 END) as pending_validations,
    COALESCE(SUM(CASE WHEN id_details.detail_status = 'Validated' THEN id_details.affected_families ELSE 0 END), 0) as total_affected_families,
    COALESCE(SUM(CASE WHEN id_details.detail_status = 'Validated' THEN id_details.affected_individuals ELSE 0 END), 0) as total_affected_individuals
FROM incident i
LEFT JOIN account a ON i.consolidated_by = a.id
LEFT JOIN profile p ON a."profileId" = p.id
LEFT JOIN incident_details id_details ON i.id = id_details.incident_id
WHERE i.is_consolidated = true
GROUP BY 
    i.id, i.incident_name, i.disaster_type, i.region, i.overall_status, 
    i.consolidated_at, i.consolidation_reason, i.consolidated_from,
    p.firstname, p.lastname, a.username;
