'use client'

import { useState } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import {
  RiUserLine, RiMailLine, RiShieldCheckLine,
  RiLogoutBoxLine, RiCompassDiscoverFill, RiCalendar2Line,
} from 'react-icons/ri'
import Link from 'next/link'
import { LogoutModal } from '@/components/shared/LogoutModal'

export default function ClientProfilePage() {
  const { data: session } = useSession()
  const router = useRouter()
  const user = session?.user
  const [showLogout, setShowLogout] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)

  const handleSignOut = async () => {
    setIsSigningOut(true)
    await signOut({ redirect: false })
    router.push('/')
    toast.success('Signed out successfully')
  }

  const initials = user?.name
    ? user.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()
    : '?'

  return (
    <div className="mx-auto max-w-lg px-4 sm:px-6 py-8">
      <div className="mb-7">
        <h1 className="text-xl font-bold text-plum-950">My Profile</h1>
        <p className="text-sm text-plum-400 mt-0.5">Your account details</p>
      </div>

      {/* Profile card */}
      <div className="rounded-2xl bg-white border border-plum-100 shadow-velvet overflow-hidden mb-4">
        {/* Avatar banner */}
        <div className="bg-gradient-to-r from-plum-900 to-plum-700 h-24 relative">
          <div className="absolute -bottom-8 left-6">
            <div className="h-16 w-16 rounded-2xl border-4 border-white bg-rosegold-500/20 overflow-hidden flex items-center justify-center shadow-velvet">
              {user?.image ? (
                <img src={user.image} alt="" className="h-full w-full object-cover" />
              ) : (
                <span className="text-xl font-bold text-plum-900">{initials}</span>
              )}
            </div>
          </div>
        </div>

        {/* Info */}
        <div className="pt-12 pb-6 px-6">
          <div className="mb-5">
            <p className="text-lg font-bold text-plum-950">{user?.name ?? '—'}</p>
            <div className="flex items-center gap-1.5 mt-1">
              <RiShieldCheckLine className="h-3.5 w-3.5 text-emerald-500" />
              <span className="text-xs text-emerald-600 font-medium capitalize">{user?.role ?? 'client'} account</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-3 rounded-xl bg-plum-50 border border-plum-100 px-4 py-3">
              <RiMailLine className="h-4 w-4 text-plum-400 flex-shrink-0" />
              <span className="text-sm text-plum-700 truncate">{user?.email ?? '—'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <Link
          href="/discover"
          className="flex items-center gap-3 rounded-xl bg-white border border-plum-100 shadow-velvet px-4 py-4 hover:border-plum-200 hover:shadow-velvet-lg transition-all"
        >
          <div className="h-9 w-9 rounded-lg bg-plum-50 flex items-center justify-center">
            <RiCompassDiscoverFill className="h-5 w-5 text-plum-600" />
          </div>
          <div>
            <p className="text-sm font-semibold text-plum-900">Discover</p>
            <p className="text-xs text-plum-400">Find companions</p>
          </div>
        </Link>
        <Link
          href="/bookings"
          className="flex items-center gap-3 rounded-xl bg-white border border-plum-100 shadow-velvet px-4 py-4 hover:border-plum-200 hover:shadow-velvet-lg transition-all"
        >
          <div className="h-9 w-9 rounded-lg bg-rosegold-500/10 flex items-center justify-center">
            <RiCalendar2Line className="h-5 w-5 text-rosegold-600" />
          </div>
          <div>
            <p className="text-sm font-semibold text-plum-900">Bookings</p>
            <p className="text-xs text-plum-400">View history</p>
          </div>
        </Link>
      </div>

      {/* Sign out */}
      <button
        onClick={() => setShowLogout(true)}
        className="w-full flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm font-semibold text-red-600 hover:bg-red-100 hover:border-red-300 transition-all"
      >
        <RiLogoutBoxLine className="h-4 w-4" />
        Sign Out
      </button>

      <LogoutModal
        isOpen={showLogout}
        onClose={() => setShowLogout(false)}
        onConfirm={handleSignOut}
        isLoading={isSigningOut}
      />
    </div>
  )
}
