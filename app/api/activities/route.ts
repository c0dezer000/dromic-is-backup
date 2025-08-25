import { NextRequest, NextResponse } from 'next/server';
import { getRecentActivities } from '../../../lib/activity-service';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    
    const result = await getRecentActivities(page, limit);
    
    return NextResponse.json({
      activities: result.activities,
      pagination: result.pagination,
    });
  } catch (error) {
    console.error('Error in activities API route:', error);
    return NextResponse.json(
      { 
        error: 'Failed to fetch activities',
        activities: [],
        pagination: {
          currentPage: 1,
          totalPages: 0,
          totalItems: 0,
          hasNext: false,
          hasPrev: false
        }
      },
      { status: 500 }
    );
  }
}