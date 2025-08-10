import { NextRequest } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch incidents for user's jurisdiction
    const incidents = await db.incident.findMany({
      where: {
        // Example: filter by user's region/province/city if needed
        // region: session.user.profile?.region,
        // province: session.user.profile?.province,
        // city: session.user.profile?.city,
      },
      include: {
        account_incident_created_byToaccount: {
          include: {
            profile: true,
            user_level: true
          }
        }
      },
      orderBy: { reported_datetime: 'desc' },
    });

    // Transform data to ensure consistent structure
    const transformedIncidents = incidents.map(incident => ({
      id: incident.id,
      incident_name: incident.incident_name || 'Unknown Incident',
      disaster_type: incident.disaster_type || 'Unknown',
      category: incident.category || 'Unknown',
      overall_status: incident.overall_status || 'Unknown',
      reported_datetime: incident.reported_datetime?.toISOString() || new Date().toISOString(),
      region: incident.region ? JSON.stringify(incident.region) : 'Unknown',
      created_by_name: incident.account_incident_created_byToaccount?.profile?.firstname 
        ? `${incident.account_incident_created_byToaccount.profile.firstname} ${incident.account_incident_created_byToaccount.profile.lastname || ''}`.trim()
        : 'Unknown',
      created_by_office: incident.account_incident_created_byToaccount?.user_level?.position || 'Unknown',
      total_affected_families: 0, // These would come from incident_details aggregation
      total_affected_individuals: 0,
      total_details: 0,
      validated_details: 0,
      pending_details: 0,
    }));

    return Response.json(transformedIncidents);
  } catch (error) {
    console.error('Incidents fetch error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    
    // Create new incident
    const incident = await db.incident.create({
      data: {
        id: crypto.randomUUID(),
        incident_name: body.incident_name || 'New Incident',
        disaster_type: body.disaster_type || 'Other',
        category: body.category || 'Natural Disaster',
        overall_status: body.detail_status || 'Draft',
        reported_datetime: new Date(),
        summary: body.summary || '',
        created_by: session.user.id,
        created_at: new Date(),
        region: body.region ? { name: body.region } : undefined,
      }
    });

    return Response.json(incident, { status: 201 });
  } catch (error) {
    console.error('Incident creation error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}
