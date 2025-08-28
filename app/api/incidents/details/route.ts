import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { getRegionFullName } from '@/lib/constants/regions'

// Helper to build region object consistent with POST /api/incidents
function buildRegionObject(region?: string, region_name?: string) {
  const key = region || region_name
  if (!key) return undefined
  const full = getRegionFullName(key as any)
  if (full && full !== key) return { name: `${key} (${full})` }
  return { name: key }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    // Accept either incidentId or a parent object to create
    let incidentId: string | null = body.incidentId || null
  const incomingDetailsRaw: any[] = Array.isArray(body.details) ? body.details : (Array.isArray(body.incident_details) ? body.incident_details : [])

    const now = new Date()

    // If no incidentId supplied, create a parent incident using provided meta
    if (!incidentId) {
      const parentId = crypto.randomUUID()
      const parent = await db.incident.create({
        data: {
          id: parentId,
          incident_name: body.incident_name || body.parent?.incident_name || 'New Incident',
          disaster_type: body.disaster_type || body.parent?.disaster_type || 'Other',
          category: body.category || body.parent?.category || 'Natural',
          sub_category: body.subcategory || body.parent?.subcategory || null,
          report_type: body.report_type || 'INITIAL',
          overall_status: body.detail_status || 'Draft',
          reported_datetime: body.reported_datetime ? new Date(body.reported_datetime) : now,
          summary: body.summary || null,
          created_by: session.user.id,
          created_at: now,
          region: buildRegionObject(body.region, body.region_name),
        }
      })
      incidentId = parent.id
    }

    // Prepare: filter out empty details (require barangay or meaningful content)
    const isBlank = (v: any) => v == null || String(v).trim() === ''
    const incomingDetails = (incomingDetailsRaw || []).filter((d: any) => {
      const missingBarangay = isBlank(d.barangay) && isBlank(d.barangay_name)
      const zeroNums = Number(d.affected_families || 0) === 0
        && Number(d.affected_individuals || 0) === 0
        && Number(d.families_4ps || 0) === 0
        && Number(d.partially_damaged || 0) === 0
        && Number(d.totally_damaged || 0) === 0
      const noSummary = isBlank(d.summary)
      return !(missingBarangay && zeroNums && noSummary)
    })

    if (incomingDetails.length === 0) {
      return NextResponse.json({ ok: true, incidentId, incidentDetails: [] }, { status: 201 })
    }

    // Upsert each detail within a transaction
    const createdOrUpdated = await db.$transaction(async (tx: any) => {
      const result: any[] = []
      for (const d of incomingDetails) {
        // Attempt to deduplicate: if a detail already exists for the same incident + city + barangay (recent), update it
        if (!d.id && (d.city || d.city_name) && (d.barangay || d.barangay_name)) {
          const existing = await tx.incident_details.findFirst({
            where: {
              incident_id: incidentId!,
              city_municipality: d.city_name || d.city,
              barangay: d.barangay_name || d.barangay,
            },
          })
          if (existing) {
            d.id = existing.id
          }
        }
        const payload: any = {
          incident_id: incidentId,
          region: d.region_name || d.region || null,
          province: d.province_name || d.province || null,
          city_municipality: d.city_name || d.city || null,
          barangay: d.barangay_name || d.barangay || null,
          longitude: d.longitude ?? null,
          latitude: d.latitude ?? null,
          affected_families: Number(d.affected_families ?? 0),
          affected_individuals: Number(d.affected_individuals ?? 0),
          families_4ps: Number(d.families_4ps ?? 0),
          // damaged houses are stored in assessment table; do not write partially/totally here
          detail_status: d.detail_status || body.detail_status || 'Draft',
          disaster_type: d.disaster_type || body.disaster_type || null,
          category: d.category || body.category || null,
          sub_category: d.sub_category || d.subcategory || body.subcategory || null,
          sub_incident_name: d.sub_incident_name || d.subincident_name || d.sub_incident_name || null,
          summary: d.summary || null,
          // Persist the per-detail date_of_occurrence when provided. Fall back to
          // an explicit reported_datetime from the client, then to now.
          reported_datetime: d.date_of_occurrence ? new Date(d.date_of_occurrence) : (d.reported_datetime ? new Date(d.reported_datetime) : now),
          created_by: session.user.id,
          created_at: now,
          updated_at: now,
        }

  // Ensure we don't accidentally forward damaged-houses fields to the
  // incident_details table — those are stored in
  // incident_damaged_houses_assessment.
  // Some clients may include partially_damaged/totally_damaged; strip them.
  if ('partially_damaged' in payload) delete payload.partially_damaged
  if ('totally_damaged' in payload) delete payload.totally_damaged

  if (d.id) {
          const updated = await tx.incident_details.update({ where: { id: d.id }, data: payload })
          result.push(updated)
        } else {
          const created = await tx.incident_details.create({ data: { id: crypto.randomUUID(), ...payload } })
          result.push(created)
        }

        // If damaged houses were provided, upsert the assessment
        if ((d.partially_damaged ?? 0) > 0 || (d.totally_damaged ?? 0) > 0) {
          // create a new assessment linked to latest detail id (created or updated)
          const detailId = result[result.length - 1].id
          await tx.incident_damaged_houses_assessment.create({
            data: {
              id: crypto.randomUUID(),
              incident_details_id: detailId,
              partially_damaged: Number(d.partially_damaged ?? 0),
              totally_damaged: Number(d.totally_damaged ?? 0),
              created_at: now,
              updated_at: now,
            }
          })
        }
      }

      // recompute aggregates for the incident
      const detailsAgg: any = await tx.incident_details.aggregate({
        where: { incident_id: incidentId },
        _sum: {
          affected_families: true,
          affected_individuals: true,
          families_4ps: true,
        },
        _count: { id: true },
      })

      // damaged houses totals come from the incident_damaged_houses_assessment table
      const detailRows = await tx.incident_details.findMany({ where: { incident_id: incidentId }, select: { id: true } })
      const detailIds = detailRows.map((r: any) => r.id)
      const dhaAgg: any = detailIds.length > 0
        ? await tx.incident_damaged_houses_assessment.aggregate({
            where: { incident_details_id: { in: detailIds } },
            _sum: { partially_damaged: true, totally_damaged: true },
          })
        : { _sum: { partially_damaged: 0, totally_damaged: 0 } }

    await tx.incident.update({
        where: { id: incidentId },
        data: {
          total_affected_families: (detailsAgg._sum?.affected_families) ?? 0,
          total_affected_individuals: (detailsAgg._sum?.affected_individuals) ?? 0,
          total_families_4ps: (detailsAgg._sum?.families_4ps) ?? 0,
          total_partially_damaged: (dhaAgg._sum?.partially_damaged) ?? 0,
          total_totally_damaged: (dhaAgg._sum?.totally_damaged) ?? 0,
      // Note: the current Prisma schema does not include `total_details` on
      // the `incident` model — don't write it to avoid validation errors.
        }
      })

      return result
    })

    return NextResponse.json({ ok: true, incidentId, incidentDetails: createdOrUpdated }, { status: 201 })
  } catch (err: any) {
    console.error('POST /api/incidents/details error', err)
    if (err && typeof err === 'object' && 'code' in err && err.code === 'P1001') {
      return NextResponse.json({ error: 'Database unavailable' }, { status: 503 })
    }
    return NextResponse.json({ error: err?.message || 'Server error' }, { status: 500 })
  }
}
