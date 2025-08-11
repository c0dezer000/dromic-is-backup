# DROMIC-IS Google Sheets Integration

## Overview
This integration automatically generates comprehensive DROMIC (Disaster Risk Reduction and Management Operations Center) reports in Google Sheets format using all available incident data from the system.

## Features
The integration extracts and maps the following data:

### 1. Incident Header Information
- Incident name and type
- Disaster type and category
- Date and time of occurrence
- Overall status
- Reporting officer details

### 2. Summary Statistics
- Total affected families and individuals
- Total damaged houses (partial and total)
- Total evacuees and evacuation centers
- Emergency response metrics

### 3. Detailed Location Data
- Region, province, city/municipality, barangay breakdown
- Affected families and individuals per location
- Validation status per detail

### 4. Evacuation Center Information
- Name, address, and capacity
- Current occupancy (inside/outside EC)
- Families and individuals count
- Facility details and contact information

### 5. Demographics Breakdown
- Age and gender distribution:
  - Infants (0-11 months)
  - Toddlers (1-4 years)
  - Preschool (5-6 years)
  - School age (7-17 years)
  - Teenagers (13-17 years)
  - Adults (18-59 years)
  - Elderly (60+ years)

### 6. Sectoral Groups
- Persons with disabilities
- Pregnant and lactating mothers
- Unaccompanied minors
- Indigenous peoples
- Other vulnerable groups

### 7. Assistance Records
- Type and category of assistance
- Quantity and cost
- Number of beneficiaries
- Distribution status

## Setup Instructions

### 1. Google Cloud Console Setup
1. Create a Google Cloud Project
2. Enable Google Sheets API and Google Drive API
3. Create a Service Account
4. Generate and download the service account key (JSON file)
5. Share your Google Drive folder and template with the service account email

### 2. Environment Variables
Add these to your `.env.local` file:
```
GOOGLE_API_KEYFILE="drims-450209-f14a050e3141.json"
GOOGLE_TEMPLATE_FILEID="your-template-spreadsheet-id"
GOOGLE_PARENT_FOLDERID="your-google-drive-folder-id"
```

### 3. Template Spreadsheet Structure
Create a Google Sheets template with the following tabs:
- **DROMIC**: Main summary data
- **Details**: Location-specific incident details
- **Demographics**: Age and gender breakdown
- **Sectoral**: Sectoral group data
- **Assistance**: Assistance records
- **EvacCenters**: Evacuation center details

## Data Mapping

### DROMIC Tab (Main Summary)
| Cell | Data | Source |
|------|------|--------|
| B1 | Incident Name | incident.incident_name |
| B2 | Disaster Type | incident.disaster_type |
| B3 | Date/Time | incident.reported_datetime |
| B4 | Status | incident.overall_status |
| B5 | Reporting Officer | account.profile.full_name |
| D1 | Total Families | Sum of affected_families |
| D2 | Total Individuals | Sum of affected_individuals |
| D3 | Totally Damaged | Sum of totally_damaged |
| D4 | Partially Damaged | Sum of partially_damaged |
| D5 | Total Evacuees | Sum of evacuation data |
| D6 | Total ECs | Count of evacuation centers |

### Demographics Tab
| Column | Data | Age Range |
|--------|------|-----------|
| A | Age Group | Predefined categories |
| B | Male Count | Demographics by gender |
| C | Female Count | Demographics by gender |

### Details Tab
| Column | Data | Source |
|--------|------|--------|
| A | Region | incident_details.region |
| B | Province | incident_details.province |
| C | City/Municipality | incident_details.city_municipality |
| D | Barangay | incident_details.barangay |
| E | Families | incident_details.affected_families |
| F | Individuals | incident_details.affected_individuals |
| G | Status | incident_details.detail_status |

## Usage

### From the UI
1. Navigate to Incident Management
2. Find the incident you want to report
3. Click the "Generate Report" button
4. The system will create a new Google Sheets report
5. The report will open in a new tab

### Programmatically
```typescript
import { generateGoogleReport } from '@/lib/googleSheets';

const reportUrl = await generateGoogleReport(incidentId, incidentName);
```

## Error Handling
The integration includes comprehensive error handling for:
- Database connection issues
- Google API authentication problems
- Template access permissions
- Data validation errors

## Security Considerations
- Service account credentials are stored securely
- Access is limited to specific Google Drive folders
- All API calls are authenticated and logged
- No sensitive data is exposed in URLs

## Troubleshooting

### Common Issues
1. **404 Error**: Check that GOOGLE_TEMPLATE_FILEID is correct
2. **Permission Denied**: Ensure service account has access to template and folder
3. **Authentication Error**: Verify service account JSON file is present and valid
4. **Data Missing**: Check database connections and data relationships

### Debug Mode
Set environment variable `DEBUG_SHEETS=true` for verbose logging.

## Data Sources
The integration pulls data from these database tables:
- `incident` - Main incident information
- `incident_details` - Location-specific details
- `evacuation_center_report` - Evacuation center data
- `evacuee_demographics` - Age/gender breakdown
- `evacuee_sectoral_group` - Vulnerable groups
- `assistance_records` - Aid and assistance
- `assistance_items` - Specific assistance items
- `incident_damaged_houses_assessment` - Damage assessment

## Benefits
- **Automated**: No manual data entry required
- **Comprehensive**: Includes all available incident data
- **Standardized**: Consistent DROMIC format
- **Real-time**: Uses current database data
- **Shareable**: Easy to distribute and collaborate
- **Archival**: Permanent record in Google Drive
