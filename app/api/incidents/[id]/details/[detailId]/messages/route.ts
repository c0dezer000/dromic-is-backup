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
    const text = (body?.body || '').toString().trim()
    if (!text) return NextResponse.json({ error: 'Message body required' }, { status: 400 })

    const now = new Date()
    const msg = {
      id: crypto.randomUUID(),
      author_id: session.user.id,
      author_name: (session.user as any).username || (session.user as any).name || null,
      role: (session.user as any).role || null,
      body: text,
      action: body.action || null,
      detail_id: detailId,
      created_at: now.toISOString()
    }

    const updated = await db.$transaction(async (tx) => {
      const existing = await tx.incident_details.findUnique({ where: { id: detailId }, select: { validation_thread: true } })
      const thread = Array.isArray(existing?.validation_thread) ? existing!.validation_thread.slice() : []
      thread.push(msg)
      return tx.incident_details.update({ where: { id: detailId }, data: { validation_thread: thread } })
    })

    // Build lightweight incident summary with counts so the client can update
    // the incident card without a full refresh.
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
      console.warn('Failed to build incident summary after message append', e)
    }

    return NextResponse.json({ ok: true, message: msg, detail: updated, incident: incidentSummary })
  } catch (err: any) {
    console.error('Append message error', err)
    return NextResponse.json({ error: err?.message || 'Server error' }, { status: 500 })
  }
}
