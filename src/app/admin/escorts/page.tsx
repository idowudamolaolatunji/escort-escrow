'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { DataTable } from '@/components/admin/DataTable'
import { toast } from 'sonner'
import { RiVerifiedBadgeFill, RiStarLine } from 'react-icons/ri'

export default function AdminEscortsPage() {
  const qc = useQueryClient()
  const [filter, setFilter] = useState<'all' | 'unverified' | 'featured'>('all')

  const { data, isLoading } = useQuery({
    queryKey: ['admin-escorts', filter],
    queryFn: () => fetch(`/api/admin/escorts?filter=${filter}`).then(r => r.json()),
  })

  const updateEscort = useMutation({
    mutationFn: ({ id, ...body }: { id: string } & Record<string, unknown>) =>
      fetch(`/api/escorts/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }).then(r => r.json()),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-escorts'] })
      toast.success('Escort updated')
    },
    onError: () => toast.error('Update failed'),
  })

  const escorts = data?.data ?? []

  return (
    <div className="p-6 lg:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-champagne-100">Escorts</h1>
          <p className="text-champagne-200/50 text-sm">{escorts.length} escorts</p>
        </div>
        <div className="flex gap-2">
          {(['all', 'unverified', 'featured'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-xl px-4 py-2 text-xs font-medium capitalize transition-all ${
                filter === f
                  ? 'bg-rosegold-500 text-plum-950'
                  : 'bg-plum-800/40 text-champagne-200/60 hover:bg-plum-700/40'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <DataTable
        columns={[
          {
            key: 'name',
            header: 'Escort',
            render: (r) => {
              const u = r.user as { name: string }
              return (
                <div>
                  <p className="font-medium text-champagne-100">{u?.name}</p>
                  <p className="text-xs text-champagne-200/40">@{r.username as string}</p>
                </div>
              )
            },
          },
          { key: 'city', header: 'City', render: (r) => <span>{r.city as string}, {r.state as string}</span> },
          {
            key: 'rating',
            header: 'Rating',
            render: (r) => (
              <div className="flex items-center gap-1">
                <RiStarLine className="h-3.5 w-3.5 text-rosegold-500" />
                <span>{(r.rating as number) > 0 ? (r.rating as number).toFixed(1) : '—'}</span>
                <span className="text-champagne-200/30 text-xs">({r.reviewCount as number})</span>
              </div>
            ),
          },
          {
            key: 'isVerified',
            header: 'Verified',
            render: (r) => (
              <button
                onClick={() => updateEscort.mutate({ id: r._id as string, isVerified: !r.isVerified })}
                className={`flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium transition-all ${
                  r.isVerified ? 'bg-green-500/10 text-green-400' : 'bg-plum-700/30 text-champagne-200/40 hover:bg-rosegold-500/10 hover:text-rosegold-400'
                }`}
              >
                <RiVerifiedBadgeFill className="h-3.5 w-3.5" />
                {r.isVerified ? 'Verified' : 'Verify'}
              </button>
            ),
          },
          {
            key: 'isFeatured',
            header: 'Featured',
            render: (r) => (
              <button
                onClick={() => updateEscort.mutate({ id: r._id as string, isFeatured: !r.isFeatured })}
                className={`rounded-full px-2.5 py-0.5 text-xs font-medium transition-all ${
                  r.isFeatured ? 'bg-rosegold-500/15 text-rosegold-400' : 'bg-plum-700/20 text-champagne-200/30 hover:text-champagne-200/60'
                }`}
              >
                {r.isFeatured ? '★ Featured' : 'Feature'}
              </button>
            ),
          },
          { key: 'totalBookings', header: 'Bookings', render: (r) => <span>{r.totalBookings as number}</span> },
        ]}
        data={escorts as unknown as Record<string, unknown>[]}
        isLoading={isLoading}
        emptyMessage="No escorts found"
      />
    </div>
  )
}
