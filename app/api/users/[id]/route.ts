import { NextRequest } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  try {
    const session = await auth()
    
    // Check if user has admin privileges
    if (!session?.user?.userLevel?.position || 
        !['National', 'Regional', 'Admin'].includes(session.user.userLevel.position)) {
      return Response.json(
        { error: 'Unauthorized' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { status, user_levelId } = body

    const updateData: Record<string, unknown> = {}
    
    if (status) {
      updateData.status = status
    }
    
    if (user_levelId) {
      updateData.user_levelId = user_levelId
    }

    updateData.updated_at = new Date()

    const updatedUser = await db.account.update({
      where: { id },
      data: updateData,
      include: {
        profile: true,
        user_level: true,
      },
    })

    return Response.json(
      { message: 'User updated successfully', user: updatedUser },
      { status: 200 }
    )
  } catch (error) {
    console.error('User update error:', error)
    return Response.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  try {
    const session = await auth()
    
    // Check if user has admin privileges
    if (!session?.user?.userLevel?.position || 
        !['National', 'Regional', 'Admin'].includes(session.user.userLevel.position)) {
      return Response.json(
        { error: 'Unauthorized' },
        { status: 403 }
      )
    }

    // Prevent self-deletion
    if (id === session.user.id) {
      return Response.json(
        { error: 'Cannot delete your own account' },
        { status: 400 }
      )
    }

    // Get user to delete their profile as well
    const user = await db.account.findUnique({
      where: { id },
      include: { profile: true },
    })

    if (!user) {
      return Response.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Delete account (profile will be deleted due to cascade)
    await db.account.delete({
      where: { id },
    })

    return Response.json(
      { message: 'User deleted successfully' },
      { status: 200 }
    )
  } catch (error) {
    console.error('User deletion error:', error)
    return Response.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  try {
    const session = await auth()
    
    // Check if user has admin privileges or is requesting their own data
    if (!session?.user?.userLevel?.position || 
        (!['National', 'Regional', 'Admin'].includes(session.user.userLevel.position) && 
         session.user.id !== id)) {
      return Response.json(
        { error: 'Unauthorized' },
        { status: 403 }
      )
    }

    const user = await db.account.findUnique({
      where: { id },
      include: {
        profile: true,
        user_level: true,
      },
    })

    if (!user) {
      return Response.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    return Response.json({ user }, { status: 200 })
  } catch (error) {
    console.error('User fetch error:', error)
    return Response.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}