'use client'

import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { useBookings } from '@/hooks/useBooking'
import { EscrowBadge } from '@/components/booking/EscrowBadge'
import { formatNaira } from '@/lib/utils'
import {
  RiMoneyDollarCircleLine, RiCalendar2Line, RiShieldCheckLine,
  RiBookOpenLine, RiArrowRightSLine, RiEditLine, RiUserSmileLine,
} from 'react-icons/ri'

const STATUS_COLORS: Record<string, string> = {
  pending:     'bg-amber-50   text-amber-700   border-amber-200',
  confirmed:   'bg-blue-50    text-blue-700    border-blue-200',
  in_progress: 'bg-violet-50  text-violet-700  border-violet-200',
  completed:   'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled:   'bg-red-50     text-red-700     border-red-200',
}

export default function EscortDashboardPage() {
  const { data: session } = useSession()
  const { data, isLoading } = useBookings('escort')
  const bookings = data?.data ?? []

  const totalEarned = bookings
    .filter((b: { status: string }) => b.status === 'completed')
    .reduce((sum: number, b: { price: number }) => sum + b.price, 0)

  const pendingEscrow = bookings
    .filter((b: { escrowStatus: string }) => b.escrowStatus === 'holding')
    .reduce((sum: number, b: { price: number }) => sum + b.price, 0)

  const activeBookings = bookings.filter(
    (b: { status: string }) => ['pending', 'confirmed', 'in_progress'].includes(b.status)
  ).length

  const stats = [
    {
      icon: RiMoneyDollarCircleLine,
      label: 'Total Earned',
      value: formatNaira(totalEarned),
      iconBg: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
    },
    {
      icon: RiCalendar2Line,
      label: 'Active Bookings',
      value: activeBookings,
      iconBg: 'bg-blue-50',
      iconColor: 'text-blue-600',
    },
    {
      icon: RiShieldCheckLine,
      label: 'In Escrow',
      value: formatNaira(pendingEscrow),
      iconBg: 'bg-rosegold-500/10',
      iconColor: 'text-rosegold-600',
    },
    {
      icon: RiBookOpenLine,
      label: 'Total Bookings',
      value: bookings.length,
      iconBg: 'bg-plum-50',
      iconColor: 'text-plum-600',
    },
  ]

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-8">

      {/* Welcome header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-plum-100 flex items-center justify-center">
            <RiUserSmileLine className="h-6 w-6 text-plum-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-plum-950">
              Welcome back, {session?.user?.name?.split(' ')[0]}
            </h1>
            <p className="text-sm text-plum-400">Here&apos;s your performance overview</p>
          </div>
        </div>
        <Link
          href="/escort/profile/edit"
          className="flex items-center gap-2 rounded-xl border border-plum-200 bg-white px-4 py-2.5 text-sm font-medium text-plum-700 shadow-sm hover:border-plum-300 hover:shadow-velvet transition-all"
        >
          <RiEditLine className="h-4 w-4" />
          Edit Profile
        </Link>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {stats.map(({ icon: Icon, label, value, iconBg, iconColor }) => (
          <div key={label} className="rounded-2xl bg-white border border-plum-100 shadow-velvet p-5">
            <div className={`h-10 w-10 rounded-xl ${iconBg} flex items-center justify-center mb-4`}>
              <Icon className={`h-5 w-5 ${iconColor}`} />
            </div>
            <p className="text-2xl font-bold text-plum-950 mb-0.5">{value}</p>
            <p className="text-xs text-plum-400">{label}</p>
          </div>
        ))}
      </div>

      {/* Recent bookings */}
      <div className="rounded-2xl bg-white border border-plum-100 shadow-velvet overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-plum-100">
          <h2 className="text-sm font-bold text-plum-900">Recent Bookings</h2>
          <Link
            href="/escort/bookings"
            className="flex items-center gap-0.5 text-xs font-medium text-rosegold-600 hover:text-rosegold-700 transition-colors"
          >
            View All <RiArrowRightSLine className="h-4 w-4" />
          </Link>
        </div>

        {isLoading ? (
          <div className="p-6 space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-16 rounded-xl bg-plum-50 animate-pulse" />
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <div className="mx-auto h-14 w-14 rounded-2xl bg-plum-50 flex items-center justify-center mb-4">
              <RiCalendar2Line className="h-7 w-7 text-plum-300" />
            </div>
            <p className="text-sm font-semibold text-plum-600 mb-1">No bookings yet</p>
            <p className="text-xs text-plum-400">Complete your profile to attract clients.</p>
          </div>
        ) : (
          <div className="divide-y divide-plum-50">
            {bookings.slice(0, 5).map((booking: {
              _id: string
              bookingRef: string
              status: string
              escrowStatus: 'holding' | 'released' | 'refunded'
              price: number
              preferredDate: string
              client: { name: string }
              category: { name: string }
            }) => (
              <div key={booking._id} className="flex items-center justify-between px-6 py-4 hover:bg-plum-50/50 transition-colors">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-plum-900 truncate">{booking.client?.name}</p>
                  <p className="text-xs text-plum-400 mt-0.5">
                    {booking.category?.name} · {new Date(booking.preferredDate).toLocaleDateString('en-NG', { day: 'numeric', month: 'short' })}
                  </p>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0 ml-4">
                  <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${STATUS_COLORS[booking.status] ?? ''}`}>
                    {booking.status.replace('_', ' ')}
                  </span>
                  <EscrowBadge status={booking.escrowStatus} />
                  <span className="text-sm font-bold text-plum-900">{formatNaira(booking.price)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
