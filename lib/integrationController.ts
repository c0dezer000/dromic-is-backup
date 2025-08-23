import { db } from './db';
import { google } from 'googleapis';
import path from 'path';

const KEYFILEPATH = path.join(process.cwd(), process.env.GOOGLE_API_KEYFILE || 'drims-450209-f14a050e3141.json');
const TEMPLATE_FILEID = process.env.GOOGLE_TEMPLATE_FILEID || '';
const PARENT_FOLDERID = process.env.GOOGLE_PARENT_FOLDERID || '';

export class IntegrationController {
  private drive: any;
  private sheets: any;
  private _regionMappings: Record<string, string>;
  private _sectoralGroupMappings: Record<string, any>;
  private _facilityColumnMappings: Record<string, string>;

  constructor() {
    this.initializeGoogleAPIs();
    
    // Define region mappings
    this._regionMappings = {
      'REGION IV-A': 'CALABARZON',
      'MIMAROPA REGION': 'MIMAROPA',
      'REGION XIII': 'CARAGA',
      'CORDILLERA ADMINISTRATIVE REGION': 'CAR',
      'BANGSAMORO AUTONOMOUS REGION IN MUSLIM MINDANAO': 'BARMM',
      
      // NCR mapping
      'NCR': 'National Capital Region (NCR)',
      'NATIONAL CAPITAL REGION': 'National Capital Region (NCR)',
      'NCR [NATIONAL CAPITAL REGION]': 'National Capital Region (NCR)',
      'METRO MANILA': 'National Capital Region (NCR)',

      // Full PSGC names
      'REGION I': 'Region I (Ilocos Region)',
      'REGION II': 'Region II (Cagayan Valley)',
      'REGION III': 'Region III (Central Luzon)',
      'REGION V': 'Region V (Bicol Region)',
      'REGION VI': 'Region VI (Western Visayas)',
      'REGION VII': 'Region VII (Central Visayas)',
      'REGION VIII': 'Region VIII (Eastern Visayas)',
      'REGION IX': 'Region IX (Zamboanga Peninsula)',
      'REGION X': 'Region X (Northern Mindanao)',
      'REGION XI': 'Region XI (Davao Region)',
      'REGION XII': 'Region XII (SOCCSKSARGEN)'
    };

    // Sectoral group column mappings
    this._sectoralGroupMappings = {
      'Pregnant': {
        femCumulative: 'BK',
        femNow: 'BL',
        excludeMale: true
      },
      'Lactating Mothers': {
        femCumulative: 'BM',
        femNow: 'BN',
        excludeMale: true
      },
      'Child-Headed Family': {
        maleCumulative: 'BO',
        maleNow: 'BP',
        femCumulative: 'BQ',
        femNow: 'BR'
      },
      'Single-Headed Family': {
        maleCumulative: 'BS',
        maleNow: 'BT',
        femCumulative: 'BU',
        femNow: 'BV'
      },
      'Solo Parent': {
        maleCumulative: 'BW',
        maleNow: 'BX',
        femCumulative: 'BY',
        femNow: 'BZ'
      },
      'Persons with Disabilities': {
        maleCumulative: 'CA',
        maleNow: 'CB',
        femCumulative: 'CC',
        femNow: 'CD'
      },
      'Indigenous People': {
        maleCumulative: 'CE',
        maleNow: 'CF',
        femCumulative: 'CG',
        femNow: 'CH'
      },
      '4Ps Beneficiaries': {
        maleCumulative: 'CI',
        maleNow: 'CJ',
        femCumulative: 'CK',
        femNow: 'CL'
      }
    };

    // Facility column mappings
    this._facilityColumnMappings = {
      latrines_male: 'CO',
      latrines_female: 'CP',
      latrines_common: 'CQ',
      bathing_area_male: 'CR',
      bathing_area_female: 'CS',
      bathing_area_common: 'CT',
      compost_pit: 'CM',
      sealed: 'CN',
      child_friendly_spaces: 'CU',
      women_friendly_spaces: 'CV',
      health_facility: 'CW',
      prayer_rooms: 'CX',
      community_kitchens: 'CY',
      handwashing_facility: 'CZ',
      livestock_area: 'DA',
      help_desk_info_boards: 'DB',
      storage_area: 'DC',
      laundry_space: 'DD'
    };
  }

  async initializeGoogleAPIs() {
    try {
      const auth = new google.auth.GoogleAuth({
        keyFile: KEYFILEPATH,
        scopes: [
          'https://www.googleapis.com/auth/drive',
          'https://www.googleapis.com/auth/spreadsheets'
        ],
      });

      this.drive = google.drive({ version: 'v3', auth });
      this.sheets = google.sheets({ version: 'v4', auth });
    } catch (error) {
      console.error('Error initializing Google APIs:', error);
      throw error;
    }
  }

  async getIncidentReport(incidentId: string) {
    try {
      const incident = await this._getIncident(incidentId);
      if (!incident) {
        throw new Error("Incident not found");
      }

      const [incidentDetails, evacuationReports, assistanceReports] = await Promise.all([
        this._getIncidentDetails(incidentId),
        this._getEvacuationReports(incidentId),
        this._getAssistanceReports(incidentId)
      ]);

      const response = {
        incident,
        incidentDetails: incidentDetails.map((row: any) => ({
          ...row,
          damaged_houses_assessment: row.damaged_houses_assessment || null
        })),
        evacuationReports: evacuationReports.map((row: any) => ({
          ...row,
          facilities: row.facilities || [],
          demographics: row.demographics || [],
          sectoral_groups: row.sectoral_groups || []
        })),
        assistanceReports: assistanceReports.map((row: any) => ({
          ...row,
          items: row.items || []
        }))
      };

      // Build a map of detail-id → detail row
      const detailMap = new Map(
        response.incidentDetails.map((d: any) => [d.id, d])
      );

      // Enrich evacuationReports with detail locations
      response.evacuationReports = response.evacuationReports.map((r: any) => {
        const detail = detailMap.get(r.detail_id);
        return {
          ...r,
          region: (detail as any)?.region || '',
          province: (detail as any)?.province || '',
          city_municipality: (detail as any)?.city_municipality || '',
          barangay: (detail as any)?.barangay || ''
        };
      });

      return response;
    } catch (error) {
      console.error('Error generating incident report:', error);
      throw error;
    }
  }

  async generateGoogleReport(incidentId: string) {
    try {
      const incident = await this._getIncident(incidentId);
      if (!incident) {
        throw new Error("Incident not found");
      }

      // Delete existing file if it exists
      const existingFileId = (incident as any).fileId || (incident as any).fileid;
      if (existingFileId) {
        try {
          await this.drive.files.delete({ fileId: existingFileId });
        } catch (deleteError) {
          console.warn(`Failed to delete existing report: ${deleteError}`);
        }
      }

      // Create new file with custom date format
      const formatted_date = this._formatCustomDate(new Date());
      const newFileName = `DROMIC Report on the ${(incident as any).incident_name} as of ${formatted_date}, ${(incident as any).report_type}`;
      
      const copyRes = await this.drive.files.copy({
        fileId: TEMPLATE_FILEID,
        requestBody: {
          name: newFileName,
          parents: [PARENT_FOLDERID],
        },
      });

      // Update incident with new file info
      await db.incident.update({
        where: { id: incidentId },
        data: {
          fileid: copyRes.data.id,
          url: `https://docs.google.com/spreadsheets/d/${copyRes.data.id}`,
          filename: newFileName
        }
      });

      const [incidentDetails, evacuationReports, assistanceReports] = await Promise.all([
        this._getIncidentDetails(incidentId),
        this._getEvacuationReports(incidentId),
        this._getAssistanceReports(incidentId)
      ]);

      await this._updateSpreadsheetData(copyRes.data.id, {
        incident,
        incidentDetails,
        evacuationReports,
        assistanceReports
      });

      // Update incident details sheet in proper tab
      await this._updateIncidentDetailsSheet(copyRes.data.id, incidentDetails);

      return {
        message: "Report generated successfully",
        fileId: copyRes.data.id,
        displayName: newFileName,
        webViewLink: `https://docs.google.com/spreadsheets/d/${copyRes.data.id}`
      };

    } catch (error) {
      console.error("Error in generateGoogleReport:", error);
      throw error;
    }
  }

  _formatCustomDate(date: Date) {
    const day = date.getDate();
    const month = date.toLocaleString('default', { month: 'long' });
    const year = date.getFullYear();
    return `${day} ${month}, ${year}`;
  }

  _transformRegion(region: string) {
    if (!region) return "";
    const withoutParens = region.replace(/\s*\(.*\)/, "");
    return withoutParens.trim().toUpperCase();
  }

  async _updateIncidentDetailsSheet(spreadsheetId: string, incidentDetails: any[]) {
    const usedRows: Record<string, Set<number>> = {};
    
    const sortedDetails = [...incidentDetails].sort((a, b) => {
      const regionComp = (a.region || "").localeCompare(b.region || "");
      if (regionComp !== 0) return regionComp;
      return (a.city_municipality || "").localeCompare(b.city_municipality || "");
    });

    for (const detail of sortedDetails) {
      const transformedRegion = this._transformRegion(detail.region);
      const tabName = this._regionMappings[transformedRegion] || transformedRegion;
      
      if (!tabName) {
        console.warn(`Skipping detail due to empty tab name for region: ${detail.region}`);
        continue;
      }

      try {
        const tabExists = await this._getSheetIdByName(spreadsheetId, tabName);
        if (!tabExists) {
          console.error(`Tab "${tabName}" not found in spreadsheet. Original region: "${detail.region}"`);
          continue;
        }
      } catch (error) {
        console.error(`Error checking if tab "${tabName}" exists:`, error);
        continue;
      }

      if (!usedRows[tabName]) {
        usedRows[tabName] = new Set();
      }

      const searchCol = tabName === 'National Capital Region (NCR)' ? 'A:B' : 'B:B';
      const searchRange = `${tabName}!${searchCol}`;

      try {
        const getRes = await this.sheets.spreadsheets.values.get({
          spreadsheetId,
          range: searchRange
        });
        const values = getRes.data.values || [];

        const matchingRows: number[] = [];
        values.forEach((row: any[], index: number) => {
          const cellValue = tabName === 'National Capital Region (NCR)' ? row.join(" ") : (row[0] || "");
          if (cellValue.toLowerCase().includes(detail.city_municipality.toLowerCase())) {
            matchingRows.push(index + 1);
          }
        });

        let targetRow;
        if (matchingRows.length > 0) {
          targetRow = Math.max(...matchingRows);
        } else {
          targetRow = values.length || 1;
        }

        usedRows[tabName].add(targetRow);
        const insertPosition = targetRow + 2;

        // Insert a new row
        await this.sheets.spreadsheets.batchUpdate({
          spreadsheetId,
          resource: {
            requests: [{
              insertDimension: {
                range: {
                  sheetId: await this._getSheetIdByName(spreadsheetId, tabName),
                  dimension: 'ROWS',
                  startIndex: targetRow,
                  endIndex: targetRow + 1
                }
              }
            }]
          }
        });

        targetRow = insertPosition;

        // Get evacuation center data
        const evacData = await this._getEvacuationDataForDetail(detail.id);
        
        const partiallyDamaged = detail.damaged_houses_assessment?.partially_damaged || '';
        const totallyDamaged = detail.damaged_houses_assessment?.totally_damaged || '';

        const updateData = [
          { range: `${tabName}!H${targetRow}:H${targetRow}`, values: [[detail.barangay]] },
          { range: `${tabName}!I${targetRow}:I${targetRow}`, values: [['1']] },
          { range: `${tabName}!J${targetRow}:J${targetRow}`, values: [[detail.affected_families]] },
          { range: `${tabName}!K${targetRow}:K${targetRow}`, values: [[detail.affected_individuals]] },
          { range: `${tabName}!L${targetRow}:L${targetRow}`, values: [[detail.families_4ps]] },
          { range: `${tabName}!DG${targetRow}:DG${targetRow}`, values: [[partiallyDamaged]] },
          { range: `${tabName}!DF${targetRow}:DF${targetRow}`, values: [[totallyDamaged]] },
          
          // Evacuation center data
          { range: `${tabName}!M${targetRow}:M${targetRow}`, values: [['1']] },
          { range: `${tabName}!N${targetRow}:N${targetRow}`, values: [['1']] },
          { range: `${tabName}!O${targetRow}:O${targetRow}`, values: [[evacData.name_of_evacuation_center || '']] },
          { range: `${tabName}!P${targetRow}:P${targetRow}`, values: [[evacData.address || '']] },
          { range: `${tabName}!Q${targetRow}:Q${targetRow}`, values: [[evacData.origin_brgy_name || '']] },
          { range: `${tabName}!R${targetRow}:R${targetRow}`, values: [[evacData.origin_brgy_count || 0]] },
          { range: `${tabName}!S${targetRow}:S${targetRow}`, values: [[evacData.inside_ec_families_cumulative || 0]] },
          { range: `${tabName}!T${targetRow}:T${targetRow}`, values: [[evacData.inside_ec_families_now || 0]] },
          { range: `${tabName}!U${targetRow}:U${targetRow}`, values: [[evacData.inside_ec_persons_cumulative || 0]] },
          { range: `${tabName}!V${targetRow}:V${targetRow}`, values: [[evacData.inside_ec_persons_now || 0]] },
          { range: `${tabName}!W${targetRow}:W${targetRow}`, values: [[evacData.outside_ec_families_cumulative || 0]] },
          { range: `${tabName}!X${targetRow}:X${targetRow}`, values: [[evacData.outside_ec_families_now || 0]] },
          { range: `${tabName}!Y${targetRow}:Y${targetRow}`, values: [[evacData.outside_ec_persons_cumulative || 0]] },
          { range: `${tabName}!Z${targetRow}:Z${targetRow}`, values: [[evacData.outside_ec_persons_now || 0]] },
          
          // Demographics data
          { range: `${tabName}!AE${targetRow}:AE${targetRow}`, values: [[evacData.infant_male_cumulative || 0]] },
          { range: `${tabName}!AF${targetRow}:AF${targetRow}`, values: [[evacData.infant_male_now || 0]] },
          { range: `${tabName}!AG${targetRow}:AG${targetRow}`, values: [[evacData.infant_female_cumulative || 0]] },
          { range: `${tabName}!AH${targetRow}:AH${targetRow}`, values: [[evacData.infant_female_now || 0]] },
          { range: `${tabName}!AI${targetRow}:AI${targetRow}`, values: [[evacData.toddler_male_cumulative || 0]] },
          { range: `${tabName}!AJ${targetRow}:AJ${targetRow}`, values: [[evacData.toddler_male_now || 0]] },
          { range: `${tabName}!AK${targetRow}:AK${targetRow}`, values: [[evacData.toddler_female_cumulative || 0]] },
          { range: `${tabName}!AL${targetRow}:AL${targetRow}`, values: [[evacData.toddler_female_now || 0]] },
          { range: `${tabName}!AM${targetRow}:AM${targetRow}`, values: [[evacData.preschool_male_cumulative || 0]] },
          { range: `${tabName}!AN${targetRow}:AN${targetRow}`, values: [[evacData.preschool_male_now || 0]] },
          { range: `${tabName}!AO${targetRow}:AO${targetRow}`, values: [[evacData.preschool_female_cumulative || 0]] },
          { range: `${tabName}!AP${targetRow}:AP${targetRow}`, values: [[evacData.preschool_female_now || 0]] },
          { range: `${tabName}!AQ${targetRow}:AQ${targetRow}`, values: [[evacData.school_age_male_cumulative || 0]] },
          { range: `${tabName}!AR${targetRow}:AR${targetRow}`, values: [[evacData.school_age_male_now || 0]] },
          { range: `${tabName}!AS${targetRow}:AS${targetRow}`, values: [[evacData.school_age_female_cumulative || 0]] },
          { range: `${tabName}!AT${targetRow}:AT${targetRow}`, values: [[evacData.school_age_female_now || 0]] },
          { range: `${tabName}!BF${targetRow}:BF${targetRow}`, values: [[evacData.elderly_female_now || 0]] }
        ];

        // Add facility data
        const facilityData = evacData.facilities?.[0] || {};
        Object.entries(this._facilityColumnMappings).forEach(([facilityKey, column]) => {
          const value = facilityData[facilityKey];
          if (value !== undefined) {
            updateData.push({
              range: `${tabName}!${column}${targetRow}:${column}${targetRow}`,
              values: [[value]]
            });
          }
        });

        // Map assistance items for this detail
        await this._mapAssistanceItems(spreadsheetId, tabName, targetRow, detail.id, updateData);

        await this.sheets.spreadsheets.values.batchUpdate({
          spreadsheetId,
          resource: {
            valueInputOption: 'USER_ENTERED',
            data: updateData
          }
        });
      } catch (error) {
        console.error(`Error processing detail for region "${detail.region}" (tab: "${tabName}"):`, error);
      }
    }
  }

  async _getSheetIdByName(spreadsheetId: string, sheetName: string) {
    const response = await this.sheets.spreadsheets.get({
      spreadsheetId: spreadsheetId
    });
    
    const sheet = response.data.sheets.find((s: any) => 
      s.properties.title.toLowerCase() === sheetName.toLowerCase()
    );
    
    return sheet ? sheet.properties.sheetId : null;
  }

  async _updateSpreadsheetData(spreadsheetId: string, data: any) {
    try {
      const updateData = this._prepareUpdateData(data.incident);
      
      await this.sheets.spreadsheets.values.batchUpdate({
        spreadsheetId,
        resource: {
          valueInputOption: 'USER_ENTERED',
          data: updateData
        }
      });

    } catch (error) {
      console.error('Error updating spreadsheet:', error);
      throw error;
    }
  }

  _prepareUpdateData(incident: any) {
    const currentDateTime = new Date();
    const formattedData = this._formatDates(
      currentDateTime,
      incident.reported_datetime
    );

    return [
      { range: "INFORMATION!C6:H6", values: [[incident.disaster_type]] },
      { range: "INFORMATION!C7:H7", values: [[incident.incident_name]] },
      { range: "INFORMATION!C8:H8", values: [[formattedData.occurrenceDate]] },
      { range: "INFORMATION!C10:H10", values: [[incident.report_type]] },
      { range: "INFORMATION!C11:H11", values: [[formattedData.reportDate]] },
      { range: "INFORMATION!C12:H12", values: [[formattedData.reportTime]] },
    ];
  }

  _formatDates(currentDateTime: Date, reportedDateTime: any) {
    const reported = new Date(reportedDateTime);
    return {
      occurrenceDate: reported.toLocaleDateString(),
      reportDate: currentDateTime.toLocaleDateString(),
      reportTime: currentDateTime.toLocaleTimeString()
    };
  }

  async _getIncident(incidentId: string) {
    return await db.incident.findUnique({
      where: { id: incidentId },
      include: {
        account_incident_created_byToaccount: {
          include: {
            profile: true
          }
        }
      }
    });
  }

  async _getIncidentDetails(incidentId: string) {
    // Include details that currently point to this incident OR were originally created for it
    return await db.incident_details.findMany({
      where: { OR: [ { incident_id: incidentId }, { original_incident_id: incidentId } ] },
      include: {
        incident_damaged_houses_assessment: true,
        account_incident_details_created_byToaccount: {
          include: {
            profile: true
          }
        }
      }
    });
  }

  async _getEvacuationReports(incidentId: string) {
    // include details that were created for this incident even if they were moved to a parent
    const incidentDetails = await db.incident_details.findMany({
      where: { OR: [ { incident_id: incidentId }, { original_incident_id: incidentId } ] },
      select: { id: true }
    });

    const detailIds = incidentDetails.map((d: { id: string }) => d.id);

    return await db.evacuation_center_report.findMany({
      where: {
        detail_id: { in: detailIds }
      },
      include: {
        evacuation_center_facilities: true,
        evacuee_demographics: true,
        evacuee_sectoral_group: true
      }
    });
  }

  async _getAssistanceReports(incidentId: string) {
    // include details that were created for this incident even if they were moved to a parent
    const incidentDetails = await db.incident_details.findMany({
      where: { OR: [ { incident_id: incidentId }, { original_incident_id: incidentId } ] },
      select: { id: true }
    });

    const detailIds = incidentDetails.map((d: { id: string }) => d.id);

    return await db.assistance_records.findMany({
      where: {
        detail_id: { in: detailIds }
      },
      include: {
        assistance_items: true
      }
    });
  }

  async _getEvacuationDataForDetail(detailId: string) {
    const evacReport = await db.evacuation_center_report.findFirst({
      where: { detail_id: detailId },
      include: {
        evacuation_center_facilities: true,
        evacuee_demographics: true,
        evacuee_sectoral_group: true
      }
    });

    return evacReport || {};
  }

  async _mapAssistanceItems(spreadsheetId: string, tabName: string, targetRow: number, detailId: string, updateData: any[]) {
    const assistanceRecords = await db.assistance_records.findMany({
      where: { detail_id: detailId },
      include: {
        assistance_items: true
      }
    });

    for (const record of assistanceRecords) {
      for (const item of record.assistance_items) {
        const category = item.category || '';
        const subCategory = item.sub_category || '';
        const quantity = item.quantity || 0;
        const cost = item.numeric_cost || 0;
        const name = item.name || '';
        const unitCost = item.numeric_unit_cost || 0;
        const numBeneficiaries = item.num_beneficiaries || 0;
        
        // Map Food Items based on sub-category
        if (category === 'Food Items') {
          if (subCategory === 'FFP') {
            updateData.push(
              { range: `${tabName}!DH${targetRow}:DH${targetRow}`, values: [[quantity]] },
              { range: `${tabName}!DI${targetRow}:DI${targetRow}`, values: [[cost]] }
            );
          } else if (subCategory === 'HEB') {
            updateData.push(
              { range: `${tabName}!DJ${targetRow}:DJ${targetRow}`, values: [[quantity]] },
              { range: `${tabName}!DK${targetRow}:DK${targetRow}`, values: [[cost]] }
            );
          } else if (subCategory === 'RTEF') {
            updateData.push(
              { range: `${tabName}!DL${targetRow}:DL${targetRow}`, values: [[quantity]] },
              { range: `${tabName}!DM${targetRow}:DM${targetRow}`, values: [[cost]] }
            );
          } else if (subCategory === 'RICE') {
            updateData.push(
              { range: `${tabName}!DN${targetRow}:DN${targetRow}`, values: [[quantity]] },
              { range: `${tabName}!DO${targetRow}:DO${targetRow}`, values: [[cost]] }
            );
          } else if (subCategory === 'Other Food Items') {
            updateData.push(
              { range: `${tabName}!DP${targetRow}:DP${targetRow}`, values: [[name]] },
              { range: `${tabName}!DR${targetRow}:DR${targetRow}`, values: [[cost]] }
            );
          }
        }
        // Map Non-Food Items based on sub-category
        else if (category === 'Non-Food Items') {
          if (subCategory === 'Family Kits') {
            updateData.push(
              { range: `${tabName}!DS${targetRow}:DS${targetRow}`, values: [[quantity]] },
              { range: `${tabName}!DT${targetRow}:DT${targetRow}`, values: [[cost]] }
            );
          } else if (subCategory === 'Family Tent') {
            updateData.push(
              { range: `${tabName}!DU${targetRow}:DU${targetRow}`, values: [[quantity]] },
              { range: `${tabName}!DV${targetRow}:DV${targetRow}`, values: [[cost]] }
            );
          } else if (subCategory === 'Hygiene Kits') {
            updateData.push(
              { range: `${tabName}!DW${targetRow}:DW${targetRow}`, values: [[quantity]] },
              { range: `${tabName}!DX${targetRow}:DX${targetRow}`, values: [[cost]] }
            );
          } else if (subCategory === 'Kitchen Kits') {
            updateData.push(
              { range: `${tabName}!DY${targetRow}:DY${targetRow}`, values: [[quantity]] },
              { range: `${tabName}!DZ${targetRow}:DZ${targetRow}`, values: [[cost]] }
            );
          } else if (subCategory === 'Laminated Sacks') {
            updateData.push(
              { range: `${tabName}!EA${targetRow}:EA${targetRow}`, values: [[quantity]] },
              { range: `${tabName}!EB${targetRow}:EB${targetRow}`, values: [[cost]] }
            );
          } else if (subCategory === 'Modular Tent') {
            updateData.push(
              { range: `${tabName}!EC${targetRow}:EC${targetRow}`, values: [[quantity]] },
              { range: `${tabName}!ED${targetRow}:ED${targetRow}`, values: [[cost]] }
            );
          } else if (subCategory === 'Shelter Kits') {
            updateData.push(
              { range: `${tabName}!EE${targetRow}:EE${targetRow}`, values: [[quantity]] },
              { range: `${tabName}!EF${targetRow}:EF${targetRow}`, values: [[cost]] }
            );
          } else if (subCategory === 'Sleeping Kits') {
            updateData.push(
              { range: `${tabName}!EG${targetRow}:EG${targetRow}`, values: [[quantity]] },
              { range: `${tabName}!EH${targetRow}:EH${targetRow}`, values: [[cost]] }
            );
          } else if (subCategory === 'Water Container') {
            updateData.push(
              { range: `${tabName}!EI${targetRow}:EI${targetRow}`, values: [[quantity]] },
              { range: `${tabName}!EJ${targetRow}:EJ${targetRow}`, values: [[cost]] }
            );
          } else if (subCategory === 'Other Non-Food Items') {
            updateData.push(
              { range: `${tabName}!EK${targetRow}:EK${targetRow}`, values: [[name]] },
              { range: `${tabName}!EM${targetRow}:EM${targetRow}`, values: [[cost]] }
            );
          }
        }
        // Map other categories
        else if (category === 'AICS') {
          updateData.push(
            { range: `${tabName}!EO${targetRow}:EO${targetRow}`, values: [[numBeneficiaries]] },
            { range: `${tabName}!EP${targetRow}:EP${targetRow}`, values: [[unitCost]] },
            { range: `${tabName}!EQ${targetRow}:EQ${targetRow}`, values: [[cost]] }
          );
        } else if (category === 'AKAP') {
          updateData.push(
            { range: `${tabName}!ER${targetRow}:ER${targetRow}`, values: [[numBeneficiaries]] },
            { range: `${tabName}!ES${targetRow}:ES${targetRow}`, values: [[unitCost]] },
            { range: `${tabName}!ET${targetRow}:ET${targetRow}`, values: [[cost]] }
          );
        } else if (category === 'ECT') {
          updateData.push(
            { range: `${tabName}!EU${targetRow}:EU${targetRow}`, values: [[numBeneficiaries]] },
            { range: `${tabName}!EV${targetRow}:EV${targetRow}`, values: [[cost]] }
          );
        } else if (category === 'CFW') {
          updateData.push(
            { range: `${tabName}!EW${targetRow}:EW${targetRow}`, values: [[numBeneficiaries]] },
            { range: `${tabName}!EX${targetRow}:EX${targetRow}`, values: [[cost]] }
          );
        } else if (category === 'SLP') {
          updateData.push(
            { range: `${tabName}!EY${targetRow}:EY${targetRow}`, values: [[numBeneficiaries]] },
            { range: `${tabName}!EZ${targetRow}:EZ${targetRow}`, values: [[cost]] }
          );
        } else if (category === 'LGU') {
          updateData.push(
            { range: `${tabName}!FC${targetRow}:FC${targetRow}`, values: [[cost]] }
          );
        } else if (category === 'NGOs') {
          updateData.push(
            { range: `${tabName}!FD${targetRow}:FD${targetRow}`, values: [[cost]] }
          );
        } else if (category === 'OTHERS') {
          updateData.push(
            { range: `${tabName}!FE${targetRow}:FE${targetRow}`, values: [[cost]] }
          );
        }
      }
    }
  }
}

// Create an instance and export the bound methods
const integrationControllerInstance = new IntegrationController();
export const getIncidentReport = integrationControllerInstance.getIncidentReport.bind(integrationControllerInstance);
export const generateGoogleReport = integrationControllerInstance.generateGoogleReport.bind(integrationControllerInstance);
