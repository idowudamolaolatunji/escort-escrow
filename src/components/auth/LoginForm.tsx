'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { signIn } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { toast } from 'sonner'
import { RiGoogleFill, RiEyeLine, RiEyeOffLine, RiLockLine, RiMailLine } from 'react-icons/ri'
import { cn } from '@/lib/utils'

const loginSchema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
})

type LoginFormData = z.infer<typeof loginSchema>

export function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get('callbackUrl') ?? '/discover'

  const [showPassword, setShowPassword] = useState(false)
  const [isGoogleLoading, setIsGoogleLoading] = useState(false)
  const [isPendingRedirect, setIsPendingRedirect] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({ resolver: zodResolver(loginSchema) })

  const onSubmit = async (data: LoginFormData) => {
    const result = await signIn('credentials', {
      email: data.email,
      password: data.password,
      redirect: false,
    })

    if (result?.error) {
      toast.error('Invalid email or password')
      return
    }

    toast.success('Welcome back!')
    setIsPendingRedirect(true)
    router.push(callbackUrl)
    router.refresh()
  }

  const handleGoogleLogin = async () => {
    setIsGoogleLoading(true)
    try {
      await signIn('google', { callbackUrl })
      // isGoogleLoading stays true — page will redirect
    } catch {
      toast.error('Google sign-in failed')
      setIsGoogleLoading(false)
    }
  }

  const isBusy = isSubmitting || isGoogleLoading || isPendingRedirect

  return (
    <div className="w-full space-y-6">
      {/* Google sign-in */}
      <button
        type="button"
        onClick={handleGoogleLogin}
        disabled={isBusy}
        className={cn(
          'flex w-full items-center justify-center gap-3 rounded-xl border border-plum-100/40',
          'bg-white px-4 py-3 text-sm font-medium text-plum-900 transition-all',
          'hover:bg-champagne-50 hover:border-rosegold-400 disabled:opacity-60 disabled:cursor-not-allowed'
        )}
      >
        {isGoogleLoading ? (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-plum-900 border-t-transparent" />
        ) : (
          <RiGoogleFill className="h-5 w-5 text-[#4285F4]" />
        )}
        Continue with Google
      </button>

      {/* Divider */}
      <div className="relative flex items-center gap-3">
        <div className="h-px flex-1 bg-plum-100/30" />
        <span className="text-xs text-plum-500/60 font-medium uppercase tracking-wider">or</span>
        <div className="h-px flex-1 bg-plum-100/30" />
      </div>

      {/* Email/password form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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

        {/* Password */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="block text-sm font-medium text-plum-900">Password</label>
            <Link
              href="/forgot-password"
              className="text-xs text-rosegold-500 hover:text-rosegold-600 font-medium transition-colors"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <RiLockLine className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-plum-400" />
            <input
              {...register('password')}
              type={showPassword ? 'text' : 'password'}
              placeholder="Your password"
              autoComplete="current-password"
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

        <button
          type="submit"
          disabled={isBusy}
          className={cn(
            'w-full rounded-xl bg-rosegold-500 px-4 py-3 text-sm font-semibold text-plum-950',
            'transition-all hover:bg-rosegold-600 disabled:opacity-60 disabled:cursor-not-allowed',
            'focus:outline-none focus:ring-2 focus:ring-rosegold-400/50'
          )}
        >
          {isBusy ? (
            <span className="flex items-center justify-center gap-2">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-plum-950 border-t-transparent" />
              {isPendingRedirect ? 'Redirecting…' : 'Signing in…'}
            </span>
          ) : (
            'Sign In'
          )}
        </button>
      </form>

      <p className="text-center text-sm text-plum-500">
        Don&apos;t have an account?{' '}
        <Link href="/signup" className="font-medium text-rosegold-500 hover:text-rosegold-600 underline underline-offset-2">
          Sign up free
        </Link>
      </p>
      <p className="text-center text-sm text-plum-500">
        Are you a companion?{' '}
        <Link href="/become-an-escort" className="font-medium text-rosegold-500 hover:text-rosegold-600 underline underline-offset-2">
          Join as escort
        </Link>
      </p>
    </div>
  )
}
