import { NextRequest } from 'next/server'
import bcrypt from 'bcryptjs'
import { randomUUID } from 'crypto'
import { db } from '@/lib/db'
import { registerSchema } from '@/lib/validations/auth'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedFields = registerSchema.safeParse(body)

    if (!validatedFields.success) {
      return Response.json(
        { error: 'Invalid input', details: validatedFields.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    const { 
      email, 
      username, 
      password, 
      firstName, 
      middleName, 
      lastName, 
      nameExt, 
      dateOfBirth, 
      phoneNumber, 
      address, 
      region, 
      province, 
      city, 
      position, 
      jobTitle, 
      division,
      qrtOptIn,
      termsAccepted 
    } = validatedFields.data

    // Check if user already exists
    const existingUser = await db.account.findFirst({
      where: {
        OR: [
          { email },
          { username },
        ],
      },
    })

    if (existingUser) {
      return Response.json(
        { error: 'User with this email or username already exists' },
        { status: 400 }
      )
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12)

    // Get selected user level
    const selectedUserLevel = await db.user_level.findUnique({
      where: { id: position },
    })

    if (!selectedUserLevel) {
      return Response.json(
        { error: 'Selected user level not found' },
        { status: 400 }
      )
    }

    // Create profile first
    const profile = await db.profile.create({
      data: {
        id: randomUUID(),
        firstname: firstName,
        middlename: middleName || null,
        lastname: lastName,
        name_ext: nameExt || null,
        date_of_birth: dateOfBirth ? new Date(dateOfBirth) : null,
        phone_number: phoneNumber || null,
        address: address || null,
        region,
        province,
        city,
        job_title: jobTitle || null,
        division: division || null,
        QRT: qrtOptIn || false,
        status: 'Inactive',
      },
    })

    // Create account
    const account = await db.account.create({
      data: {
        id: randomUUID(),
        email,
        username,
        password: hashedPassword,
        profileId: profile.id,
        user_levelId: selectedUserLevel.id,
        status: 'Inactive',
        terms_accepted: termsAccepted,
      },
    })

    return Response.json(
      { message: 'User created successfully', userId: account.id },
      { status: 201 }
    )
  } catch (error) {
    console.error('Registration error:', error)
    return Response.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}