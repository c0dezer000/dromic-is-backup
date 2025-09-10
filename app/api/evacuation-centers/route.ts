import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const withIncidents = searchParams.get('withIncidents');
    if (withIncidents) {
      // Determine user level and jurisdiction
      const userLevel = session.user.userLevel?.position?.toLowerCase() || '';
      let city = null;
      let province = null;

      if (userLevel === 'lgu') {
        // Get city from profile (province not included)
        const profile = await db.profile.findUnique({
          where: { id: session.user.profileId },
          select: { city: true },
        });
        city = profile?.city;
      }

      // Dashboard: return all incidents with at least one evacuation center
      const incidents = await db.incident.findMany({
        where: {
          incident_details_incident_details_original_incident_idToincident: {
            some: {
              evacuation_center_report: {
                some:
                  userLevel === 'lgu' && city
                    ? { address: { contains: city, mode: 'insensitive' } }
                    : {},
              },
            },
          },
        },
        include: {
          incident_details_incident_details_original_incident_idToincident: {
            include: {
              evacuation_center_report: true,
            },
          },
        },
        orderBy: { created_at: 'desc' },
      });
      // Flatten for dashboard table
      const result = incidents.map((incident) => ({
        id: incident.id,
        name: incident.incident_name,
        date: incident.created_at?.toISOString().slice(0, 10) || '',
        status: incident.status,
        evacuationCenters: (incident.incident_details_incident_details_original_incident_idToincident || []).flatMap((d: any) =>
          (d.evacuation_center_report || [])
            .filter((ec: any) => {
              if (userLevel === 'lgu' && city) {
                // LGU: Only show ECs matching city
                return ec.address && ec.address.toLowerCase().includes(city.toLowerCase());
              }
              // FO: show all
              return true;
            })
            .map((ec: any) => ({
              id: ec.evacuation_report_id,
              name: ec.name_of_evacuation_center,
              status: ec.evacuation_center_status,
              capacity: ec.capacity,
              address: ec.address,
            }))
        ),
      }));
      return NextResponse.json({ ok: true, incidents: result });
    }

    const incidentId = searchParams.get('incidentId');
    const detailId = searchParams.get('detailId');
    const reportId = searchParams.get('id');

    let whereCondition: any = {};

    if (reportId) {
      whereCondition.evacuation_report_id = reportId;
    } else if (detailId) {
      whereCondition.detail_id = detailId;
    } else if (incidentId) {
      // Find evacuation centers linked to incident details of this incident
      const incidentDetails = await db.incident_details.findMany({
        where: { incident_id: incidentId },
        select: { id: true },
      });
      const detailIds = incidentDetails.map((d) => d.id);
      if (detailIds.length > 0) {
        whereCondition.detail_id = { in: detailIds };
      } else {
        return NextResponse.json({ ok: true, reports: [] });
      }
    } else {
      return NextResponse.json({ error: 'Missing required parameter: incidentId, detailId, or id' }, { status: 400 });
    }

    const reports = await db.evacuation_center_report.findMany({
      where: whereCondition,
      include: {
        evacuation_center_contacts: true,
        evacuation_center_facilities: true,
        evacuee_demographics: true,
        evacuee_sectoral_group: true,
        incident_details: {
          select: {
            id: true,
            incident_id: true,
            barangay: true,
            city_municipality: true,
            province: true,
            region: true,
          },
        },
      },
      orderBy: { created_at: 'desc' },
    });

    return NextResponse.json({ ok: true, reports });
  } catch (err: any) {
    console.error('GET /api/evacuation-centers error', err);
    if (err && typeof err === 'object' && 'code' in err && err.code === 'P1001') {
      return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });
    }
    return NextResponse.json({ error: err?.message || 'Server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()

    // Basic validation
    if (!body || !body.name_of_evacuation_center || String(body.name_of_evacuation_center).trim() === '') {
      return NextResponse.json({ error: 'Evacuation center name is required' }, { status: 400 })
    }

    // Prepare helpers to coerce numbers safely
    const asInt = (v: any) => {
      if (v === undefined || v === null || v === '') return 0
      const n = Number(v)
      return Number.isFinite(n) ? Math.trunc(n) : 0
    }

    const now = new Date()
    const reportId = crypto.randomUUID()

    // If caller provided only incident_id (not detail_id), try to resolve a detail_id
    let resolvedDetailId: string | null = null
    const incomingDetailId = body.detail_id || body.detailId || null
    const incomingIncidentId = body.incident_id || body.incidentId || null

    if (incomingDetailId) {
      resolvedDetailId = incomingDetailId
    } else if (incomingIncidentId) {
      try {
        const det = await db.incident_details.findFirst({ where: { incident_id: incomingIncidentId } })
        if (det) resolvedDetailId = det.id
      } catch (e) {
        // ignore resolution errors; we'll proceed with null detail_id
        console.warn('Could not resolve detail from incident_id', e)
      }
    }

    // Build payloads
    const reportPayload: any = {
      evacuation_report_id: reportId,
      detail_id: resolvedDetailId,
      name_of_evacuation_center: body.name_of_evacuation_center,
      address: body.address || null,
      origin_brgy_name: body.origin_brgy_name || null,
      origin_brgy_count: asInt(body.origin_brgy_count),
      inside_ec_families_cumulative: asInt(body.inside_ec_families_cumulative),
      inside_ec_families_now: asInt(body.inside_ec_families_now),
      inside_ec_persons_cumulative: asInt(body.inside_ec_persons_cumulative),
      inside_ec_persons_now: asInt(body.inside_ec_persons_now),
      outside_ec_families_cumulative: asInt(body.outside_ec_families_cumulative),
      outside_ec_families_now: asInt(body.outside_ec_families_now),
      outside_ec_persons_cumulative: asInt(body.outside_ec_persons_cumulative),
      outside_ec_persons_now: asInt(body.outside_ec_persons_now),
      latitude: body.latitude || null,
      longitude: body.longitude || null,
      evacuation_center_status: body.evacuation_center_status || null,
      capacity: asInt(body.capacity),
      selected_ec_id: body.selected_ec_id || null,
      created_by: session.user.id,
      created_at: now,
      updated_at: now,
    }

    // Contacts
    const contactsPayload: any = {
      contact_id: crypto.randomUUID(),
      evacuation_report_id: reportId,
      manager_name: body.manager_name || '',
      manager_mobile: body.manager_mobile || null,
      manager_email: body.manager_email || null,
      assistant_name: body.assistant_name || null,
      assistant_mobile: body.assistant_mobile || null,
      assistant_email: body.assistant_email || null,
      evacuation_center_status: body.evacuation_center_status || null,
      created_by: session.user.id,
      created_at: now,
      updated_at: now,
    }

    // Facilities
    const facilitiesPayload: any = {
      facility_id: crypto.randomUUID(),
      evacuation_report_id: reportId,
      latrines_male: asInt(body.latrines_male),
      latrines_female: asInt(body.latrines_female),
      latrines_common: asInt(body.latrines_common),
      toilet_male: asInt(body.toilet_male),
      toilet_female: asInt(body.toilet_female),
      toilet_common: asInt(body.toilet_common),
      bathing_area_male: asInt(body.bathing_area_male),
      bathing_area_female: asInt(body.bathing_area_female),
      bathing_area_common: asInt(body.bathing_area_common),
      child_friendly_spaces: asInt(body.child_friendly_spaces),
      women_friendly_spaces: asInt(body.women_friendly_spaces),
      health_facility: asInt(body.health_facility),
      prayer_rooms: asInt(body.prayer_rooms),
      community_kitchens: asInt(body.community_kitchens),
      handwashing_facility: asInt(body.handwashing_facility),
      livestock_area: asInt(body.livestock_area),
      help_desk_info_boards: asInt(body.help_desk_info_boards),
      storage_area: asInt(body.storage_area),
      laundry_space: asInt(body.laundry_space),
      compost_pit: asInt(body.compost_pit),
      sealed: asInt(body.sealed),
      created_by: session.user.id,
      created_at: now,
      updated_at: now,
    }

    // Demographics
    const demographicsPayload: any = {
      report_sex_age_id: crypto.randomUUID(),
      evacuation_report_id: reportId,
      infant_male_cumulative: asInt(body.infant_male_cumulative),
      infant_male_now: asInt(body.infant_male_now),
      infant_female_cumulative: asInt(body.infant_female_cumulative),
      infant_female_now: asInt(body.infant_female_now),
      toddler_male_cumulative: asInt(body.toddler_male_cumulative),
      toddler_male_now: asInt(body.toddler_male_now),
      toddler_female_cumulative: asInt(body.toddler_female_cumulative),
      toddler_female_now: asInt(body.toddler_female_now),
      preschool_male_cumulative: asInt(body.preschool_male_cumulative),
      preschool_male_now: asInt(body.preschool_male_now),
      preschool_female_cumulative: asInt(body.preschool_female_cumulative),
      preschool_female_now: asInt(body.preschool_female_now),
      school_age_male_cumulative: asInt(body.school_age_male_cumulative),
      school_age_male_now: asInt(body.school_age_male_now),
      school_age_female_cumulative: asInt(body.school_age_female_cumulative),
      school_age_female_now: asInt(body.school_age_female_now),
      teenage_male_cumulative: asInt(body.teenage_male_cumulative),
      teenage_male_now: asInt(body.teenage_male_now),
      teenage_female_cumulative: asInt(body.teenage_female_cumulative),
      teenage_female_now: asInt(body.teenage_female_now),
      adult_male_cumulative: asInt(body.adult_male_cumulative),
      adult_male_now: asInt(body.adult_male_now),
      adult_female_cumulative: asInt(body.adult_female_cumulative),
      adult_female_now: asInt(body.adult_female_now),
      elderly_male_cumulative: asInt(body.elderly_male_cumulative),
      elderly_male_now: asInt(body.elderly_male_now),
      elderly_female_cumulative: asInt(body.elderly_female_cumulative),
      elderly_female_now: asInt(body.elderly_female_now),
      created_by: session.user.id,
      created_at: now,
      updated_at: now,
    }

    // Sectoral groups - map to evacuee_sectoral_group rows
    const incomingGroups: any[] = Array.isArray(body.sectoral_groups) ? body.sectoral_groups : []
    const sectoralPayloads = incomingGroups
      .filter(g => g && (g.sectoral_type || g.male_now || g.female_now || g.male_cumulative || g.female_cumulative))
      .map((g: any) => ({
        sectoral_id: crypto.randomUUID(),
        evacuation_report_id: reportId,
        sectoral_type: g.sectoral_type || 'Other',
        male_cumulative: asInt(g.male_cumulative),
        male_now: asInt(g.male_now),
        female_cumulative: asInt(g.female_cumulative),
        female_now: asInt(g.female_now),
        created_by: session.user.id,
        created_at: now,
        updated_at: now,
      }))

    // Persist in a transaction
    const created = await db.$transaction(async (tx) => {
      const report = await tx.evacuation_center_report.create({ data: reportPayload })

      await tx.evacuation_center_contacts.create({ data: contactsPayload })
      await tx.evacuation_center_facilities.create({ data: facilitiesPayload })
      await tx.evacuee_demographics.create({ data: demographicsPayload })

      if (sectoralPayloads.length > 0) {
        for (const s of sectoralPayloads) {
          await tx.evacuee_sectoral_group.create({ data: s })
        }
      }

      return report
    })

    return NextResponse.json({ ok: true, evacuation_report_id: created.evacuation_report_id }, { status: 201 })
  } catch (err: any) {
    console.error('POST /api/evacuation-centers error', err)
    if (err && typeof err === 'object' && 'code' in err && err.code === 'P1001') {
      return NextResponse.json({ error: 'Database unavailable' }, { status: 503 })
    }
    return NextResponse.json({ error: err?.message || 'Server error' }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const reportId = body.evacuation_report_id || body.id || null
    if (!reportId) return NextResponse.json({ error: 'Missing evacuation_report_id' }, { status: 400 })

    const asInt = (v: any) => {
      if (v === undefined || v === null || v === '') return 0
      const n = Number(v)
      return Number.isFinite(n) ? Math.trunc(n) : 0
    }

    const now = new Date()

    // Prepare update payloads
    const reportPayload: any = {
      name_of_evacuation_center: body.name_of_evacuation_center,
      address: body.address || null,
      origin_brgy_name: body.origin_brgy_name || null,
      origin_brgy_count: asInt(body.origin_brgy_count),
      inside_ec_families_cumulative: asInt(body.inside_ec_families_cumulative),
      inside_ec_families_now: asInt(body.inside_ec_families_now),
      inside_ec_persons_cumulative: asInt(body.inside_ec_persons_cumulative),
      inside_ec_persons_now: asInt(body.inside_ec_persons_now),
      outside_ec_families_cumulative: asInt(body.outside_ec_families_cumulative),
      outside_ec_families_now: asInt(body.outside_ec_families_now),
      outside_ec_persons_cumulative: asInt(body.outside_ec_persons_cumulative),
      outside_ec_persons_now: asInt(body.outside_ec_persons_now),
      latitude: body.latitude || null,
      longitude: body.longitude || null,
      evacuation_center_status: body.evacuation_center_status || null,
      capacity: asInt(body.capacity),
      selected_ec_id: body.selected_ec_id || null,
      updated_at: now,
    }

    const contactsPayload: any = {
      manager_name: body.manager_name || '',
      manager_mobile: body.manager_mobile || null,
      manager_email: body.manager_email || null,
      assistant_name: body.assistant_name || null,
      assistant_mobile: body.assistant_mobile || null,
      assistant_email: body.assistant_email || null,
      evacuation_center_status: body.evacuation_center_status || null,
      updated_at: now,
    }

    const facilitiesPayload: any = {
      latrines_male: asInt(body.latrines_male),
      latrines_female: asInt(body.latrines_female),
      latrines_common: asInt(body.latrines_common),
      toilet_male: asInt(body.toilet_male),
      toilet_female: asInt(body.toilet_female),
      toilet_common: asInt(body.toilet_common),
      bathing_area_male: asInt(body.bathing_area_male),
      bathing_area_female: asInt(body.bathing_area_female),
      bathing_area_common: asInt(body.bathing_area_common),
      child_friendly_spaces: asInt(body.child_friendly_spaces),
      women_friendly_spaces: asInt(body.women_friendly_spaces),
      health_facility: asInt(body.health_facility),
      prayer_rooms: asInt(body.prayer_rooms),
      community_kitchens: asInt(body.community_kitchens),
      handwashing_facility: asInt(body.handwashing_facility),
      livestock_area: asInt(body.livestock_area),
      help_desk_info_boards: asInt(body.help_desk_info_boards),
      storage_area: asInt(body.storage_area),
      laundry_space: asInt(body.laundry_space),
      compost_pit: asInt(body.compost_pit),
      sealed: asInt(body.sealed),
      updated_at: now,
    }

    const demographicsPayload: any = {
      infant_male_cumulative: asInt(body.infant_male_cumulative),
      infant_male_now: asInt(body.infant_male_now),
      infant_female_cumulative: asInt(body.infant_female_cumulative),
      infant_female_now: asInt(body.infant_female_now),
      toddler_male_cumulative: asInt(body.toddler_male_cumulative),
      toddler_male_now: asInt(body.toddler_male_now),
      toddler_female_cumulative: asInt(body.toddler_female_cumulative),
      toddler_female_now: asInt(body.toddler_female_now),
      preschool_male_cumulative: asInt(body.preschool_male_cumulative),
      preschool_male_now: asInt(body.preschool_male_now),
      preschool_female_cumulative: asInt(body.preschool_female_cumulative),
      preschool_female_now: asInt(body.preschool_female_now),
      school_age_male_cumulative: asInt(body.school_age_male_cumulative),
      school_age_male_now: asInt(body.school_age_male_now),
      school_age_female_cumulative: asInt(body.school_age_female_cumulative),
      school_age_female_now: asInt(body.school_age_female_now),
      teenage_male_cumulative: asInt(body.teenage_male_cumulative),
      teenage_male_now: asInt(body.teenage_male_now),
      teenage_female_cumulative: asInt(body.teenage_female_cumulative),
      teenage_female_now: asInt(body.teenage_female_now),
      adult_male_cumulative: asInt(body.adult_male_cumulative),
      adult_male_now: asInt(body.adult_male_now),
      adult_female_cumulative: asInt(body.adult_female_cumulative),
      adult_female_now: asInt(body.adult_female_now),
      elderly_male_cumulative: asInt(body.elderly_male_cumulative),
      elderly_male_now: asInt(body.elderly_male_now),
      elderly_female_cumulative: asInt(body.elderly_female_cumulative),
      elderly_female_now: asInt(body.elderly_female_now),
      updated_at: now,
    }

    const incomingGroups: any[] = Array.isArray(body.sectoral_groups) ? body.sectoral_groups : []

    const updated = await db.$transaction(async (tx) => {
      // Update report
      await tx.evacuation_center_report.update({
        where: { evacuation_report_id: reportId },
        data: reportPayload
      })

      // Update or create contacts (single per report)
      const existingContact = await tx.evacuation_center_contacts.findFirst({ where: { evacuation_report_id: reportId } })
      if (existingContact) {
        // Schema does not have `updated_by`; only update allowed fields
        await tx.evacuation_center_contacts.update({ where: { contact_id: existingContact.contact_id }, data: { ...contactsPayload } })
      } else {
        await tx.evacuation_center_contacts.create({ data: { ...contactsPayload, contact_id: crypto.randomUUID(), evacuation_report_id: reportId, created_by: session.user.id, created_at: now } })
      }

      // Update or create facilities
      const existingFacilities = await tx.evacuation_center_facilities.findFirst({ where: { evacuation_report_id: reportId } })
      if (existingFacilities) {
        // Schema does not accept `updated_by`; rely on updated_at only
        await tx.evacuation_center_facilities.update({ where: { facility_id: existingFacilities.facility_id }, data: { ...facilitiesPayload } })
      } else {
        await tx.evacuation_center_facilities.create({ data: { ...facilitiesPayload, facility_id: crypto.randomUUID(), evacuation_report_id: reportId, created_by: session.user.id, created_at: now } })
      }

      // Update or create demographics
      const existingDemo = await tx.evacuee_demographics.findFirst({ where: { evacuation_report_id: reportId } })
      if (existingDemo) {
        // Schema does not accept `updated_by`; use updated_at present in payload
        await tx.evacuee_demographics.update({ where: { report_sex_age_id: existingDemo.report_sex_age_id }, data: { ...demographicsPayload } })
      } else {
        await tx.evacuee_demographics.create({ data: { ...demographicsPayload, report_sex_age_id: crypto.randomUUID(), evacuation_report_id: reportId, created_by: session.user.id, created_at: now } })
      }

      // Sectoral groups: simple approach - delete existing and recreate from incoming
      await tx.evacuee_sectoral_group.deleteMany({ where: { evacuation_report_id: reportId } })
      for (const g of incomingGroups) {
        if (g && (g.sectoral_type || g.male_now || g.female_now || g.male_cumulative || g.female_cumulative)) {
          await tx.evacuee_sectoral_group.create({ data: {
            sectoral_id: crypto.randomUUID(),
            evacuation_report_id: reportId,
            sectoral_type: g.sectoral_type || 'Other',
            male_cumulative: asInt(g.male_cumulative),
            male_now: asInt(g.male_now),
            female_cumulative: asInt(g.female_cumulative),
            female_now: asInt(g.female_now),
            created_by: session.user.id,
            created_at: now,
            updated_at: now,
          } })
        }
      }

      return { ok: true }
    })

    return NextResponse.json({ ok: true })
  } catch (err: any) {
    console.error('PUT /api/evacuation-centers error', err)
    if (err && typeof err === 'object' && 'code' in err && err.code === 'P1001') {
      return NextResponse.json({ error: 'Database unavailable' }, { status: 503 })
    }
    return NextResponse.json({ error: err?.message || 'Server error' }, { status: 500 })
  }
}
