-- Update incident table to support the workflow
ALTER TABLE incident 
ADD COLUMN IF NOT EXISTS validation_thread jsonb DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS incident_status varchar(50) DEFAULT 'Active';

-- Update incident_details table to support validation workflow
ALTER TABLE incident_details 
ADD COLUMN IF NOT EXISTS validation_thread jsonb DEFAULT '[]'::jsonb;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_incident_details_status ON incident_details(detail_status);
CREATE INDEX IF NOT EXISTS idx_incident_status ON incident(incident_status);
CREATE INDEX IF NOT EXISTS idx_incident_disaster_type ON incident(disaster_type);

-- Create view for incident summary with aggregated data
CREATE OR REPLACE VIEW incident_summary_view AS
SELECT 
    i.id,
    i.incident_name,
    i.disaster_type,
    i.category,
    i.overall_status,
    i.reported_datetime,
    i.created_by,
    i.validation_thread,
    COUNT(id_details.id) as total_details,
    COUNT(CASE WHEN id_details.detail_status = 'Validated' THEN 1 END) as validated_details,
    COUNT(CASE WHEN id_details.detail_status = 'For Validation' THEN 1 END) as pending_details,
    COUNT(CASE WHEN id_details.detail_status = 'Draft' THEN 1 END) as draft_details,
    COALESCE(SUM(CASE WHEN id_details.detail_status = 'Validated' THEN id_details.affected_families ELSE 0 END), 0) as total_affected_families,
    COALESCE(SUM(CASE WHEN id_details.detail_status = 'Validated' THEN id_details.affected_individuals ELSE 0 END), 0) as total_affected_individuals,
    COALESCE(SUM(CASE WHEN id_details.detail_status = 'Validated' THEN ida.partially_damaged ELSE 0 END), 0) as total_partially_damaged,
    COALESCE(SUM(CASE WHEN id_details.detail_status = 'Validated' THEN ida.totally_damaged ELSE 0 END), 0) as total_totally_damaged
FROM incident i
LEFT JOIN incident_details id_details ON i.id = id_details.incident_id
LEFT JOIN incident_damaged_houses_assessment ida ON id_details.id = ida.incident_details_id
GROUP BY i.id, i.incident_name, i.disaster_type, i.category, i.overall_status, i.reported_datetime, i.created_by, i.validation_thread;

-- Function to add validation comment
CREATE OR REPLACE FUNCTION add_validation_comment(
    detail_id uuid,
    author_id uuid,
    comment_text text,
    comment_type varchar(50) DEFAULT 'clarification'
)
RETURNS jsonb AS $$
DECLARE
    author_info record;
    new_comment jsonb;
    updated_thread jsonb;
BEGIN
    -- Get author information
    SELECT a.username, p.firstname, p.lastname, ul.position
    INTO author_info
    FROM account a
    JOIN profile p ON a."profileId" = p.id
    JOIN user_level ul ON a."user_levelId" = ul.id
    WHERE a.id = author_id;
    
    -- Create new comment object
    new_comment := jsonb_build_object(
        'id', gen_random_uuid(),
        'author_id', author_id,
        'author_name', COALESCE(author_info.firstname || ' ' || author_info.lastname, author_info.username),
        'author_role', author_info.position,
        'message', comment_text,
        'comment_type', comment_type,
        'timestamp', CURRENT_TIMESTAMP
    );
    
    -- Get current validation thread and append new comment
    SELECT COALESCE(validation_thread, '[]'::jsonb) || new_comment
    INTO updated_thread
    FROM incident_details
    WHERE id = detail_id;
    
    -- Update the incident_details record
    UPDATE incident_details 
    SET validation_thread = updated_thread,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = detail_id;
    
    RETURN new_comment;
END;
$$ LANGUAGE plpgsql;

-- Function to update validation status
CREATE OR REPLACE FUNCTION update_validation_status(
    detail_id uuid,
    new_status varchar(20),
    validator_id uuid,
    validation_comment text DEFAULT NULL
)
RETURNS boolean AS $$
DECLARE
    comment_added jsonb;
BEGIN
    -- Update the status
    UPDATE incident_details 
    SET detail_status = new_status,
        validated_by = CASE WHEN new_status = 'Validated' THEN validator_id ELSE validated_by END,
        validated_at = CASE WHEN new_status = 'Validated' THEN CURRENT_TIMESTAMP ELSE validated_at END,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = detail_id;
    
    -- Add validation comment if provided
    IF validation_comment IS NOT NULL THEN
        SELECT add_validation_comment(
            detail_id, 
            validator_id, 
            validation_comment, 
            CASE WHEN new_status = 'Validated' THEN 'approval' ELSE 'rejection' END
        ) INTO comment_added;
    END IF;
    
    -- Log the activity
    INSERT INTO activity_log (
        account_id,
        activity_type,
        activity_category,
        target_table,
        target_id,
        action_details
    ) VALUES (
        validator_id,
        'update',
        'incident validation',
        'incident_details',
        detail_id,
        jsonb_build_object(
            'action', 'status_change',
            'new_status', new_status,
            'comment', validation_comment
        )
    );
    
    RETURN true;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update incident status based on details
CREATE OR REPLACE FUNCTION update_incident_status_trigger()
RETURNS TRIGGER AS $$
BEGIN
    -- Update parent incident's overall status based on detail statuses
    UPDATE incident 
    SET updated_at = CURRENT_TIMESTAMP
    WHERE id = COALESCE(NEW.incident_id, OLD.incident_id);
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER incident_details_status_update
    AFTER INSERT OR UPDATE OR DELETE ON incident_details
    FOR EACH ROW
    EXECUTE FUNCTION update_incident_status_trigger();
