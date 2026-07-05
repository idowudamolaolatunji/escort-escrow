'use client'

import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { cn } from '@/lib/utils'
import { RiUser3Line, RiMapPinLine, RiCheckLine } from 'react-icons/ri'

const NIGERIAN_STATES = [
  'Abia','Adamawa','Akwa Ibom','Anambra','Bauchi','Bayelsa','Benue','Borno',
  'Cross River','Delta','Ebonyi','Edo','Ekiti','Enugu','FCT','Gombe','Imo',
  'Jigawa','Kaduna','Kano','Katsina','Kebbi','Kogi','Kwara','Lagos','Nasarawa',
  'Niger','Ogun','Ondo','Osun','Oyo','Plateau','Rivers','Sokoto','Taraba','Yobe','Zamfara',
]

const profileSchema = z.object({
  tagline:     z.string().max(200).optional(),
  bio:         z.string().max(1000).optional(),
  city:        z.string().min(2),
  state:       z.string().min(2),
  isAvailable: z.boolean(),
})

type ProfileFormData = z.infer<typeof profileSchema>

const inputCls = (error?: boolean) => cn(
  'w-full rounded-xl border px-4 py-2.5 text-sm text-plum-900 bg-white outline-none',
  'placeholder:text-plum-300 transition-all',
  'focus:ring-2 focus:ring-rosegold-400/30 focus:border-rosegold-400',
  error ? 'border-red-300' : 'border-plum-200 hover:border-plum-300',
)

export default function EditEscortProfilePage() {
  const qc = useQueryClient()

  const { data: escortData } = useQuery({
    queryKey: ['my-escort-profile'],
    queryFn:  () => fetch('/api/escorts/me').then(r => r.json()),
  })

  const escort = escortData?.data

  const { register, handleSubmit, reset, formState: { errors, isDirty, isSubmitting } } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
  })

  useEffect(() => {
    if (escort) {
      reset({
        tagline:     escort.tagline ?? '',
        bio:         escort.bio ?? '',
        city:        escort.city,
        state:       escort.state,
        isAvailable: escort.isAvailable,
      })
    }
  }, [escort, reset])

  const updateProfile = useMutation({
    mutationFn: (data: ProfileFormData) =>
      fetch(`/api/escorts/${escort?._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      }).then(r => r.json()),
    onSuccess: (json) => {
      if (!json.success) { toast.error(json.error); return }
      qc.invalidateQueries({ queryKey: ['my-escort-profile'] })
      toast.success('Profile updated!')
    },
    onError: () => toast.error('Update failed'),
  })

  if (!escort) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-8 space-y-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-14 bg-plum-100 rounded-xl animate-pulse" />
        ))}
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 py-8">
      <div className="mb-7">
        <h1 className="text-xl font-bold text-plum-950">Edit Profile</h1>
        <p className="text-sm text-plum-400 mt-0.5">Keep your profile up to date to attract more clients</p>
      </div>

      <form onSubmit={handleSubmit(d => updateProfile.mutate(d))} className="space-y-5">

        {/* Profile Info */}
        <div className="rounded-2xl bg-white border border-plum-100 shadow-velvet overflow-hidden">
          <div className="flex items-center gap-3 px-6 py-4 border-b border-plum-50">
            <div className="h-8 w-8 rounded-lg bg-plum-50 flex items-center justify-center">
              <RiUser3Line className="h-4 w-4 text-plum-600" />
            </div>
            <h2 className="text-sm font-bold text-plum-900">Profile Info</h2>
          </div>

          <div className="px-6 py-5 space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-plum-700">Tagline</label>
              <input
                {...register('tagline')}
                placeholder="A short, catchy tagline…"
                className={inputCls(!!errors.tagline)}
              />
              <p className="text-xs text-plum-400">Shown on your card. Max 200 characters.</p>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-plum-700">Bio</label>
              <textarea
                {...register('bio')}
                rows={4}
                maxLength={1000}
                placeholder="Tell clients about yourself, your personality, and what makes you special…"
                className={cn(inputCls(!!errors.bio), 'resize-none')}
              />
              <p className="text-xs text-plum-400">Displayed on your full profile. Max 1000 characters.</p>
            </div>
          </div>
        </div>

        {/* Location */}
        <div className="rounded-2xl bg-white border border-plum-100 shadow-velvet overflow-hidden">
          <div className="flex items-center gap-3 px-6 py-4 border-b border-plum-50">
            <div className="h-8 w-8 rounded-lg bg-plum-50 flex items-center justify-center">
              <RiMapPinLine className="h-4 w-4 text-plum-600" />
            </div>
            <h2 className="text-sm font-bold text-plum-900">Location</h2>
          </div>

          <div className="px-6 py-5">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-plum-700">City</label>
                <input
                  {...register('city')}
                  placeholder="e.g. Lagos"
                  className={inputCls(!!errors.city)}
                />
                {errors.city && <p className="text-xs text-red-500">City is required</p>}
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-plum-700">State</label>
                <select
                  {...register('state')}
                  className={cn(inputCls(!!errors.state), 'cursor-pointer')}
                >
                  <option value="">Select state…</option>
                  {NIGERIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                {errors.state && <p className="text-xs text-red-500">State is required</p>}
              </div>
            </div>
          </div>
        </div>

        {/* Availability */}
        <div className="rounded-2xl bg-white border border-plum-100 shadow-velvet px-6 py-5">
          <label className="flex items-center gap-4 cursor-pointer group">
            <div className="relative flex-shrink-0">
              <input
                type="checkbox"
                {...register('isAvailable')}
                className="sr-only peer"
              />
              <div className="h-6 w-11 rounded-full border-2 border-plum-200 bg-plum-100 peer-checked:bg-rosegold-500 peer-checked:border-rosegold-500 transition-all" />
              <div className="absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-all peer-checked:translate-x-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-plum-900">Available for bookings</p>
              <p className="text-xs text-plum-400 mt-0.5">When off, you won&apos;t appear in discovery</p>
            </div>
          </label>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isSubmitting || !isDirty}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-plum-900 py-3.5 text-sm font-bold text-champagne-100 hover:bg-plum-800 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {isSubmitting ? (
            'Saving…'
          ) : (
            <>
              <RiCheckLine className="h-4 w-4" />
              Save Changes
            </>
          )}
        </button>
      </form>
    </div>
  )
}
