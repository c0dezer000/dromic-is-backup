import { NextRequest } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    // Fetch only LGU, FO, and CO user levels
    const userLevels = await db.user_level.findMany({
      where: {
        status: {
          in: ['Active', 'active'] // Handle both cases from your sample data
        },
        position: {
          in: ['Local Government Unit', 'Field Office', 'Central Office']
        }
      },
      select: {
        id: true,
        position: true,
        abbreviation: true,
        userLevel: true
      },
      orderBy: {
        userLevel: 'asc'
      }
    })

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