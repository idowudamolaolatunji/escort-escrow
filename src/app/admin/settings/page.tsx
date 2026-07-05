'use client'

import { useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

const settingsSchema = z.object({
  platformCommissionPercent: z.coerce.number().min(0).max(100),
  referralCommissionPercent: z.coerce.number().min(0).max(100),
  maxReferralBookings: z.coerce.number().min(1),
  maxEscortPhotos: z.coerce.number().min(1),
  minBookingPrice: z.coerce.number().min(0),
  swipeCardsPerBatch: z.coerce.number().min(1),
  maintenanceMode: z.boolean(),
})

type SettingsFormData = z.infer<typeof settingsSchema>

export default function AdminSettingsPage() {
  const qc = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['settings'],
    queryFn: () => fetch('/api/settings').then(r => r.json()),
  })

  const settings = data?.data

  const { register, handleSubmit, reset, formState: { errors, isDirty, isSubmitting } } = useForm<SettingsFormData>({
    resolver: zodResolver(settingsSchema),
  })

  useEffect(() => {
    if (settings) reset(settings)
  }, [settings, reset])

  const saveMutation = useMutation({
    mutationFn: (data: SettingsFormData) =>
      fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      }).then(r => r.json()),
    onSuccess: (json) => {
      if (!json.success) { toast.error(json.error); return }
      qc.invalidateQueries({ queryKey: ['settings'] })
      toast.success('Settings updated')
    },
    onError: () => toast.error('Failed to update settings'),
  })

  if (isLoading || !settings) {
    return (
      <div className="p-6 lg:p-8 max-w-2xl">
        <div className="h-8 bg-plum-800/30 rounded animate-pulse mb-6 w-48" />
        <div className="space-y-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-14 bg-plum-800/30 rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-champagne-100">Settings</h1>
        <p className="text-champagne-200/50 text-sm">Platform configuration — changes take effect immediately</p>
      </div>

      <form onSubmit={handleSubmit(d => saveMutation.mutate(d))} className="space-y-6 max-w-2xl">
        {/* Commission settings */}
        <div className="rounded-2xl bg-plum-900/40 border border-plum-700/30 p-6">
          <h2 className="text-sm font-bold text-champagne-200 uppercase tracking-wider mb-5">Commission Settings</h2>
          <div className="space-y-4">
            {[
              { label: 'Platform Commission', field: 'platformCommissionPercent' as const, suffix: '%' },
              { label: 'Referral Commission', field: 'referralCommissionPercent' as const, suffix: '%' },
              { label: 'Max Referral Bookings', field: 'maxReferralBookings' as const, suffix: 'bookings' },
            ].map(({ label, field, suffix }) => (
              <div key={field} className="flex items-center justify-between gap-4 py-3 border-b border-plum-700/20 last:border-0">
                <label htmlFor={field} className="text-sm font-medium text-champagne-100">{label}</label>
                <div className="flex items-center gap-2">
                  <input
                    id={field}
                    type="number"
                    step="any"
                    {...register(field)}
                    className={cn(
                      'w-24 rounded-lg border bg-plum-800/40 px-3 py-1.5 text-sm text-right text-champagne-100 outline-none focus:ring-2 focus:ring-rosegold-500/30',
                      errors[field] ? 'border-red-400' : 'border-plum-600/30'
                    )}
                  />
                  <span className="text-xs text-champagne-200/40 w-16">{suffix}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* App settings */}
        <div className="rounded-2xl bg-plum-900/40 border border-plum-700/30 p-6">
          <h2 className="text-sm font-bold text-champagne-200 uppercase tracking-wider mb-5">App Settings</h2>
          <div className="space-y-4">
            {[
              { label: 'Max Escort Photos', field: 'maxEscortPhotos' as const, suffix: 'photos' },
              { label: 'Minimum Booking Price', field: 'minBookingPrice' as const, suffix: '₦' },
              { label: 'Swipe Cards Per Batch', field: 'swipeCardsPerBatch' as const, suffix: 'cards' },
            ].map(({ label, field, suffix }) => (
              <div key={field} className="flex items-center justify-between gap-4 py-3 border-b border-plum-700/20 last:border-0">
                <label htmlFor={field} className="text-sm font-medium text-champagne-100">{label}</label>
                <div className="flex items-center gap-2">
                  <input
                    id={field}
                    type="number"
                    {...register(field)}
                    className={cn(
                      'w-28 rounded-lg border bg-plum-800/40 px-3 py-1.5 text-sm text-right text-champagne-100 outline-none focus:ring-2 focus:ring-rosegold-500/30',
                      errors[field] ? 'border-red-400' : 'border-plum-600/30'
                    )}
                  />
                  <span className="text-xs text-champagne-200/40 w-16">{suffix}</span>
                </div>
              </div>
            ))}

            <label className="flex items-center justify-between gap-4 py-3">
              <span className="text-sm font-medium text-champagne-100">Maintenance Mode</span>
              <input type="checkbox" {...register('maintenanceMode')} className="h-4 w-4 accent-rosegold-500" />
            </label>
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting || !isDirty}
          className="w-full rounded-xl bg-rosegold-500 py-3.5 text-sm font-bold text-plum-950 hover:bg-rosegold-600 transition-all disabled:opacity-50"
        >
          {isSubmitting ? 'Saving…' : 'Save Settings'}
        </button>
      </form>
    </div>
  )
}
