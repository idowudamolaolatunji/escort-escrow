'use client'

import { useState, Suspense } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { toast } from 'sonner'
import { RiLockLine, RiEyeLine, RiEyeOffLine, RiCheckboxCircleLine, RiRefreshLine } from 'react-icons/ri'
import { cn } from '@/lib/utils'

const schema = z.object({
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine(d => d.password === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
})

type FormData = z.infer<typeof schema>

function ResetPasswordInner() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get('token') ?? ''

  const [showPassword, setShowPassword] = useState(false)
  const [done, setDone] = useState(false)
  const [isPendingRedirect, setIsPendingRedirect] = useState(false)

  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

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

  if (!token) {
    return (
      <div className="text-center space-y-4">
        <p className="text-sm text-red-500">Invalid or missing reset token.</p>
        <Link href="/forgot-password" className="text-sm text-rosegold-500 hover:text-rosegold-600 font-medium underline underline-offset-2">
          Request a new link
        </Link>
      </div>
    )
  }

  const onSubmit = async (data: FormData) => {
    const res = await fetch('/api/auth/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, password: data.password }),
    })
    const json = await res.json()

    if (!json.success) {
      toast.error(json.error ?? 'Reset failed')
      return
    }

    setDone(true)
    toast.success('Password updated!')
    setIsPendingRedirect(true)
    setTimeout(() => router.push('/login'), 2000)
  }

  if (done) {
    return (
      <div className="text-center space-y-4">
        <div className="flex justify-center">
          <div className="h-16 w-16 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center">
            <RiCheckboxCircleLine className="h-8 w-8 text-emerald-500" />
          </div>
        </div>
        <div>
          <h2 className="text-lg font-bold text-plum-950">Password updated!</h2>
          <p className="text-sm text-plum-500 mt-1">Redirecting you to sign in…</p>
        </div>
      </div>
    )
  }

  const isBusy = isSubmitting || isPendingRedirect

  return (
    <>
      <div>
        <h2 className="text-lg font-bold text-plum-950">Set a new password</h2>
        <p className="text-sm text-plum-500 mt-1">Choose a strong password for your account.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="block text-sm font-medium text-plum-900">New Password</label>
            <button
              type="button"
              onClick={suggestPassword}
              className="flex items-center gap-1 text-xs text-rosegold-500 hover:text-rosegold-600 font-medium transition-colors"
            >
              <RiRefreshLine className="h-3 w-3" />
              Suggest password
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
              Updating…
            </span>
          ) : (
            'Update password'
          )}
        </button>
      </form>
    </>
  )
}

export default function ResetPasswordPage() {
  return (
    <div className="w-full space-y-6">
      <Suspense fallback={
        <div className="flex justify-center py-8">
          <span className="h-6 w-6 animate-spin rounded-full border-2 border-rosegold-500 border-t-transparent" />
        </div>
      }>
        <ResetPasswordInner />
      </Suspense>
    </div>
  )
}
