import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { getRegionFullName } from '@/lib/constants/regions'

function buildRegionObject(region?: string, region_name?: string) {
  const key = region || region_name
  if (!key) return undefined
  const full = getRegionFullName(key as any)
  if (full && full !== key) return { name: `${key} (${full})` }
  return { name: key }
}

// Normalize location for list/single response parity
function normalizeLocation(loc: any, preferObjectForRegion = false) {
  if (!loc) return ''
  if (typeof loc === 'string') return loc
  if (Array.isArray(loc)) return preferObjectForRegion ? loc[0] : loc[0]?.name || ''
  if (typeof loc === 'object' && 'name' in loc) return preferObjectForRegion ? loc : (loc as any).name
  try { return JSON.stringify(loc) } catch { return '' }
}

async function hydrateIncident(id: string) {
  const incident = await db.incident.findUnique({
    where: { id },
    include: {
      account_incident_created_byToaccount: {
        include: { profile: true, user_level: true }
      }
    }
  })
  if (!incident) return null

  // Fetch related details including damaged houses
  const details = await db.incident_details.findMany({
    where: { incident_id: id },
    include: { incident_damaged_houses_assessment: true },
    orderBy: { created_at: 'asc' }
  })

  const mappedDetails = details.map((d: any) => {
    const dha = (d.incident_damaged_houses_assessment && d.incident_damaged_houses_assessment[0]) || null
    return {
      ...d,
      partially_damaged: dha ? (dha.partially_damaged || 0) : (d.partially_damaged || 0),
      totally_damaged: dha ? (dha.totally_damaged || 0) : (d.totally_damaged || 0),
      families_4ps: d.families_4ps || 0,
    }
  })

  // Filter out truly empty details (no location, zero counts, no summary)
  const nonEmptyDetails = mappedDetails.filter((det: any) => {
    const isBlank = (v: any) => v == null || String(v).trim() === ''
    const missingBarangay = isBlank(det.barangay)
    const zeroNums = Number(det.affected_families || 0) === 0
      && Number(det.affected_individuals || 0) === 0
      && Number(det.families_4ps || 0) === 0
      && Number(det.partially_damaged || 0) === 0
      && Number(det.totally_damaged || 0) === 0
    const noSummary = isBlank(det.summary)
    return !(missingBarangay && zeroNums && noSummary)
  })

  const total_affected_families = nonEmptyDetails.reduce((sum: number, x: any) => sum + (x.affected_families || 0), 0)
  const total_affected_individuals = nonEmptyDetails.reduce((sum: number, x: any) => sum + (x.affected_individuals || 0), 0)

  const createdBy = (incident as any).account_incident_created_byToaccount
  const created_by_name = createdBy?.profile
    ? `${createdBy.profile.firstname} ${createdBy.profile.lastname}`.trim()
    : createdBy?.username || createdBy?.email || 'Unknown'
  const created_by_office = createdBy?.user_level?.position || 'Unknown'

  return {
    ...incident,
  incident_details: nonEmptyDetails,
  total_details: nonEmptyDetails.length,
  validated_details: nonEmptyDetails.filter((d: any) => (d.detail_status || '').toString().toLowerCase() === 'validated').length,
  pending_details: nonEmptyDetails.filter((d: any) => (d.detail_status || '').toString().toLowerCase() !== 'validated').length,
    total_affected_families,
    total_affected_individuals,
    region: normalizeLocation(incident.region, true),
    // incident table does not house province/city/barangay; they come from details.
    created_by_name,
    created_by_office,
  }
}

export async function GET(_req: NextRequest, context: { params: { id: string } }) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const id = context.params.id
    if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })
    const data = await hydrateIncident(id)
    if (!data) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json(data)
  } catch (err) {
    console.error('GET /api/incidents/[id] error', err)
    if (err && typeof err === 'object' && 'code' in (err as any) && (err as any).code === 'P1001') {
      return NextResponse.json({ error: 'Database unavailable' }, { status: 503 })
    }
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

export async function PUT(req: NextRequest, context: { params: { id: string } }) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const id = context.params.id
    if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })

    const body = await req.json()
    const now = new Date()

    // Update incident basic fields if present
    const incidentUpdate: any = {}
    if ('incident_name' in body) incidentUpdate.incident_name = body.incident_name
    if ('disaster_type' in body) incidentUpdate.disaster_type = body.disaster_type
    if ('category' in body) incidentUpdate.category = body.category
    if ('sub_category' in body || 'subcategory' in body) incidentUpdate.sub_category = body.sub_category || body.subcategory
    if ('report_type' in body) incidentUpdate.report_type = body.report_type
    if ('summary' in body) incidentUpdate.summary = body.summary
    if ('region' in body || 'region_name' in body) incidentUpdate.region = buildRegionObject(body.region, body.region_name)
    incidentUpdate.updated_at = now
    incidentUpdate.last_modified_by = session.user.id
    incidentUpdate.last_modified_at = now

    if (Object.keys(incidentUpdate).length > 0) {
      await db.incident.update({ where: { id }, data: incidentUpdate })
    }

    // Upsert incident_details
    const incomingDetails: any[] = Array.isArray(body.incident_details) ? body.incident_details : []
    if (incomingDetails.length > 0) {
      await db.$transaction(async (tx: any) => {
        for (const d of incomingDetails) {
          const payload: any = {
            incident_id: id,
            region: d.region_name || d.region || null,
            province: d.province_name || d.province || null,
            city_municipality: d.city_name || d.city || d.city_municipality || null,
            barangay: d.barangay_name || d.barangay || null,
            longitude: d.longitude ?? null,
            latitude: d.latitude ?? null,
            affected_families: Number(d.affected_families ?? 0),
            affected_individuals: Number(d.affected_individuals ?? 0),
            families_4ps: Number(d.families_4ps ?? 0),
            detail_status: d.detail_status || body.detail_status || 'Draft',
            disaster_type: d.disaster_type || body.disaster_type || null,
            category: d.category || body.category || null,
            sub_category: d.sub_category || d.subcategory || body.sub_category || body.subcategory || null,
            sub_incident_name: d.sub_incident_name || null,
            summary: d.summary || null,
            reported_datetime: d.reported_datetime ? new Date(d.reported_datetime) : now,
            updated_at: now,
            created_by: session.user.id,
          }

          if (d.id) {
            await tx.incident_details.update({ where: { id: d.id }, data: payload })
          } else {
            await tx.incident_details.create({ data: { id: crypto.randomUUID(), created_at: now, ...payload } })
          }

          // Upsert damaged houses assessment only when values provided (>0)
          if ((d.partially_damaged ?? 0) > 0 || (d.totally_damaged ?? 0) > 0) {
            const detailId = d.id || (await tx.incident_details.findFirst({ where: { incident_id: id }, orderBy: { updated_at: 'desc' } }))?.id
            if (detailId) {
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
        }

        // After processing incoming details, remove any truly empty detail rows
  await tx.incident_details.deleteMany({
          where: {
            incident_id: id,
            AND: [
              { OR: [{ barangay: null }, { barangay: '' }] },
              { OR: [{ affected_families: 0 }, { affected_families: null }] },
              { OR: [{ affected_individuals: 0 }, { affected_individuals: null }] },
              { OR: [{ families_4ps: 0 }, { families_4ps: null }] },
              { OR: [{ partially_damaged: 0 }, { partially_damaged: null }] },
              { OR: [{ totally_damaged: 0 }, { totally_damaged: null }] },
              { OR: [{ summary: null }, { summary: '' }] },
            ],
          },
        })
      })
    }

    const data = await hydrateIncident(id)
    return NextResponse.json(data)
  } catch (err) {
    console.error('PUT /api/incidents/[id] error', err)
    if (err && typeof err === 'object' && 'code' in (err as any) && (err as any).code === 'P1001') {
      return NextResponse.json({ error: 'Database unavailable' }, { status: 503 })
    }
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

