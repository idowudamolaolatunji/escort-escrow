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
  RiGoogleFill, RiEyeLine, RiEyeOffLine, RiLockLine, RiMailLine,
  RiUserLine, RiPhoneLine, RiRefreshLine, RiShieldCheckLine,
} from 'react-icons/ri'
import { cn } from '@/lib/utils'

const signupSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Enter a valid email'),
  phone: z.string().optional(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine(d => d.password === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
})

type SignupFormData = z.infer<typeof signupSchema>

interface ClientSignupFormProps {
  referralCode?: string
}

const OTP_COOLDOWN = 60

export function ClientSignupForm({ referralCode }: ClientSignupFormProps) {
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)
  const [isGoogleLoading, setIsGoogleLoading] = useState(false)
  const [isPendingRedirect, setIsPendingRedirect] = useState(false)

  // OTP step state
  const [step, setStep] = useState<'form' | 'otp'>('form')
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
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormData>({ resolver: zodResolver(signupSchema) })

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

  const onSubmit = async (data: SignupFormData) => {
    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: data.name,
        email: data.email,
        password: data.password,
        phone: data.phone || undefined,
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
    toast.success('Account created! Enter the code sent to your email.')
    setStep('otp')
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
      router.push('/discover')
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

  const handleGoogleSignup = async () => {
    setIsGoogleLoading(true)
    try {
      await signIn('google', { callbackUrl: '/discover' })
    } catch {
      toast.error('Google sign-up failed')
      setIsGoogleLoading(false)
    }
  }

  // ── OTP Step ────────────────────────────────────────────────────────────────
  if (step === 'otp') {
    const isBusy = isVerifying || isPendingRedirect
    return (
      <div className="w-full space-y-6">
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
          onClick={() => { setStep('form'); setOtp(''); setOtpError('') }}
          className="w-full text-center text-xs text-plum-400 hover:text-plum-600 transition-colors"
        >
          ← Change email
        </button>
      </div>
    )
  }

  // ── Signup Form ─────────────────────────────────────────────────────────────
  const isBusy = isSubmitting || isGoogleLoading || isPendingRedirect

  return (
    <div className="w-full space-y-6">
      <button
        type="button"
        onClick={handleGoogleSignup}
        disabled={isBusy}
        className={cn(
          'flex w-full items-center justify-center gap-3 rounded-xl border border-plum-100/40',
          'bg-white px-4 py-3 text-sm font-medium text-plum-900 transition-all',
          'hover:bg-champagne-50 hover:border-rosegold-400 disabled:opacity-60 disabled:cursor-not-allowed'
        )}
      >
        {isGoogleLoading
          ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-plum-900 border-t-transparent" />
          : <RiGoogleFill className="h-5 w-5 text-[#4285F4]" />}
        Continue with Google
      </button>

      <div className="relative flex items-center gap-3">
        <div className="h-px flex-1 bg-plum-100/30" />
        <span className="text-xs text-plum-500/60 font-medium uppercase tracking-wider">or</span>
        <div className="h-px flex-1 bg-plum-100/30" />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Name */}
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-plum-900">Full Name</label>
          <div className="relative">
            <RiUserLine className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-plum-400" />
            <input
              {...register('name')}
              type="text"
              placeholder="Your full name"
              autoComplete="name"
              className={cn(
                'w-full rounded-xl border bg-white pl-10 pr-4 py-3 text-sm text-plum-900 placeholder:text-plum-400/60',
                'outline-none transition-all focus:ring-2 focus:ring-rosegold-400/40 focus:border-rosegold-400',
                errors.name ? 'border-red-400' : 'border-plum-100/40'
              )}
            />
          </div>
          {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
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

        {/* Phone (optional) */}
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
              autoComplete="tel"
              className="w-full rounded-xl border border-plum-100/40 bg-white pl-10 pr-4 py-3 text-sm text-plum-900 placeholder:text-plum-400/60 outline-none transition-all focus:ring-2 focus:ring-rosegold-400/40 focus:border-rosegold-400"
            />
          </div>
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

        {/* Confirm Password */}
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

        <button
          type="submit"
          disabled={isBusy}
          className={cn(
            'w-full rounded-xl bg-rosegold-500 px-4 py-3 text-sm font-semibold text-plum-950',
            'transition-all hover:bg-rosegold-600 disabled:opacity-60 disabled:cursor-not-allowed'
          )}
        >
          {isBusy ? (
            <span className="flex items-center justify-center gap-2">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-plum-950 border-t-transparent" />
              Creating account…
            </span>
          ) : (
            'Create Account'
          )}
        </button>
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
