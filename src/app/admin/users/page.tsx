'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { DataTable } from '@/components/admin/DataTable'
import { toast } from 'sonner'

interface UserRow {
  _id: string
  name: string
  email: string
  role: string
  isActive: boolean
  isVerified: boolean
  createdAt: string
}

export default function AdminUsersPage() {
  const qc = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => fetch('/api/admin/users').then(r => r.json()),
  })

  const toggleUser = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      fetch(`/api/admin/users/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive }),
      }).then(r => r.json()),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-users'] })
      toast.success('User updated')
    },
  })

  const users: UserRow[] = data?.data ?? []

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-champagne-100">Users</h1>
        <p className="text-champagne-200/50 text-sm">{users.length} total users</p>
      </div>

      <DataTable
        columns={[
          { key: 'name', header: 'Name', render: (r) => <span className="font-medium text-champagne-100">{r.name as string}</span> },
          { key: 'email', header: 'Email' },
          {
            key: 'role',
            header: 'Role',
            render: (r) => (
              <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${
                r.role === 'admin' ? 'bg-rosegold-500/20 text-rosegold-400' :
                r.role === 'escort' ? 'bg-purple-500/10 text-purple-400' :
                'bg-plum-700/30 text-champagne-200/60'
              }`}>{r.role as string}</span>
            ),
          },
          {
            key: 'isVerified',
            header: 'Verified',
            render: (r) => <span className={r.isVerified ? 'text-green-400' : 'text-champagne-200/30'}>{r.isVerified ? '✓' : '—'}</span>,
          },
          {
            key: 'createdAt',
            header: 'Joined',
            render: (r) => <span>{new Date(r.createdAt as string).toLocaleDateString('en-NG')}</span>,
          },
          {
            key: 'actions',
            header: 'Actions',
            render: (r) => (
              <button
                onClick={() => toggleUser.mutate({ id: r._id as string, isActive: !(r.isActive as boolean) })}
                className={`rounded-lg px-3 py-1 text-xs font-medium transition-all ${
                  r.isActive
                    ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20'
                    : 'bg-green-500/10 text-green-400 hover:bg-green-500/20'
                }`}
              >
                {r.isActive ? 'Suspend' : 'Activate'}
              </button>
            ),
          },
        ]}
        data={users as unknown as Record<string, unknown>[]}
        isLoading={isLoading}
        emptyMessage="No users found"
      />
    </div>
  )
}
