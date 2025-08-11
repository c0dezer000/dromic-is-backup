import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import { CredentialsSignin } from 'next-auth'
import bcrypt from 'bcryptjs'
import { db } from '@/lib/db'
import { loginSchema } from '@/lib/validations/auth'

// Custom error class for inactive accounts
class AccountInactiveError extends CredentialsSignin {
  code = 'ACCOUNT_INACTIVE'
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        email: { label: 'Email or Username', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        try {
          const validatedFields = loginSchema.safeParse(credentials)
          
          if (!validatedFields.success) {
            return null
          }

          const { email, password } = validatedFields.data

          // Find user by email or username
          const user = await db.account.findFirst({
            where: {
              OR: [
                { email: email },
                { username: email }
              ]
            },
            include: {
              profile: true,
              user_level: true,
            },
          })

          if (!user || !user.password) {
            return null
          }

          // Check if account is active (case-insensitive)
          if (user.status?.toLowerCase() !== 'active') {
            // Return null to trigger CredentialsSignin, but we'll handle this in signIn callback
            return null
          }

          const passwordsMatch = await bcrypt.compare(password, user.password)
          
          if (!passwordsMatch) {
            return null
          }

          return {
            id: user.id,
            email: user.email || user.username || '',
            name: user.profile ? `${user.profile.firstname} ${user.profile.lastname}` : user.username || user.email || '',
            profileId: user.profileId || '',
            userLevel: user.user_level,
          }
        } catch (error) {
          // If it's our custom AccountInactiveError, re-throw it
          if (error instanceof AccountInactiveError) {
            throw error
          }
          // For other errors, return null (no logging to reduce terminal noise)
          return null
        }
      },
    }),
  ],
  callbacks: {
    async signIn({ user, credentials }) {
      // If user is null and we have credentials, check if it's an inactive account
      if (!user && credentials) {
        // Re-check the user to see if it exists but is inactive
        const existingUser = await db.account.findFirst({
          where: {
            OR: [
              { email: credentials.email as string },
              { username: credentials.email as string }
            ]
          }
        })
        
        if (existingUser && existingUser.status?.toLowerCase() !== 'active') {
          throw new Error('ACCOUNT_INACTIVE')
        }
      }
      return true
    },
    async jwt({ token, user }) {
      if (user) {
        token.profileId = user.profileId
        token.userLevel = user.userLevel
      }
      return token
    },
    async session({ session, token }) {
      if (token && token.sub) {
        session.user.id = token.sub
        session.user.profileId = token.profileId as string
        session.user.userLevel = token.userLevel as any
      }
      return session
    },
  },
  pages: {
    signIn: '/login',
  },
  session: {
    strategy: 'jwt',
  },
})