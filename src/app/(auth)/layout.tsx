import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'

export const metadata: Metadata = {
  title: {
    default: 'Sign In',
    template: '%s | Velvet Nigeria',
  },
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen lg:h-screen">

      {/* ── Left: photo / branding panel ────────────────────────────────
          On large screens: half-width, fills the full viewport height,
          content scrollable inside if it ever overflows (it won't in
          practice — logo + quote + stats always fits one screen).        */}
      <div className="hidden lg:flex lg:w-1/2 flex-shrink-0 flex-col justify-between p-12 relative overflow-hidden">

        {/* Background photo */}
        <Image
          src="/images/auth-bg.jpg"
          alt=""
          fill
          className="object-cover object-center"
          priority
        />

        {/* Overlays — lighter tint at top, heavy gradient at bottom for text */}
        <div className="absolute inset-0 bg-plum-950/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-plum-950/90 via-plum-950/25 to-transparent" />

        {/* Logo */}
        <Link href="/" className="relative z-10">
          <Image src="/logo/velvet-dark.svg" alt="Velvet Nigeria" width={140} height={40} priority />
        </Link>

        {/* Quote + trust stats */}
        <div className="relative z-10 space-y-6">
          <blockquote className="text-3xl font-semibold leading-snug text-champagne-100">
            &ldquo;Premium companion experiences,<br />secured &amp; discreet.&rdquo;
          </blockquote>

          <div className="flex items-center gap-4">
            <div className="h-px w-16 bg-rosegold-500/60" />
            <span className="text-sm text-champagne-200/60 font-medium tracking-wide">velvet.ng</span>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-4">
            {[
              { label: '250+',  sub: 'Verified Escorts' },
              { label: '₦5M+', sub: 'Secured Transactions' },
              { label: '100%',  sub: 'Escrow Protected' },
            ].map(stat => (
              <div
                key={stat.label}
                className="rounded-xl border border-white/10 bg-black/25 backdrop-blur-sm p-4 text-center"
              >
                <p className="text-xl font-bold text-rosegold-400">{stat.label}</p>
                <p className="text-xs text-champagne-200/60 mt-0.5">{stat.sub}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <p className="relative z-10 text-xs text-champagne-200/30">
          &copy; {new Date().getFullYear()} Velvet Nigeria. All rights reserved.
        </p>
      </div>

      {/* ── Right: form panel ────────────────────────────────────────────
          Fixed to 100 vh; content is vertically centred; no scroll.
          On mobile it fills the full width (left panel is hidden).       */}
      <div className="flex-1 flex flex-col items-center justify-center bg-champagne-50 px-6 py-12 lg:px-12 lg:overflow-y-auto">

        {/* Mobile-only logo */}
        <Link href="/" className="mb-8 lg:hidden">
          <Image src="/logo/velvet-logo.svg" alt="Velvet Nigeria" width={120} height={36} priority />
        </Link>

        <div className="w-full max-w-md">
          {children}
        </div>
      </div>

    </div>
  )
}
