import { db } from '@/lib/db'

export async function getRecentIncidents(limit: number = 5) {
  try {
    // Start with the most basic query possible
    const recentIncidents = await db.incident.findMany({
      take: limit,
      orderBy: {
        created_at: 'desc'
      },
      select: {
        id: true,
        incident_name: true,
        disaster_type: true,
        overall_status: true,
        created_at: true,
        updated_at: true,
        summary: true,
        created_by: true
      }
    })

    // Return simplified incident data
    return recentIncidents.map(incident => ({
      id: incident.id,
      name: incident.incident_name || 'Unnamed Incident',
      type: incident.disaster_type || 'Unknown Type',
      status: incident.overall_status || 'Unknown',
      alertLevel: 'WHITE' as const,
      date: incident.created_at,
      updatedAt: incident.updated_at || incident.created_at,
      location: 'Unknown Location',
      region: 'Unknown Region',
      fieldOfficer: 'Unknown Officer',
      fieldOfficerPosition: 'Field Officer',
      stats: {
        evacuationCenters: 0,
        qrtDeployed: 0,
        affectedFamilies: 0,
        affectedIndividuals: 0,
        damagedHouses: 0,
        partiallyDamaged: 0
      },
      summary: incident.summary || ''
    }))

  } catch (error) {
    console.error('Error fetching recent incidents:', error)
    // Return empty array on error to prevent app crash
    return []
  }
}

export async function getRecentActivities(limit: number = 5) {
  try {
    // Get most recent activity logs
    const activities = await db.activity_log.findMany({
      take: limit,
      orderBy: {
        timestamp: 'desc'
      },
      select: {
        log_id: true,
        activity_type: true,
        target_name: true,
        timestamp: true,
        account_id: true
      }
    })

    return activities.map(activity => {
      let message = ''
      let color = ''
      
      switch(activity.activity_type) {
        case 'incident_created':
          message = `New incident reported: ${activity.target_name || 'Unnamed incident'}`
          color = 'red'
          break
        case 'qrt_deployed':
          message = `QRT deployed to ${activity.target_name || 'an incident'}`
          color = 'green'
          break
        case 'evacuation_updated':
          message = `Evacuation center updated: ${activity.target_name || 'Unknown'}`
          color = 'blue'
          break
        case 'assistance_provided':
          message = `Assistance provided to affected area`
          color = 'indigo'
          break
        default:
          message = `${activity.activity_type?.replace(/_/g, ' ')} - ${activity.target_name || ''}`
          color = 'dromic-blue'
      }
      
      return {
        id: activity.log_id,
        message,
        color,
        timestamp: activity.timestamp,
        user: 'System User',
        userRole: 'System'
      }
    })
  } catch (error) {
    console.error('Error fetching recent activities:', error)
    // Return empty array on error to prevent app crash
    return []
  }
}
