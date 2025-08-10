-- Add parent-child relationship support to incident table
ALTER TABLE incident 
ADD COLUMN parent_incident_id uuid REFERENCES incident(id),
ADD COLUMN incident_type varchar(20) DEFAULT 'Minor' CHECK (incident_type IN ('Major', 'Minor')),
ADD COLUMN grouping_status varchar(50) DEFAULT 'Ungrouped',
ADD COLUMN grouped_by uuid REFERENCES account(id),
ADD COLUMN grouped_at timestamp without time zone;

-- Create index for better performance on parent-child queries
CREATE INDEX idx_incident_parent_id ON incident(parent_incident_id);
CREATE INDEX idx_incident_type ON incident(incident_type);
CREATE INDEX idx_incident_grouping_status ON incident(grouping_status);

-- Add constraint to prevent circular references
ALTER TABLE incident 
ADD CONSTRAINT prevent_self_reference 
CHECK (id != parent_incident_id);

-- Create a function to prevent circular grouping
CREATE OR REPLACE FUNCTION check_circular_grouping()
RETURNS TRIGGER AS $$
BEGIN
    -- Check if the new parent would create a circular reference
    IF NEW.parent_incident_id IS NOT NULL THEN
        -- Use a recursive CTE to check for circular references
        WITH RECURSIVE incident_hierarchy AS (
            -- Base case: start with the new parent
            SELECT id, parent_incident_id, 1 as level
            FROM incident 
            WHERE id = NEW.parent_incident_id
            
            UNION ALL
            
            -- Recursive case: follow the parent chain
            SELECT i.id, i.parent_incident_id, ih.level + 1
            FROM incident i
            INNER JOIN incident_hierarchy ih ON i.id = ih.parent_incident_id
            WHERE ih.level < 10 -- Prevent infinite recursion
        )
        SELECT 1 FROM incident_hierarchy WHERE id = NEW.id;
        
        IF FOUND THEN
            RAISE EXCEPTION 'Circular reference detected: Cannot set parent_incident_id';
        END IF;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to enforce circular reference check
CREATE TRIGGER trigger_check_circular_grouping
    BEFORE INSERT OR UPDATE ON incident
    FOR EACH ROW
    EXECUTE FUNCTION check_circular_grouping();

-- Create view for grouped incidents with aggregated data
CREATE OR REPLACE VIEW grouped_incidents_summary AS
WITH incident_totals AS (
    SELECT 
        i.id as incident_id,
        COALESCE(SUM(id.affected_families), 0) as total_affected_families,
        COALESCE(SUM(id.affected_individuals), 0) as total_affected_individuals
    FROM incident i
    LEFT JOIN incident_details id ON i.id = id.incident_id
    GROUP BY i.id
)
SELECT 
    major.id as major_incident_id,
    major.incident_name as major_incident_name,
    major.disaster_type as major_disaster_type,
    major.reported_datetime as major_reported_datetime,
    major.overall_status as major_status,
    COUNT(minor.id) as minor_incident_count,
    COALESCE(SUM(minor_totals.total_affected_families), 0) as total_affected_families,
    COALESCE(SUM(minor_totals.total_affected_individuals), 0) as total_affected_individuals,
    array_agg(
        json_build_object(
            'id', minor.id,
            'incident_name', minor.incident_name,
            'disaster_type', minor.disaster_type,
            'reported_datetime', minor.reported_datetime,
            'affected_families', minor_totals.total_affected_families,
            'affected_individuals', minor_totals.total_affected_individuals
        )
    ) FILTER (WHERE minor.id IS NOT NULL) as minor_incidents
FROM incident major
LEFT JOIN incident minor ON major.id = minor.parent_incident_id
LEFT JOIN incident_totals minor_totals ON minor.id = minor_totals.incident_id
WHERE major.incident_type = 'Major'
GROUP BY 
    major.id, 
    major.incident_name, 
    major.disaster_type, 
    major.reported_datetime, 
    major.overall_status;

-- Add activity logging for grouping actions
INSERT INTO activity_log (
    account_id, 
    activity_type, 
    activity_category, 
    target_table, 
    target_id, 
    action_details
) VALUES (
    -- This would be populated by the application when grouping occurs
    NULL, -- account_id from session
    'update',
    'incident',
    'incident',
    NULL, -- target incident id
    '{"action": "group_incident", "parent_incident_id": "uuid", "grouped_incidents": []}'::jsonb
);
