'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { RiAddLine, RiEditLine, RiDeleteBinLine } from 'react-icons/ri'
import { cn } from '@/lib/utils'

const categorySchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/),
  description: z.string().optional(),
  duration: z.enum(['hours', 'night', 'days']),
  durationValue: z.string().min(1),
  baseMinPrice: z.coerce.number().min(0),
  icon: z.string().optional(),
})

type CategoryFormData = z.infer<typeof categorySchema>

export default function AdminCategoriesPage() {
  const qc = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: () => fetch('/api/categories').then(r => r.json()),
  })

  const { register, handleSubmit, reset, formState: { isSubmitting, errors } } = useForm<CategoryFormData>({
    resolver: zodResolver(categorySchema),
  })

  const saveMutation = useMutation({
    mutationFn: (data: CategoryFormData) =>
      fetch(editId ? `/api/categories/${editId}` : '/api/categories', {
        method: editId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      }).then(r => r.json()),
    onSuccess: (json) => {
      if (!json.success) { toast.error(json.error); return }
      qc.invalidateQueries({ queryKey: ['admin-categories'] })
      toast.success(editId ? 'Category updated' : 'Category created')
      setShowForm(false)
      setEditId(null)
      reset()
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      fetch(`/api/categories/${id}`, { method: 'DELETE' }).then(r => r.json()),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-categories'] })
      toast.success('Category deleted')
    },
  })

  const categories = data?.data ?? []

  return (
    <div className="p-6 lg:p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-champagne-100">Categories</h1>
        <button
          onClick={() => { setShowForm(true); setEditId(null); reset() }}
          className="flex items-center gap-2 rounded-xl bg-rosegold-500 px-4 py-2 text-sm font-bold text-plum-950 hover:bg-rosegold-600 transition-all"
        >
          <RiAddLine className="h-4 w-4" />
          Add Category
        </button>
      </div>

      {showForm && (
        <div className="rounded-2xl bg-plum-900/40 border border-plum-700/30 p-6 mb-6">
          <h2 className="text-sm font-bold text-champagne-200 uppercase tracking-wider mb-4">
            {editId ? 'Edit Category' : 'New Category'}
          </h2>
          <form onSubmit={handleSubmit(d => saveMutation.mutate(d))} className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs text-champagne-200/60">Name</label>
              <input {...register('name')} className="w-full rounded-xl border border-plum-600/30 bg-plum-800/40 px-3 py-2 text-sm text-champagne-100 outline-none focus:ring-2 focus:ring-rosegold-500/30" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs text-champagne-200/60">Slug</label>
              <input {...register('slug')} placeholder="short-time" className="w-full rounded-xl border border-plum-600/30 bg-plum-800/40 px-3 py-2 text-sm text-champagne-100 outline-none focus:ring-2 focus:ring-rosegold-500/30" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs text-champagne-200/60">Duration Type</label>
              <select {...register('duration')} className="w-full rounded-xl border border-plum-600/30 bg-plum-800/40 px-3 py-2 text-sm text-champagne-100 outline-none">
                <option value="hours">Hours</option>
                <option value="night">Night</option>
                <option value="days">Days</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs text-champagne-200/60">Duration Value</label>
              <input {...register('durationValue')} placeholder="1-4" className="w-full rounded-xl border border-plum-600/30 bg-plum-800/40 px-3 py-2 text-sm text-champagne-100 outline-none focus:ring-2 focus:ring-rosegold-500/30" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs text-champagne-200/60">Min Price (₦)</label>
              <input {...register('baseMinPrice')} type="number" className="w-full rounded-xl border border-plum-600/30 bg-plum-800/40 px-3 py-2 text-sm text-champagne-100 outline-none focus:ring-2 focus:ring-rosegold-500/30" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs text-champagne-200/60">Icon (emoji or text)</label>
              <input {...register('icon')} placeholder="⏱" className="w-full rounded-xl border border-plum-600/30 bg-plum-800/40 px-3 py-2 text-sm text-champagne-100 outline-none focus:ring-2 focus:ring-rosegold-500/30" />
            </div>
            <div className="col-span-2 flex gap-3">
              <button type="submit" disabled={isSubmitting} className="rounded-xl bg-rosegold-500 px-5 py-2 text-sm font-bold text-plum-950 hover:bg-rosegold-600 disabled:opacity-50">
                {isSubmitting ? 'Saving…' : 'Save'}
              </button>
              <button type="button" onClick={() => { setShowForm(false); setEditId(null); reset() }} className="rounded-xl border border-plum-600/30 px-5 py-2 text-sm text-champagne-200/60 hover:text-champagne-100">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-3">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-16 rounded-2xl bg-plum-900/30 animate-pulse" />
          ))
        ) : categories.map((cat: { _id: string; name: string; slug: string; duration: string; durationValue: string; baseMinPrice: number; icon?: string; isActive: boolean }) => (
          <div key={cat._id} className="flex items-center justify-between rounded-xl bg-plum-900/30 border border-plum-700/20 px-5 py-4">
            <div className="flex items-center gap-4">
              <span className="text-2xl">{cat.icon ?? '📋'}</span>
              <div>
                <p className="text-sm font-medium text-champagne-100">{cat.name}</p>
                <p className="text-xs text-champagne-200/40">/{cat.slug} · {cat.durationValue} {cat.duration} · from ₦{cat.baseMinPrice.toLocaleString()}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => deleteMutation.mutate(cat._id)}
                className="h-8 w-8 flex items-center justify-center rounded-lg text-red-400/60 hover:bg-red-500/10 hover:text-red-400 transition-all"
              >
                <RiDeleteBinLine className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
