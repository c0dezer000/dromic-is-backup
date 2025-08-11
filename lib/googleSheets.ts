// Google Sheets integration for DROMIC-IS
import { google } from 'googleapis';
import path from 'path';
import { db } from '@/lib/db';

const KEYFILEPATH = process.env.GOOGLE_API_KEYFILE || 'drims-450209-f14a050e3141.json';
const TEMPLATE_FILEID = process.env.GOOGLE_TEMPLATE_FILEID || '';
const PARENT_FOLDERID = process.env.GOOGLE_PARENT_FOLDERID || '';

async function initializeGoogleAPIs() {
  const auth = new google.auth.GoogleAuth({
    keyFile: path.join(process.cwd(), KEYFILEPATH),
    scopes: [
      'https://www.googleapis.com/auth/drive',
      'https://www.googleapis.com/auth/spreadsheets',
    ],
  });
  return {
    drive: google.drive({ version: 'v3', auth }),
    sheets: google.sheets({ version: 'v4', auth }),
  };
}

// Helper function to format date consistently
function formatDate(dateString: string | null): string {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-PH');
}

// Helper function to format datetime consistently
function formatDateTime(dateString: string | null): string {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleString('en-PH');
}

// Function to get comprehensive incident data from database
async function getIncidentReportData(incidentId: string) {
  const incident = await db.incident.findUnique({
    where: { id: incidentId },
    include: {
      account_incident_created_byToaccount: {
        include: {
          profile: true,
        },
      },
    },
  });

  const incidentDetails = await db.incident_details.findMany({
    where: { incident_id: incidentId },
    include: {
      incident_damaged_houses_assessment: true,
      evacuation_center_report: {
        include: {
          evacuee_demographics: true,
          evacuee_sectoral_group: true,
          evacuation_center_facilities: true,
          evacuation_center_contacts: true,
        },
      },
      assistance_records: {
        include: {
          assistance_items: true,
        },
      },
    },
  });

  return { incident, incidentDetails };
}

// Function to aggregate data for DROMIC summary
function aggregateIncidentData(incident: any, incidentDetails: any[]) {
  const totals = {
    affectedFamilies: 0,
    affectedIndividuals: 0,
    totallyDamaged: 0,
    partiallyDamaged: 0,
    insideECFamilies: 0,
    insideECPersons: 0,
    outsideECFamilies: 0,
    outsideECPersons: 0,
    totalEvacuees: 0,
    totalECs: 0,
  };

  incidentDetails.forEach(detail => {
    totals.affectedFamilies += detail.affected_families || 0;
    totals.affectedIndividuals += detail.affected_individuals || 0;

    // Damaged houses
    detail.incident_damaged_houses_assessment?.forEach((assessment: any) => {
      totals.totallyDamaged += assessment.totally_damaged || 0;
      totals.partiallyDamaged += assessment.partially_damaged || 0;
    });

    // Evacuation center data
    detail.evacuation_center_report?.forEach((ec: any) => {
      totals.insideECFamilies += ec.inside_ec_families_now || 0;
      totals.insideECPersons += ec.inside_ec_persons_now || 0;
      totals.outsideECFamilies += ec.outside_ec_families_now || 0;
      totals.outsideECPersons += ec.outside_ec_persons_now || 0;
      totals.totalECs += 1;
    });
  });

  totals.totalEvacuees = totals.insideECPersons + totals.outsideECPersons;

  return totals;
}

// Function to prepare demographic breakdown
function prepareEvacueeDemographics(incidentDetails: any[]) {
  const demographics = {
    infant: { male: 0, female: 0 },
    toddler: { male: 0, female: 0 },
    preschool: { male: 0, female: 0 },
    schoolAge: { male: 0, female: 0 },
    teenage: { male: 0, female: 0 },
    adult: { male: 0, female: 0 },
    elderly: { male: 0, female: 0 },
  };

  incidentDetails.forEach(detail => {
    detail.evacuation_center_report?.forEach((ec: any) => {
      ec.evacuee_demographics?.forEach((demo: any) => {
        demographics.infant.male += demo.infant_male_now || 0;
        demographics.infant.female += demo.infant_female_now || 0;
        demographics.toddler.male += demo.toddler_male_now || 0;
        demographics.toddler.female += demo.toddler_female_now || 0;
        demographics.preschool.male += demo.preschool_male_now || 0;
        demographics.preschool.female += demo.preschool_female_now || 0;
        demographics.schoolAge.male += demo.school_age_male_now || 0;
        demographics.schoolAge.female += demo.school_age_female_now || 0;
        demographics.teenage.male += demo.teenage_male_now || 0;
        demographics.teenage.female += demo.teenage_female_now || 0;
        demographics.adult.male += demo.adult_male_now || 0;
        demographics.adult.female += demo.adult_female_now || 0;
        demographics.elderly.male += demo.elderly_male_now || 0;
        demographics.elderly.female += demo.elderly_female_now || 0;
      });
    });
  });

  return demographics;
}

// Function to prepare sectoral group data
function prepareSectoralGroupData(incidentDetails: any[]) {
  const sectoralGroups: { [key: string]: { male: number; female: number } } = {};

  incidentDetails.forEach(detail => {
    detail.evacuation_center_report?.forEach((ec: any) => {
      ec.evacuee_sectoral_group?.forEach((sectoral: any) => {
        const type = sectoral.sectoral_type || 'Other';
        if (!sectoralGroups[type]) {
          sectoralGroups[type] = { male: 0, female: 0 };
        }
        sectoralGroups[type].male += sectoral.male_now || 0;
        sectoralGroups[type].female += sectoral.female_now || 0;
      });
    });
  });

  return sectoralGroups;
}

// Function to prepare assistance data
function prepareAssistanceData(incidentDetails: any[]) {
  const assistanceByCategory: { [key: string]: { quantity: number; cost: number; beneficiaries: number } } = {};

  incidentDetails.forEach(detail => {
    detail.assistance_records?.forEach((record: any) => {
      record.assistance_items?.forEach((item: any) => {
        const category = item.category || 'Other';
        if (!assistanceByCategory[category]) {
          assistanceByCategory[category] = { quantity: 0, cost: 0, beneficiaries: 0 };
        }
        assistanceByCategory[category].quantity += item.quantity || 0;
        assistanceByCategory[category].cost += parseFloat(item.numeric_cost || '0');
        assistanceByCategory[category].beneficiaries += item.num_beneficiaries || 0;
      });
    });
  });

  return assistanceByCategory;
}

export async function generateGoogleReport(incidentId: string, incidentName: string) {
  try {
    const { drive, sheets } = await initializeGoogleAPIs();
    
    // Get comprehensive incident data
    const { incident, incidentDetails } = await getIncidentReportData(incidentId);
    
    if (!incident) {
      throw new Error('Incident not found');
    }

    // Aggregate data
    const totals = aggregateIncidentData(incident, incidentDetails);
    const demographics = prepareEvacueeDemographics(incidentDetails);
    const sectoralGroups = prepareSectoralGroupData(incidentDetails);
    const assistance = prepareAssistanceData(incidentDetails);

    // 1. Copy the template
    const copyRes = await drive.files.copy({
      fileId: TEMPLATE_FILEID,
      requestBody: {
        name: `DROMIC Report - ${incidentName} - ${formatDate(incident.reported_datetime)}`,
        parents: [PARENT_FOLDERID],
      },
    });
    const newFileId = copyRes.data.id;

    if (!newFileId) {
      throw new Error('Failed to create new spreadsheet');
    }

    // 2. Prepare comprehensive update data based on DROMIC template structure
    const updateData = [
      // Header Information
      { range: 'DROMIC!B1', values: [[incidentName]] },
      { range: 'DROMIC!B2', values: [[incident.disaster_type || '']] },
      { range: 'DROMIC!B3', values: [[formatDateTime(incident.reported_datetime)]] },
      { range: 'DROMIC!B4', values: [[incident.overall_status || '']] },
      { range: 'DROMIC!B5', values: [[(incident as any).account_incident_created_byToaccount?.profile?.full_name || (incident as any).account_incident_created_byToaccount?.username || '']] },
      
      // Summary Statistics
      { range: 'DROMIC!D1', values: [[totals.affectedFamilies]] },
      { range: 'DROMIC!D2', values: [[totals.affectedIndividuals]] },
      { range: 'DROMIC!D3', values: [[totals.totallyDamaged]] },
      { range: 'DROMIC!D4', values: [[totals.partiallyDamaged]] },
      { range: 'DROMIC!D5', values: [[totals.totalEvacuees]] },
      { range: 'DROMIC!D6', values: [[totals.totalECs]] },
      
      // Evacuation Statistics
      { range: 'DROMIC!F1', values: [[totals.insideECFamilies]] },
      { range: 'DROMIC!F2', values: [[totals.insideECPersons]] },
      { range: 'DROMIC!F3', values: [[totals.outsideECFamilies]] },
      { range: 'DROMIC!F4', values: [[totals.outsideECPersons]] },
      
      // Demographics breakdown
      { range: 'Demographics!B2', values: [[demographics.infant.male]] },
      { range: 'Demographics!C2', values: [[demographics.infant.female]] },
      { range: 'Demographics!B3', values: [[demographics.toddler.male]] },
      { range: 'Demographics!C3', values: [[demographics.toddler.female]] },
      { range: 'Demographics!B4', values: [[demographics.preschool.male]] },
      { range: 'Demographics!C4', values: [[demographics.preschool.female]] },
      { range: 'Demographics!B5', values: [[demographics.schoolAge.male]] },
      { range: 'Demographics!C5', values: [[demographics.schoolAge.female]] },
      { range: 'Demographics!B6', values: [[demographics.teenage.male]] },
      { range: 'Demographics!C6', values: [[demographics.teenage.female]] },
      { range: 'Demographics!B7', values: [[demographics.adult.male]] },
      { range: 'Demographics!C7', values: [[demographics.adult.female]] },
      { range: 'Demographics!B8', values: [[demographics.elderly.male]] },
      { range: 'Demographics!C8', values: [[demographics.elderly.female]] },
    ];

    // Add detailed incident location data
    let currentRow = 10;
    incidentDetails.forEach((detail: any) => {
      updateData.push(
        { range: `Details!A${currentRow}`, values: [[detail.region || '']] },
        { range: `Details!B${currentRow}`, values: [[detail.province || '']] },
        { range: `Details!C${currentRow}`, values: [[detail.city_municipality || '']] },
        { range: `Details!D${currentRow}`, values: [[detail.barangay || '']] },
        { range: `Details!E${currentRow}`, values: [[detail.affected_families || 0]] },
        { range: `Details!F${currentRow}`, values: [[detail.affected_individuals || 0]] },
        { range: `Details!G${currentRow}`, values: [[detail.detail_status || '']] }
      );
      currentRow++;
    });

    // Add assistance data
    currentRow = 2;
    Object.entries(assistance).forEach(([category, data]) => {
      updateData.push(
        { range: `Assistance!A${currentRow}`, values: [[category]] },
        { range: `Assistance!B${currentRow}`, values: [[data.quantity]] },
        { range: `Assistance!C${currentRow}`, values: [[data.cost]] },
        { range: `Assistance!D${currentRow}`, values: [[data.beneficiaries]] }
      );
      currentRow++;
    });

    // Add sectoral group data
    currentRow = 2;
    Object.entries(sectoralGroups).forEach(([sectoralType, data]) => {
      updateData.push(
        { range: `Sectoral!A${currentRow}`, values: [[sectoralType]] },
        { range: `Sectoral!B${currentRow}`, values: [[data.male]] },
        { range: `Sectoral!C${currentRow}`, values: [[data.female]] },
        { range: `Sectoral!D${currentRow}`, values: [[data.male + data.female]] }
      );
      currentRow++;
    });

    // Add evacuation center details
    currentRow = 2;
    incidentDetails.forEach((detail: any) => {
      detail.evacuation_center_report?.forEach((ec: any) => {
        updateData.push(
          { range: `EvacCenters!A${currentRow}`, values: [[ec.name_of_evacuation_center || '']] },
          { range: `EvacCenters!B${currentRow}`, values: [[ec.address || '']] },
          { range: `EvacCenters!C${currentRow}`, values: [[ec.capacity || 0]] },
          { range: `EvacCenters!D${currentRow}`, values: [[ec.inside_ec_families_now || 0]] },
          { range: `EvacCenters!E${currentRow}`, values: [[ec.inside_ec_persons_now || 0]] },
          { range: `EvacCenters!F${currentRow}`, values: [[ec.outside_ec_families_now || 0]] },
          { range: `EvacCenters!G${currentRow}`, values: [[ec.outside_ec_persons_now || 0]] }
        );
        currentRow++;
      });
    });

    // 3. Batch update the spreadsheet
    await sheets.spreadsheets.values.batchUpdate({
      spreadsheetId: newFileId,
      requestBody: {
        valueInputOption: 'USER_ENTERED',
        data: updateData,
      },
    });

    // 4. Return the new spreadsheet link
    return `https://docs.google.com/spreadsheets/d/${newFileId}`;
  } catch (error) {
    console.error('Error generating Google Sheets report:', error);
    throw error;
  }
}
