import { NextRequest } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    // By default return all user levels. Optionally filter to active only via ?active=true
    const url = new URL(request.url)
    const activeOnly = url.searchParams.get('active') === 'true'

    const queryOptions: any = {
      select: {
        id: true,
        position: true,
        abbreviation: true,
        userLevel: true,
        status: true
      },
      orderBy: {
        userLevel: 'asc'
      }
    }

    if (activeOnly) {
      queryOptions.where = { status: { in: ['Active', 'active'] } }
    }

    const userLevels = await db.user_level.findMany(queryOptions)

    return Response.json(userLevels)
  } catch (error) {
    console.error('Error fetching user levels:', error)
    return Response.json(
      { 
        success: false,
        error: 'Failed to fetch user levels' 
      },
      { status: 500 }
    )
  }
}