import 'next-auth'
import 'next-auth/jwt'

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      email: string
      name: string
      image?: string | null
      role: 'client' | 'escort' | 'admin'
    }
  }

  interface User {
    role?: 'client' | 'escort' | 'admin'
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    role: 'client' | 'escort' | 'admin'
    userId: string
    accessTokenExpires: number   // unix ms — short-lived (15 min)
    refreshTokenExpires: number  // unix ms — long-lived (7 days)
    error?: 'RefreshAccessTokenError'
  }
}
