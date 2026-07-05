import Link from 'next/link'
import { RiArrowLeftLine, RiCompassDiscoverFill, RiSearchLine } from 'react-icons/ri'
import { Logo } from '@/components/shared/Logo'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-plum-950 flex flex-col items-center justify-center px-4 relative overflow-hidden">

      {/* Background glow blobs */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-rosegold-500/5 blur-[120px]" />
        <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-plum-500/10 blur-[120px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[600px] w-[600px] rounded-full bg-plum-700/5 blur-[160px]" />
      </div>

      {/* Decorative floating cards */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-[12%] left-[8%] w-20 h-28 rounded-2xl border border-plum-700/30 bg-plum-900/40 backdrop-blur-sm rotate-[-8deg] opacity-60" />
        <div className="absolute top-[18%] left-[13%] w-16 h-24 rounded-2xl border border-rosegold-500/15 bg-plum-800/30 backdrop-blur-sm rotate-[4deg] opacity-40" />
        <div className="absolute top-[10%] right-[8%] w-20 h-28 rounded-2xl border border-plum-700/30 bg-plum-900/40 backdrop-blur-sm rotate-[8deg] opacity-60" />
        <div className="absolute top-[18%] right-[14%] w-14 h-20 rounded-2xl border border-rosegold-500/15 bg-plum-800/30 backdrop-blur-sm rotate-[-5deg] opacity-40" />
        <div className="absolute bottom-[15%] left-[6%] w-16 h-24 rounded-2xl border border-plum-700/20 bg-plum-900/30 backdrop-blur-sm rotate-[6deg] opacity-50" />
        <div className="absolute bottom-[15%] right-[6%] w-16 h-24 rounded-2xl border border-plum-700/20 bg-plum-900/30 backdrop-blur-sm rotate-[-6deg] opacity-50" />
      </div>

      {/* Content */}
      <div className="relative z-10 text-center max-w-lg mx-auto">

        {/* Logo mark */}
        <Logo variant="icon" size="lg" className="mx-auto mb-8" />

        {/* 404 */}
        <div className="relative mb-4">
          <p className="text-[120px] sm:text-[160px] font-black leading-none bg-gradient-to-br from-plum-700 via-rosegold-500 to-rosegold-300 bg-clip-text text-transparent select-none">
            404
          </p>
          <div className="absolute inset-0 text-[120px] sm:text-[160px] font-black leading-none text-rosegold-500/5 blur-2xl select-none">
            404
          </div>
        </div>

        {/* Copy */}
        <h1 className="text-2xl sm:text-3xl font-bold text-champagne-100 mb-3">
          This one got away
        </h1>
        <p className="text-champagne-200/50 text-sm sm:text-base leading-relaxed mb-10 max-w-sm mx-auto">
          The page you&apos;re looking for has left the building — or perhaps it was never here to begin with.
        </p>

        {/* Divider */}
        <div className="flex items-center gap-4 mb-10">
          <div className="flex-1 h-px bg-plum-700/40" />
          <RiSearchLine className="h-4 w-4 text-plum-600" />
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
          <Link
            href="/discover"
            className="flex items-center gap-2 rounded-xl bg-rosegold-500 px-6 py-3 text-sm font-semibold text-plum-950 hover:bg-rosegold-400 transition-all w-full sm:w-auto justify-center shadow-[0_4px_24px_rgba(201,149,107,0.25)]"
          >
            <RiCompassDiscoverFill className="h-4 w-4" />
            Find Companions
          </Link>
        </div>

        {/* Footer note */}
        <p className="mt-12 text-xs text-plum-600">
          Velvet Nigeria &mdash; Premium Companion Experiences
        </p>
      </div>
    </div>
  )
}
