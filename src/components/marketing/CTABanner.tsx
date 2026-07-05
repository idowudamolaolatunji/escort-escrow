'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { RiArrowRightLine, RiMoneyDollarCircleLine, RiGroupLine, RiShieldCheckLine, RiCheckLine } from 'react-icons/ri'

const perks = [
  'Set your own rates & schedule',
  'Secure escrow payments — always on time',
  'Earn 2% referral bonus per referred companion',
  'Verified badge for higher trust & visibility',
]

export function CTABanner() {
  return (
    <section className="bg-plum-950 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-plum-800 via-plum-900 to-plum-950 border border-plum-700/40 p-10 sm:p-14"
        >
          {/* Decorative glows */}
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute top-0 right-0 h-72 w-72 rounded-full bg-rosegold-500/8 blur-3xl" />
            <div className="absolute bottom-0 left-0 h-56 w-56 rounded-full bg-plum-600/30 blur-3xl" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_right,rgba(214,168,126,0.12),transparent_55%)]" />
          </div>

          <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left: headline + CTA */}
            <div>
              <p className="text-sm font-semibold text-rosegold-400 uppercase tracking-widest mb-4">Join the Platform</p>
              <h2 className="text-3xl sm:text-4xl font-bold text-champagne-100 mb-4 leading-tight">
                Become a Velvet<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-rosegold-400 to-rosegold-300">
                  Companion
                </span>
              </h2>
              <p className="text-champagne-200/60 leading-relaxed mb-8 max-w-md">
                Join hundreds of verified companions earning on their own terms across Nigeria. Full control, secure payments, and a platform that works for you.
              </p>

              <div className="flex flex-col sm:flex-row gap-3">
                <Link
                  href="/become-an-escort"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-rosegold-500 px-8 py-3.5 text-sm font-bold text-plum-950 hover:bg-rosegold-400 transition-all hover:shadow-velvet-lg"
                >
                  Start Earning Today
                  <RiArrowRightLine className="h-4 w-4" />
                </Link>
                <Link
                  href="/#how-it-works"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-plum-600/50 px-8 py-3.5 text-sm font-semibold text-champagne-200/80 hover:border-plum-500 hover:text-champagne-100 transition-all"
                >
                  How It Works
                </Link>
              </div>
            </div>

            {/* Right: perks list */}
            <div className="space-y-4">
              <p className="text-xs font-bold text-champagne-200/40 uppercase tracking-widest mb-5">What you get</p>
              {perks.map(perk => (
                <div key={perk} className="flex items-center gap-3">
                  <div className="flex-shrink-0 h-6 w-6 rounded-full bg-rosegold-500/15 border border-rosegold-500/30 flex items-center justify-center">
                    <RiCheckLine className="h-3.5 w-3.5 text-rosegold-400" />
                  </div>
                  <span className="text-sm text-champagne-200/70">{perk}</span>
                </div>
              ))}

              <div className="mt-6 flex items-center gap-4 pt-6 border-t border-plum-700/30">
                {[
                  { icon: RiMoneyDollarCircleLine, stat: '₦5M+', label: 'Paid out' },
                  { icon: RiGroupLine, stat: '250+', label: 'Escorts' },
                  { icon: RiShieldCheckLine, stat: '100%', label: 'Secure' },
                ].map(({ icon: Icon, stat, label }) => (
                  <div key={label} className="flex items-center gap-2">
                    <Icon className="h-4 w-4 text-rosegold-500" />
                    <div>
                      <p className="text-sm font-bold text-champagne-100 leading-none">{stat}</p>
                      <p className="text-[10px] text-champagne-200/40">{label}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
