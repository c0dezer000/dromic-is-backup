export interface NewsItem {
  id: string;
  region: string;
  disasterType: string;
  location: string;
  description: string;
  status: 'Active' | 'Monitoring' | 'Terminated';
  lastUpdated: Date;
  reportLink?: string;
  severity?: 'Alert Level 1' | 'Alert Level 2' | 'Alert Level 3';
}

export const regionalNews: NewsItem[] = [
  {
    id: 'news-001',
    region: 'NCR',
    disasterType: 'Flood',
    location: 'Marikina City',
    description: 'Heavy rainfall caused flooding in low-lying areas of Marikina City. Evacuation centers have been activated and residents are being relocated to safer areas. Local government units are coordinating with DSWD for relief operations.',
    status: 'Active',
    lastUpdated: new Date('2025-01-09T14:30:00'),
    severity: 'Alert Level 2',
    reportLink: '/reports/ncr-flood-001'
  },
  {
    id: 'news-002',
    region: 'Region I',
    disasterType: 'Typhoon',
    location: 'Ilocos Norte',
    description: 'Typhoon monitoring continues as weather disturbance approaches northern Luzon. Pre-emptive evacuations are being conducted in coastal barangays. Emergency supplies have been pre-positioned.',
    status: 'Monitoring',
    lastUpdated: new Date('2025-01-09T12:15:00'),
    severity: 'Alert Level 1',
    reportLink: '/reports/region1-typhoon-002'
  },
  {
    id: 'news-003',
    region: 'Region II',
    disasterType: 'Earthquake',
    location: 'Tuguegarao City, Cagayan',
    description: 'Magnitude 4.2 earthquake recorded with epicenter near Tuguegarao City. No significant damage reported. Structural assessments are ongoing in government buildings and schools.',
    status: 'Terminated',
    lastUpdated: new Date('2025-01-08T16:45:00'),
    severity: 'Alert Level 1'
  },
  {
    id: 'news-004',
    region: 'Region III',
    disasterType: 'Fire',
    location: 'Angeles City, Pampanga',
    description: 'Residential fire incident in Barangay Sto. Domingo affected 15 families. Emergency shelter assistance and relief goods distribution are ongoing. Fire investigation is being conducted.',
    status: 'Active',
    lastUpdated: new Date('2025-01-09T10:20:00'),
    severity: 'Alert Level 2',
    reportLink: '/reports/region3-fire-004'
  },
  {
    id: 'news-005',
    region: 'Region IV-A',
    disasterType: 'Landslide',
    location: 'Antipolo City, Rizal',
    description: 'Landslide incident in mountainous barangay due to continuous rainfall. Road access temporarily blocked. Search and rescue operations completed with no casualties reported.',
    status: 'Monitoring',
    lastUpdated: new Date('2025-01-09T08:30:00'),
    severity: 'Alert Level 2'
  },
  {
    id: 'news-006',
    region: 'Region IV-B',
    disasterType: 'Drought',
    location: 'Occidental Mindoro',
    description: 'Extended dry spell affecting agricultural areas in Occidental Mindoro. Water rationing implemented in several municipalities. Agricultural damage assessment ongoing.',
    status: 'Monitoring',
    lastUpdated: new Date('2025-01-08T14:00:00'),
    severity: 'Alert Level 1'
  },
  {
    id: 'news-007',
    region: 'Region V',
    disasterType: 'Volcanic Activity',
    location: 'Albay Province',
    description: 'Mayon Volcano shows increased seismic activity. Alert Level 2 maintained. Permanent danger zone restrictions enforced. Tourism activities in affected areas suspended.',
    status: 'Active',
    lastUpdated: new Date('2025-01-09T13:45:00'),
    severity: 'Alert Level 2',
    reportLink: '/reports/region5-volcano-007'
  },
  {
    id: 'news-008',
    region: 'Region VI',
    disasterType: 'Flood',
    location: 'Iloilo City',
    description: 'Flash flooding in downtown Iloilo City due to clogged drainage systems during heavy rainfall. Traffic disruptions reported. Clearing operations and flood mitigation measures implemented.',
    status: 'Terminated',
    lastUpdated: new Date('2025-01-08T18:20:00'),
    severity: 'Alert Level 1'
  },
  {
    id: 'news-009',
    region: 'Region VII',
    disasterType: 'Typhoon',
    location: 'Cebu Province',
    description: 'Post-typhoon assessment and recovery operations ongoing in northern Cebu. Infrastructure damage evaluation completed. Relief distribution continues in affected barangays.',
    status: 'Monitoring',
    lastUpdated: new Date('2025-01-09T11:10:00'),
    severity: 'Alert Level 1'
  },
  {
    id: 'news-010',
    region: 'Region VIII',
    disasterType: 'Storm Surge',
    location: 'Tacloban City, Leyte',
    description: 'Storm surge warning issued for coastal areas of Tacloban City. Pre-emptive evacuation of residents in low-lying coastal barangays initiated. Emergency shelters prepared.',
    status: 'Active',
    lastUpdated: new Date('2025-01-09T15:00:00'),
    severity: 'Alert Level 3',
    reportLink: '/reports/region8-surge-010'
  },
  {
    id: 'news-011',
    region: 'Region IX',
    disasterType: 'Armed Conflict',
    location: 'Zamboanga del Sur',
    description: 'Displacement due to armed conflict in remote barangays. Humanitarian assistance provided to affected families. Coordination with security forces for safe passage of relief operations.',
    status: 'Active',
    lastUpdated: new Date('2025-01-09T09:30:00'),
    severity: 'Alert Level 2',
    reportLink: '/reports/region9-conflict-011'
  },
  {
    id: 'news-012',
    region: 'Region X',
    disasterType: 'Flash Flood',
    location: 'Cagayan de Oro City',
    description: 'Flash flood incident in Cagayan de Oro due to sudden heavy downpour. River levels monitored closely. Early warning systems activated for downstream communities.',
    status: 'Monitoring',
    lastUpdated: new Date('2025-01-08T20:15:00'),
    severity: 'Alert Level 2'
  },
  {
    id: 'news-013',
    region: 'Region XI',
    disasterType: 'Earthquake',
    location: 'Davao City',
    description: 'Magnitude 5.1 earthquake felt in Davao City and nearby provinces. Minor structural damage reported in some buildings. Aftershock monitoring continues.',
    status: 'Monitoring',
    lastUpdated: new Date('2025-01-09T07:45:00'),
    severity: 'Alert Level 1'
  },
  {
    id: 'news-014',
    region: 'Region XII',
    disasterType: 'Landslide',
    location: 'South Cotabato',
    description: 'Landslide incident in mountainous area of South Cotabato blocks major highway. Alternative routes identified. Geological assessment team deployed to affected area.',
    status: 'Active',
    lastUpdated: new Date('2025-01-09T12:30:00'),
    severity: 'Alert Level 2',
    reportLink: '/reports/region12-landslide-014'
  },
  {
    id: 'news-015',
    region: 'Region XIII',
    disasterType: 'Flood',
    location: 'Butuan City, Agusan del Norte',
    description: 'Flooding in several barangays of Butuan City due to overflowing rivers. Evacuation centers activated. Relief goods distribution coordinated with local government units.',
    status: 'Active',
    lastUpdated: new Date('2025-01-09T16:20:00'),
    severity: 'Alert Level 2',
    reportLink: '/reports/region13-flood-015'
  },
  {
    id: 'news-016',
    region: 'CAR',
    disasterType: 'Landslide',
    location: 'Baguio City',
    description: 'Minor landslide incident along mountain highway near Baguio City. Road clearing operations completed. Traffic flow restored to normal. Slope stabilization measures implemented.',
    status: 'Terminated',
    lastUpdated: new Date('2025-01-08T22:00:00'),
    severity: 'Alert Level 1'
  },
  {
    id: 'news-017',
    region: 'ARMM',
    disasterType: 'Armed Conflict',
    location: 'Maguindanao',
    description: 'Displacement of families due to armed conflict in remote areas of Maguindanao. Humanitarian corridor established for safe delivery of assistance. Inter-agency coordination ongoing.',
    status: 'Monitoring',
    lastUpdated: new Date('2025-01-09T13:15:00'),
    severity: 'Alert Level 2'
  },
  {
    id: 'news-018',
    region: 'CARAGA',
    disasterType: 'Typhoon',
    location: 'Surigao del Norte',
    description: 'Typhoon aftermath assessment ongoing in Surigao del Norte. Infrastructure damage evaluation completed. Recovery and rehabilitation programs being implemented.',
    status: 'Monitoring',
    lastUpdated: new Date('2025-01-09T14:45:00'),
    severity: 'Alert Level 1'
  }
];

export const getNewsByRegion = (region: string): NewsItem[] => {
  return regionalNews.filter(news => news.region === region);
};

export const getNewsByStatus = (status: 'Active' | 'Monitoring' | 'Terminated'): NewsItem[] => {
  return regionalNews.filter(news => news.status === status);
};

export const getNewsByDisasterType = (disasterType: string): NewsItem[] => {
  return regionalNews.filter(news => news.disasterType === disasterType);
};

export const getLatestNews = (limit: number = 6): NewsItem[] => {
  return regionalNews
    .sort((a, b) => b.lastUpdated.getTime() - a.lastUpdated.getTime())
    .slice(0, limit);
};

export const getActiveIncidents = (): NewsItem[] => {
  return regionalNews.filter(news => news.status === 'Active');
};