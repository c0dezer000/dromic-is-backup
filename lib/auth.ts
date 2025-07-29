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

        if (!user || !user.password || user.status !== 'active') {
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