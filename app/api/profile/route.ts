import { NextRequest } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { userProfileSchema } from '@/lib/validations/user'

export async function PUT(request: NextRequest) {
  try {
    const session = await auth()
    
    if (!session?.user?.profileId) {
      return Response.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const validatedFields = userProfileSchema.safeParse(body)

    if (!validatedFields.success) {
      return Response.json(
        { error: 'Invalid input', details: validatedFields.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    const { firstName, lastName, phoneNumber, region, province, city, barangay, jobTitle, division } = validatedFields.data

    // Update profile
    const updatedProfile = await db.profile.update({
      where: { id: session.user.profileId },
      data: {
        firstname: firstName,
        lastname: lastName,
        phone_number: phoneNumber,
        region,
        province,
        city,
        barangay,
        job_title: jobTitle,
        division,
        updated_at: new Date(),
      },
    })

    return Response.json(
      { message: 'Profile updated successfully', profile: updatedProfile },
      { status: 200 }
    )
  } catch (error) {
    console.error('Profile update error:', error)
    return Response.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    const session = await auth()
    
    if (!session?.user?.profileId) {
      return Response.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const profile = await db.profile.findUnique({
      where: { id: session.user.profileId },
    })

    if (!profile) {
      return Response.json(
        { error: 'Profile not found' },
        { status: 404 }
      )
    }

    return Response.json({ profile }, { status: 200 })
  } catch (error) {
    console.error('Profile fetch error:', error)
    return Response.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}