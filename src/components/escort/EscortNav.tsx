'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'
import {
  RiLayoutGridLine, RiCalendar2Line, RiUser3Line, RiLogoutBoxLine,
} from 'react-icons/ri'
import { cn } from '@/lib/utils'
import { LogoutModal } from '@/components/shared/LogoutModal'
import { Logo } from '@/components/shared/Logo'

const links = [
  { href: '/escort/dashboard',    label: 'Dashboard',    icon: RiLayoutGridLine },
  { href: '/escort/bookings',     label: 'Bookings',     icon: RiCalendar2Line },
  { href: '/escort/profile/edit', label: 'Profile',      icon: RiUser3Line },
]

export function EscortNav() {
  const pathname = usePathname()
  const [showLogout, setShowLogout] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)

  const handleSignOut = async () => {
    setIsSigningOut(true)
    await signOut({ callbackUrl: '/login' })
  }

  return (
    <>
      {/* ── Top header ───────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-40 bg-plum-950 border-b border-plum-700/30 shadow-sm">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 flex items-center h-14">

          {/* Logo — always visible */}
          <Logo href="/escort/dashboard" theme="dark" size="sm" className="flex-shrink-0 mr-6" />

          {/* Desktop tab links */}
          <div className="hidden sm:flex flex-1 h-full overflow-x-auto no-scrollbar">
            {links.map(({ href, label, icon: Icon }) => {
              const active = pathname === href || pathname.startsWith(href + '/')
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    'flex items-center gap-2 px-4 h-14 text-sm font-medium border-b-2 whitespace-nowrap transition-all',
                    active
                      ? 'border-rosegold-500 text-champagne-100'
                      : 'border-transparent text-champagne-200/50 hover:text-champagne-100 hover:border-plum-500',
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Link>
              )
            })}
          </div>

          {/* Escort badge pill */}
          <div className="hidden sm:flex ml-auto mr-3 flex-shrink-0">
            <span className="rounded-full bg-rosegold-500/10 border border-rosegold-500/30 px-3 py-1 text-[11px] font-semibold text-rosegold-400 tracking-wide uppercase">
              Escort Portal
            </span>
          </div>

          {/* Sign out — icon only on mobile, icon+label on desktop */}
          <button
            onClick={() => setShowLogout(true)}
            className="ml-auto flex-shrink-0 flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-medium text-champagne-200/50 hover:text-red-400 hover:bg-red-400/5 transition-all"
          >
            <RiLogoutBoxLine className="h-4 w-4" />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </header>

      {/* ── Mobile bottom navigation ──────────────────────────────────────── */}
      <nav className="sm:hidden fixed bottom-0 inset-x-0 z-40 bg-plum-950 border-t border-plum-700/30 shadow-[0_-4px_24px_rgba(15,10,20,0.4)]">
        <div className="grid grid-cols-3 h-16">
          {links.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(href + '/')
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  'flex flex-col items-center justify-center gap-1 transition-all',
                  active ? 'text-rosegold-400' : 'text-champagne-200/40 hover:text-champagne-100',
                )}
              >
                <Icon className={cn('h-5 w-5 transition-transform', active && 'scale-110')} />
                <span className="text-[10px] font-medium leading-none">{label}</span>
              </Link>
            )
          })}
        </div>
      </nav>

      <LogoutModal
        isOpen={showLogout}
        onClose={() => setShowLogout(false)}
        onConfirm={handleSignOut}
        isLoading={isSigningOut}
      />
    </>
  )
}
