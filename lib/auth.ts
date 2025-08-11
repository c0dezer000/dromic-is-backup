import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { db } from '@/lib/db'
import { loginSchema } from '@/lib/validations/auth'

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        email: { label: 'Email or Username', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        // Debug: log incoming credentials
        console.log('[NextAuth][authorize] Incoming credentials:', credentials)
        const validatedFields = loginSchema.safeParse(credentials)
        if (!validatedFields.success) {
          console.log('[NextAuth][authorize] Validation failed:', validatedFields.error)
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
        console.log('[NextAuth][authorize] User found:', user)

        if (!user) {
          console.log('[NextAuth][authorize] No user found for email/username:', email)
          return null
        }
        if (!user.password) {
          console.log('[NextAuth][authorize] User has no password set:', user)
          return null
        }
        if (user.status.toLowerCase() !== 'active') {
          console.log('[NextAuth][authorize] User status is not active:', user.status)
          return null
        }

        const passwordsMatch = await bcrypt.compare(password, user.password)
        console.log('[NextAuth][authorize] Passwords match:', passwordsMatch)
        if (!passwordsMatch) {
          console.log('[NextAuth][authorize] Password does not match for user:', email)
          return null
        }

        // Debug: successful login
        console.log('[NextAuth][authorize] Login successful for user:', email)
        return {
          id: user.id,
          email: user.email || user.username || '',
          name: user.profile ? `${user.profile.firstname} ${user.profile.lastname}` : user.username || user.email || '',
          profileId: user.profileId || '',
          userLevel: user.user_level,
        }
      },
    }),
  ],
  callbacks: {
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