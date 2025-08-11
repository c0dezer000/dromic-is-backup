import { NextRequest } from 'next/server'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { username, email, phone_number } = body

    if (!username && !email && !phone_number) {
      return Response.json(
        { error: 'Username, email, or phone number is required' },
        { status: 400 }
      )
    }

    // Check for existing username and email in account table
    const existingAccount = await db.account.findFirst({
      where: {
        OR: [
          username ? { username } : {},
          email ? { email } : {},
        ].filter(condition => Object.keys(condition).length > 0),
      },
      select: {
        username: true,
        email: true,
      },
    })

    // Check for existing phone number in profile table
    const existingProfile = phone_number ? await db.profile.findFirst({
      where: {
        phone_number,
      },
      select: {
        phone_number: true,
      },
    }) : null

    const conflicts = []
    
    if (existingAccount) {
      if (username && existingAccount.username === username) {
        conflicts.push('username')
      }
      if (email && existingAccount.email === email) {
        conflicts.push('email')
      }
    }

    if (existingProfile && phone_number && existingProfile.phone_number === phone_number) {
      conflicts.push('phone number')
    }

    if (conflicts.length > 0) {
      return Response.json(
        { 
          available: false,
          conflicts,
          message: `${conflicts.join(' and ')} already exists`
        },
        { status: 200 }
      )
    }

    return Response.json(
      { 
        available: true,
        message: 'Username, email, and phone number are available'
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Availability check error:', error)
    return Response.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}