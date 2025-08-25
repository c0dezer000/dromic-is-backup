import { db as prisma } from './db';

export interface SystemActivity {
  id: string;
  message: string;
  color: string;
  timestamp: Date | string;
  user: string;
  userRole: string;
  userProfile: {
    id?: string;
    name: string;
    jobTitle?: string | null;
    division?: string | null;
    imageUrl?: string | null;
    email?: string | null;
  };
  activityDetails: {
    type: string;
    category: string;
    targetTable: string | null;
    targetId: string | null;
    targetName: string | null;
    beforeState: Record<string, unknown> | null;
    afterState: Record<string, unknown> | null;
    changeSummary: string | null;
    status: string | null;
    notes: string | null;
  };
}

export interface Pagination {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export function getActivityColor(activityType: string): string {
  switch (activityType) {
    case 'CREATE': return 'bg-green-100 text-green-800'
    case 'UPDATE': return 'bg-blue-100 text-blue-800'
    case 'DELETE': return 'bg-red-100 text-red-800'
    default: return 'bg-gray-100 text-gray-800'
  }
}

export function formatActivityMessage(activity: Record<string, unknown>, tableName: string): string {
  const actionType = activity.created_at === activity.updated_at ? 'created' : 'updated'
  
  switch (tableName) {
    case 'incident':
      return `Incident ${actionType}: ${activity.disaster_type || 'Unknown disaster'} in ${activity.province || 'Unknown location'}`
    case 'incident_details':
      return `Incident details ${actionType}: ${activity.disaster_type || 'Unknown disaster'} in ${activity.city_municipality || activity.province || 'Unknown location'}`
    case 'assistance_records':
      return `Assistance record ${actionType} for incident`
    case 'evacuation_center_report':
      return `Evacuation center report ${actionType}: ${activity.center_name || 'Unknown center'}`
    case 'incident_team_deployment':
      return `QRT deployment ${actionType}: ${activity.deployment_type || 'Unknown type'} to ${activity.deployment_area || 'Unknown area'}`
    default:
      return `${tableName} record ${actionType}`
  }
}

export function getChangeSummary(beforeState: Record<string, unknown> | null, afterState: Record<string, unknown>): string {
  if (!beforeState) return 'New record created'
  
  const changes: string[] = []
  const keys = Object.keys(afterState)
  
  for (const key of keys) {
    if (beforeState[key] !== afterState[key] && !['updated_at', 'created_at'].includes(key)) {
      changes.push(`${key}: ${beforeState[key]} → ${afterState[key]}`)
    }
  }
  
  return changes.length > 0 ? changes.join(', ') : 'Record updated'
}

export async function getRecentActivities(page: number = 1, limit: number = 10): Promise<{ activities: SystemActivity[]; pagination: Pagination }> {
  try {
    // We'll collect all activities from different tables and then paginate the combined result
    const allActivities: SystemActivity[] = []

    // 1. Get recent incidents
    const incidents = await prisma.incident.findMany({
      take: 50, // Get more records to ensure we have enough after combining
      orderBy: { created_at: 'desc' },
      select: {
        id: true,
        incident_name: true,
        disaster_type: true,
        category: true,
        sub_category: true,
        overall_status: true,
        incident_type: true,
        reported_datetime: true,
        summary: true,
        created_at: true,
        updated_at: true,
        created_by: true,
        account_incident_created_byToaccount: {
          include: {
            profile: true,
            user_level: true
          }
        }
      }
    })

    // Transform incidents to activities
    incidents.forEach(incident => {
      if (incident.created_at) {
        const profile = incident.account_incident_created_byToaccount?.profile
        const userLevel = incident.account_incident_created_byToaccount?.user_level
        
        allActivities.push({
          id: `incident-${incident.id}`,
          message: `New incident reported: ${incident.incident_name || 'Unnamed incident'}`,
          color: 'bg-red-100 text-red-800',
          timestamp: incident.created_at,
          user: profile ? `${profile.firstname || ''} ${profile.lastname || ''}`.trim() || 'Unknown User' : 'System',
          userRole: userLevel?.position || 'User',
          userProfile: {
            id: incident.account_incident_created_byToaccount?.id,
            name: profile ? `${profile.firstname || ''} ${profile.lastname || ''}`.trim() || 'Unknown User' : 'System',
            jobTitle: profile?.job_title,
            division: profile?.division,
            imageUrl: profile?.image_url,
            email: incident.account_incident_created_byToaccount?.email
          },
          activityDetails: {
            type: 'CREATE',
            category: 'INCIDENT',
            targetTable: 'incident',
            targetId: incident.id,
            targetName: incident.incident_name,
            beforeState: null,
            afterState: {
              disaster_type: incident.disaster_type,
              category: incident.category,
              sub_category: incident.sub_category,
              overall_status: incident.overall_status,
              incident_type: incident.incident_type,
              reported_datetime: incident.reported_datetime,
              summary: incident.summary
            },
            changeSummary: `New incident created: ${incident.incident_name || 'Unnamed incident'}`,
            status: incident.overall_status,
            notes: incident.summary
          }
        })
      }
    })

    // 2. Get recent incident details
    const incidentDetails = await prisma.incident_details.findMany({
      take: 50,
      orderBy: { created_at: 'desc' },
      select: {
        id: true,
        region: true,
        province: true,
        city_municipality: true,
        barangay: true,
        affected_families: true,
        affected_individuals: true,
        families_4ps: true,
        created_at: true,
        updated_at: true,
        incident_id: true,
        detail_status: true,
        created_by: true,
        summary: true,
        disaster_type: true,
        category: true,
        sub_category: true,
        sub_incident_name: true,
        reported_datetime: true,
        account_incident_details_created_byToaccount: {
          include: {
            profile: true,
            user_level: true
          }
        }
      }
    })

    incidentDetails.forEach(detail => {
      if (detail.created_at) {
        const profile = detail.account_incident_details_created_byToaccount?.profile
        const userLevel = detail.account_incident_details_created_byToaccount?.user_level
        
        allActivities.push({
          id: `incident-detail-${detail.id}`,
          message: `Incident details updated: ${detail.sub_incident_name || `${detail.city_municipality}, ${detail.province}`}`,
          color: 'bg-orange-100 text-orange-800',
          timestamp: detail.created_at,
          user: profile ? `${profile.firstname || ''} ${profile.lastname || ''}`.trim() || 'Unknown User' : 'System',
          userRole: userLevel?.position || 'User',
          userProfile: {
            id: detail.account_incident_details_created_byToaccount?.id,
            name: profile ? `${profile.firstname || ''} ${profile.lastname || ''}`.trim() || 'Unknown User' : 'System',
            jobTitle: profile?.job_title,
            division: profile?.division,
            imageUrl: profile?.image_url,
            email: detail.account_incident_details_created_byToaccount?.email
          },
          activityDetails: {
            type: 'CREATE',
            category: 'INCIDENT_DETAILS',
            targetTable: 'incident_details',
            targetId: detail.id,
            targetName: detail.sub_incident_name,
            beforeState: null,
            afterState: {
              region: detail.region,
              province: detail.province,
              city_municipality: detail.city_municipality,
              barangay: detail.barangay,
              affected_families: detail.affected_families,
              affected_individuals: detail.affected_individuals,
              disaster_type: detail.disaster_type,
              category: detail.category
            },
            changeSummary: `Incident details added for ${detail.city_municipality}, ${detail.province}`,
            status: detail.detail_status,
            notes: detail.summary
          }
        })
      }
    })

    // 3. Get recent assistance records
    const assistanceRecords = await prisma.assistance_records.findMany({
      take: 50,
      orderBy: { created_at: 'desc' },
      select: {
        cost_assistance_id: true,
        detail_id: true,
        created_at: true,
        updated_at: true,
        created_by: true,
        validated_by: true,
        validated_at: true,
        validation_comments: true,
        validation_thread: true,
        account_assistance_records_created_byToaccount: {
          include: {
            profile: true,
            user_level: true
          }
        },
        incident_details: {
          select: {
            id: true,
            region: true,
            province: true,
            city_municipality: true,
            barangay: true,
            disaster_type: true,
            sub_incident_name: true
          }
        }
      }
    })

    assistanceRecords.forEach(assistance => {
      if (assistance.created_at) {
        const profile = assistance.account_assistance_records_created_byToaccount?.profile
        const userLevel = assistance.account_assistance_records_created_byToaccount?.user_level
        
        allActivities.push({
          id: `assistance-${assistance.cost_assistance_id}`,
          message: `Assistance record created for ${assistance.incident_details?.city_municipality || 'incident'}`,
          color: 'bg-blue-100 text-blue-800',
          timestamp: assistance.created_at,
          user: profile ? `${profile.firstname || ''} ${profile.lastname || ''}`.trim() || 'Unknown User' : 'System',
          userRole: userLevel?.position || 'User',
          userProfile: {
            id: assistance.account_assistance_records_created_byToaccount?.id,
            name: profile ? `${profile.firstname || ''} ${profile.lastname || ''}`.trim() || 'Unknown User' : 'System',
            jobTitle: profile?.job_title,
            division: profile?.division,
            imageUrl: profile?.image_url,
            email: assistance.account_assistance_records_created_byToaccount?.email
          },
          activityDetails: {
            type: 'CREATE',
            category: 'ASSISTANCE',
            targetTable: 'assistance_records',
            targetId: assistance.cost_assistance_id,
            targetName: `Assistance for ${assistance.incident_details?.city_municipality || 'incident'}`,
            beforeState: null,
            afterState: {
              assistance_id: assistance.cost_assistance_id,
              validated_by: assistance.validated_by,
              validated_at: assistance.validated_at,
              validation_comments: assistance.validation_comments
            },
            changeSummary: `New assistance record created`,
            status: assistance.validated_by ? 'validated' : 'pending',
            notes: assistance.validation_comments
          }
        })
      }
    })

    // 4. Get recent evacuation reports
    const evacuationReports = await prisma.evacuation_center_report.findMany({
      take: 50,
      orderBy: { created_at: 'desc' },
      select: {
        evacuation_report_id: true,
        detail_id: true,
        name_of_evacuation_center: true,
        address: true,
        origin_brgy_name: true,
        inside_ec_families_cumulative: true,
        inside_ec_families_now: true,
        inside_ec_persons_cumulative: true,
        inside_ec_persons_now: true,
        outside_ec_families_cumulative: true,
        outside_ec_families_now: true,
        outside_ec_persons_cumulative: true,
        outside_ec_persons_now: true,
        evacuation_center_status: true,
        capacity: true,
        created_at: true,
        updated_at: true,
        created_by: true,
        validated_by: true,
        validated_at: true,
        validation_comments: true,
        account_evacuation_center_report_created_byToaccount: {
          include: {
            profile: true,
            user_level: true
          }
        }
      }
    })

    evacuationReports.forEach(evacuation => {
      if (evacuation.created_at) {
        const profile = evacuation.account_evacuation_center_report_created_byToaccount?.profile
        const userLevel = evacuation.account_evacuation_center_report_created_byToaccount?.user_level
        
        allActivities.push({
          id: `evacuation-${evacuation.evacuation_report_id}`,
          message: `Evacuation center report: ${evacuation.name_of_evacuation_center}`,
          color: 'bg-indigo-100 text-indigo-800',
          timestamp: evacuation.created_at,
          user: profile ? `${profile.firstname || ''} ${profile.lastname || ''}`.trim() || 'Unknown User' : 'System',
          userRole: userLevel?.position || 'User',
          userProfile: {
            id: evacuation.account_evacuation_center_report_created_byToaccount?.id,
            name: profile ? `${profile.firstname || ''} ${profile.lastname || ''}`.trim() || 'Unknown User' : 'System',
            jobTitle: profile?.job_title,
            division: profile?.division,
            imageUrl: profile?.image_url,
            email: evacuation.account_evacuation_center_report_created_byToaccount?.email
          },
          activityDetails: {
            type: 'CREATE',
            category: 'EVACUATION',
            targetTable: 'evacuation_center_report',
            targetId: evacuation.evacuation_report_id,
            targetName: evacuation.name_of_evacuation_center,
            beforeState: null,
            afterState: {
              center_name: evacuation.name_of_evacuation_center,
              address: evacuation.address,
              families_inside_now: evacuation.inside_ec_families_now,
              persons_inside_now: evacuation.inside_ec_persons_now,
              families_outside_now: evacuation.outside_ec_families_now,
              persons_outside_now: evacuation.outside_ec_persons_now,
              capacity: evacuation.capacity,
              evacuation_center_status: evacuation.evacuation_center_status
            },
            changeSummary: `Evacuation center report created for ${evacuation.name_of_evacuation_center}`,
            status: evacuation.evacuation_center_status,
            notes: null
          }
        })
      }
    })

    // 5. Get recent incident team deployments  
    const teamDeployments = await prisma.incident_team_deployment.findMany({
      take: 50,
      orderBy: { created_at: 'desc' },
      select: {
        id: true,
        incident_id: true,
        team_id: true,
        deployment_type: true,
        special_order_number: true,
        special_order_date: true,
        deployment_area: true,
        deployment_status: true,
        priority: true,
        objectives: true,
        mission_description: true,
        target_location: true,
        deployment_location: true,
        length_of_stay: true,
        estimated_arrival: true,
        actual_arrival: true,
        estimated_duration: true,
        actual_duration: true,
        expected_return: true,
        requested_by: true,
        approved_by: true,
        deployed_by: true,
        completed_by: true,
        created_at: true,
        updated_at: true,
        account: {
          include: {
            profile: true,
            user_level: true
          }
        }
      }
    })

    teamDeployments.forEach(deployment => {
      if (deployment.created_at) {
        const profile = deployment.account?.profile
        const userLevel = deployment.account?.user_level
        
        allActivities.push({
          id: `deployment-${deployment.id}`,
          message: `QRT deployment: ${deployment.deployment_area || 'Team deployment'}`,
          color: 'bg-green-100 text-green-800',
          timestamp: deployment.created_at,
          user: profile ? `${profile.firstname || ''} ${profile.lastname || ''}`.trim() || 'Unknown User' : 'System',
          userRole: userLevel?.position || 'User',
          userProfile: {
            id: deployment.account?.id,
            name: profile ? `${profile.firstname || ''} ${profile.lastname || ''}`.trim() || 'Unknown User' : 'System',
            jobTitle: profile?.job_title,
            division: profile?.division,
            imageUrl: profile?.image_url,
            email: deployment.account?.email
          },
          activityDetails: {
            type: 'CREATE',
            category: 'DEPLOYMENT',
            targetTable: 'incident_team_deployment',
            targetId: deployment.id,
            targetName: `Deployment to ${deployment.deployment_area}`,
            beforeState: null,
            afterState: {
              deployment_type: deployment.deployment_type,
              deployment_area: deployment.deployment_area,
              deployment_status: deployment.deployment_status,
              priority: deployment.priority,
              special_order_number: deployment.special_order_number,
              mission_description: deployment.mission_description,
              estimated_arrival: deployment.estimated_arrival
            },
            changeSummary: `QRT team deployed to ${deployment.deployment_area}`,
            status: deployment.deployment_status,
            notes: deployment.mission_description
          }
        })
      }
    })

    // Sort all activities by timestamp (most recent first)
    allActivities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())

    // Apply pagination to the combined results
    const totalItems = allActivities.length
    const totalPages = Math.ceil(totalItems / limit)
    const offset = (page - 1) * limit
    const paginatedActivities = allActivities.slice(offset, offset + limit)

    const pagination: Pagination = {
      currentPage: page,
      totalPages,
      totalItems,
      hasNext: page < totalPages,
      hasPrev: page > 1
    }

    return { activities: paginatedActivities, pagination }
  } catch (error) {
    console.error('Error fetching activities:', error)
    throw new Error('Failed to fetch system activities')
  }
}
