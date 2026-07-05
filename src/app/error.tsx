'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { RiArrowLeftLine, RiRefreshLine, RiAlertLine } from 'react-icons/ri'
import { Logo } from '@/components/shared/Logo'

interface ErrorPageProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error('[Velvet Error]', error)
  }, [error])

  return (
    <div className="min-h-screen bg-plum-950 flex flex-col items-center justify-center px-4 relative overflow-hidden">

      {/* Background glow */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 h-[500px] w-[500px] rounded-full bg-red-900/10 blur-[140px]" />
        <div className="absolute bottom-0 left-1/4 h-64 w-64 rounded-full bg-plum-700/10 blur-[100px]" />
        <div className="absolute bottom-0 right-1/4 h-64 w-64 rounded-full bg-rosegold-500/5 blur-[100px]" />
      </div>

      {/* Subtle grid pattern */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: 'linear-gradient(rgba(201,149,107,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(201,149,107,0.5) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* Content */}
      <div className="relative z-10 text-center max-w-md mx-auto">

        {/* Logo mark */}
        <Logo variant="icon" size="lg" className="mx-auto mb-8" />

        {/* Error icon */}
        <div className="mx-auto mb-6 h-20 w-20 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center">
          <RiAlertLine className="h-9 w-9 text-red-400" />
        </div>

        {/* Copy */}
        <h1 className="text-2xl sm:text-3xl font-bold text-champagne-100 mb-3">
          Something went wrong
        </h1>
        <p className="text-champagne-200/50 text-sm sm:text-base leading-relaxed mb-4 max-w-sm mx-auto">
          An unexpected error occurred on our end. Our team has been notified and is looking into it.
        </p>

        {/* Error digest (for support) */}
        {error.digest && (
          <div className="inline-flex items-center gap-2 rounded-lg bg-plum-900/60 border border-plum-700/40 px-3 py-1.5 mb-8">
            <span className="text-[10px] text-plum-500 uppercase tracking-wider font-mono">ref</span>
            <span className="text-xs font-mono text-plum-400">{error.digest}</span>
          </div>
        )}

        {!error.digest && <div className="mb-8" />}

        {/* Divider */}
        <div className="flex items-center gap-4 mb-8">
          <div className="flex-1 h-px bg-plum-700/40" />
          <div className="h-1.5 w-1.5 rounded-full bg-plum-600" />
          <div className="flex-1 h-px bg-plum-700/40" />
        </div>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-xl border border-plum-600/40 bg-plum-900/60 px-6 py-3 text-sm font-medium text-champagne-200/80 hover:text-champagne-100 hover:border-plum-500 hover:bg-plum-800/60 transition-all w-full sm:w-auto justify-center"
          >
            <RiArrowLeftLine className="h-4 w-4" />
            Back to Home
          </Link>
          <button
            onClick={reset}
            className="flex items-center gap-2 rounded-xl bg-rosegold-500 px-6 py-3 text-sm font-semibold text-plum-950 hover:bg-rosegold-400 transition-all w-full sm:w-auto justify-center shadow-[0_4px_24px_rgba(201,149,107,0.25)]"
          >
            <RiRefreshLine className="h-4 w-4" />
            Try Again
          </button>
        </div>

        {/* Footer note */}
        <p className="mt-12 text-xs text-plum-600">
          If this keeps happening, please contact{' '}
          <a href="mailto:support@velvet.ng" className="text-plum-500 hover:text-rosegold-500 transition-colors underline underline-offset-2">
            support@velvet.ng
          </a>
        </p>
      </div>
    </div>
  )
}
