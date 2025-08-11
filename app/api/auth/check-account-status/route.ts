import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json()

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      )
    }

    // Find user by email or username
    const user = await db.account.findFirst({
      where: {
        OR: [
          { email: email },
          { username: email }
        ]
      },
      select: {
        id: true,
        status: true
      }
    })

    if (!user) {
      return NextResponse.json({
        exists: false,
        status: null
      })
    }

    return NextResponse.json({
      exists: true,
      status: user.status?.toLowerCase() || null
    })
  } catch (error) {
    console.error('Check account status error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}