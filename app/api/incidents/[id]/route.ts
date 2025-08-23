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
  // Include details that currently point to this incident OR were originally created for it
  const details = await db.incident_details.findMany({
    where: { OR: [ { incident_id: id }, { original_incident_id: id } ] },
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

  // Enrich details with original incident name where applicable (so FO can show LGU's title)
  const originalIds = Array.from(new Set(mappedDetails.map((d: any) => d.original_incident_id).filter(Boolean)));
  let originalNameMap: Record<string, string> = {};
  if (originalIds.length > 0) {
    const originals = await db.incident.findMany({ where: { id: { in: originalIds } }, select: { id: true, incident_name: true } });
    originalNameMap = originals.reduce((m: Record<string, string>, o: any) => { m[o.id] = o.incident_name || ''; return m }, {});
  }

  const mappedDetailsWithOriginalName = mappedDetails.map((d: any) => {
    const persisted = d.sub_incident_name || null
    const lookedUp = d.original_incident_id ? (originalNameMap[d.original_incident_id] || null) : null
    return { ...d, original_incident_name: persisted || lookedUp }
  });

  // Filter out truly empty details (no location, zero counts, no summary)
  const nonEmptyDetails = mappedDetailsWithOriginalName.filter((det: any) => {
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
  const fallbackDetail = nonEmptyDetails.find((d: any) => d.original_incident_id === id) || nonEmptyDetails[0] || null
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

  // Load incident to detect merge state (child -> parent)
  const incidentRow = await db.incident.findUnique({ where: { id }, select: { merged_into: true } })
  const parentId = incidentRow?.merged_into || null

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
          // Build common payload fields
          const basePayload: any = {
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
            // Existing detail. Load its current incident_id to avoid moving it back from parent to child.
            const existing = await tx.incident_details.findUnique({ where: { id: d.id }, select: { incident_id: true } })
            if (existing && existing.incident_id && parentId && existing.incident_id !== id) {
              // This detail currently lives under the parent. Update it in-place on the parent (do NOT change incident_id).
              await tx.incident_details.update({ where: { id: d.id }, data: { ...basePayload, original_incident_id: (await tx.incident_details.findUnique({ where: { id: d.id }, select: { original_incident_id: true } })).original_incident_id || id } })
            } else {
              // Detail is local to this incident (or parentId not set) - update as usual and ensure incident_id remains this incident
              await tx.incident_details.update({ where: { id: d.id }, data: { incident_id: id, ...basePayload } })
            }
          } else {
            // New detail - if this incident has been merged into a parent, create the new detail under the parent and set original_incident_id
            if (parentId) {
              await tx.incident_details.create({ data: { id: crypto.randomUUID(), incident_id: parentId, original_incident_id: id, created_at: now, ...basePayload } })
            } else {
              await tx.incident_details.create({ data: { id: crypto.randomUUID(), incident_id: id, created_at: now, ...basePayload } })
            }
          }

          // Upsert damaged houses assessment only when values provided (>0)
          if ((d.partially_damaged ?? 0) > 0 || (d.totally_damaged ?? 0) > 0) {
            // Choose the correct detailId: prefer the provided id, otherwise pick the most-recent detail for the target incident (parent or child)
            const targetIncidentForNew = parentId ? parentId : id
            const detailId = d.id || (await tx.incident_details.findFirst({ where: { incident_id: targetIncidentForNew }, orderBy: { updated_at: 'desc' } }))?.id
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

        // After processing incoming details, remove any truly empty detail rows.
        // If this incident is merged, the authoritative details live under the parent, so delete empties under the parent for this original_incident_id.
    const deleteWhere: any = parentId ? {
          incident_id: parentId,
          original_incident_id: id,
        } : { incident_id: id }

        await tx.incident_details.deleteMany({
          where: {
            ...deleteWhere,
            AND: [
              { OR: [{ barangay: null }, { barangay: '' }] },
              { OR: [{ affected_families: 0 }, { affected_families: null }] },
              { OR: [{ affected_individuals: 0 }, { affected_individuals: null }] },
              { OR: [{ families_4ps: 0 }, { families_4ps: null }] },
              { OR: [{ summary: null }, { summary: '' }] },
            ],
          },
        })

        // If this incident is a merged child, recalculate parent aggregates and update parent incident metadata timestamps
        if (parentId) {
          const detailsAgg = await tx.incident_details.aggregate({
            where: { incident_id: parentId },
            _sum: { affected_families: true, affected_individuals: true, families_4ps: true },
            _count: { id: true },
          })

          // Update parent's timestamps and optional aggregate fields if schema has them
          await tx.incident.update({
            where: { id: parentId },
            data: {
              updated_at: now,
              last_modified_by: session.user.id,
              last_modified_at: now,
            }
          })
        }
      })
    }

    // Propagate incident-level location/summary changes to moved details under the parent after details processing
    if (parentId) {
      const detailUpdateData: any = {}
      if ('region' in body || 'region_name' in body) detailUpdateData.region = body.region_name || body.region || null
      if ('province' in body || 'province_name' in body) detailUpdateData.province = body.province_name || body.province || null
      if ('city' in body || 'city_name' in body || 'city_municipality' in body) detailUpdateData.city_municipality = body.city_name || body.city || body.city_municipality || null
      if ('barangay' in body || 'barangay_name' in body) detailUpdateData.barangay = body.barangay_name || body.barangay || null
  if ('summary' in body) detailUpdateData.summary = body.summary || null
  // Propagate LGU incident name to moved detail rows so FO views reflect updates
  if ('incident_name' in body) detailUpdateData.sub_incident_name = body.incident_name ?? null

      if (Object.keys(detailUpdateData).length > 0) {
        await db.incident_details.updateMany({
          where: { original_incident_id: id, incident_id: parentId },
          data: { ...detailUpdateData, updated_at: new Date() }
        })

        // Recompute parent aggregates and update parent metadata
        const detailsAgg2 = await db.incident_details.aggregate({
          where: { incident_id: parentId },
          _sum: { affected_families: true, affected_individuals: true, families_4ps: true },
          _count: { id: true },
        })

        await db.incident.update({
          where: { id: parentId },
          data: {
            updated_at: new Date(),
            last_modified_by: session.user.id,
            last_modified_at: new Date(),
          }
        })
      }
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

  // Support PATCH for partial updates — mirrors PUT behavior but accepts partial payloads
  export async function PATCH(req: NextRequest, context: { params: { id: string } }) {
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

      // Load incident to detect merge state (child -> parent)
      const incidentRow = await db.incident.findUnique({ where: { id }, select: { merged_into: true } })
      const parentId = incidentRow?.merged_into || null

      // Update incident basic fields if present (only fields provided will be updated)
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

      // Upsert incident_details if provided
      const incomingDetails: any[] = Array.isArray(body.incident_details) ? body.incident_details : []
      if (incomingDetails.length > 0) {
        await db.$transaction(async (tx: any) => {
          for (const d of incomingDetails) {
            const basePayload: any = {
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
              const existing = await tx.incident_details.findUnique({ where: { id: d.id }, select: { incident_id: true } })
              if (existing && existing.incident_id && parentId && existing.incident_id !== id) {
                await tx.incident_details.update({ where: { id: d.id }, data: { ...basePayload, original_incident_id: (await tx.incident_details.findUnique({ where: { id: d.id }, select: { original_incident_id: true } })).original_incident_id || id } })
              } else {
                await tx.incident_details.update({ where: { id: d.id }, data: { incident_id: id, ...basePayload } })
              }
            } else {
              if (parentId) {
                await tx.incident_details.create({ data: { id: crypto.randomUUID(), incident_id: parentId, original_incident_id: id, created_at: now, ...basePayload } })
              } else {
                await tx.incident_details.create({ data: { id: crypto.randomUUID(), incident_id: id, created_at: now, ...basePayload } })
              }
            }

            if ((d.partially_damaged ?? 0) > 0 || (d.totally_damaged ?? 0) > 0) {
              const targetIncidentForNew = parentId ? parentId : id
              const detailId = d.id || (await tx.incident_details.findFirst({ where: { incident_id: targetIncidentForNew }, orderBy: { updated_at: 'desc' } }))?.id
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

          const deleteWhere: any = parentId ? {
            incident_id: parentId,
            original_incident_id: id,
          } : { incident_id: id }

          await tx.incident_details.deleteMany({
            where: {
              ...deleteWhere,
              AND: [
                { OR: [{ barangay: null }, { barangay: '' }] },
                { OR: [{ affected_families: 0 }, { affected_families: null }] },
                { OR: [{ affected_individuals: 0 }, { affected_individuals: null }] },
                { OR: [{ families_4ps: 0 }, { families_4ps: null }] },
                { OR: [{ summary: null }, { summary: '' }] },
              ],
            },
          })

          if (parentId) {
            const detailsAgg = await tx.incident_details.aggregate({
              where: { incident_id: parentId },
              _sum: { affected_families: true, affected_individuals: true, families_4ps: true },
              _count: { id: true },
            })

            await tx.incident.update({
              where: { id: parentId },
              data: {
                updated_at: now,
                last_modified_by: session.user.id,
                last_modified_at: now,
              }
            })
          }
        })
      }

      // After transaction, propagate incident-level location/summary updates to moved details under parent
      if (parentId) {
        const detailUpdateData: any = {}
        if ('region' in body || 'region_name' in body) detailUpdateData.region = body.region_name || body.region || null
        if ('province' in body || 'province_name' in body) detailUpdateData.province = body.province_name || body.province || null
        if ('city' in body || 'city_name' in body || 'city_municipality' in body) detailUpdateData.city_municipality = body.city_name || body.city || body.city_municipality || null
        if ('barangay' in body || 'barangay_name' in body) detailUpdateData.barangay = body.barangay_name || body.barangay || null
  if ('summary' in body) detailUpdateData.summary = body.summary || null
  // Propagate LGU incident name to moved detail rows so FO views reflect updates
  if ('incident_name' in body) detailUpdateData.sub_incident_name = body.incident_name ?? null

        if (Object.keys(detailUpdateData).length > 0) {
          await db.incident_details.updateMany({
            where: { original_incident_id: id, incident_id: parentId },
            data: { ...detailUpdateData, updated_at: new Date() }
          })

          await db.incident.update({
            where: { id: parentId },
            data: {
              updated_at: new Date(),
              last_modified_by: session.user.id,
              last_modified_at: new Date(),
            }
          })
        }
      }

      const data = await hydrateIncident(id)
      return NextResponse.json(data)
    } catch (err) {
      console.error('PATCH /api/incidents/[id] error', err)
      if (err && typeof err === 'object' && 'code' in (err as any) && (err as any).code === 'P1001') {
        return NextResponse.json({ error: 'Database unavailable' }, { status: 503 })
      }
      return NextResponse.json({ error: 'Server error' }, { status: 500 })
    }
  }

