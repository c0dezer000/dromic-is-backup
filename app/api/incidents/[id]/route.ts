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

  // Fetch related details including damaged houses.
  // Include details that currently point to this incident
  const details = await db.incident_details.findMany({
    where: { incident_id: id },
    select: {
      id: true,
      incident_id: true,
      region: true,
      province: true,
      city_municipality: true,
      barangay: true,
      latitude: true,
      longitude: true,
      affected_families: true,
      affected_individuals: true,
      families_4ps: true,
      summary: true,
      detail_status: true,
      sub_incident_name: true,
      disaster_type: true,
      category: true,
      sub_category: true,
      created_at: true,
      updated_at: true,
      incident_damaged_houses_assessment: true
    },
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
  // Compute a fallback detail that the UI can use when the incident record itself lacks location/summary/totals
  const fallbackDetail = nonEmptyDetails[0] || null
  const fallbackLocation = fallbackDetail ? {
    region: fallbackDetail.region || null,
    province: fallbackDetail.province || null,
    city_municipality: fallbackDetail.city_municipality || null,
    barangay: fallbackDetail.barangay || null,
  } : null
  const fallbackSummary = fallbackDetail?.summary ?? incident.summary ?? null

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
    _computed: {
      fallbackLocation,
      fallbackSummary,
      totals: {
        detailsCount: nonEmptyDetails.length,
        affectedFamilies: total_affected_families,
        affectedIndividuals: total_affected_individuals,
      }
    }
  }
}

export async function GET(_req: NextRequest, context: { params: { id: string } }) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
  const params = await context.params
  const id = params.id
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
  const params = await context.params
  const id = params.id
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

    // Resolve detail id
    let detailId = body.detailId || null
    if (!detailId) {
      const existing = await db.incident_details.findFirst({ where: { incident_id: id } })
      detailId = existing?.id || null
    }

    // Prepare detail update data
    const detailData: any = {}
    if (body.region_name !== undefined) detailData.region = body.region_name
    if (body.province_name !== undefined) detailData.province = body.province_name
    if (body.city_name !== undefined) detailData.city_municipality = body.city_name
    if (body.barangay_name !== undefined) detailData.barangay = body.barangay_name
    if (body.affected_families !== undefined) detailData.affected_families = Number(body.affected_families || 0)
    if (body.affected_individuals !== undefined) detailData.affected_individuals = Number(body.affected_individuals || 0)
    if (body.families_4ps !== undefined) detailData.families_4ps = Number(body.families_4ps || 0)
    if (body.sub_category !== undefined) detailData.sub_category = body.sub_category
    if (body.summary !== undefined) detailData.summary = body.summary
    if (body.detail_status !== undefined) detailData.detail_status = body.detail_status
    // Date of occurrence can't be stored in reported_datetime since the column doesn't exist in the database
    // if (body.date_of_occurrence !== undefined) detailData.reported_datetime = body.date_of_occurrence

    if (detailId && Object.keys(detailData).length > 0) {
      await db.incident_details.update({ where: { id: detailId }, data: detailData })
    }

    // Damaged houses assessment
    if (body.partially_damaged !== undefined || body.totally_damaged !== undefined) {
      const partially = Number(body.partially_damaged || 0)
      const totally = Number(body.totally_damaged || 0)
      if (detailId) {
        const existingDha = await db.incident_damaged_houses_assessment.findFirst({ where: { incident_details_id: detailId } })
        if (existingDha) {
          await db.incident_damaged_houses_assessment.update({ where: { id: existingDha.id }, data: { partially_damaged: partially, totally_damaged: totally, updated_at: new Date() } })
        } else {
          await db.incident_damaged_houses_assessment.create({ data: { id: crypto.randomUUID(), incident_details_id: detailId, partially_damaged: partially, totally_damaged: totally, created_at: new Date(), updated_at: new Date() } })
        }
      }
    }

    // Return updated incident shaped like the GET list
  const incident = await db.incident.findUnique({ where: { id }, include: { account_incident_created_byToaccount: { include: { profile: true, user_level: true } } } }) as any
    const details = await db.incident_details.findMany({ where: { incident_id: id }, include: { incident_damaged_houses_assessment: true } })

    const detailsMerged = details.map((d: any) => {
      const copy = { ...d }
      const dha = (d.incident_damaged_houses_assessment && d.incident_damaged_houses_assessment[0]) || null
      if (dha) {
        copy.partially_damaged = dha.partially_damaged || 0
        copy.totally_damaged = dha.totally_damaged || 0
      } else {
        copy.partially_damaged = d.partially_damaged || 0
        copy.totally_damaged = d.totally_damaged || 0
      }
      copy.families_4ps = d.families_4ps || 0
      return copy
    })

    const createdBy = incident?.account_incident_created_byToaccount
    const created_by_name = createdBy?.profile ? `${createdBy.profile.firstname} ${createdBy.profile.lastname}`.trim() : createdBy?.username || createdBy?.email || 'Unknown'
    const created_by_office = createdBy?.user_level?.position || 'Unknown'

    function normalizeLocation(loc: any) {
      if (!loc) return ''
      if (typeof loc === 'string') return loc
      if (Array.isArray(loc)) return loc[0]?.name || ''
      if (typeof loc === 'object' && 'name' in loc) return loc.name
      return JSON.stringify(loc)
    }

    const out = {
      ...incident,
      incident_details: detailsMerged,
      total_details: detailsMerged.length,
      validated_details: detailsMerged.filter((d: any) => (d.detail_status || '').toString().toLowerCase() === 'validated').length,
      pending_details: detailsMerged.filter((d: any) => (d.detail_status || '').toString().toLowerCase() !== 'validated').length,
      total_affected_families: detailsMerged.reduce((s: number, dd: any) => s + (dd.affected_families || 0), 0),
      total_affected_individuals: detailsMerged.reduce((s: number, dd: any) => s + (dd.affected_individuals || 0), 0),
      region: normalizeLocation(incident?.region),
      province: normalizeLocation(incident?.province),
      city_municipality: normalizeLocation(incident?.city_municipality),
      barangay: normalizeLocation(incident?.barangay),
      created_by_name,
      created_by_office,
    }

    return NextResponse.json(out)
  } catch (error) {
    console.error('Incident PUT error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}


