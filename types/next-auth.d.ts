import NextAuth from 'next-auth'
import type { user_level } from '@prisma/client'

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      email: string
      name: string
      profileId: string
      userLevel: user_level | null
    }
  }

  interface User {
    id: string
    email: string
    name: string
    profileId: string
    userLevel: user_level | null
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    profileId: string
    userLevel: user_level | null
  }
}