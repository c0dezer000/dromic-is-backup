import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { getRegionFullName } from '@/lib/constants/regions';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.log('Fetching incidents for user:', session.user.id);

  // Determine user role and simple flags
  const position = (session.user?.userLevel?.position || '').toString().toLowerCase();
  const isLGU = position === 'lgu' || position.includes('lgu') || position.includes('local');
  const isFO = position === 'fo' || position.includes('field') || position.includes('fo');

  // For role-specific filtering we will resolve jurisdiction candidates from profile/session
  // and try matching strategies against incident_details to find incident IDs in-scope.
  let incidents: any[] = [];
  if (isLGU) {
      // Resolve profile either from session.profileId or session.user.profile if present
      let profile: any = null;
      if (session.user.profileId) {
        profile = await db.profile.findUnique({ where: { id: session.user.profileId } });
      } else if ((session.user as any).profile) {
        profile = (session.user as any).profile;
      }

      if (!profile) {
        console.warn('LGU user missing profile information in session; returning empty list.');
        return NextResponse.json([]);
      }

      // Collect candidate jurisdiction strings from multiple possible fields
      const candidates = [
        profile.city,
        profile.city_name,
        profile.municipality,
        profile.municipality_name,
        profile.city_municipality,
        (session.user as any)?.office?.municipality,
        (session.user as any)?.office?.city_municipality,
      ].filter(Boolean).map((s: any) => (s || '').toString().trim());

      const normalize = (s: any) => (s || '').toString().toLowerCase().replace(/[^a-z0-9]/g, '');

      let matchingDetails: any[] = [];

      // Try direct DB matches for all candidates in a single query (reduces DB roundtrips and pool usage)
      if (candidates.length > 0) {
        try {
          const candLimit = candidates.slice(0, 10); // avoid gigantic OR lists
          const orConditions: any[] = candLimit.flatMap((cand) => [
            { city_municipality: { equals: cand, mode: 'insensitive' } },
            { city_municipality: { contains: cand, mode: 'insensitive' } },
          ]);

          console.log(`Trying municipality candidates (batch): ${JSON.stringify(candLimit)}`);
          matchingDetails = await db.incident_details.findMany({
            where: { OR: orConditions as any },
            select: { incident_id: true, city_municipality: true, province: true },
            take: 2000,
          });
          console.log(`Found ${matchingDetails.length} direct matches for candidates batch`);
        } catch (err) {
          console.error('Error while querying incident_details for municipality candidates:', err);
          // Fallthrough to fuzzy/province/global attempts below
        }
      }

      // Province-scoped fuzzy fallback
      if (matchingDetails.length === 0) {
        const provinceVal = profile.province || (profile as any).province_name || null;
        if (provinceVal && candidates.length > 0) {
          console.log(`No direct municipality matches; trying province-scoped fuzzy match using province='${provinceVal}'`);
          const candidateDetails = await db.incident_details.findMany({
            where: { province: { equals: provinceVal.toString(), mode: 'insensitive' } },
            select: { incident_id: true, city_municipality: true, province: true },
            take: 2000,
          });

          const candNorms = candidates.map(normalize);
          const matched = candidateDetails.filter((d: any) => {
            const cmNorm = normalize(d.city_municipality);
            return candNorms.some((cn: string) => cn === cmNorm || cmNorm.includes(cn) || cn.includes(cmNorm));
          });

          if (matched.length > 0) {
            matchingDetails = matched;
            console.log(`Province-scoped fuzzy match found ${matched.length} detail rows`);
          } else {
            console.log('Province-scoped fuzzy match found 0 rows');
          }
        } else {
          console.log('No province available or no jurisdiction candidates for fuzzy fallback');
        }
      }

      // Global fallback: if still nothing, scan a bounded set of incident_details and normalize
      if (matchingDetails.length === 0) {
        console.log('No matches after province-scoped attempt — trying global normalized scan (bounded)');
        let allCandidates: any[] = []
        try {
          allCandidates = await db.incident_details.findMany({
            select: { incident_id: true, city_municipality: true, province: true },
            take: 2000, // reduce scan size to avoid long-held connections
          });
        } catch (err) {
          console.error('Error during global normalized scan for incident_details:', err);
        }

        const candNorms = candidates.map(normalize);
        const matchedGlobal = allCandidates.filter((d: any) => {
          const cmNorm = normalize(d.city_municipality);
          return candNorms.some((cn: string) => cn === cmNorm || cmNorm.includes(cn) || cn.includes(cmNorm));
        });

        if (matchedGlobal.length > 0) {
          matchingDetails = matchedGlobal;
          console.log(`Global normalized scan found ${matchedGlobal.length} detail rows`);
        } else {
          console.log('Global normalized scan found 0 rows');
        }
      }

      const incidentIds = matchingDetails.map((d: any) => d.incident_id).filter(Boolean);

      // Option A: LGU users should only see incidents they created.
      // To avoid accidentally returning FO parent incidents when incident_details matching
      // yields parent IDs (details are moved to parent during merge), always return
      // incidents where created_by equals the current LGU user. This ensures LGU users
      // still see and can edit their original reports (including ones marked merged).
  incidents = await db.incident.findMany({
        where: { created_by: session.user.id },
        include: {
          account_incident_created_byToaccount: {
            include: {
              profile: true,
              user_level: true
            }
          },
          // Keep merge relationships for dashboard (but LGU only sees their own incidents)
          merged_incidents: true,
          parent_incident: {
            select: {
              id: true,
              incident_name: true,
            }
          },
          account_incident_merged_byToaccount: {
            select: {
              id: true,
              username: true,
              profile: {
                select: {
                  firstname: true,
                  lastname: true,
                }
              }
            }
          }
        },
        orderBy: { reported_datetime: 'desc' },
      });
  // LGU users must see their own (possibly merged) child incidents; other roles should not receive merged child
  // incidents in the global lists to avoid duplicate counting between parent and child records.
  // We'll remove merged children from non-LGU responses below (after all branches resolve).
    } else if (isFO) {
      // Field Office users: restrict incidents to those within the FO region
      // Resolve profile region from session or embedded profile
      let profile: any = null;
      if (session.user.profileId) {
        profile = await db.profile.findUnique({ where: { id: session.user.profileId } });
      } else if ((session.user as any).profile) {
        profile = (session.user as any).profile;
      }

      if (!profile) {
        console.warn('FO user missing profile information in session; returning empty list.');
        return NextResponse.json([]);
      }

      // Candidate region strings to match against incident_details.region (stored as formatted name string)
      const candidates = [
        profile.region,
        profile.region_name,
        profile.region?.toString?.(),
        profile.region_name?.toString?.(),
      ].filter(Boolean).map((s: any) => (s || '').toString().trim());

      if (candidates.length === 0) {
        console.log('FO user has no region candidates; returning empty list');
        return NextResponse.json([]);
      }

      // Try direct DB matches per candidate on incident_details.region
      let matchingDetails: any[] = [];
      // Aggregate FO region candidates in a single query to reduce DB load
      if (candidates.length > 0) {
        try {
          const candLimit = candidates.slice(0, 10);
          const orConditions = candLimit.flatMap((cand) => [
            { region: { equals: cand, mode: 'insensitive' } },
            { region: { contains: cand, mode: 'insensitive' } },
          ]);
          console.log(`Trying FO region candidates (batch): ${JSON.stringify(candLimit)}`);
          matchingDetails = await db.incident_details.findMany({
            where: { OR: orConditions as any },
            select: { incident_id: true, region: true },
            take: 5000,
          });
          console.log(`Found ${matchingDetails.length} direct region matches for FO candidates batch`);
        } catch (err) {
          console.error('Error while querying incident_details for FO region candidates:', err);
          // Fallthrough to global normalized scan below
        }
      }

      // Global fallback: bounded normalized scan
      if (matchingDetails.length === 0) {
        console.log('No direct FO region matches — trying global normalized scan (bounded)');
        let allCandidates: any[] = []
        try {
          allCandidates = await db.incident_details.findMany({
            select: { incident_id: true, region: true },
            take: 2000,
          });
        } catch (err) {
          console.error('Error during global normalized scan for FO region incident_details:', err);
        }
        const normalize = (s: any) => (s || '').toString().toLowerCase().replace(/[^a-z0-9]/g, '');
        const candNorms = candidates.map(normalize);
        const matchedGlobal = allCandidates.filter((d: any) => {
          const rNorm = normalize(d.region || '');
          return candNorms.some((cn: string) => cn === rNorm || rNorm.includes(cn) || cn.includes(rNorm));
        });
        if (matchedGlobal.length > 0) {
          matchingDetails = matchedGlobal;
          console.log(`Global normalized scan found ${matchedGlobal.length} detail rows for FO region`);
        } else {
          console.log('Global normalized scan found 0 rows for FO region');
        }
      }

      const incidentIds = matchingDetails.map((d: any) => d.incident_id).filter(Boolean);
      if (incidentIds.length === 0) {
        console.log(`No incidents found for FO region candidates: ${JSON.stringify(candidates)}`);
        return NextResponse.json([]);
      }

      incidents = await db.incident.findMany({
        where: { id: { in: incidentIds } },
        include: {
          account_incident_created_byToaccount: {
            include: {
              profile: true,
              user_level: true
            }
          },
          // Include merge relationships for FO dashboard
          merged_incidents: true,
          parent_incident: {
            select: {
              id: true,
              incident_name: true,
            }
          },
          account_incident_merged_byToaccount: {
            select: {
              id: true,
              username: true,
              profile: {
                select: {
                  firstname: true,
                  lastname: true,
                }
              }
            }
          }
        },
        orderBy: { reported_datetime: 'desc' },
      });
    } else {
      // Non-LGU/FO: fetch all incidents
      incidents = await db.incident.findMany({
        where: {},
        include: {
          account_incident_created_byToaccount: {
            include: {
              profile: true,
              user_level: true
            }
          },
          // Include merge relationships for all users
          merged_incidents: true,
          parent_incident: {
            select: {
              id: true,
              incident_name: true,
            }
          },
          account_incident_merged_byToaccount: {
            select: {
              id: true,
              username: true,
              profile: {
                select: {
                  firstname: true,
                  lastname: true,
                }
              }
            }
          }
        },
        orderBy: { reported_datetime: 'desc' },
      });
    }
    // If the requestor is not an LGU user, remove merged child incidents from the result set so that
    // aggregated dashboards and reports don't double-count the same moved detail rows (which are
    // stored under the parent incident after merging).
    if (!isLGU) {
      incidents = incidents.filter((inc: any) => !inc.merged_into);
    }

  // Get incident details for all incidents
    const incidentIds = incidents.map((incident: any) => incident.id);
    // Fetch incident details including damaged houses assessments so the UI can autopopulate those fields
    // Fetch details that belong to the incident OR were originally created for the incident
    const incidentDetails = await db.incident_details.findMany({
      where: {
        OR: [
          { incident_id: { in: incidentIds } },
          { original_incident_id: { in: incidentIds } }
        ]
      },
      include: {
        incident_damaged_houses_assessment: true,
      }
    });

    // Attach original incident name to each detail so front-end can show which LGU report it came from.
    // Prefer persisted `sub_incident_name` on the detail (set at merge time). Fall back to a batch lookup
    // of original incident rows by original_incident_id to handle older data that wasn't persisted.
    const originalIds = Array.from(new Set(incidentDetails.map((d: any) => d.original_incident_id).filter(Boolean)));
    let originalNameMap: Record<string, string> = {};
    if (originalIds.length > 0) {
      const originals = await db.incident.findMany({ where: { id: { in: originalIds } }, select: { id: true, incident_name: true } });
      originalNameMap = originals.reduce((m: Record<string, string>, o: any) => { m[o.id] = o.incident_name || ''; return m }, {});
    }

    // Aggregate affected families and individuals per incident
    // Map details to incidents. For moved details (incident now points to parent but original_incident_id set),
    // include them under the original incident id so LGU child incidents keep their original totals.
    // attach original_incident_name onto each detail
    const incidentDetailsEnriched = incidentDetails.map((d: any) => {
      const persisted = d.sub_incident_name || d.subincident_name || null
      const lookedUp = d.original_incident_id ? (originalNameMap[d.original_incident_id] || null) : null
      return { ...d, original_incident_name: persisted || lookedUp }
    });
  // Build a computed fallback block for each incident so UI can show location/summary/totals
  // even when details were moved during merging. For each incident, compute its details by filtering
  // the enriched details array for rows that either currently belong to the incident (incident_id)
  // or were originally created for it (original_incident_id). This avoids adding the same detail to
  // multiple incident buckets and prevents double-counting in aggregate views.
  const incidentsWithTotals = incidents.map((incident: any) => {
  const details = incidentDetailsEnriched.filter((d: any) => d.incident_id === incident.id || d.original_incident_id === incident.id).map((d: any) => {
        // Merge damaged houses assessment (if any) onto the detail object for easier UI consumption
        const copy = { ...d };
        const dha = (d.incident_damaged_houses_assessment && d.incident_damaged_houses_assessment[0]) || null;
        if (dha) {
          copy.partially_damaged = dha.partially_damaged || 0;
          copy.totally_damaged = dha.totally_damaged || 0;
        } else {
          // fallbacks if stored directly on detail (for backward compatibility)
          copy.partially_damaged = d.partially_damaged || 0;
          copy.totally_damaged = d.totally_damaged || 0;
        }
        // ensure families_4ps is present
        copy.families_4ps = d.families_4ps || 0;
        return copy;
      });
      // Filter out empty details (require barangay or other meaningful content)
      const isBlank = (v: any) => v == null || String(v).trim() === '';
      const nonEmptyDetails = details.filter((det: any) => {
        const missingBarangay = isBlank(det.barangay);
        const zeroNums = Number(det.affected_families || 0) === 0
          && Number(det.affected_individuals || 0) === 0
          && Number(det.families_4ps || 0) === 0
          && Number(det.partially_damaged || 0) === 0
          && Number(det.totally_damaged || 0) === 0;
        const noSummary = isBlank(det.summary);
        return !(missingBarangay && zeroNums && noSummary);
      });
      const total_affected_families = nonEmptyDetails.reduce((sum: number, d: any) => sum + (d.affected_families || 0), 0);
      const total_affected_individuals = nonEmptyDetails.reduce((sum: number, d: any) => sum + (d.affected_individuals || 0), 0);

      // Compute fallback location and summary from the first non-empty detail belonging to this incident
      const fallbackDetail = nonEmptyDetails.find((d: any) => d.original_incident_id === incident.id) || nonEmptyDetails[0] || null;
      const fallbackLocation = fallbackDetail ? {
        region: fallbackDetail.region || null,
        province: fallbackDetail.province || null,
        city_municipality: fallbackDetail.city_municipality || null,
        barangay: fallbackDetail.barangay || null,
      } : null;
      const fallbackSummary = fallbackDetail?.summary ?? incident.summary ?? null;

      // Location normalization
      function normalizeLocation(loc: any, preferObjectForRegion = false) {
        if (!loc) return '';
        if (typeof loc === 'string') return loc;
        if (Array.isArray(loc)) return preferObjectForRegion ? loc[0] : loc[0]?.name || '';
        if (typeof loc === 'object' && 'name' in loc) return preferObjectForRegion ? loc : loc.name;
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
        // include the related incident_details so front-end viewers can autopopulate fields
        incident_details: nonEmptyDetails,
        // helpful counts for summary UI
        total_details: nonEmptyDetails.length,
        validated_details: nonEmptyDetails.filter((d: any) => (d.detail_status || '').toString().toLowerCase() === 'validated').length,
        pending_details: nonEmptyDetails.filter((d: any) => (d.detail_status || '').toString().toLowerCase() !== 'validated').length,
        total_affected_families,
        total_affected_individuals,
        // Return incident.region as an object { name: 'Region I (Ilocos Region)' } when stored that way
        region: normalizeLocation(incident.region, true),
        province: normalizeLocation(incident.province),
        city_municipality: normalizeLocation(incident.city_municipality),
        barangay: normalizeLocation(incident.barangay),
        created_by_name,
        created_by_office,
        // computed fallback block for UI when incident record lacks location/totals
        _computed: {
          fallbackLocation,
          fallbackSummary,
          totals: {
            detailsCount: nonEmptyDetails.length,
            affectedFamilies: total_affected_families,
            affectedIndividuals: total_affected_individuals,
          }
        }
      };
    });
    // Add a lightweight boolean indicating presence of rejected details so UI can filter into Validation tab
    const incidentsWithFlag = incidentsWithTotals.map((inc: any) => ({
      ...inc,
      has_rejected_details: (inc.incident_details || []).some((d: any) => (d.detail_status || '').toString().toLowerCase() === 'rejected')
    }))

    console.log(`Returning incidents with totals: ${incidentsWithTotals.length}`);
  return NextResponse.json(incidentsWithFlag);
  } catch (error) {
    console.error('Incidents fetch error:', error);
    // Handle database connectivity issues gracefully
    if (error && typeof error === 'object' && 'code' in error && error.code === 'P1001') {
      console.error('Database unreachable (P1001). Returning empty array to keep UI functional.');
      return NextResponse.json([]);
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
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

    // Helper to build region object with formatted name: "Region I (Ilocos Region)"
    const buildRegionObject = (region?: string, region_name?: string) => {
      const key = region || region_name;
      if (!key) return undefined;
      const full = getRegionFullName(key as any);
      if (full && full !== key) return { name: `${key} (${full})` };
      return { name: key };
    };

    // Determine if submitter is LGU and load profile fallbacks so LGU doesn't have to pick region/province/municipality
    const position = (session.user?.userLevel?.position || '').toString().toLowerCase();
    const isLGU = position === 'lgu' || position.includes('lgu') || position.includes('local');
    let submitterProfile: any = null;
    if (isLGU) {
      if (session.user.profileId) {
        submitterProfile = await db.profile.findUnique({ where: { id: session.user.profileId } });
      } else if ((session.user as any).profile) {
        submitterProfile = (session.user as any).profile;
      }
    }

    const fallbackRegion = submitterProfile?.region || submitterProfile?.region_name || null;
    const fallbackProvince = submitterProfile?.province || submitterProfile?.province_name || null;
    const fallbackCityMunicipality = submitterProfile?.city || submitterProfile?.city_name || submitterProfile?.city_municipality || null;

  // Create new incident first
    const incidentId = crypto.randomUUID();
    const incident = await db.incident.create({
      data: {
        // ensure report_type is set at creation to avoid extra update
        report_type: body.report_type || 'INITIAL',
        id: incidentId,
        incident_name: body.incident_name || 'New Incident',
        disaster_type: body.disaster_type || 'Other',
        category: body.category || 'Natural Disaster',
        overall_status: body.detail_status || 'Draft',
        reported_datetime: reportedDate,
        summary: body.summary || '',
        created_by: session.user.id,
        created_at: now,
        // Persist region as an object with a `name` property formatted like: "Region I (Ilocos Region)"
  // If LGU and region not provided in body, use submitter profile region
  region: buildRegionObject(body.region || (isLGU ? fallbackRegion : undefined), body.region_name || (isLGU ? fallbackRegion : undefined)),
        // Persist subcategory on incident level as well (client uses 'subcategory')
        sub_category: body.subcategory || null,
      }
    });

    // Optionally create one or more incident_details only if provided
    const createdDetails: any[] = [];

    const createOneDetail = async (d: any) => {
      const hasBarangay = !!(d.barangay_name || d.barangay);
      const hasMeaningful = hasBarangay
        || Number(d.affected_families || 0) > 0
        || Number(d.affected_individuals || 0) > 0
        || Number(d.families_4ps || 0) > 0
        || Number(d.partially_damaged || 0) > 0
        || Number(d.totally_damaged || 0) > 0
        || (!!(d.summary || '').toString().trim());
      if (!hasMeaningful) return null;

    // Derive detail-level location values; prefer explicit detail values, then body-level, then LGU profile fallbacks
    const detailRegionRaw = d.region || d.region_name || body.region || body.region_name || (isLGU ? fallbackRegion : null);
    const detailProvince = d.province_name || d.province || body.province_name || body.province || (isLGU ? fallbackProvince : null);
    const detailCity = d.city_name || d.city || body.city_name || body.city || (isLGU ? fallbackCityMunicipality : null);

    const det = await db.incident_details.create({
        data: {
          id: crypto.randomUUID(),
          incident_id: incidentId,
      // Store region as string in incident_details (schema uses string for details). Use the formatted name when possible.
      region: (buildRegionObject(detailRegionRaw, detailRegionRaw)?.name) || null,
      province: detailProvince || null,
      city_municipality: detailCity || null,
          barangay: d.barangay_name || d.barangay || null,
          affected_families: d.affected_families || 0,
          affected_individuals: d.affected_individuals || 0,
          families_4ps: d.families_4ps || 0,
          disaster_type: d.disaster_type || body.disaster_type || 'Other',
          category: d.category || body.category || 'Natural Disaster',
          sub_category: d.sub_category || d.subcategory || body.subcategory || null,
          sub_incident_name: d.sub_incident_name || body.incident_name || null,
          detail_status: d.detail_status || body.detail_status || 'Draft',
          summary: d.summary || body.summary || '',
          reported_datetime: d.reported_datetime ? new Date(d.reported_datetime) : reportedDate,
          created_by: session.user.id,
          created_at: now,
          updated_at: now,
        }
      });

      if ((d.partially_damaged || d.totally_damaged)) {
        await db.incident_damaged_houses_assessment.create({
          data: {
            id: crypto.randomUUID(),
            incident_details_id: det.id,
            partially_damaged: d.partially_damaged || 0,
            totally_damaged: d.totally_damaged || 0,
            created_at: now,
            updated_at: now,
          }
        });
      }
      return det;
    };

    if (Array.isArray(body.incident_details) && body.incident_details.length > 0) {
      for (const d of body.incident_details) {
        const created = await createOneDetail(d);
        if (created) createdDetails.push(created);
      }
    } else {
      const created = await createOneDetail(body);
      if (created) createdDetails.push(created);
    }

    console.log('Incident created successfully; details created:', createdDetails.length);
    return NextResponse.json({ incident, incidentDetails: createdDetails, incidentDetail: createdDetails[0] || null }, { status: 201 });
  } catch (error) {
    console.error('Incident creation error:', error);
    // Handle database connectivity issues  
    if (error && typeof error === 'object' && 'code' in error && error.code === 'P1001') {
      return NextResponse.json({ error: 'Database unavailable. Please try again later.' }, { status: 503 });
    }
    return NextResponse.json({ 
      error: 'Internal server error', 
      details: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const incidentId = searchParams.get('id');

    if (!incidentId) {
      return NextResponse.json({ error: 'Incident ID is required' }, { status: 400 });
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
    return NextResponse.json({ message: 'Incident deleted successfully' }, { status: 200 });
  } catch (error) {
    console.error('Incident deletion error:', error);
    // Handle database connectivity issues
    if (error && typeof error === 'object' && 'code' in error && error.code === 'P1001') {
      return NextResponse.json({ error: 'Database unavailable. Please try again later.' }, { status: 503 });
    }
    return NextResponse.json({ 
      error: 'Internal server error', 
      details: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 });
  }
}
