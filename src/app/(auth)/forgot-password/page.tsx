'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Link from 'next/link'
import { toast } from 'sonner'
import { RiMailLine, RiArrowLeftLine, RiCheckboxCircleLine } from 'react-icons/ri'
import { cn } from '@/lib/utils'

const schema = z.object({ email: z.string().email('Enter a valid email') })
type FormData = z.infer<typeof schema>

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false)
  const [sentTo, setSentTo] = useState('')

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormData) => {
    const res = await fetch('/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: data.email }),
    })
    const json = await res.json()
    if (!json.success) {
      toast.error(json.error ?? 'Something went wrong')
      return
    }
    setSentTo(data.email)
    setSent(true)
  }

  return (
    <div className="w-full space-y-6">
      {sent ? (
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="h-16 w-16 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center">
              <RiCheckboxCircleLine className="h-8 w-8 text-emerald-500" />
            </div>
          </div>
          <div>
            <h2 className="text-lg font-bold text-plum-950">Check your email</h2>
            <p className="text-sm text-plum-500 mt-1">
              We&apos;ve sent a password reset link to <span className="font-medium text-plum-700">{sentTo}</span>
            </p>
          </div>
          <p className="text-xs text-plum-400">
            Didn&apos;t receive it? Check your spam folder, or{' '}
            <button
              onClick={() => setSent(false)}
              className="text-rosegold-500 hover:text-rosegold-600 font-medium underline underline-offset-2"
            >
              try again
            </button>
          </p>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 text-sm font-medium text-plum-600 hover:text-plum-900 transition-colors"
          >
            <RiArrowLeftLine className="h-4 w-4" />
            Back to sign in
          </Link>
        </div>
      ) : (
        <>
          <div>
            <h2 className="text-lg font-bold text-plum-950">Forgot your password?</h2>
            <p className="text-sm text-plum-500 mt-1">
              Enter your email and we&apos;ll send you a reset link.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-plum-900">Email address</label>
              <div className="relative">
                <RiMailLine className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-plum-400" />
                <input
                  {...register('email')}
                  type="email"
                  placeholder="you@example.com"
                  autoFocus
                  className={cn(
                    'w-full rounded-xl border bg-white pl-10 pr-4 py-3 text-sm text-plum-900 placeholder:text-plum-400/60',
                    'outline-none transition-all focus:ring-2 focus:ring-rosegold-400/40 focus:border-rosegold-400',
                    errors.email ? 'border-red-400' : 'border-plum-100/40'
                  )}
                />
              </div>
              {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className={cn(
                'w-full rounded-xl bg-rosegold-500 px-4 py-3 text-sm font-semibold text-plum-950',
                'transition-all hover:bg-rosegold-600 disabled:opacity-60 disabled:cursor-not-allowed'
              )}
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-plum-950 border-t-transparent" />
                  Sending…
                </span>
              ) : (
                'Send reset link'
              )}
            </button>
          </form>

          <Link
            href="/login"
            className="flex items-center justify-center gap-2 text-sm font-medium text-plum-500 hover:text-plum-700 transition-colors"
          >
            <RiArrowLeftLine className="h-4 w-4" />
            Back to sign in
          </Link>
        </>
      )}
    </div>
  )
}
