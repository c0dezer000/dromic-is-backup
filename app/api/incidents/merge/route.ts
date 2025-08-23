import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { getRegionFullName } from '@/lib/constants/regions';

// Helper to build region object consistent with other incident APIs
function buildRegionObject(region?: string, region_name?: string) {
  const key = region || region_name;
  if (!key) return undefined;
  const full = getRegionFullName(key as any);
  if (full && full !== key) return { name: `${key} (${full})` };
  return { name: key };
}

/**
 * POST /api/incidents/merge
 * 
 * FO users can create a parent incident and merge multiple LGU-filed incidents into it.
 * 
 * Body:
 * {
 *   parentIncident: { incident_name, disaster_type, category, ... },
 *   incidentIds: [string[]], // IDs of LGU incidents to merge
 *   mergeNotes?: string
 * }
 */
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Verify user is FO
    const position = (session.user?.userLevel?.position || '').toString().toLowerCase();
    const isFO = position === 'fo' || position.includes('field') || position.includes('fo');
    
    if (!isFO) {
      return NextResponse.json({ error: 'Only Field Office users can merge incidents' }, { status: 403 });
    }

    const body = await request.json();
    const { parentIncident, incidentIds, mergeNotes } = body;

    if (!parentIncident || !incidentIds || !Array.isArray(incidentIds) || incidentIds.length === 0) {
      return NextResponse.json({ 
        error: 'parentIncident and incidentIds array are required' 
      }, { status: 400 });
    }

    const now = new Date();
    const userId = session.user.id;

    // Validate that incidents to merge exist and are not already merged
    const incidentsToMerge = await db.incident.findMany({
      where: {
        id: { in: incidentIds },
        is_merged: { not: true }, // Only merge non-merged incidents
      },
      include: {
        account_incident_created_byToaccount: {
          include: { profile: true, user_level: true }
        }
      }
    });

    if (incidentsToMerge.length !== incidentIds.length) {
      return NextResponse.json({ 
        error: 'Some incidents not found or already merged' 
      }, { status: 400 });
    }

    // Verify FO user has permission to merge incidents in this region
    let foProfile: any = null;
    if (session.user.profileId) {
      foProfile = await db.profile.findUnique({ where: { id: session.user.profileId } });
    } else if ((session.user as any).profile) {
      foProfile = (session.user as any).profile;
    }

    if (!foProfile?.region) {
      return NextResponse.json({ 
        error: 'FO user profile missing region information' 
      }, { status: 400 });
    }

    // Check if incidents are in FO's region
    const foRegion = foProfile.region;
    const normalize = (s: any) => (s || '').toString().toLowerCase().replace(/[^a-z0-9]/g, '');
    const foRegionNorm = normalize(foRegion);

    for (const incident of incidentsToMerge) {
      const incidentRegion = incident.region;
      const incidentRegionName = typeof incidentRegion === 'string'
        ? incidentRegion
        : (incidentRegion && typeof incidentRegion === 'object' && 'name' in incidentRegion ? (incidentRegion as any).name : '');
      
      if (!normalize(incidentRegionName).includes(foRegionNorm) && 
          !foRegionNorm.includes(normalize(incidentRegionName))) {
        return NextResponse.json({ 
          error: `Incident ${incident.incident_name} is not in your region` 
        }, { status: 403 });
      }
    }

    // Create parent incident and merge in a transaction
    const result = await db.$transaction(async (tx: any) => {
      // 1. Create parent incident
      const parentId = crypto.randomUUID();
      const parent = await tx.incident.create({
        data: {
          id: parentId,
          incident_name: parentIncident.incident_name || 'Merged Incident',
          disaster_type: parentIncident.disaster_type || 'Other',
          category: parentIncident.category || 'Natural Disaster',
          sub_category: parentIncident.subcategory || null,
          report_type: parentIncident.report_type || 'INITIAL',
          overall_status: 'Active',
          reported_datetime: parentIncident.reported_datetime 
            ? new Date(parentIncident.reported_datetime) 
            : now,
          summary: parentIncident.summary || `Merged incident created from ${incidentIds.length} LGU incidents`,
          created_by: userId,
          created_at: now,
          updated_at: now,
          region: buildRegionObject(parentIncident.region || foProfile.region, 
                                   parentIncident.region_name),
          incident_status: 'Merged Parent',
        }
      });

      // 2. Mark child incidents as merged
      for (const incident of incidentsToMerge) {
        await tx.incident.update({
          where: { id: incident.id },
          data: {
            merged_into: parentId,
            is_merged: true,
            merged_by: userId,
            merged_at: now,
            merge_notes: mergeNotes || `Merged into parent incident: ${parent.incident_name}`,
            // Do not set original_incident_id on the incident row; details carry original_incident_id
            updated_at: now,
          }
        });

        // 3. Move incident details to parent incident
        await tx.incident_details.updateMany({
          where: { incident_id: incident.id },
          data: {
            merged_into: parentId,
            is_merged: true,
            merged_by: userId,
            merged_at: now,
            merge_notes: mergeNotes || `Details merged from incident: ${incident.incident_name}`,
            original_incident_id: incident.id,
            // Persist the LGU's original incident name on the moved detail so FO can always show it
            sub_incident_name: incident.incident_name || null,
            incident_id: parentId, // Point details to parent incident
            updated_at: now,
          }
        });
      }

      // 4. Recalculate aggregates for parent incident
      const detailsAgg = await tx.incident_details.aggregate({
        where: { incident_id: parentId },
        _sum: {
          affected_families: true,
          affected_individuals: true,
          families_4ps: true,
        },
        _count: { id: true },
      });

      // Get damaged houses totals from assessment table
      const detailRows = await tx.incident_details.findMany({
        where: { incident_id: parentId },
        select: { id: true }
      });
      const detailIds = detailRows.map((r: any) => r.id);
      
      const dhaAgg = detailIds.length > 0
        ? await tx.incident_damaged_houses_assessment.aggregate({
            where: { incident_details_id: { in: detailIds } },
            _sum: { partially_damaged: true, totally_damaged: true },
          })
        : { _sum: { partially_damaged: 0, totally_damaged: 0 } };

      // Persist aggregated totals on the parent so reports/readers see correct numbers
      await tx.incident.update({
        where: { id: parentId },
        data: {
          updated_at: now,
          // Use nested relation connect for last-modified account to match Prisma schema
          account_incident_last_modified_byToaccount: {
            connect: { id: userId }
          },
          last_modified_at: now,
          // Persist sums using actual model field names
          total_affected_families: detailsAgg._sum.affected_families || 0,
          total_affected_individuals: detailsAgg._sum.affected_individuals || 0,
          // total_details_count does not exist on the model; omit it
          total_partially_damaged: dhaAgg._sum.partially_damaged || 0,
          total_totally_damaged: dhaAgg._sum.totally_damaged || 0,
        }
      });

      return {
        parentIncident: parent,
        mergedIncidents: incidentsToMerge.map((i: any) => i.id),
        detailsCount: detailsAgg._count.id,
        totalAffectedFamilies: detailsAgg._sum.affected_families || 0,
        totalAffectedIndividuals: detailsAgg._sum.affected_individuals || 0,
      };
    });

    console.log('Incidents merged successfully:', result);
    return NextResponse.json({
      success: true,
      ...result
    }, { status: 201 });

  } catch (error) {
    console.error('Incident merge error:', error);
    if (error && typeof error === 'object' && 'code' in error && error.code === 'P1001') {
      return NextResponse.json({ error: 'Database unavailable. Please try again later.' }, { status: 503 });
    }
    return NextResponse.json({ 
      error: 'Internal server error', 
      details: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 });
  }
}

/**
 * DELETE /api/incidents/merge?incidentId=xxx
 * 
 * Unmerge an incident (restore it to standalone status)
 */
export async function DELETE(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Verify user is FO
    const position = (session.user?.userLevel?.position || '').toString().toLowerCase();
    const isFO = position === 'fo' || position.includes('field') || position.includes('fo');
    
    if (!isFO) {
      return NextResponse.json({ error: 'Only Field Office users can unmerge incidents' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const incidentId = searchParams.get('incidentId');

    if (!incidentId) {
      return NextResponse.json({ error: 'incidentId is required' }, { status: 400 });
    }

    const now = new Date();
    const userId = session.user.id;

    // Verify incident exists and is merged
    const incident = await db.incident.findUnique({
      where: { id: incidentId },
      include: {
        merged_incidents: true // Get child incidents if this is a parent
      }
    });

    if (!incident) {
      return NextResponse.json({ error: 'Incident not found' }, { status: 404 });
    }

    const result = await db.$transaction(async (tx: any) => {
      if (incident.is_merged && incident.merged_into) {
        // This is a child incident - unmerge it from parent
        const originalIncidentId = incident.original_incident_id || incident.id;
        
        // Restore incident to standalone status
        await tx.incident.update({
          where: { id: incidentId },
          data: {
            merged_into: null,
            is_merged: false,
            merged_by: null,
            merged_at: null,
            merge_notes: null,
            updated_at: now,
            last_modified_by: userId,
            last_modified_at: now,
          }
        });

        // Restore incident details to this incident
        const detailsToRestore = await tx.incident_details.findMany({
          where: { 
            original_incident_id: originalIncidentId,
            is_merged: true 
          }
        });

        for (const detail of detailsToRestore) {
          await tx.incident_details.update({
            where: { id: detail.id },
            data: {
              incident_id: incidentId,
              merged_into: null,
              is_merged: false,
              merged_by: null,
              merged_at: null,
              merge_notes: null,
              updated_at: now,
            }
          });
        }

        return {
          action: 'unmerged_child',
          incidentId,
          restoredDetailsCount: detailsToRestore.length
        };

      } else if (incident.merged_incidents && incident.merged_incidents.length > 0) {
        // This is a parent incident - unmerge all children
        for (const childIncident of incident.merged_incidents) {
          await tx.incident.update({
            where: { id: childIncident.id },
            data: {
              merged_into: null,
              is_merged: false,
              merged_by: null,
              merged_at: null,
              merge_notes: null,
              updated_at: now,
            }
          });

          // Restore details to child incidents
          await tx.incident_details.updateMany({
            where: { 
              original_incident_id: childIncident.id,
              is_merged: true 
            },
            data: {
              incident_id: childIncident.id,
              merged_into: null,
              is_merged: false,
              merged_by: null,
              merged_at: null,
              merge_notes: null,
              updated_at: now,
            }
          });
        }

        // Delete the parent incident since it was just a container
        await tx.incident.delete({
          where: { id: incidentId }
        });

        return {
          action: 'unmerged_parent',
          parentIncidentId: incidentId,
          restoredIncidents: incident.merged_incidents.map((i: any) => i.id)
        };

      } else {
        return NextResponse.json({ error: 'Incident is not merged' }, { status: 400 });
      }
    });

    console.log('Incident unmerged successfully:', result);
    return NextResponse.json({
      success: true,
      ...result
    });

  } catch (error) {
    console.error('Incident unmerge error:', error);
    if (error && typeof error === 'object' && 'code' in error && error.code === 'P1001') {
      return NextResponse.json({ error: 'Database unavailable. Please try again later.' }, { status: 503 });
    }
    return NextResponse.json({ 
      error: 'Internal server error', 
      details: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 });
  }
}
