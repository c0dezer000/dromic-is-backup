export const PHILIPPINE_REGIONS = [
  'NCR',
  'CAR',
  'Region I',
  'Region II',
  'Region III',
  'Region IV-A',
  'Region IV-B',
  'Region V',
  'Region VI',
  'Region VII',
  'Region VIII',
  'Region IX',
  'Region X',
  'Region XI',
  'Region XII',
  'Region XIII',
  'ARMM',
  'CARAGA'
] as const;

export const DISASTER_TYPES = [
  'Typhoon',
  'Earthquake',
  'Flood',
  'Fire',
  'Landslide',
  'Volcanic Activity',
  'Drought',
  'Storm Surge',
  'Armed Conflict',
  'Flash Flood'
] as const;

export const INCIDENT_STATUS = [
  'Active',
  'Monitoring',
  'Terminated'
] as const;

export const ALERT_LEVELS = [
  'Alert Level 1',
  'Alert Level 2',
  'Alert Level 3'
] as const;

export type Region = typeof PHILIPPINE_REGIONS[number];
export type DisasterType = typeof DISASTER_TYPES[number];
export type IncidentStatus = typeof INCIDENT_STATUS[number];
export type AlertLevel = typeof ALERT_LEVELS[number];

export const REGION_FULL_NAMES: Record<Region, string> = {
  'NCR': 'National Capital Region',
  'CAR': 'Cordillera Administrative Region',
  'Region I': 'Ilocos Region',
  'Region II': 'Cagayan Valley',
  'Region III': 'Central Luzon',
  'Region IV-A': 'CALABARZON',
  'Region IV-B': 'MIMAROPA',
  'Region V': 'Bicol Region',
  'Region VI': 'Western Visayas',
  'Region VII': 'Central Visayas',
  'Region VIII': 'Eastern Visayas',
  'Region IX': 'Zamboanga Peninsula',
  'Region X': 'Northern Mindanao',
  'Region XI': 'Davao Region',
  'Region XII': 'SOCCSKSARGEN',
  'Region XIII': 'Caraga',
  'ARMM': 'Autonomous Region in Muslim Mindanao',
  'CARAGA': 'Caraga Region'
};

export const getRegionFullName = (region: Region): string => {
  return REGION_FULL_NAMES[region] || region;
};

export const getStatusColor = (status: IncidentStatus): string => {
  switch (status) {
    case 'Active':
      return 'bg-red-100 text-red-800 border-red-200';
    case 'Monitoring':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'Terminated':
      return 'bg-green-100 text-green-800 border-green-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

export const getSeverityColor = (severity?: AlertLevel): string => {
  switch (severity) {
    case 'Alert Level 1':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'Alert Level 2':
      return 'bg-orange-100 text-orange-800 border-orange-200';
    case 'Alert Level 3':
      return 'bg-red-100 text-red-800 border-red-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};