import { NextRequest } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get real-time counts from database
    const totalReports = await db.incident.count();
    console.log('Total incidents in database:', totalReports);
    
    const forValidation = await db.incident.count({
      where: { overall_status: 'For Validation' }
    });
    
    const validated = await db.incident.count({
      where: { overall_status: 'Validated' }
    });
    
    const draftReports = await db.incident.count({
      where: { overall_status: 'Draft' }
    });

    const activeIncidents = await db.incident.count({
      where: { overall_status: 'Active' }
    });

    console.log('Stats breakdown:', { totalReports, forValidation, validated, draftReports, activeIncidents });

    return Response.json({
      totalReports,
      forValidation,
      validated,
      draftReports,
      activeIncidents
    });
  } catch (error) {
    console.error('Incident stats fetch error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}
