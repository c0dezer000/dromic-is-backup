import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { getRegionFullName } from '@/lib/constants/regions'

function extractIdFromRequest(request: NextRequest) {
  try {
    const url = new URL(request.url)
    const byParam = url.searchParams.get('id')
    if (byParam) return byParam
    // Fallback: take last path segment (handles /api/incidents/<id>)
    const parts = url.pathname.split('/').filter(Boolean)
    return parts[parts.length - 1] || null
  } catch (e) {
    return null
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const incidentId = extractIdFromRequest(request)
    if (!incidentId) return NextResponse.json({ error: 'Missing incident id' }, { status: 400 })

    const body = await request.json()

    // Helper to build formatted region string/object
    const buildRegionObject = (region?: string, region_name?: string) => {
      const key = region || region_name
      if (!key) return undefined
      const full = getRegionFullName(key as any)
      if (full && full !== key) return { name: `${key} (${full})` }
      return { name: key }
    }

    // Update incident-level fields when provided
    const incidentUpdate: any = {}
    if (body.incident_name !== undefined) incidentUpdate.incident_name = body.incident_name
    if (body.disaster_type !== undefined) incidentUpdate.disaster_type = body.disaster_type
    if (body.category !== undefined) incidentUpdate.category = body.category
    if (body.region !== undefined) incidentUpdate.region = body.region ? buildRegionObject(body.region, body.region_name) : undefined

    if (Object.keys(incidentUpdate).length > 0) {
      await db.incident.update({ where: { id: incidentId }, data: incidentUpdate })
    }

    // Resolve detail id
    let detailId = body.detailId || null
    if (!detailId) {
      const existing = await db.incident_details.findFirst({ where: { incident_id: incidentId } })
      detailId = existing?.id || null
    }

    // Prepare detail update data
    const detailData: any = {}
  if (body.region_name !== undefined) detailData.region = buildRegionObject(body.region, body.region_name)?.name || body.region_name
    if (body.province_name !== undefined) detailData.province = body.province_name
    if (body.city_name !== undefined) detailData.city_municipality = body.city_name
    if (body.barangay_name !== undefined) detailData.barangay = body.barangay_name
    if (body.affected_families !== undefined) detailData.affected_families = Number(body.affected_families || 0)
    if (body.affected_individuals !== undefined) detailData.affected_individuals = Number(body.affected_individuals || 0)
    if (body.families_4ps !== undefined) detailData.families_4ps = Number(body.families_4ps || 0)
    if (body.sub_category !== undefined) detailData.sub_category = body.sub_category
    if (body.summary !== undefined) detailData.summary = body.summary
    if (body.detail_status !== undefined) detailData.detail_status = body.detail_status
    if (body.date_of_occurrence !== undefined) detailData.reported_datetime = body.date_of_occurrence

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
  const incident = await db.incident.findUnique({ where: { id: incidentId }, include: { account_incident_created_byToaccount: { include: { profile: true, user_level: true } } } }) as any
    const details = await db.incident_details.findMany({ where: { incident_id: incidentId }, include: { incident_damaged_houses_assessment: true } })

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
  // Return incident.region object as-is if it contains a `name` property.
  region: (typeof incident?.region === 'object' && incident?.region?.name) ? incident.region : normalizeLocation(incident?.region),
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

export async function GET(request: NextRequest) {
  try {
    const incidentId = extractIdFromRequest(request)
    if (!incidentId) return NextResponse.json({ error: 'Missing incident id' }, { status: 400 })

  const incident = await db.incident.findUnique({ where: { id: incidentId }, include: { account_incident_created_byToaccount: { include: { profile: true, user_level: true } } } }) as any
    if (!incident) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    const details = await db.incident_details.findMany({ where: { incident_id: incidentId }, include: { incident_damaged_houses_assessment: true } })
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
    console.error('Incident GET by id error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
