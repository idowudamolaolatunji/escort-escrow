'use client'

import Link from 'next/link'
import { useBookings } from '@/hooks/useBooking'
import { EscrowBadge } from '@/components/booking/EscrowBadge'
import { formatNaira } from '@/lib/utils'
import { RiCalendar2Line, RiMapPinLine, RiArrowRightLine, RiCompassDiscoverFill, RiInboxLine } from 'react-icons/ri'

const STATUS_COLORS: Record<string, string> = {
  pending:     'bg-amber-50   text-amber-700   border-amber-200',
  confirmed:   'bg-blue-50    text-blue-700    border-blue-200',
  in_progress: 'bg-violet-50  text-violet-700  border-violet-200',
  completed:   'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled:   'bg-red-50     text-red-700     border-red-200',
  disputed:    'bg-orange-50  text-orange-700  border-orange-200',
}

export default function ClientBookingsPage() {
  const { data, isLoading } = useBookings('client')
  const bookings = data?.data ?? []

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-8">
      <div className="mb-7">
        <h1 className="text-xl font-bold text-plum-950">My Bookings</h1>
        <p className="text-sm text-plum-400 mt-0.5">Track all your companion bookings</p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-32 rounded-2xl bg-white border border-plum-100 animate-pulse" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="h-16 w-16 rounded-2xl bg-plum-50 flex items-center justify-center mb-4">
            <RiInboxLine className="h-8 w-8 text-plum-300" />
          </div>
          <p className="text-base font-semibold text-plum-700 mb-1">No bookings yet</p>
          <p className="text-sm text-plum-400 mb-6">Discover companions and make your first booking.</p>
          <Link
            href="/discover"
            className="inline-flex items-center gap-2 rounded-xl bg-plum-900 px-6 py-2.5 text-sm font-bold text-champagne-100 hover:bg-plum-800 transition-all"
          >
            <RiCompassDiscoverFill className="h-4 w-4" />
            Discover Companions
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking: {
            _id: string
            bookingRef: string
            status: string
            escrowStatus: 'holding' | 'released' | 'refunded'
            total: number
            preferredDate: string
            meetingLocation: { city: string; state: string }
            escort: { username: string; user: { name: string } }
            category: { name: string }
          }) => (
            <div
              key={booking._id}
              className="rounded-2xl bg-white border border-plum-100 shadow-velvet overflow-hidden hover:border-plum-200 hover:shadow-velvet-lg transition-all"
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-4 px-5 pt-5 pb-4">
                <div>
                  <p className="text-base font-bold text-plum-950">{booking.escort?.user?.name}</p>
                  <p className="text-xs text-plum-400 mt-0.5">
                    {booking.category?.name} · <span className="font-mono">{booking.bookingRef}</span>
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${STATUS_COLORS[booking.status] ?? ''}`}>
                    {booking.status.replace('_', ' ')}
                  </span>
                  <EscrowBadge status={booking.escrowStatus} />
                </div>
              </div>

              {/* Meta */}
              <div className="flex items-center gap-5 px-5 pb-4 text-xs text-plum-400">
                <div className="flex items-center gap-1.5">
                  <RiCalendar2Line className="h-3.5 w-3.5 text-plum-300" />
                  {new Date(booking.preferredDate).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })}
                </div>
                {booking.meetingLocation && (
                  <div className="flex items-center gap-1.5">
                    <RiMapPinLine className="h-3.5 w-3.5 text-plum-300" />
                    {booking.meetingLocation.city}, {booking.meetingLocation.state}
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between px-5 py-3.5 border-t border-plum-50 bg-plum-50/30">
                <span className="text-lg font-bold text-plum-950">{formatNaira(booking.total)}</span>
                <Link
                  href={`/escort/${booking.escort?.username}`}
                  className="flex items-center gap-1 text-xs font-medium text-rosegold-600 hover:text-rosegold-700 transition-colors"
                >
                  View Profile <RiArrowRightLine className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
