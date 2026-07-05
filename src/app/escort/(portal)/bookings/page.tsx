'use client'

import { useBookings, useUpdateBooking } from '@/hooks/useBooking'
import { EscrowBadge } from '@/components/booking/EscrowBadge'
import { formatNaira } from '@/lib/utils'
import { RiCalendar2Line, RiMapPinLine, RiInboxLine } from 'react-icons/ri'

const STATUS_COLORS: Record<string, string> = {
  pending:     'bg-amber-50   text-amber-700   border-amber-200',
  confirmed:   'bg-blue-50    text-blue-700    border-blue-200',
  in_progress: 'bg-violet-50  text-violet-700  border-violet-200',
  completed:   'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled:   'bg-red-50     text-red-700     border-red-200',
}

const NEXT_STATUS: Record<string, { label: string; value: string; style: string }> = {
  pending:     { label: 'Confirm',  value: 'confirmed',  style: 'bg-blue-600 hover:bg-blue-700 text-white' },
  confirmed:   { label: 'Start',    value: 'in_progress', style: 'bg-violet-600 hover:bg-violet-700 text-white' },
  in_progress: { label: 'Complete', value: 'completed',  style: 'bg-emerald-600 hover:bg-emerald-700 text-white' },
}

export default function EscortBookingsPage() {
  const { data, isLoading } = useBookings('escort')
  const updateBooking = useUpdateBooking()
  const bookings = data?.data ?? []

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-8">
      <div className="mb-7">
        <h1 className="text-xl font-bold text-plum-950">My Bookings</h1>
        <p className="text-sm text-plum-400 mt-0.5">Manage your incoming client requests</p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-36 rounded-2xl bg-white border border-plum-100 animate-pulse" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="h-16 w-16 rounded-2xl bg-plum-50 flex items-center justify-center mb-4">
            <RiInboxLine className="h-8 w-8 text-plum-300" />
          </div>
          <p className="text-base font-semibold text-plum-700 mb-1">No bookings yet</p>
          <p className="text-sm text-plum-400">Once clients book you, they&apos;ll appear here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking: {
            _id: string
            bookingRef: string
            status: string
            escrowStatus: 'holding' | 'released' | 'refunded'
            price: number
            total: number
            preferredDate: string
            meetingLocation: { city: string; state: string; address: string }
            client: { name: string; phone?: string }
            category: { name: string }
            specialRequests?: string
          }) => (
            <div key={booking._id} className="rounded-2xl bg-white border border-plum-100 shadow-velvet overflow-hidden">
              {/* Header row */}
              <div className="flex items-start justify-between gap-4 px-5 pt-5 pb-4">
                <div>
                  <p className="text-base font-bold text-plum-950">{booking.client?.name}</p>
                  <p className="text-xs text-plum-400 mt-0.5">{booking.category?.name} · {booking.bookingRef}</p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${STATUS_COLORS[booking.status] ?? ''}`}>
                    {booking.status.replace('_', ' ')}
                  </span>
                  <EscrowBadge status={booking.escrowStatus} />
                </div>
              </div>

              {/* Details */}
              <div className="flex items-center gap-5 px-5 pb-4 text-xs text-plum-400">
                <div className="flex items-center gap-1.5">
                  <RiCalendar2Line className="h-3.5 w-3.5 text-plum-300" />
                  {new Date(booking.preferredDate).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })}
                </div>
                {booking.meetingLocation && (
                  <div className="flex items-center gap-1.5">
                    <RiMapPinLine className="h-3.5 w-3.5 text-plum-300" />
                    {booking.meetingLocation.city}{booking.meetingLocation.state ? `, ${booking.meetingLocation.state}` : ''}
                  </div>
                )}
              </div>

              {booking.meetingLocation?.address && (
                <p className="px-5 pb-3 text-xs text-plum-500 bg-plum-50/50">
                  📍 {booking.meetingLocation.address}
                </p>
              )}

              {booking.specialRequests && (
                <p className="px-5 pb-4 text-xs text-plum-400 italic leading-relaxed">
                  &ldquo;{booking.specialRequests}&rdquo;
                </p>
              )}

              {/* Footer */}
              <div className="flex items-center justify-between px-5 py-4 border-t border-plum-50 bg-plum-50/30">
                <span className="text-lg font-bold text-plum-950">{formatNaira(booking.price)}</span>
                {NEXT_STATUS[booking.status] && (
                  <button
                    onClick={() => updateBooking.mutate({ id: booking._id, status: NEXT_STATUS[booking.status].value })}
                    disabled={updateBooking.isPending}
                    className={`rounded-xl px-5 py-2 text-sm font-bold transition-all disabled:opacity-50 ${NEXT_STATUS[booking.status].style}`}
                  >
                    {updateBooking.isPending ? 'Updating…' : NEXT_STATUS[booking.status].label}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
