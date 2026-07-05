'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'
import {
  RiDashboardLine, RiGroupLine, RiUserStarLine, RiListCheck2,
  RiCalendarLine, RiMoneyDollarCircleLine, RiSettings4Line, RiLogoutBoxLine,
} from 'react-icons/ri'
import { cn } from '@/lib/utils'
import { LogoutModal } from '@/components/shared/LogoutModal'
import { Logo } from '@/components/shared/Logo'

const navItems = [
  { href: '/admin', label: 'Overview', icon: RiDashboardLine, exact: true },
  { href: '/admin/users', label: 'Users', icon: RiGroupLine },
  { href: '/admin/escorts', label: 'Escorts', icon: RiUserStarLine },
  { href: '/admin/categories', label: 'Categories', icon: RiListCheck2 },
  { href: '/admin/bookings', label: 'Bookings', icon: RiCalendarLine },
  { href: '/admin/revenue', label: 'Revenue', icon: RiMoneyDollarCircleLine },
  { href: '/admin/settings', label: 'Settings', icon: RiSettings4Line },
]

export function AdminSidebar() {
  const pathname = usePathname()
  const [showLogout, setShowLogout] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)

  const handleSignOut = async () => {
    setIsSigningOut(true)
    await signOut({ callbackUrl: '/login' })
  }

  return (
    <>
    <aside className="w-64 min-h-screen bg-plum-950 border-r border-plum-700/30 flex flex-col">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-plum-700/30">
        <Logo variant="full" theme="dark" size="sm" label="Admin" />
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
                active
                  ? 'bg-rosegold-500/15 text-rosegold-400 border border-rosegold-500/20'
                  : 'text-champagne-200/60 hover:bg-plum-800/40 hover:text-champagne-100'
              )}
            >
              <Icon className={cn('h-4 w-4', active ? 'text-rosegold-500' : '')} />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Sign out */}
      <div className="px-3 py-4 border-t border-plum-700/30">
        <button
          onClick={() => setShowLogout(true)}
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-champagne-200/50 hover:text-red-400 hover:bg-red-400/5 transition-all w-full"
        >
          <RiLogoutBoxLine className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </aside>

    <LogoutModal
      isOpen={showLogout}
      onClose={() => setShowLogout(false)}
      onConfirm={handleSignOut}
      isLoading={isSigningOut}
    />
    </>
  )
}
