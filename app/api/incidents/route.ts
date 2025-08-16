import { NextRequest } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    console.log('Fetching incidents for user:', session.user.id);

    // Fetch incidents
    const incidents = await db.incident.findMany({
      where: {
        // created_by: session.user.id,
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

    // Get incident details for all incidents
    const incidentIds = incidents.map((incident: any) => incident.id);
    const incidentDetails = await db.incident_details.findMany({
      where: {
        incident_id: {
          in: incidentIds
        }
      }
    });

    // Aggregate affected families and individuals per incident
    const incidentDetailsByIncident = incidentDetails.reduce((acc: Record<string, any[]>, detail: any) => {
      if (!acc[detail.incident_id]) acc[detail.incident_id] = [];
      acc[detail.incident_id].push(detail);
      return acc;
    }, {} as Record<string, any[]>);

    const incidentsWithTotals = incidents.map((incident: any) => {
      const details = incidentDetailsByIncident[incident.id] || [];
      const total_affected_families = details.reduce((sum: number, d: any) => sum + (d.affected_families || 0), 0);
      const total_affected_individuals = details.reduce((sum: number, d: any) => sum + (d.affected_individuals || 0), 0);

      // Location normalization
      function normalizeLocation(loc: any) {
        if (!loc) return '';
        if (typeof loc === 'string') return loc;
        if (Array.isArray(loc)) return loc[0]?.name || '';
        if (typeof loc === 'object' && 'name' in loc) return loc.name;
        return JSON.stringify(loc);
      }

      // Created by mapping
      const createdBy = incident.account_incident_created_byToaccount;
      const created_by_name = createdBy?.profile
        ? `${createdBy.profile.firstname} ${createdBy.profile.lastname}`.trim()
        : createdBy?.username || createdBy?.email || 'Unknown';
      const created_by_office = createdBy?.user_level?.position || 'Unknown';

      return {
        ...incident,
        total_affected_families,
        total_affected_individuals,
        region: normalizeLocation(incident.region),
        province: normalizeLocation(incident.province),
        city_municipality: normalizeLocation(incident.city_municipality),
        barangay: normalizeLocation(incident.barangay),
        created_by_name,
        created_by_office,
      };
    });

    console.log(`Returning incidents with totals: ${incidentsWithTotals.length}`);
    return Response.json(incidentsWithTotals);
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
    console.log('Incident submission data:', body);

    // Parse optional date_of_occurrence from client; allow future dates
    let dateOfOccurrence: Date | null = null;
    if (body.date_of_occurrence) {
      const parsed = new Date(body.date_of_occurrence);
      if (!isNaN(parsed.getTime())) {
        dateOfOccurrence = parsed;
      } else {
        console.warn('Invalid date_of_occurrence provided, falling back to now');
      }
    }

    const now = new Date();
    const reportedDate = dateOfOccurrence || now;

    // Create new incident first
    const incidentId = crypto.randomUUID();
    const incident = await db.incident.create({
      data: {
        id: incidentId,
        incident_name: body.incident_name || 'New Incident',
        disaster_type: body.disaster_type || 'Other',
        category: body.category || 'Natural Disaster',
        overall_status: body.detail_status || 'Draft',
        reported_datetime: reportedDate,
        summary: body.summary || '',
        created_by: session.user.id,
        created_at: now,
        // Prefer human-readable names when available (sent as region_name, province_name, etc.)
        region: body.region ? { 
          code: body.region,
          name: body.region_name || body.region
        } : undefined,
      }
    });

    // Create corresponding incident_details record with the actual data
    const incidentDetail = await db.incident_details.create({
      data: {
        id: crypto.randomUUID(),
        incident_id: incidentId,
        // Store human-readable names where provided, else fall back to codes
        region: body.region_name || body.region || null,
        province: body.province_name || body.province || null,
        city_municipality: body.city_name || body.city || null,
        barangay: body.barangay_name || body.barangay || null,
        affected_families: body.affected_families || 0,
        affected_individuals: body.affected_individuals || 0,
        families_4ps: body.families_4ps || 0,
        disaster_type: body.disaster_type || 'Other',
        category: body.category || 'Natural Disaster',
        sub_category: body.subcategory || null,
        sub_incident_name: body.incident_name || null,
        detail_status: body.detail_status || 'Draft',
        summary: body.summary || '',
        reported_datetime: reportedDate,
        created_by: session.user.id,
        created_at: now,
        updated_at: now,
      }
    });

    // Create damaged houses assessment if data is provided
    if (body.partially_damaged || body.totally_damaged) {
      await db.incident_damaged_houses_assessment.create({
        data: {
          id: crypto.randomUUID(),
          incident_details_id: incidentDetail.id,
          partially_damaged: body.partially_damaged || 0,
          totally_damaged: body.totally_damaged || 0,
          created_at: now,
          updated_at: now,
        }
      });
    }

    console.log('Incident and incident details created successfully:', { incident, incidentDetail });
    return Response.json({ incident, incidentDetail }, { status: 201 });
  } catch (error) {
    console.error('Incident creation error:', error);
    return Response.json({ 
      error: 'Internal server error', 
      details: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const incidentId = searchParams.get('id');

    if (!incidentId) {
      return Response.json({ error: 'Incident ID is required' }, { status: 400 });
    }

    console.log('Deleting incident:', incidentId);

    // First, delete all related incident details and their dependencies
    const incidentDetails = await db.incident_details.findMany({
      where: { incident_id: incidentId }
    });

    for (const detail of incidentDetails) {
      // Delete assistance records and their items
      const assistanceRecords = await db.assistance_records.findMany({
        where: { detail_id: detail.id }
      });

      for (const record of assistanceRecords) {
        await db.assistance_items.deleteMany({
          where: { cost_assistance_id: record.cost_assistance_id }
        });
      }

      await db.assistance_records.deleteMany({
        where: { detail_id: detail.id }
      });

      // Delete evacuation center reports and their dependencies
      const evacuationReports = await db.evacuation_center_report.findMany({
        where: { detail_id: detail.id }
      });

      for (const report of evacuationReports) {
        await db.evacuation_center_contacts.deleteMany({
          where: { evacuation_report_id: report.evacuation_report_id }
        });
        await db.evacuation_center_facilities.deleteMany({
          where: { evacuation_report_id: report.evacuation_report_id }
        });
        await db.evacuation_center_media.deleteMany({
          where: { evacuation_report_id: report.evacuation_report_id }
        });
        await db.evacuee_demographics.deleteMany({
          where: { evacuation_report_id: report.evacuation_report_id }
        });
        await db.evacuee_sectoral_group.deleteMany({
          where: { evacuation_report_id: report.evacuation_report_id }
        });
      }

      await db.evacuation_center_report.deleteMany({
        where: { detail_id: detail.id }
      });

      // Delete damaged houses assessments
      await db.incident_damaged_houses_assessment.deleteMany({
        where: { incident_details_id: detail.id }
      });

      // Delete incident details media
      await db.incident_details_media.deleteMany({
        where: { incident_details_id: detail.id }
      });
    }

    // Delete incident details
    await db.incident_details.deleteMany({
      where: { incident_id: incidentId }
    });

    // Delete QRT assignments related to this incident
    await db.qrt_assignment.deleteMany({
      where: { incident_id: incidentId }
    });

    // Finally, delete the incident itself
    const deletedIncident = await db.incident.delete({
      where: { id: incidentId }
    });

    console.log('Incident deleted successfully:', deletedIncident);
    return Response.json({ message: 'Incident deleted successfully' }, { status: 200 });
  } catch (error) {
    console.error('Incident deletion error:', error);
    return Response.json({ 
      error: 'Internal server error', 
      details: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 });
  }
}
