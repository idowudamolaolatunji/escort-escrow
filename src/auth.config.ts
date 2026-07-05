import type { NextAuthConfig } from 'next-auth'
import { NextResponse } from 'next/server'

export const authConfig = {
  pages: {
    signIn: '/login',
    error: '/login',
  },
  providers: [],
  callbacks: {
    // Edge-safe: maps token.role → session.user.role so the middleware
    // authorized() callback can read the role without hitting the DB.
    session({ session, token }) {
      if (token && session.user) {
        (session.user as { role?: string }).role     = token.role as string
        ;(session.user as { id?: string }).id        = token.sub as string
      }
      return session
    },

    authorized({ auth, request }) {
      const { nextUrl } = request
      const isLoggedIn = !!auth?.user
      const role = (auth?.user as { role?: string })?.role
      const tokenError = (auth as { error?: string } | null)?.error

      // Refresh token expired — kick back to login
      if (tokenError === 'RefreshAccessTokenError') {
        const loginUrl = new URL('/login', nextUrl)
        loginUrl.searchParams.set('callbackUrl', nextUrl.href)
        return NextResponse.redirect(loginUrl)
      }

      const host = request.headers.get('host') ?? ''
      const adminDomain = process.env.NEXT_PUBLIC_ADMIN_DOMAIN ?? 'admin.localhost:3000'

      // ── Admin subdomain ────────────────────────────────────────────────
      if (host === adminDomain) {
        if (!isLoggedIn || role !== 'admin') {
          return NextResponse.redirect(new URL('/login', nextUrl))
        }
        if (!nextUrl.pathname.startsWith('/admin')) {
          const url = nextUrl.clone()
          url.pathname = '/admin' + (url.pathname === '/' ? '' : url.pathname)
          return NextResponse.rewrite(url)
        }
        return true
      }

      // ── Block non-admins from /admin/* on main domain ─────────────────
      if (nextUrl.pathname.startsWith('/admin')) {
        if (!isLoggedIn || role !== 'admin') {
          return NextResponse.redirect(new URL('/', nextUrl))
        }
        return true
      }

      // ── Protected client routes ────────────────────────────────────────
      const clientProtected = ['/discover', '/bookings', '/profile', '/order']
      if (clientProtected.some(p => nextUrl.pathname.startsWith(p))) {
        if (!isLoggedIn) {
          const loginUrl = new URL('/login', nextUrl)
          loginUrl.searchParams.set('callbackUrl', nextUrl.href)
          return NextResponse.redirect(loginUrl)
        }
        // Only clients may access these routes
        if (role === 'escort') return NextResponse.redirect(new URL('/escort/dashboard', nextUrl))
        if (role === 'admin')  return NextResponse.redirect(new URL('/admin', nextUrl))
        return true
      }

      // ── Protected escort routes ────────────────────────────────────────
      if (nextUrl.pathname.startsWith('/escort/dashboard') ||
          nextUrl.pathname.startsWith('/escort/bookings') ||
          nextUrl.pathname.startsWith('/escort/profile')) {
        if (!isLoggedIn) {
          const loginUrl = new URL('/login', nextUrl)
          loginUrl.searchParams.set('callbackUrl', nextUrl.href)
          return NextResponse.redirect(loginUrl)
        }
        if (role !== 'escort' && role !== 'admin') {
          return NextResponse.redirect(new URL('/discover', nextUrl))
        }
        return true
      }

      // ── Redirect authenticated users away from auth pages ─────────────
      const authPaths = ['/login', '/signup', '/become-an-escort']
      if (isLoggedIn && authPaths.some(p => nextUrl.pathname === p)) {
        const dest = role === 'escort' ? '/escort/dashboard' : '/discover'
        return NextResponse.redirect(new URL(dest, nextUrl))
      }

      return true
    },
  },
} satisfies NextAuthConfig
