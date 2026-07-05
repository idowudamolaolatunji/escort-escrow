'use client'

import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { RiMenuLine, RiCloseLine, RiUserLine, RiLogoutBoxLine, RiDashboardLine, RiHeart3Fill } from 'react-icons/ri'
import { cn } from '@/lib/utils'
import { Logo } from '@/components/shared/Logo'

export function Navbar() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)

  const user = session?.user
  const isEscort = user?.role === 'escort'
  const isAdmin = user?.role === 'admin'

  const dashboardHref = isAdmin ? '/admin' : isEscort ? '/escort/dashboard' : '/discover'
  const dashboardLabel = isAdmin ? 'Admin' : isEscort ? 'Dashboard' : 'Discover'
  const DashboardIcon = !isAdmin && !isEscort ? RiHeart3Fill : RiDashboardLine

  const handleSignOut = async () => {
    await signOut({ redirect: false })
    router.push('/')
  }

  return (
    <nav className="fixed top-0 inset-x-0 z-50 bg-plum-950/95 backdrop-blur-md border-b border-plum-700/30">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Logo href="/" theme="dark" size="md" />

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link href="/#how-it-works" className="text-sm text-champagne-200/70 hover:text-champagne-100 transition-colors">
              How It Works
            </Link>
            <Link href="/#categories" className="text-sm text-champagne-200/70 hover:text-champagne-100 transition-colors">
              Services
            </Link>
            <Link href="/become-an-escort" className="text-sm text-champagne-200/70 hover:text-champagne-100 transition-colors">
              Become an Escort
            </Link>
          </div>

          {/* Auth buttons */}
          <div className="hidden md:flex items-center gap-3">
            {status === 'loading' ? (
              <div className="h-8 w-20 animate-pulse rounded-xl bg-plum-700/50" />
            ) : user ? (
              <div className="flex items-center gap-3">
                <Link
                  href={dashboardHref}
                  className="flex items-center gap-2 rounded-xl bg-plum-700/50 px-4 py-2 text-sm font-medium text-champagne-100 hover:bg-plum-700 transition-all"
                >
                  <DashboardIcon className={cn('h-4 w-4', !isAdmin && !isEscort && 'text-rosegold-500')} />
                  {dashboardLabel}
                </Link>
                <button
                  onClick={handleSignOut}
                  className="flex items-center gap-2 rounded-xl border border-plum-600/40 px-4 py-2 text-sm font-medium text-champagne-200/70 hover:text-champagne-100 hover:border-plum-500 transition-all"
                >
                  <RiLogoutBoxLine className="h-4 w-4" />
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  href="/login"
                  className="text-sm font-medium text-champagne-200/80 hover:text-champagne-100 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/signup"
                  className="flex items-center gap-1.5 rounded-xl bg-rosegold-500 px-5 py-2 text-sm font-semibold text-plum-950 transition-all hover:bg-rosegold-600"
                >
                  <RiHeart3Fill className="h-3.5 w-3.5" />
                  Start Matching
                </Link>
              </div>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden text-champagne-100 p-2"
            onClick={() => setMenuOpen(v => !v)}
          >
            {menuOpen ? <RiCloseLine className="h-6 w-6" /> : <RiMenuLine className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-plum-700/30 bg-plum-950 px-4 py-4 space-y-3">
          <Link href="/#how-it-works" onClick={() => setMenuOpen(false)} className="block text-sm text-champagne-200/70 hover:text-champagne-100 py-2">
            How It Works
          </Link>
          <Link href="/#categories" onClick={() => setMenuOpen(false)} className="block text-sm text-champagne-200/70 hover:text-champagne-100 py-2">
            Services
          </Link>
          <Link href="/become-an-escort" onClick={() => setMenuOpen(false)} className="block text-sm text-champagne-200/70 hover:text-champagne-100 py-2">
            Become an Escort
          </Link>
          <div className="pt-2 border-t border-plum-700/30 flex flex-col gap-2">
            {user ? (
              <>
                <Link href={dashboardHref} onClick={() => setMenuOpen(false)} className="rounded-xl bg-plum-700/50 px-4 py-2.5 text-sm font-medium text-champagne-100 text-center">
                  {dashboardLabel}
                </Link>
                <button onClick={handleSignOut} className="rounded-xl border border-plum-600/40 px-4 py-2.5 text-sm text-champagne-200/70 text-center">
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link href="/login" onClick={() => setMenuOpen(false)} className="rounded-xl border border-plum-600/40 px-4 py-2.5 text-sm font-medium text-champagne-200/80 text-center">
                  Sign In
                </Link>
                <Link href="/signup" onClick={() => setMenuOpen(false)} className="rounded-xl bg-rosegold-500 px-4 py-2.5 text-sm font-semibold text-plum-950 text-center">
                  Start Matching
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}
