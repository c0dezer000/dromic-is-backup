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
      // normalize property names used by front-end/narrative builders
      facilities: row.evacuation_center_facilities || [],
      demographics: row.evacuee_demographics || [],
      sectoral_groups: row.evacuee_sectoral_group || []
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
  const touchedTabs = new Set<string>();
  const totalsByTab: Record<string, Record<string, number>> = {};
  const totalsByCity: Record<string, Record<string, Record<string, number>>> = {};
  const headerRowByCity: Record<string, Record<string, number>> = {};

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
  touchedTabs.add(tabName);
  if (!totalsByTab[tabName]) totalsByTab[tabName] = {};
  if (!totalsByCity[tabName]) totalsByCity[tabName] = {};
  if (!headerRowByCity[tabName]) headerRowByCity[tabName] = {};

      const addTotal = (col: string, value: number) => {
        if (!Number.isFinite(value)) return;
        totalsByTab[tabName][col] = (totalsByTab[tabName][col] || 0) + value;
      };
      const addCityTotal = (col: string, value: number) => {
        if (!Number.isFinite(value)) return;
        const cityKey = String(detail.city_municipality || '');
        if (!cityKey) return;
        if (!totalsByCity[tabName][cityKey]) totalsByCity[tabName][cityKey] = {};
        totalsByCity[tabName][cityKey][col] = (totalsByCity[tabName][cityKey][col] || 0) + value;
      };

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
          const cellValue = tabName === 'National Capital Region (NCR)' ? row.join(' ') : (row[0] || '');
          if (cellValue && detail.city_municipality && cellValue.toLowerCase().includes(String(detail.city_municipality).toLowerCase())) {
            matchingRows.push(index + 1); // 1-based row index
          }
        });

        const lastRow = values.length; // count of populated rows in search range
        let writeRow = matchingRows.length > 0 ? Math.max(...matchingRows) + 1 : (lastRow + 1 || 1);
        if (matchingRows.length > 0 && detail.city_municipality) {
          const cityKey = String(detail.city_municipality);
          const header = Math.min(...matchingRows);
          if (!headerRowByCity[tabName][cityKey] || header < headerRowByCity[tabName][cityKey]) {
            headerRowByCity[tabName][cityKey] = header;
          }
        }

        // Fetch all evacuation reports belonging to this detail
        const evacReports = await this._getEvacuationReportsForDetail(detail.id);
        const rowsNeeded = Math.max(evacReports.length, 1); // at least one row even if no evac

        // Insert the number of rows needed in a single batch
        const sheetId = await this._getSheetIdByName(spreadsheetId, tabName);
        if (rowsNeeded > 0) {
          await this.sheets.spreadsheets.batchUpdate({
            spreadsheetId,
            resource: {
              requests: [{
                insertDimension: {
                  range: {
                    sheetId,
                    dimension: 'ROWS',
                    startIndex: Math.max(writeRow - 1, 0),
                    endIndex: Math.max(writeRow - 1 + rowsNeeded, 0)
                  }
                }
              }]
            }
          });
        }

  const partiallyDamaged = Number(detail.damaged_houses_assessment?.partially_damaged) || 0;
  const totallyDamaged = Number(detail.damaged_houses_assessment?.totally_damaged) || 0;

  const batchedUpdates: any[] = [];

        // Helper to push common detail columns for a given row index
        const pushCommonColumns = (targetRow: number, isFirstRow: boolean) => {
          batchedUpdates.push(
            { range: `${tabName}!H${targetRow}:H${targetRow}`, values: [[detail.barangay]] },
            { range: `${tabName}!I${targetRow}:I${targetRow}`, values: [['1']] },
          );
          if (isFirstRow) {
            batchedUpdates.push(
              { range: `${tabName}!J${targetRow}:J${targetRow}`, values: [[Number(detail.affected_families) || 0]] },
              { range: `${tabName}!K${targetRow}:K${targetRow}`, values: [[Number(detail.affected_individuals) || 0]] },
              { range: `${tabName}!L${targetRow}:L${targetRow}`, values: [[Number(detail.families_4ps) || 0]] },
              { range: `${tabName}!DG${targetRow}:DG${targetRow}`, values: [[partiallyDamaged]] },
              { range: `${tabName}!DF${targetRow}:DF${targetRow}`, values: [[totallyDamaged]] },
            );
            addTotal('J', Number(detail.affected_families) || 0);
            addTotal('K', Number(detail.affected_individuals) || 0);
            addTotal('L', Number(detail.families_4ps) || 0);
            addTotal('DG', partiallyDamaged);
            addTotal('DF', totallyDamaged);
            addCityTotal('J', Number(detail.affected_families) || 0);
            addCityTotal('K', Number(detail.affected_individuals) || 0);
            addCityTotal('L', Number(detail.families_4ps) || 0);
            addCityTotal('DG', partiallyDamaged);
            addCityTotal('DF', totallyDamaged);
          }
        };

        if (evacReports.length === 0) {
          // No evac report: still push a blank row with detail context so totals can include zeros
          const targetRow = writeRow;
          pushCommonColumns(targetRow, true);
        } else {
          // One row per evacuation report
          let currentRow = writeRow;
          for (const [idx, evacData] of evacReports.entries()) {
            const targetRow = currentRow;
            currentRow += 1;
            pushCommonColumns(targetRow, idx === 0);

            // Evacuation center data
            batchedUpdates.push(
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
              // Teenage
              { range: `${tabName}!AU${targetRow}:AU${targetRow}`, values: [[evacData.teenage_male_cumulative || 0]] },
              { range: `${tabName}!AV${targetRow}:AV${targetRow}`, values: [[evacData.teenage_male_now || 0]] },
              { range: `${tabName}!AW${targetRow}:AW${targetRow}`, values: [[evacData.teenage_female_cumulative || 0]] },
              { range: `${tabName}!AX${targetRow}:AX${targetRow}`, values: [[evacData.teenage_female_now || 0]] },
              // Adult
              { range: `${tabName}!AY${targetRow}:AY${targetRow}`, values: [[evacData.adult_male_cumulative || 0]] },
              { range: `${tabName}!AZ${targetRow}:AZ${targetRow}`, values: [[evacData.adult_male_now || 0]] },
              { range: `${tabName}!BA${targetRow}:BA${targetRow}`, values: [[evacData.adult_female_cumulative || 0]] },
              { range: `${tabName}!BB${targetRow}:BB${targetRow}`, values: [[evacData.adult_female_now || 0]] },
              // Elderly
              { range: `${tabName}!BC${targetRow}:BC${targetRow}`, values: [[evacData.elderly_male_cumulative || 0]] },
              { range: `${tabName}!BD${targetRow}:BD${targetRow}`, values: [[evacData.elderly_male_now || 0]] },
              { range: `${tabName}!BE${targetRow}:BE${targetRow}`, values: [[evacData.elderly_female_cumulative || 0]] },
              { range: `${tabName}!BF${targetRow}:BF${targetRow}`, values: [[evacData.elderly_female_now || 0]] },
            );

            // Add to totals for all numeric columns we just wrote
            ['S','T','U','V','W','X','Y','Z'].forEach((c, idx) => {
              const val = [evacData.inside_ec_families_cumulative, evacData.inside_ec_families_now, evacData.inside_ec_persons_cumulative, evacData.inside_ec_persons_now, evacData.outside_ec_families_cumulative, evacData.outside_ec_families_now, evacData.outside_ec_persons_cumulative, evacData.outside_ec_persons_now][idx] || 0;
              addTotal(c, Number(val) || 0);
              addCityTotal(c, Number(val) || 0);
            });
            const demoCols = ['AE','AF','AG','AH','AI','AJ','AK','AL','AM','AN','AO','AP','AQ','AR','AS','AT','AU','AV','AW','AX','AY','AZ','BA','BB','BC','BD','BE','BF'];
            const demoVals = [
              evacData.infant_male_cumulative, evacData.infant_male_now, evacData.infant_female_cumulative, evacData.infant_female_now,
              evacData.toddler_male_cumulative, evacData.toddler_male_now, evacData.toddler_female_cumulative, evacData.toddler_female_now,
              evacData.preschool_male_cumulative, evacData.preschool_male_now, evacData.preschool_female_cumulative, evacData.preschool_female_now,
              evacData.school_age_male_cumulative, evacData.school_age_male_now, evacData.school_age_female_cumulative, evacData.school_age_female_now,
              evacData.teenage_male_cumulative, evacData.teenage_male_now, evacData.teenage_female_cumulative, evacData.teenage_female_now,
              evacData.adult_male_cumulative, evacData.adult_male_now, evacData.adult_female_cumulative, evacData.adult_female_now,
              evacData.elderly_male_cumulative, evacData.elderly_male_now, evacData.elderly_female_cumulative, evacData.elderly_female_now,
            ];
            demoCols.forEach((c, i) => { const v = Number(demoVals[i]) || 0; addTotal(c, v); addCityTotal(c, v); });

            // Facility data
            const facilityData = (evacData as any).facilities?.[0] || (evacData as any).evacuation_center_facilities?.[0] || {};
            Object.entries(this._facilityColumnMappings).forEach(([facilityKey, column]) => {
              const value = (facilityData as any)[facilityKey];
              if (value !== undefined) {
                batchedUpdates.push({
                  range: `${tabName}!${column}${targetRow}:${column}${targetRow}`,
                  values: [[value]]
                });
              }
            });
          }
        }

        // Only map assistance items once (they're per detail, not per evac report)
  await this._mapAssistanceItems(spreadsheetId, tabName, writeRow, detail.id, batchedUpdates, (col: string, value: number) => { addTotal(col, value); addCityTotal(col, value); });

        await this.sheets.spreadsheets.values.batchUpdate({
          spreadsheetId,
          resource: {
            valueInputOption: 'USER_ENTERED',
            data: batchedUpdates
          }
        });
      } catch (error) {
        console.error(`Error processing detail for region "${detail.region}" (tab: "${tabName}"):`, error);
      }
    }

    // After inserting all rows, write per-city totals into header rows
    for (const tab of touchedTabs) {
      try {
        await this._writeCityTotalsForTab(spreadsheetId, tab, totalsByCity[tab] || {}, headerRowByCity[tab] || {});
      } catch (e) {
        console.warn(`City/Province totals write warning for tab ${tab}:`, e);
      }
    }

    // After inserting all rows for all details, write the Grand Total values computed from backend data
    for (const tab of touchedTabs) {
      try {
        await this._writeGrandTotalForTab(spreadsheetId, tab, totalsByTab[tab] || {});
      } catch (e) {
        console.warn(`Grand Total write warning for tab ${tab}:`, e);
      }
    }
  }

  // Write per-city/province totals into each city's header row
  async _writeCityTotalsForTab(
    spreadsheetId: string,
    tabName: string,
    cityTotals: Record<string, Record<string, number>>,
    cityHeaderRows: Record<string, number>
  ) {
    const updates: any[] = [];
    for (const [cityKey, totals] of Object.entries(cityTotals || {})) {
      const headerRow = cityHeaderRows?.[cityKey];
      if (!headerRow) continue;
      const rowNumber = headerRow; // 1-based
      for (const [col, sum] of Object.entries(totals)) {
        updates.push({ range: `${tabName}!${col}${rowNumber}:${col}${rowNumber}`, values: [[sum || 0]] });
      }
    }
    if (updates.length) {
      await this.sheets.spreadsheets.values.batchUpdate({
        spreadsheetId,
        resource: { valueInputOption: 'USER_ENTERED', data: updates }
      });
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

  // Convert a column letter (e.g., 'A', 'AA') to zero-based index
  _colToIndex(col: string) {
    let idx = 0;
    for (let i = 0; i < col.length; i++) {
      idx = idx * 26 + (col.charCodeAt(i) - 64);
    }
    return idx - 1;
  }

  // Generate a list of column letters between start and end (inclusive)
  _expandColumnRange(start: string, end: string) {
    const letters: string[] = [];
    const startIdx = this._colToIndex(start);
    const endIdx = this._colToIndex(end);
    for (let i = startIdx; i <= endIdx; i++) {
      letters.push(this._indexToCol(i));
    }
    return letters;
  }

  // Convert zero-based column index to letter
  _indexToCol(index: number) {
    let n = index + 1;
    let s = '';
    while (n > 0) {
      const r = (n - 1) % 26;
      s = String.fromCharCode(65 + r) + s;
      n = Math.floor((n - 1) / 26);
    }
    return s;
  }

  // Build a set of numeric columns we want to total per tab
  _getNumericColumnsForTotals(): string[] {
    const cols = new Set<string>();
    // Affected and 4Ps
    ['J','K','L'].forEach(c => cols.add(c));
    // Evacuation counts
    ;['S','T','U','V','W','X','Y','Z'].forEach(c => cols.add(c));
    // Demographics AE..BF
    this._expandColumnRange('AE','BF').forEach(c => cols.add(c));
    // Sectoral group columns from mapping
    Object.values(this._sectoralGroupMappings).forEach((m: any) => {
      ['maleCumulative','maleNow','femCumulative','femNow'].forEach(k => {
        const col = (m as any)[k];
        if (col) cols.add(col);
      });
    });
    // Assistance quantities and costs (select known columns we write to)
    ;['DH','DI','DJ','DK','DL','DM','DN','DO','DR','DS','DT','DU','DV','DW','DX','DY','DZ','EA','EB','EC','ED','EE','EF','EG','EH','EI','EJ','EM','EO','EP','EQ','ER','ES','ET','EU','EV','EW','EX','EY','EZ','FC','FD','FE']
      .forEach(c => cols.add(c));
    return Array.from(cols);
  }

  // Write provided Grand Total column values into the tab's Grand Total row
  async _writeGrandTotalForTab(spreadsheetId: string, tabName: string, totals: Record<string, number>) {
    const getRes = await this.sheets.spreadsheets.values.get({
      spreadsheetId,
      range: `${tabName}!A:ZZ`
    });
    const values: any[][] = getRes.data.values || [];
    if (!values.length) return;

    let grandRowIdx = -1;
    for (let r = 0; r < values.length; r++) {
      const row = values[r] || [];
      if (row.some((cell: any) => typeof cell === 'string' && cell.toLowerCase().includes('grand total'))) {
        grandRowIdx = r;
        break;
      }
    }
    if (grandRowIdx === -1) {
      // Insert a new row at the end and label it as Grand Total
      const sheetId = await this._getSheetIdByName(spreadsheetId, tabName);
      const startIndex = values.length; // zero-based index after last row
      await this.sheets.spreadsheets.batchUpdate({
        spreadsheetId,
        resource: {
          requests: [
            {
              insertDimension: {
                range: { sheetId, dimension: 'ROWS', startIndex, endIndex: startIndex + 1 }
              }
            }
          ]
        }
      });
      grandRowIdx = startIndex; // the inserted row
      const grandRowNumber = grandRowIdx + 1;
      // Put a visible label to the left of numeric columns (column G is left of H/J block)
      await this.sheets.spreadsheets.values.update({
        spreadsheetId,
        range: `${tabName}!G${grandRowNumber}:G${grandRowNumber}`,
        valueInputOption: 'USER_ENTERED',
        requestBody: { values: [['Grand Total']] }
      });
    }

    const updates: any[] = [];
    Object.entries(totals).forEach(([col, sum]) => {
      const grandRowNumber = grandRowIdx + 1;
      updates.push({ range: `${tabName}!${col}${grandRowNumber}:${col}${grandRowNumber}`, values: [[sum || 0]] });
    });

    if (updates.length) {
      await this.sheets.spreadsheets.values.batchUpdate({
        spreadsheetId,
        resource: { valueInputOption: 'USER_ENTERED', data: updates }
      });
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
    if (!evacReport) return {} as any
    // Aggregate demographics across rows (if multiple)
    const demos = evacReport.evacuee_demographics || []
    const sum = (arr: any[], key: string) => arr.reduce((a, b) => a + (Number(b?.[key]) || 0), 0)
    const flattened = {
      infant_male_cumulative: sum(demos, 'infant_male_cumulative'),
      infant_male_now: sum(demos, 'infant_male_now'),
      infant_female_cumulative: sum(demos, 'infant_female_cumulative'),
      infant_female_now: sum(demos, 'infant_female_now'),
      toddler_male_cumulative: sum(demos, 'toddler_male_cumulative'),
      toddler_male_now: sum(demos, 'toddler_male_now'),
      toddler_female_cumulative: sum(demos, 'toddler_female_cumulative'),
      toddler_female_now: sum(demos, 'toddler_female_now'),
      preschool_male_cumulative: sum(demos, 'preschool_male_cumulative'),
      preschool_male_now: sum(demos, 'preschool_male_now'),
      preschool_female_cumulative: sum(demos, 'preschool_female_cumulative'),
      preschool_female_now: sum(demos, 'preschool_female_now'),
      school_age_male_cumulative: sum(demos, 'school_age_male_cumulative'),
      school_age_male_now: sum(demos, 'school_age_male_now'),
      school_age_female_cumulative: sum(demos, 'school_age_female_cumulative'),
      school_age_female_now: sum(demos, 'school_age_female_now'),
      teenage_male_cumulative: sum(demos, 'teenage_male_cumulative'),
      teenage_male_now: sum(demos, 'teenage_male_now'),
      teenage_female_cumulative: sum(demos, 'teenage_female_cumulative'),
      teenage_female_now: sum(demos, 'teenage_female_now'),
      adult_male_cumulative: sum(demos, 'adult_male_cumulative'),
      adult_male_now: sum(demos, 'adult_male_now'),
      adult_female_cumulative: sum(demos, 'adult_female_cumulative'),
      adult_female_now: sum(demos, 'adult_female_now'),
      elderly_male_cumulative: sum(demos, 'elderly_male_cumulative'),
      elderly_male_now: sum(demos, 'elderly_male_now'),
      elderly_female_cumulative: sum(demos, 'elderly_female_cumulative'),
      elderly_female_now: sum(demos, 'elderly_female_now'),
    }
    return { ...evacReport, ...flattened }
  }

  // Fetch all evacuation center reports for a detail and flatten demographics per report
  async _getEvacuationReportsForDetail(detailId: string) {
    const evacReports = await db.evacuation_center_report.findMany({
      where: { detail_id: detailId },
      include: {
        evacuation_center_facilities: true,
        evacuee_demographics: true,
        evacuee_sectoral_group: true
      }
    });
    const sum = (arr: any[], key: string) => arr.reduce((a, b) => a + (Number(b?.[key]) || 0), 0)
    return evacReports.map((report: any) => {
      const demos = report.evacuee_demographics || []
      const flattened = {
        infant_male_cumulative: sum(demos, 'infant_male_cumulative'),
        infant_male_now: sum(demos, 'infant_male_now'),
        infant_female_cumulative: sum(demos, 'infant_female_cumulative'),
        infant_female_now: sum(demos, 'infant_female_now'),
        toddler_male_cumulative: sum(demos, 'toddler_male_cumulative'),
        toddler_male_now: sum(demos, 'toddler_male_now'),
        toddler_female_cumulative: sum(demos, 'toddler_female_cumulative'),
        toddler_female_now: sum(demos, 'toddler_female_now'),
        preschool_male_cumulative: sum(demos, 'preschool_male_cumulative'),
        preschool_male_now: sum(demos, 'preschool_male_now'),
        preschool_female_cumulative: sum(demos, 'preschool_female_cumulative'),
        preschool_female_now: sum(demos, 'preschool_female_now'),
        school_age_male_cumulative: sum(demos, 'school_age_male_cumulative'),
        school_age_male_now: sum(demos, 'school_age_male_now'),
        school_age_female_cumulative: sum(demos, 'school_age_female_cumulative'),
        school_age_female_now: sum(demos, 'school_age_female_now'),
        teenage_male_cumulative: sum(demos, 'teenage_male_cumulative'),
        teenage_male_now: sum(demos, 'teenage_male_now'),
        teenage_female_cumulative: sum(demos, 'teenage_female_cumulative'),
        teenage_female_now: sum(demos, 'teenage_female_now'),
        adult_male_cumulative: sum(demos, 'adult_male_cumulative'),
        adult_male_now: sum(demos, 'adult_male_now'),
        adult_female_cumulative: sum(demos, 'adult_female_cumulative'),
        adult_female_now: sum(demos, 'adult_female_now'),
        elderly_male_cumulative: sum(demos, 'elderly_male_cumulative'),
        elderly_male_now: sum(demos, 'elderly_male_now'),
        elderly_female_cumulative: sum(demos, 'elderly_female_cumulative'),
        elderly_female_now: sum(demos, 'elderly_female_now'),
      }
      return { ...report, ...flattened }
    })
  }

  async _mapAssistanceItems(
    spreadsheetId: string,
    tabName: string,
    targetRow: number,
    detailId: string,
    updateData: any[],
    addTotalCb: (col: string, value: number) => void = () => {}
  ) {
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
            addTotalCb('DH', Number(quantity) || 0);
            addTotalCb('DI', Number(cost) || 0);
          } else if (subCategory === 'HEB') {
            updateData.push(
              { range: `${tabName}!DJ${targetRow}:DJ${targetRow}`, values: [[quantity]] },
              { range: `${tabName}!DK${targetRow}:DK${targetRow}`, values: [[cost]] }
            );
            addTotalCb('DJ', Number(quantity) || 0);
            addTotalCb('DK', Number(cost) || 0);
          } else if (subCategory === 'RTEF') {
            updateData.push(
              { range: `${tabName}!DL${targetRow}:DL${targetRow}`, values: [[quantity]] },
              { range: `${tabName}!DM${targetRow}:DM${targetRow}`, values: [[cost]] }
            );
            addTotalCb('DL', Number(quantity) || 0);
            addTotalCb('DM', Number(cost) || 0);
          } else if (subCategory === 'RICE') {
            updateData.push(
              { range: `${tabName}!DN${targetRow}:DN${targetRow}`, values: [[quantity]] },
              { range: `${tabName}!DO${targetRow}:DO${targetRow}`, values: [[cost]] }
            );
            addTotalCb('DN', Number(quantity) || 0);
            addTotalCb('DO', Number(cost) || 0);
          } else if (subCategory === 'Other Food Items') {
            updateData.push(
              { range: `${tabName}!DP${targetRow}:DP${targetRow}`, values: [[name]] },
              { range: `${tabName}!DR${targetRow}:DR${targetRow}`, values: [[cost]] }
            );
            addTotalCb('DR', Number(cost) || 0);
          }
        }
        // Map Non-Food Items based on sub-category
        else if (category === 'Non-Food Items') {
          if (subCategory === 'Family Kits') {
            updateData.push(
              { range: `${tabName}!DS${targetRow}:DS${targetRow}`, values: [[quantity]] },
              { range: `${tabName}!DT${targetRow}:DT${targetRow}`, values: [[cost]] }
            );
            addTotalCb('DS', Number(quantity) || 0);
            addTotalCb('DT', Number(cost) || 0);
          } else if (subCategory === 'Family Tent') {
            updateData.push(
              { range: `${tabName}!DU${targetRow}:DU${targetRow}`, values: [[quantity]] },
              { range: `${tabName}!DV${targetRow}:DV${targetRow}`, values: [[cost]] }
            );
            addTotalCb('DU', Number(quantity) || 0);
            addTotalCb('DV', Number(cost) || 0);
          } else if (subCategory === 'Hygiene Kits') {
            updateData.push(
              { range: `${tabName}!DW${targetRow}:DW${targetRow}`, values: [[quantity]] },
              { range: `${tabName}!DX${targetRow}:DX${targetRow}`, values: [[cost]] }
            );
            addTotalCb('DW', Number(quantity) || 0);
            addTotalCb('DX', Number(cost) || 0);
          } else if (subCategory === 'Kitchen Kits') {
            updateData.push(
              { range: `${tabName}!DY${targetRow}:DY${targetRow}`, values: [[quantity]] },
              { range: `${tabName}!DZ${targetRow}:DZ${targetRow}`, values: [[cost]] }
            );
            addTotalCb('DY', Number(quantity) || 0);
            addTotalCb('DZ', Number(cost) || 0);
          } else if (subCategory === 'Laminated Sacks') {
            updateData.push(
              { range: `${tabName}!EA${targetRow}:EA${targetRow}`, values: [[quantity]] },
              { range: `${tabName}!EB${targetRow}:EB${targetRow}`, values: [[cost]] }
            );
            addTotalCb('EA', Number(quantity) || 0);
            addTotalCb('EB', Number(cost) || 0);
          } else if (subCategory === 'Modular Tent') {
            updateData.push(
              { range: `${tabName}!EC${targetRow}:EC${targetRow}`, values: [[quantity]] },
              { range: `${tabName}!ED${targetRow}:ED${targetRow}`, values: [[cost]] }
            );
            addTotalCb('EC', Number(quantity) || 0);
            addTotalCb('ED', Number(cost) || 0);
          } else if (subCategory === 'Shelter Kits') {
            updateData.push(
              { range: `${tabName}!EE${targetRow}:EE${targetRow}`, values: [[quantity]] },
              { range: `${tabName}!EF${targetRow}:EF${targetRow}`, values: [[cost]] }
            );
            addTotalCb('EE', Number(quantity) || 0);
            addTotalCb('EF', Number(cost) || 0);
          } else if (subCategory === 'Sleeping Kits') {
            updateData.push(
              { range: `${tabName}!EG${targetRow}:EG${targetRow}`, values: [[quantity]] },
              { range: `${tabName}!EH${targetRow}:EH${targetRow}`, values: [[cost]] }
            );
            addTotalCb('EG', Number(quantity) || 0);
            addTotalCb('EH', Number(cost) || 0);
          } else if (subCategory === 'Water Container') {
            updateData.push(
              { range: `${tabName}!EI${targetRow}:EI${targetRow}`, values: [[quantity]] },
              { range: `${tabName}!EJ${targetRow}:EJ${targetRow}`, values: [[cost]] }
            );
            addTotalCb('EI', Number(quantity) || 0);
            addTotalCb('EJ', Number(cost) || 0);
          } else if (subCategory === 'Other Non-Food Items') {
            updateData.push(
              { range: `${tabName}!EK${targetRow}:EK${targetRow}`, values: [[name]] },
              { range: `${tabName}!EM${targetRow}:EM${targetRow}`, values: [[cost]] }
            );
            addTotalCb('EM', Number(cost) || 0);
          }
        }
        // Map other categories
        else if (category === 'AICS') {
          updateData.push(
            { range: `${tabName}!EO${targetRow}:EO${targetRow}`, values: [[numBeneficiaries]] },
            { range: `${tabName}!EP${targetRow}:EP${targetRow}`, values: [[unitCost]] },
            { range: `${tabName}!EQ${targetRow}:EQ${targetRow}`, values: [[cost]] }
          );
          addTotalCb('EO', Number(numBeneficiaries) || 0);
          addTotalCb('EP', Number(unitCost) || 0);
          addTotalCb('EQ', Number(cost) || 0);
        } else if (category === 'AKAP') {
          updateData.push(
            { range: `${tabName}!ER${targetRow}:ER${targetRow}`, values: [[numBeneficiaries]] },
            { range: `${tabName}!ES${targetRow}:ES${targetRow}`, values: [[unitCost]] },
            { range: `${tabName}!ET${targetRow}:ET${targetRow}`, values: [[cost]] }
          );
          addTotalCb('ER', Number(numBeneficiaries) || 0);
          addTotalCb('ES', Number(unitCost) || 0);
          addTotalCb('ET', Number(cost) || 0);
        } else if (category === 'ECT') {
          updateData.push(
            { range: `${tabName}!EU${targetRow}:EU${targetRow}`, values: [[numBeneficiaries]] },
            { range: `${tabName}!EV${targetRow}:EV${targetRow}`, values: [[cost]] }
          );
          addTotalCb('EU', Number(numBeneficiaries) || 0);
          addTotalCb('EV', Number(cost) || 0);
        } else if (category === 'CFW') {
          updateData.push(
            { range: `${tabName}!EW${targetRow}:EW${targetRow}`, values: [[numBeneficiaries]] },
            { range: `${tabName}!EX${targetRow}:EX${targetRow}`, values: [[cost]] }
          );
          addTotalCb('EW', Number(numBeneficiaries) || 0);
          addTotalCb('EX', Number(cost) || 0);
        } else if (category === 'SLP') {
          updateData.push(
            { range: `${tabName}!EY${targetRow}:EY${targetRow}`, values: [[numBeneficiaries]] },
            { range: `${tabName}!EZ${targetRow}:EZ${targetRow}`, values: [[cost]] }
          );
          addTotalCb('EY', Number(numBeneficiaries) || 0);
          addTotalCb('EZ', Number(cost) || 0);
        } else if (category === 'LGU') {
          updateData.push(
            { range: `${tabName}!FC${targetRow}:FC${targetRow}`, values: [[cost]] }
          );
          addTotalCb('FC', Number(cost) || 0);
        } else if (category === 'NGOs') {
          updateData.push(
            { range: `${tabName}!FD${targetRow}:FD${targetRow}`, values: [[cost]] }
          );
          addTotalCb('FD', Number(cost) || 0);
        } else if (category === 'OTHERS') {
          updateData.push(
            { range: `${tabName}!FE${targetRow}:FE${targetRow}`, values: [[cost]] }
          );
          addTotalCb('FE', Number(cost) || 0);
        }
      }
    }
  }
}

// Create an instance and export the bound methods
const integrationControllerInstance = new IntegrationController();
export const getIncidentReport = integrationControllerInstance.getIncidentReport.bind(integrationControllerInstance);
export const generateGoogleReport = integrationControllerInstance.generateGoogleReport.bind(integrationControllerInstance);
