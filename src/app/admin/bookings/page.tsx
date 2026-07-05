'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { DataTable } from '@/components/admin/DataTable'
import { EscrowBadge } from '@/components/booking/EscrowBadge'
import { formatNaira } from '@/lib/utils'
import { toast } from 'sonner'

export default function AdminBookingsPage() {
  const qc = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['admin-bookings'],
    queryFn: () => fetch('/api/admin/bookings').then(r => r.json()),
  })

  const releaseEscrow = useMutation({
    mutationFn: (id: string) =>
      fetch(`/api/bookings/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ escrowStatus: 'released' }),
      }).then(r => r.json()),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-bookings'] })
      toast.success('Escrow released')
    },
  })

  const bookings = data?.data ?? []

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-champagne-100">Bookings</h1>
        <p className="text-champagne-200/50 text-sm">{bookings.length} total bookings</p>
      </div>

      <DataTable
        columns={[
          { key: 'bookingRef', header: 'Ref', render: (r) => <span className="font-mono text-xs text-champagne-200/60">{r.bookingRef as string}</span> },
          {
            key: 'client',
            header: 'Client',
            render: (r) => {
              const c = r.client as { name: string }
              return <span className="text-champagne-100">{c?.name}</span>
            },
          },
          {
            key: 'escort',
            header: 'Escort',
            render: (r) => {
              const e = r.escort as { user: { name: string } }
              return <span>{e?.user?.name}</span>
            },
          },
          {
            key: 'status',
            header: 'Status',
            render: (r) => (
              <span className="capitalize text-xs font-medium text-champagne-200/70">{(r.status as string).replace('_', ' ')}</span>
            ),
          },
          {
            key: 'escrowStatus',
            header: 'Escrow',
            render: (r) => <EscrowBadge status={r.escrowStatus as 'holding' | 'released' | 'refunded'} />,
          },
          {
            key: 'total',
            header: 'Total',
            render: (r) => <span className="font-bold text-rosegold-400">{formatNaira(r.total as number)}</span>,
          },
          {
            key: 'actions',
            header: 'Actions',
            render: (r) => r.escrowStatus === 'holding' && r.status === 'completed' ? (
              <button
                onClick={() => releaseEscrow.mutate(r._id as string)}
                className="rounded-lg bg-green-500/10 text-green-400 px-3 py-1 text-xs font-medium hover:bg-green-500/20 transition-all"
              >
                Release Escrow
              </button>
            ) : null,
          },
        ]}
        data={bookings as unknown as Record<string, unknown>[]}
        isLoading={isLoading}
        emptyMessage="No bookings yet"
      />
    </div>
  )
}
