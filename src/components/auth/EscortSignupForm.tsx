'use client'

import { useState, useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { toast } from 'sonner'
import {
  RiEyeLine, RiEyeOffLine, RiLockLine, RiMailLine,
  RiUserLine, RiPhoneLine, RiAtLine, RiMapPinLine,
  RiRefreshLine, RiShieldCheckLine,
} from 'react-icons/ri'
import { cn } from '@/lib/utils'

const NIGERIAN_STATES = [
  'Abia','Adamawa','Akwa Ibom','Anambra','Bauchi','Bayelsa','Benue','Borno',
  'Cross River','Delta','Ebonyi','Edo','Ekiti','Enugu','FCT','Gombe','Imo',
  'Jigawa','Kaduna','Kano','Katsina','Kebbi','Kogi','Kwara','Lagos','Nasarawa',
  'Niger','Ogun','Ondo','Osun','Oyo','Plateau','Rivers','Sokoto','Taraba','Yobe','Zamfara',
]

const escortSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Enter a valid email'),
  phone: z.string().optional(),
  username: z.string()
    .min(3, 'Username must be at least 3 characters')
    .max(30)
    .regex(/^[a-z0-9_]+$/, 'Lowercase letters, numbers, underscores only'),
  age: z.coerce.number().int().min(18, 'You must be 18 or older').max(99),
  city: z.string().min(2, 'Enter your city'),
  state: z.string().min(2, 'Select your state'),
  tagline: z.string().max(200).optional(),
  bio: z.string().max(1000).optional(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine(d => d.password === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
})

type EscortFormData = z.infer<typeof escortSchema>

interface EscortSignupFormProps {
  referralCode?: string
}

const OTP_COOLDOWN = 60

export function EscortSignupForm({ referralCode }: EscortSignupFormProps) {
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)
  const [formStep, setFormStep] = useState(1) // 1 = details, 2 = profile+pw, 3 = OTP
  const [isPendingRedirect, setIsPendingRedirect] = useState(false)

  // OTP state
  const [registeredEmail, setRegisteredEmail] = useState('')
  const [registeredPassword, setRegisteredPassword] = useState('')
  const [otp, setOtp] = useState('')
  const [otpError, setOtpError] = useState('')
  const [isVerifying, setIsVerifying] = useState(false)
  const [cooldown, setCooldown] = useState(0)
  const cooldownRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const {
    register,
    handleSubmit,
    trigger,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<EscortFormData>({ resolver: zodResolver(escortSchema) })

  useEffect(() => {
    return () => { if (cooldownRef.current) clearInterval(cooldownRef.current) }
  }, [])

  const startCooldown = () => {
    setCooldown(OTP_COOLDOWN)
    cooldownRef.current = setInterval(() => {
      setCooldown(c => {
        if (c <= 1) { clearInterval(cooldownRef.current!); return 0 }
        return c - 1
      })
    }, 1000)
  }

  const suggestPassword = () => {
    const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    const lower = 'abcdefghijklmnopqrstuvwxyz'
    const digits = '0123456789'
    const symbols = '!@#$%&*'
    const all = upper + lower + digits + symbols
    const pwd = [
      upper[Math.floor(Math.random() * upper.length)],
      lower[Math.floor(Math.random() * lower.length)],
      digits[Math.floor(Math.random() * digits.length)],
      symbols[Math.floor(Math.random() * symbols.length)],
      ...Array.from({ length: 8 }, () => all[Math.floor(Math.random() * all.length)]),
    ].sort(() => Math.random() - 0.5).join('')
    setValue('password', pwd, { shouldValidate: true })
    setValue('confirmPassword', pwd, { shouldValidate: true })
    setShowPassword(true)
    toast.success('Strong password generated — save it somewhere safe!')
  }

  const nextStep = async () => {
    const step1Fields: (keyof EscortFormData)[] = ['name', 'email', 'phone', 'username', 'age', 'city', 'state']
    const valid = await trigger(step1Fields)
    if (valid) setFormStep(2)
  }

  const onSubmit = async (data: EscortFormData) => {
    const res = await fetch('/api/auth/escort-signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: data.name,
        email: data.email,
        password: data.password,
        phone: data.phone || undefined,
        username: data.username,
        bio: data.bio || undefined,
        tagline: data.tagline || undefined,
        age: data.age,
        city: data.city,
        state: data.state,
        referralCode,
      }),
    })

    const json = await res.json()

    if (!json.success) {
      toast.error(json.error ?? 'Registration failed')
      return
    }

    setRegisteredEmail(data.email)
    setRegisteredPassword(data.password)
    toast.success('Profile created! Enter the code sent to your email.')
    setFormStep(3)
    startCooldown()
  }

  const handleVerifyOTP = async () => {
    if (otp.length !== 6) { setOtpError('Enter the 6-digit code'); return }
    setOtpError('')
    setIsVerifying(true)

    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: registeredEmail, otp }),
      })
      const json = await res.json()

      if (!json.success) {
        setOtpError(json.error ?? 'Incorrect code')
        setIsVerifying(false)
        return
      }

      toast.success('Email verified! Signing you in…')

      const result = await signIn('credentials', {
        email: registeredEmail,
        password: registeredPassword,
        redirect: false,
      })

      if (result?.error) {
        router.push('/login')
        return
      }

      setIsPendingRedirect(true)
      router.push('/escort/dashboard')
      router.refresh()
    } catch {
      setOtpError('Verification failed. Try again.')
      setIsVerifying(false)
    }
  }

  const handleResendOTP = async () => {
    if (cooldown > 0) return
    const res = await fetch('/api/auth/resend-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: registeredEmail }),
    })
    const json = await res.json()
    if (json.success) {
      toast.success('New code sent!')
      startCooldown()
    } else {
      toast.error(json.error ?? 'Failed to resend')
    }
  }

  // ── Step indicator labels ─────────────────────────────────────────────────
  const steps = ['Your Details', 'Profile & Password', 'Verify Email']

  const stepIndicator = (
    <div className="flex items-center gap-1.5">
      {steps.map((label, i) => {
        const s = i + 1
        const active = s === formStep
        const done = s < formStep
        return (
          <div key={s} className="flex items-center gap-1.5">
            <div className={cn(
              'flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold transition-all',
              active ? 'bg-rosegold-500 text-plum-950'
                : done ? 'bg-plum-700 text-white'
                  : 'bg-plum-100/40 text-plum-400'
            )}>
              {s}
            </div>
            <span className={cn('text-[11px] font-medium hidden sm:inline', active ? 'text-plum-900' : 'text-plum-400')}>
              {label}
            </span>
            {s < steps.length && <div className="h-px w-4 bg-plum-100/40" />}
          </div>
        )
      })}
    </div>
  )

  // ── OTP Step ─────────────────────────────────────────────────────────────
  if (formStep === 3) {
    const isBusy = isVerifying || isPendingRedirect
    return (
      <div className="w-full space-y-6">
        {stepIndicator}

        <div className="text-center space-y-2">
          <div className="flex justify-center mb-4">
            <div className="h-14 w-14 rounded-2xl bg-plum-50 border border-plum-200 flex items-center justify-center">
              <RiShieldCheckLine className="h-7 w-7 text-plum-700" />
            </div>
          </div>
          <h2 className="text-base font-bold text-plum-950">Verify your email</h2>
          <p className="text-sm text-plum-500">
            We sent a 6-digit code to{' '}
            <span className="font-semibold text-plum-700">{registeredEmail}</span>
          </p>
        </div>

        <div className="space-y-1.5">
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={otp}
            onChange={e => { setOtp(e.target.value.replace(/\D/g, '')); setOtpError('') }}
            placeholder="000000"
            className={cn(
              'w-full rounded-xl border bg-white px-4 py-4 text-center text-2xl font-bold tracking-[0.5em] text-plum-900 placeholder:text-plum-200',
              'outline-none transition-all focus:ring-2 focus:ring-rosegold-400/40 focus:border-rosegold-400',
              otpError ? 'border-red-400' : 'border-plum-100/40'
            )}
          />
          {otpError && <p className="text-xs text-red-500 text-center">{otpError}</p>}
        </div>

        <button
          type="button"
          onClick={handleVerifyOTP}
          disabled={isBusy || otp.length < 6}
          className={cn(
            'w-full rounded-xl bg-rosegold-500 px-4 py-3 text-sm font-semibold text-plum-950',
            'transition-all hover:bg-rosegold-600 disabled:opacity-60 disabled:cursor-not-allowed'
          )}
        >
          {isBusy ? (
            <span className="flex items-center justify-center gap-2">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-plum-950 border-t-transparent" />
              {isPendingRedirect ? 'Redirecting…' : 'Verifying…'}
            </span>
          ) : (
            'Verify & Continue'
          )}
        </button>

        <div className="text-center">
          {cooldown > 0 ? (
            <p className="text-sm text-plum-400">Resend code in <span className="font-semibold text-plum-600">{cooldown}s</span></p>
          ) : (
            <button
              onClick={handleResendOTP}
              className="text-sm text-rosegold-500 hover:text-rosegold-600 font-medium underline underline-offset-2"
            >
              Resend code
            </button>
          )}
        </div>

        <button
          onClick={() => { setFormStep(2); setOtp(''); setOtpError('') }}
          className="w-full text-center text-xs text-plum-400 hover:text-plum-600 transition-colors"
        >
          ← Back to form
        </button>
      </div>
    )
  }

  // ── Form Steps 1 & 2 ────────────────────────────────────────────────────
  const isBusy = isSubmitting || isPendingRedirect

  return (
    <div className="w-full space-y-6">
      {stepIndicator}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {formStep === 1 && (
          <>
            {/* Name */}
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-plum-900">Display Name</label>
              <div className="relative">
                <RiUserLine className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-plum-400" />
                <input
                  {...register('name')}
                  type="text"
                  placeholder="Name shown to clients"
                  className={cn(
                    'w-full rounded-xl border bg-white pl-10 pr-4 py-3 text-sm text-plum-900 placeholder:text-plum-400/60',
                    'outline-none transition-all focus:ring-2 focus:ring-rosegold-400/40 focus:border-rosegold-400',
                    errors.name ? 'border-red-400' : 'border-plum-100/40'
                  )}
                />
              </div>
              {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
            </div>

            {/* Username */}
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-plum-900">Username</label>
              <div className="relative">
                <RiAtLine className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-plum-400" />
                <input
                  {...register('username')}
                  type="text"
                  placeholder="your_username"
                  className={cn(
                    'w-full rounded-xl border bg-white pl-10 pr-4 py-3 text-sm text-plum-900 placeholder:text-plum-400/60',
                    'outline-none transition-all focus:ring-2 focus:ring-rosegold-400/40 focus:border-rosegold-400',
                    errors.username ? 'border-red-400' : 'border-plum-100/40'
                  )}
                />
              </div>
              {errors.username && <p className="text-xs text-red-500">{errors.username.message}</p>}
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-plum-900">Email</label>
              <div className="relative">
                <RiMailLine className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-plum-400" />
                <input
                  {...register('email')}
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  className={cn(
                    'w-full rounded-xl border bg-white pl-10 pr-4 py-3 text-sm text-plum-900 placeholder:text-plum-400/60',
                    'outline-none transition-all focus:ring-2 focus:ring-rosegold-400/40 focus:border-rosegold-400',
                    errors.email ? 'border-red-400' : 'border-plum-100/40'
                  )}
                />
              </div>
              {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
            </div>

            {/* Phone */}
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-plum-900">
                Phone <span className="text-plum-400 font-normal">(optional)</span>
              </label>
              <div className="relative">
                <RiPhoneLine className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-plum-400" />
                <input
                  {...register('phone')}
                  type="tel"
                  placeholder="+234 800 000 0000"
                  className="w-full rounded-xl border border-plum-100/40 bg-white pl-10 pr-4 py-3 text-sm text-plum-900 placeholder:text-plum-400/60 outline-none transition-all focus:ring-2 focus:ring-rosegold-400/40 focus:border-rosegold-400"
                />
              </div>
            </div>

            {/* Age + City row */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-plum-900">Age</label>
                <input
                  {...register('age')}
                  type="number"
                  min={18}
                  max={99}
                  placeholder="18+"
                  className={cn(
                    'w-full rounded-xl border bg-white px-4 py-3 text-sm text-plum-900 placeholder:text-plum-400/60',
                    'outline-none transition-all focus:ring-2 focus:ring-rosegold-400/40 focus:border-rosegold-400',
                    errors.age ? 'border-red-400' : 'border-plum-100/40'
                  )}
                />
                {errors.age && <p className="text-xs text-red-500">{errors.age.message}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-plum-900">City</label>
                <div className="relative">
                  <RiMapPinLine className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-plum-400" />
                  <input
                    {...register('city')}
                    type="text"
                    placeholder="Lagos"
                    className={cn(
                      'w-full rounded-xl border bg-white pl-10 pr-4 py-3 text-sm text-plum-900 placeholder:text-plum-400/60',
                      'outline-none transition-all focus:ring-2 focus:ring-rosegold-400/40 focus:border-rosegold-400',
                      errors.city ? 'border-red-400' : 'border-plum-100/40'
                    )}
                  />
                </div>
                {errors.city && <p className="text-xs text-red-500">{errors.city.message}</p>}
              </div>
            </div>

            {/* State */}
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-plum-900">State</label>
              <select
                {...register('state')}
                className={cn(
                  'w-full rounded-xl border bg-white px-4 py-3 text-sm text-plum-900',
                  'outline-none transition-all focus:ring-2 focus:ring-rosegold-400/40 focus:border-rosegold-400',
                  errors.state ? 'border-red-400' : 'border-plum-100/40'
                )}
              >
                <option value="">Select state…</option>
                {NIGERIAN_STATES.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              {errors.state && <p className="text-xs text-red-500">{errors.state.message}</p>}
            </div>

            <button
              type="button"
              onClick={nextStep}
              className="w-full rounded-xl bg-rosegold-500 px-4 py-3 text-sm font-semibold text-plum-950 transition-all hover:bg-rosegold-600"
            >
              Next: Profile Details
            </button>
          </>
        )}

        {formStep === 2 && (
          <>
            {/* Tagline */}
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-plum-900">
                Tagline <span className="text-plum-400 font-normal">(optional)</span>
              </label>
              <input
                {...register('tagline')}
                type="text"
                placeholder="A short, catchy line about you"
                maxLength={200}
                className="w-full rounded-xl border border-plum-100/40 bg-white px-4 py-3 text-sm text-plum-900 placeholder:text-plum-400/60 outline-none transition-all focus:ring-2 focus:ring-rosegold-400/40 focus:border-rosegold-400"
              />
            </div>

            {/* Bio */}
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-plum-900">
                Bio <span className="text-plum-400 font-normal">(optional)</span>
              </label>
              <textarea
                {...register('bio')}
                rows={3}
                maxLength={1000}
                placeholder="Tell clients about yourself, your personality, what you enjoy…"
                className="w-full rounded-xl border border-plum-100/40 bg-white px-4 py-3 text-sm text-plum-900 placeholder:text-plum-400/60 outline-none transition-all focus:ring-2 focus:ring-rosegold-400/40 focus:border-rosegold-400 resize-none"
              />
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-sm font-medium text-plum-900">Password</label>
                <button
                  type="button"
                  onClick={suggestPassword}
                  className="flex items-center gap-1 text-xs text-rosegold-500 hover:text-rosegold-600 font-medium transition-colors"
                >
                  <RiRefreshLine className="h-3 w-3" />
                  Suggest strong password
                </button>
              </div>
              <div className="relative">
                <RiLockLine className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-plum-400" />
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Min. 8 characters"
                  autoComplete="new-password"
                  className={cn(
                    'w-full rounded-xl border bg-white pl-10 pr-10 py-3 text-sm text-plum-900 placeholder:text-plum-400/60',
                    'outline-none transition-all focus:ring-2 focus:ring-rosegold-400/40 focus:border-rosegold-400',
                    errors.password ? 'border-red-400' : 'border-plum-100/40'
                  )}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-plum-400 hover:text-plum-700"
                >
                  {showPassword ? <RiEyeOffLine className="h-4 w-4" /> : <RiEyeLine className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-500">{errors.password.message}</p>}
            </div>

            {/* Confirm password */}
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-plum-900">Confirm Password</label>
              <div className="relative">
                <RiLockLine className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-plum-400" />
                <input
                  {...register('confirmPassword')}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Repeat password"
                  autoComplete="new-password"
                  className={cn(
                    'w-full rounded-xl border bg-white pl-10 pr-4 py-3 text-sm text-plum-900 placeholder:text-plum-400/60',
                    'outline-none transition-all focus:ring-2 focus:ring-rosegold-400/40 focus:border-rosegold-400',
                    errors.confirmPassword ? 'border-red-400' : 'border-plum-100/40'
                  )}
                />
              </div>
              {errors.confirmPassword && <p className="text-xs text-red-500">{errors.confirmPassword.message}</p>}
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setFormStep(1)}
                className="flex-1 rounded-xl border border-plum-100/40 bg-white px-4 py-3 text-sm font-medium text-plum-700 transition-all hover:bg-champagne-50"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={isBusy}
                className={cn(
                  'flex-1 rounded-xl bg-rosegold-500 px-4 py-3 text-sm font-semibold text-plum-950',
                  'transition-all hover:bg-rosegold-600 disabled:opacity-60 disabled:cursor-not-allowed'
                )}
              >
                {isBusy ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-plum-950 border-t-transparent" />
                    Creating…
                  </span>
                ) : (
                  'Create Profile'
                )}
              </button>
            </div>
          </>
        )}
      </form>

      <p className="text-center text-sm text-plum-500">
        Already have an account?{' '}
        <Link href="/login" className="font-medium text-rosegold-500 hover:text-rosegold-600 underline underline-offset-2">
          Sign in
        </Link>
      </p>
    </div>
  )
}
