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
    include: { incident_damaged_houses_assessment: true },
    orderBy: { created_at: 'asc' }
  })

  const mappedDetails = details.map((d: any) => {
    const dha = (d.incident_damaged_houses_assessment && d.incident_damaged_houses_assessment[0]) || null
  const copy = { ...d }
  // Ensure date_of_occurrence is present for frontend; fall back to reported_datetime when available
  copy.date_of_occurrence = d.date_of_occurrence || d.reported_datetime || null
  copy.partially_damaged = dha ? (dha.partially_damaged || 0) : (d.partially_damaged || 0)
  copy.totally_damaged = dha ? (dha.totally_damaged || 0) : (d.totally_damaged || 0)
  copy.families_4ps = d.families_4ps || 0
  return copy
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

  // NOTE: defer applying incident-level updates until after any detail upserts
  // so we can consolidate writes and avoid race conditions. We will run the
  // update after handling incident_details below.

    // If client provided an array of incident_details, upsert each detail and its damaged-houses assessment.
    if (Array.isArray(body.incident_details) && body.incident_details.length > 0) {
      for (const det of body.incident_details) {
        const mapped: any = {}
        // map location/name fields (client uses *_name for display values)
        if (det.region_name !== undefined) mapped.region = det.region_name || null
        if (det.province_name !== undefined) mapped.province = det.province_name || null
        if (det.city_name !== undefined) mapped.city_municipality = det.city_name || null
        if (det.city !== undefined && mapped.city_municipality == null) mapped.city_municipality = det.city || null
        if (det.barangay_name !== undefined) mapped.barangay = det.barangay_name || null
        if (det.barangay !== undefined && mapped.barangay == null) mapped.barangay = det.barangay || null

        if (det.affected_families !== undefined) mapped.affected_families = Number(det.affected_families || 0)
        if (det.affected_individuals !== undefined) mapped.affected_individuals = Number(det.affected_individuals || 0)
        if (det.families_4ps !== undefined) mapped.families_4ps = Number(det.families_4ps || 0)
        if (det.sub_category !== undefined) mapped.sub_category = det.sub_category || null
        if (det.summary !== undefined) mapped.summary = det.summary || ''
        if (det.reported_datetime !== undefined) mapped.reported_datetime = det.reported_datetime ? new Date(det.reported_datetime) : null
        if (det.disaster_type !== undefined) mapped.disaster_type = det.disaster_type || null

        // Upsert the detail row
        if (det.id) {
          await db.incident_details.update({ where: { id: det.id }, data: { ...mapped, updated_at: new Date() } })
          // handle damaged houses for this detail
          if (det.partially_damaged !== undefined || det.totally_damaged !== undefined) {
            const partially = Number(det.partially_damaged || 0)
            const totally = Number(det.totally_damaged || 0)
            const existingDha = await db.incident_damaged_houses_assessment.findFirst({ where: { incident_details_id: det.id } })
            if (existingDha) {
              await db.incident_damaged_houses_assessment.update({ where: { id: existingDha.id }, data: { partially_damaged: partially, totally_damaged: totally, updated_at: new Date() } })
            } else {
              await db.incident_damaged_houses_assessment.create({ data: { id: crypto.randomUUID(), incident_details_id: det.id, partially_damaged: partially, totally_damaged: totally, created_at: new Date(), updated_at: new Date() } })
            }
          }
        } else {
          // create new detail when no id provided
          const created = await db.incident_details.create({ data: {
            id: crypto.randomUUID(),
            incident_id: id,
            region: mapped.region || null,
            province: mapped.province || null,
            city_municipality: mapped.city_municipality || null,
            barangay: mapped.barangay || null,
            affected_families: mapped.affected_families || 0,
            affected_individuals: mapped.affected_individuals || 0,
            families_4ps: mapped.families_4ps || 0,
            disaster_type: mapped.disaster_type || null,
            sub_category: mapped.sub_category || null,
            sub_incident_name: det.sub_incident_name || null,
            summary: mapped.summary || '',
            reported_datetime: mapped.reported_datetime || new Date(),
            created_by: session.user.id,
            created_at: new Date(),
            updated_at: new Date(),
          }})
          if (det.partially_damaged !== undefined || det.totally_damaged !== undefined) {
            const partially = Number(det.partially_damaged || 0)
            const totally = Number(det.totally_damaged || 0)
            await db.incident_damaged_houses_assessment.create({ data: { id: crypto.randomUUID(), incident_details_id: created.id, partially_damaged: partially, totally_damaged: totally, created_at: new Date(), updated_at: new Date() } })
          }
        }
      }
    } else {
      // Resolve detail id (legacy single-detail payload support)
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
      if (body.date_of_occurrence !== undefined) detailData.reported_datetime = body.date_of_occurrence ? new Date(body.date_of_occurrence) : null

      if (detailId && Object.keys(detailData).length > 0) {
        await db.incident_details.update({ where: { id: detailId }, data: detailData })
      }

      // Damaged houses assessment (legacy single-detail fields)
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
    }

    // Apply pending incident-level update (if any) now that details have been upserted
    if (Object.keys(incidentUpdate).length > 0) {
      try {
        await db.incident.update({ where: { id }, data: incidentUpdate })
      } catch (err) {
        console.error('Failed to apply incident-level update:', err)
        // continue — we'll still attempt to return the current incident state
      }
    }

    // Recompute and persist aggregate totals from non-empty details so
    // any consumers that read stored incident aggregates see updated values.
    try {
      const allDetails = await db.incident_details.findMany({ where: { incident_id: id }, include: { incident_damaged_houses_assessment: true } })
      const isBlank = (v: any) => v == null || String(v).trim() === ''
      const nonEmpty = allDetails.filter((det: any) => {
        const missingBarangay = isBlank(det.barangay)
        const zeroNums = Number(det.affected_families || 0) === 0
          && Number(det.affected_individuals || 0) === 0
          && Number(det.families_4ps || 0) === 0
        const dha = (det.incident_damaged_houses_assessment && det.incident_damaged_houses_assessment[0]) || null
        const zeroDamaged = (dha ? (Number(dha.partially_damaged || 0) === 0 && Number(dha.totally_damaged || 0) === 0) : (Number(det.partially_damaged || 0) === 0 && Number(det.totally_damaged || 0) === 0))
        const noSummary = isBlank(det.summary)
        return !(missingBarangay && zeroNums && zeroDamaged && noSummary)
      })

      const total_affected_families = nonEmpty.reduce((s: number, x: any) => s + (Number(x.affected_families || 0)), 0)
      const total_affected_individuals = nonEmpty.reduce((s: number, x: any) => s + (Number(x.affected_individuals || 0)), 0)
      const total_families_4ps = nonEmpty.reduce((s: number, x: any) => s + (Number(x.families_4ps || 0)), 0)
      // damaged houses: prefer joined assessment if present
      let total_partially_damaged = 0
      let total_totally_damaged = 0
      for (const d of nonEmpty) {
        const dha = (d.incident_damaged_houses_assessment && d.incident_damaged_houses_assessment[0]) || null
        if (dha) {
          total_partially_damaged += Number(dha.partially_damaged || 0)
          total_totally_damaged += Number(dha.totally_damaged || 0)
        } else {
          // incident_details table does not persist damaged houses in this schema;
          // if assessment missing, treat as zero
          total_partially_damaged += 0
          total_totally_damaged += 0
        }
      }

      // Persist totals back to incident row
      try {
        await db.incident.update({ where: { id }, data: {
          total_affected_families,
          total_affected_individuals,
          total_families_4ps: total_families_4ps || undefined,
          total_partially_damaged: total_partially_damaged || undefined,
          total_totally_damaged: total_totally_damaged || undefined,
          updated_at: new Date(),
        }})
      } catch (err) {
        console.error('Failed to persist computed totals on incident:', err)
      }
    } catch (err) {
      console.error('Failed to recompute/persist incident totals:', err)
    }

    // Return updated incident shaped like the GET list by re-hydrating the
    // incident (this ensures parity with the GET response shape)
    const refreshed = await hydrateIncident(id)
    if (!refreshed) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json(refreshed)
    
  } catch (error) {
    console.error('Incident PUT error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}


