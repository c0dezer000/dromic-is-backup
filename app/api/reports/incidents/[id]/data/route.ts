import { NextResponse } from 'next/server'
import { getIncidentReport } from '@/lib/integrationController'

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params
    if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })
    const report = await getIncidentReport(id)
    return NextResponse.json(report)
  } catch (e: any) {
    console.error('GET /api/reports/incidents/[id]/data error:', e)
    return NextResponse.json({ error: e?.message || 'Failed to load report data' }, { status: 500 })
  }
}
