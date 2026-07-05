'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { toast } from 'sonner'
import { RiCalendarLine, RiMapPinLine, RiTimeLine, RiUserLine, RiPhoneLine } from 'react-icons/ri'
import { cn, formatNaira } from '@/lib/utils'
import { PaymentModal } from './PaymentModal'
import { EscrowBadge } from './EscrowBadge'

const NIGERIAN_STATES = [
  'Abia','Adamawa','Akwa Ibom','Anambra','Bauchi','Bayelsa','Benue','Borno',
  'Cross River','Delta','Ebonyi','Edo','Ekiti','Enugu','FCT','Gombe','Imo',
  'Jigawa','Kaduna','Kano','Katsina','Kebbi','Kogi','Kwara','Lagos','Nasarawa',
  'Niger','Ogun','Ondo','Osun','Oyo','Plateau','Rivers','Sokoto','Taraba','Yobe','Zamfara',
]

const bookingSchema = z.object({
  name: z.string().min(2, 'Enter your full name'),
  phone: z.string().min(7, 'Enter a valid phone number'),
  whatsapp: z.string().optional(),
  categoryId: z.string().min(1, 'Select a service'),
  preferredDate: z.string().min(1, 'Select a date'),
  preferredTime: z.string().min(1, 'Select a time'),
  duration: z.coerce.number().optional(),
  address: z.string().min(3, 'Enter your address or hotel name'),
  city: z.string().min(2, 'Enter your city'),
  state: z.string().min(2, 'Select your state'),
  landmark: z.string().optional(),
  specialRequests: z.string().max(500).optional(),
})

type BookingFormData = z.infer<typeof bookingSchema>

interface Category {
  _id: string
  name: string
  slug: string
}

interface Rate {
  categoryId: string
  price: number
}

interface BookingFormProps {
  escortId: string
  escortName: string
  categories: Category[]
  rates: Rate[]
}

export function BookingForm({ escortId, escortName, categories, rates }: BookingFormProps) {
  const { data: session } = useSession()
  const router = useRouter()
  const [paymentModal, setPaymentModal] = useState(false)
  const [accessCode, setAccessCode] = useState<string | null>(null)
  const [paystackRef, setPaystackRef] = useState<string | null>(null)
  const [pendingFormData, setPendingFormData] = useState<BookingFormData | null>(null)

  const { data: settingsData } = useQuery({
    queryKey: ['settings'],
    queryFn: () => fetch('/api/settings').then(r => r.json()),
    staleTime: 5 * 60 * 1000,
  })
  const COMMISSION_PCT = (settingsData?.data?.platformCommissionPercent ?? 8) / 100

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<BookingFormData>({ resolver: zodResolver(bookingSchema) })

  const selectedCategoryId = watch('categoryId')
  const selectedRate = rates.find(r => r.categoryId === selectedCategoryId)
  const price = selectedRate?.price ?? 0
  const commission = Math.round(price * COMMISSION_PCT)
  const total = price + commission

  const selectedCategory = categories.find(c => c._id === selectedCategoryId)
  const isShortTime = selectedCategory?.slug === 'short-time'

  const onSubmit = async (data: BookingFormData) => {
    if (!price) {
      toast.error('Please select a service')
      return
    }

    try {
      const res = await fetch('/api/payments/initialize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: total,
          escortId,
          categoryId: data.categoryId,
          metadata: { escortName, clientName: data.name },
        }),
      })

      const json = await res.json()
      if (!json.success) throw new Error(json.error ?? 'Payment initialization failed')

      setAccessCode(json.data.accessCode)
      setPaystackRef(json.data.reference)
      setPendingFormData(data)
      setPaymentModal(true)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to initialize payment')
    }
  }

  const handlePaymentSuccess = async (reference: string) => {
    setPaymentModal(false)
    if (!pendingFormData) return

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          escortId,
          categoryId: pendingFormData.categoryId,
          preferredDate: pendingFormData.preferredDate,
          preferredTime: pendingFormData.preferredTime,
          duration: pendingFormData.duration,
          meetingLocation: {
            address: pendingFormData.address,
            city: pendingFormData.city,
            state: pendingFormData.state,
            landmark: pendingFormData.landmark,
          },
          specialRequests: pendingFormData.specialRequests,
          paystackRef: reference,
          price,
          commission,
          total,
        }),
      })

      const json = await res.json()
      if (!json.success) throw new Error(json.error ?? 'Booking creation failed')

      toast.success('Booking confirmed! Your payment is secured.')
      router.push('/bookings')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to create booking')
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* Section 1: Your Details */}
        <div className="rounded-2xl bg-white border border-plum-100/40 shadow-velvet p-6 space-y-4">
          <h2 className="text-base font-bold text-plum-900">Your Details</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-plum-700">Full Name</label>
              <div className="relative">
                <RiUserLine className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-plum-400" />
                <input
                  {...register('name')}
                  defaultValue={session?.user?.name ?? ''}
                  className={cn(
                    'w-full rounded-xl border bg-champagne-50 pl-9 pr-4 py-2.5 text-sm text-plum-900',
                    'outline-none focus:ring-2 focus:ring-rosegold-400/40 focus:border-rosegold-400',
                    errors.name ? 'border-red-400' : 'border-plum-100/40'
                  )}
                />
              </div>
              {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-plum-700">Phone Number</label>
              <div className="relative">
                <RiPhoneLine className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-plum-400" />
                <input
                  {...register('phone')}
                  type="tel"
                  placeholder="+234 800 000 0000"
                  className={cn(
                    'w-full rounded-xl border bg-champagne-50 pl-9 pr-4 py-2.5 text-sm text-plum-900',
                    'outline-none focus:ring-2 focus:ring-rosegold-400/40 focus:border-rosegold-400',
                    errors.phone ? 'border-red-400' : 'border-plum-100/40'
                  )}
                />
              </div>
              {errors.phone && <p className="text-xs text-red-500">{errors.phone.message}</p>}
            </div>
          </div>
        </div>

        {/* Section 2: Booking Details */}
        <div className="rounded-2xl bg-white border border-plum-100/40 shadow-velvet p-6 space-y-4">
          <h2 className="text-base font-bold text-plum-900">Booking Details</h2>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-plum-700">Service</label>
            <select
              {...register('categoryId')}
              className={cn(
                'w-full rounded-xl border bg-champagne-50 px-4 py-2.5 text-sm text-plum-900',
                'outline-none focus:ring-2 focus:ring-rosegold-400/40 focus:border-rosegold-400',
                errors.categoryId ? 'border-red-400' : 'border-plum-100/40'
              )}
            >
              <option value="">Select service…</option>
              {categories.map(c => {
                const rate = rates.find(r => r.categoryId === c._id)
                return (
                  <option key={c._id} value={c._id}>
                    {c.name}{rate ? ` — ${formatNaira(rate.price)}` : ''}
                  </option>
                )
              })}
            </select>
            {errors.categoryId && <p className="text-xs text-red-500">{errors.categoryId.message}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-plum-700">Preferred Date</label>
              <div className="relative">
                <RiCalendarLine className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-plum-400" />
                <input
                  {...register('preferredDate')}
                  type="date"
                  min={new Date().toISOString().split('T')[0]}
                  className={cn(
                    'w-full rounded-xl border bg-champagne-50 pl-9 pr-4 py-2.5 text-sm text-plum-900',
                    'outline-none focus:ring-2 focus:ring-rosegold-400/40 focus:border-rosegold-400',
                    errors.preferredDate ? 'border-red-400' : 'border-plum-100/40'
                  )}
                />
              </div>
              {errors.preferredDate && <p className="text-xs text-red-500">{errors.preferredDate.message}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-plum-700">Preferred Time</label>
              <div className="relative">
                <RiTimeLine className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-plum-400" />
                <input
                  {...register('preferredTime')}
                  type="time"
                  className={cn(
                    'w-full rounded-xl border bg-champagne-50 pl-9 pr-4 py-2.5 text-sm text-plum-900',
                    'outline-none focus:ring-2 focus:ring-rosegold-400/40 focus:border-rosegold-400',
                    errors.preferredTime ? 'border-red-400' : 'border-plum-100/40'
                  )}
                />
              </div>
              {errors.preferredTime && <p className="text-xs text-red-500">{errors.preferredTime.message}</p>}
            </div>
          </div>

          {isShortTime && (
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-plum-700">Duration</label>
              <select
                {...register('duration')}
                className="w-full rounded-xl border border-plum-100/40 bg-champagne-50 px-4 py-2.5 text-sm text-plum-900 outline-none focus:ring-2 focus:ring-rosegold-400/40"
              >
                {[1, 2, 3, 4].map(h => (
                  <option key={h} value={h}>{h} hour{h > 1 ? 's' : ''}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Section 3: Meeting Location */}
        <div className="rounded-2xl bg-white border border-plum-100/40 shadow-velvet p-6 space-y-4">
          <h2 className="text-base font-bold text-plum-900">Meeting Location</h2>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-plum-700">Address / Hotel Name</label>
            <div className="relative">
              <RiMapPinLine className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-plum-400" />
              <input
                {...register('address')}
                placeholder="e.g. Eko Hotel, Victoria Island"
                className={cn(
                  'w-full rounded-xl border bg-champagne-50 pl-9 pr-4 py-2.5 text-sm text-plum-900',
                  'outline-none focus:ring-2 focus:ring-rosegold-400/40 focus:border-rosegold-400',
                  errors.address ? 'border-red-400' : 'border-plum-100/40'
                )}
              />
            </div>
            {errors.address && <p className="text-xs text-red-500">{errors.address.message}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-plum-700">City</label>
              <input
                {...register('city')}
                placeholder="Lagos"
                className={cn(
                  'w-full rounded-xl border bg-champagne-50 px-4 py-2.5 text-sm text-plum-900',
                  'outline-none focus:ring-2 focus:ring-rosegold-400/40',
                  errors.city ? 'border-red-400' : 'border-plum-100/40'
                )}
              />
              {errors.city && <p className="text-xs text-red-500">{errors.city.message}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-plum-700">State</label>
              <select
                {...register('state')}
                className={cn(
                  'w-full rounded-xl border bg-champagne-50 px-4 py-2.5 text-sm text-plum-900',
                  'outline-none focus:ring-2 focus:ring-rosegold-400/40',
                  errors.state ? 'border-red-400' : 'border-plum-100/40'
                )}
              >
                <option value="">Select state…</option>
                {NIGERIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              {errors.state && <p className="text-xs text-red-500">{errors.state.message}</p>}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-plum-700">
              Landmark <span className="text-plum-400 font-normal">(optional)</span>
            </label>
            <input
              {...register('landmark')}
              placeholder="Near Lekki roundabout"
              className="w-full rounded-xl border border-plum-100/40 bg-champagne-50 px-4 py-2.5 text-sm text-plum-900 outline-none focus:ring-2 focus:ring-rosegold-400/40"
            />
          </div>
        </div>

        {/* Section 4: Special Requests */}
        <div className="rounded-2xl bg-white border border-plum-100/40 shadow-velvet p-6 space-y-4">
          <h2 className="text-base font-bold text-plum-900">Special Requests</h2>
          <textarea
            {...register('specialRequests')}
            rows={4}
            maxLength={500}
            placeholder="Any specific requests or preferences…"
            className="w-full rounded-xl border border-plum-100/40 bg-champagne-50 px-4 py-3 text-sm text-plum-900 placeholder:text-plum-400/60 outline-none focus:ring-2 focus:ring-rosegold-400/40 resize-none"
          />
        </div>

        {/* Section 5: Summary */}
        {price > 0 && (
          <div className="rounded-2xl bg-plum-900 border border-plum-700/30 p-6 space-y-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-base font-bold text-champagne-100">Booking Summary</h2>
              <EscrowBadge status="holding" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-champagne-200/60">Companion fee</span>
                <span className="text-champagne-100">{formatNaira(price)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-champagne-200/60">Platform fee ({settingsData?.data?.platformCommissionPercent ?? 8}%)</span>
                <span className="text-champagne-100">{formatNaira(commission)}</span>
              </div>
              <div className="flex justify-between text-base font-bold border-t border-plum-700/30 pt-3 mt-3">
                <span className="text-champagne-100">Total</span>
                <span className="text-rosegold-500">{formatNaira(total)}</span>
              </div>
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting || !price}
          className={cn(
            'w-full rounded-xl bg-rosegold-500 py-4 text-base font-bold text-plum-950',
            'transition-all hover:bg-rosegold-600 disabled:opacity-50 disabled:cursor-not-allowed'
          )}
        >
          {isSubmitting ? (
            <span className="flex items-center justify-center gap-2">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-plum-950 border-t-transparent" />
              Initializing payment…
            </span>
          ) : (
            `Pay Now${total > 0 ? ` — ${formatNaira(total)}` : ''}`
          )}
        </button>
      </form>

      <PaymentModal
        isOpen={paymentModal}
        onClose={() => setPaymentModal(false)}
        onSuccess={handlePaymentSuccess}
        amount={total}
        email={session?.user?.email ?? ''}
        paystackPublicKey={process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY ?? ''}
        accessCode={accessCode ?? undefined}
        escortName={escortName}
      />
    </>
  )
}
