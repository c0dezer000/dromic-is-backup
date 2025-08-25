import { db } from './db';

export async function getSystemStats() {
  const [
    totalIncidents,
    activeIncidents,
    totalUsers,
    qrtMembers,
    evacuationCenters,
    assistanceRecords,
  ] = await Promise.all([
    db.incident.count(),
    db.incident.count({
      where: { incident_status: { in: ['Active', 'Ongoing'] } }, // Assuming 'Active' or 'Ongoing' status
    }),
    db.account.count(),
    db.profile.count({
      where: { QRT: true },
    }),
    db.evacuation_center_report.count(),
    db.assistance_records.count(),
  ]);

  return {
    totalIncidents,
    activeIncidents,
    totalUsers,
    qrtMembers,
    evacuationCenters,
    assistanceRecords,
  };
}