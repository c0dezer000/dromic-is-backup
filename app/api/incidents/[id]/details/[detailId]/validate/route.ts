import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'

export async function POST(req: NextRequest, context: { params: { id: string, detailId: string } }) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const params = await context.params
    const incidentId = params.id
    const detailId = params.detailId
    if (!incidentId || !detailId) return NextResponse.json({ error: 'Missing parameters' }, { status: 400 })

    const body = await req.json()
    const decision = (body.decision || '').toString().toLowerCase()
    const comment = (body.comment || '').toString()

    if (!decision) return NextResponse.json({ error: 'Decision is required' }, { status: 400 })
    if (decision === 'rejected' && !comment.trim()) return NextResponse.json({ error: 'Comment required when rejecting' }, { status: 400 })

    const now = new Date()

    // Map client decision to stored detail_status
    let newStatus: string | undefined = undefined
    if (decision === 'accepted' || decision === 'accept' || decision === 'validated') newStatus = 'Validated'
    if (decision === 'rejected' || decision === 'reject') newStatus = 'Rejected'

    // Append a validation message into the detail's validation_thread JSON array
    // and update validation fields in a single transaction to avoid races.
    const updated = await db.$transaction(async (tx) => {
      const existing = await tx.incident_details.findUnique({ where: { id: detailId }, select: { validation_thread: true } })
      const thread = Array.isArray(existing?.validation_thread) ? existing!.validation_thread.slice() : []
      const msg = {
        id: crypto.randomUUID(),
        author_id: session.user.id,
        author_name: (session.user as any).username || (session.user as any).name || null,
        role: (session.user as any).role || null,
        body: comment || '',
        action: decision || null,
        detail_id: detailId,
        created_at: now.toISOString()
      }
      thread.push(msg)

      return tx.incident_details.update({
        where: { id: detailId },
        data: {
          detail_status: newStatus || undefined,
          validated_by: session.user.id,
          validated_at: now,
          validation_comments: comment || null,
          validation_thread: thread,
        }
      })
    })

    // Recompute a lightweight incident summary so the client can update counts
    // on the incident card (validated/pending/total) without a full list refresh.
    let incidentSummary: any = null
    try {
      const incidentRow = await db.incident.findUnique({ where: { id: incidentId }, select: { id: true, incident_name: true } })
      const details = await db.incident_details.findMany({ where: { incident_id: incidentId }, select: { detail_status: true, affected_families: true, affected_individuals: true } })
      const total_details = details.length
      const validated_details = details.filter((d: any) => (d.detail_status || '').toString().toLowerCase() === 'validated').length
      const pending_details = details.filter((d: any) => (d.detail_status || '').toString().toLowerCase() !== 'validated').length
      const hasRejected = details.some((d: any) => (d.detail_status || '').toString().toLowerCase() === 'rejected')
      const total_affected_families = details.reduce((sum: number, x: any) => sum + (Number(x.affected_families || 0)), 0)
      const total_affected_individuals = details.reduce((sum: number, x: any) => sum + (Number(x.affected_individuals || 0)), 0)
      incidentSummary = {
        id: incidentRow?.id || incidentId,
        incident_name: incidentRow?.incident_name || null,
        has_rejected_details: hasRejected,
        total_details,
        validated_details,
        pending_details,
        total_affected_families,
        total_affected_individuals,
      }
    } catch (e) {
      console.warn('Failed to build incident summary after validation', e)
    }

    return NextResponse.json({ ok: true, detail: updated, incident: incidentSummary })
  } catch (err: any) {
    console.error('Validation endpoint error', err)
    if (err && typeof err === 'object' && 'code' in err && err.code === 'P1001') {
      return NextResponse.json({ error: 'Database unavailable' }, { status: 503 })
    }
    return NextResponse.json({ error: err?.message || 'Server error' }, { status: 500 })
  }
}
