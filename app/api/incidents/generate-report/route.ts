import { NextRequest } from 'next/server';
import { generateGoogleReport } from '@/lib/integrationController';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { incidentId } = body;
    
    if (!incidentId) {
      return new Response(JSON.stringify({ error: 'Missing incidentId' }), { status: 400 });
    }
    
    const result = await generateGoogleReport(incidentId);
    return new Response(JSON.stringify(result), { status: 200 });
  } catch (error) {
    console.error('Google Sheets report error:', error);
    return new Response(JSON.stringify({ error: 'Failed to generate report' }), { status: 500 });
  }
}
