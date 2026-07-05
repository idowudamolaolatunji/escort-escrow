import NextAuth from 'next-auth'
import Google from 'next-auth/providers/google'
import Credentials from 'next-auth/providers/credentials'
import { connectDB } from '@/lib/db'
import { User } from '@/models/User'
import { verifyPassword, hashPassword } from '@/lib/passwords'
import { generateReferralCode } from '@/lib/referral'
import { authConfig } from './auth.config'

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    Credentials({
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null

        try {
          await connectDB()
          const user = await User.findOne({
            email: String(credentials.email).toLowerCase().trim(),
          }).select('+passwordHash')

          if (!user || !user.isActive || !user.passwordHash) return null

          const valid = await verifyPassword(String(credentials.password), user.passwordHash)
          if (!valid) return null

          return {
            id: user._id.toString(),
            email: user.email,
            name: user.name,
            image: user.profilePhoto ?? null,
            role: user.role,
          }
        } catch {
          return null
        }
      },
    }),
  ],

  callbacks: {
    ...authConfig.callbacks,

    async signIn({ user, account }) {
      if (account?.provider === 'google') {
        try {
          await connectDB()
          const existing = await User.findOne({ email: user.email })

          if (existing) {
            if (!existing.isActive) return false
            if (!existing.profilePhoto && user.image) {
              await User.updateOne({ _id: existing._id }, { profilePhoto: user.image })
            }
          } else {
            const referralCode = generateReferralCode()
            await User.create({
              email: user.email,
              name: user.name,
              profilePhoto: user.image,
              role: 'client',
              referralCode,
              isVerified: true,
              isActive: true,
            })
          }
        } catch {
          return false
        }
      }
      return true
    },

    async jwt({ token, user, account, trigger }) {
      const now = Date.now()
      const ACCESS_TTL  = 15 * 60 * 1000        // 15 minutes
      const REFRESH_TTL = 7 * 24 * 60 * 60 * 1000 // 7 days

      // ── Initial sign-in ────────────────────────────────────────────────────
      if (user) {
        token.userId = user.id!
        token.role = ((user as { role?: string }).role ?? 'client') as 'client' | 'escort' | 'admin'
        token.accessTokenExpires  = now + ACCESS_TTL
        token.refreshTokenExpires = now + REFRESH_TTL
      }

      // ── Google sign-in: pull role + id from DB ────────────────────────────
      if (account?.provider === 'google' && token.email) {
        try {
          await connectDB()
          const dbUser = await User.findOne({ email: token.email })
          if (dbUser) {
            token.role   = dbUser.role
            token.userId = dbUser._id.toString()
          }
        } catch {}
      }

      // ── Manual session update (trigger === 'update') ──────────────────────
      if (trigger === 'update' && token.email) {
        try {
          await connectDB()
          const dbUser = await User.findOne({ email: token.email })
          if (dbUser) {
            token.role   = dbUser.role
            token.userId = dbUser._id.toString()
          }
        } catch {}
        token.accessTokenExpires = now + ACCESS_TTL
        return token
      }

      // ── Refresh token expired → force re-login ────────────────────────────
      if (token.refreshTokenExpires && now > token.refreshTokenExpires) {
        return { ...token, error: 'RefreshAccessTokenError' as const }
      }

      // ── Access token still valid → return as-is ───────────────────────────
      if (token.accessTokenExpires && now < token.accessTokenExpires) {
        return token
      }

      // ── Access token expired, refresh token still valid → refresh ─────────
      try {
        await connectDB()
        const dbUser = await User.findById(token.userId)
        if (!dbUser || !dbUser.isActive) {
          return { ...token, error: 'RefreshAccessTokenError' as const }
        }
        return {
          ...token,
          role:                dbUser.role,
          accessTokenExpires:  now + ACCESS_TTL,
        }
      } catch {
        return { ...token, error: 'RefreshAccessTokenError' as const }
      }
    },

    async session({ session, token }) {
      if (token && session.user) {
        session.user.id   = token.userId
        session.user.role = token.role
      }
      // Surface token errors to the client so it can force re-login
      if (token.error) {
        ;(session as { error?: string }).error = token.error
      }
      return session
    },
  },

  session: { strategy: 'jwt', maxAge: 7 * 24 * 60 * 60 },
  secret: process.env.NEXTAUTH_SECRET,
})
