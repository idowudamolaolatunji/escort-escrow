'use client'

import { motion } from 'framer-motion'
import { RiSearchLine, RiCalendarLine, RiSecurePaymentLine, RiHeartLine } from 'react-icons/ri'

const steps = [
  {
    step: '01',
    icon: RiSearchLine,
    title: 'Browse & Discover',
    description: 'Explore verified companion profiles. Filter by city, service type, and availability to find your perfect match.',
    iconBg: 'bg-plum-900',
    numColor: 'text-plum-100',
  },
  {
    step: '02',
    icon: RiCalendarLine,
    title: 'Book Your Experience',
    description: 'Choose your preferred date, time, and location. Add special requests and review the booking summary.',
    iconBg: 'bg-rosegold-500',
    numColor: 'text-rosegold-100',
  },
  {
    step: '03',
    icon: RiSecurePaymentLine,
    title: 'Pay Securely via Escrow',
    description: 'Payment is held safely by Paystack escrow. The companion only receives funds after your experience is confirmed complete.',
    iconBg: 'bg-plum-700',
    numColor: 'text-plum-100',
  },
  {
    step: '04',
    icon: RiHeartLine,
    title: 'Enjoy & Review',
    description: 'Meet your companion and enjoy the experience. Leave a review to help others and maintain platform quality.',
    iconBg: 'bg-plum-900',
    numColor: 'text-plum-100',
  },
]

export function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-plum-50 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <p className="text-sm font-semibold text-rosegold-500 uppercase tracking-widest mb-3">Simple & Secure</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-plum-950 mb-4">How It Works</h2>
          <p className="text-plum-600/70 max-w-xl mx-auto leading-relaxed">
            Four easy steps to a premium, discreet experience with full payment protection.
          </p>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((s, i) => {
            const Icon = s.icon
            return (
              <motion.div
                key={s.step}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] }}
                className="relative flex flex-col"
              >
                {/* Connector (desktop) */}
                {i < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-6 left-full w-full h-px z-0">
                    <div className="h-px w-[calc(100%-48px)] ml-12 bg-gradient-to-r from-plum-200 to-transparent" />
                  </div>
                )}

                {/* Icon circle */}
                <div className={`relative z-10 flex h-12 w-12 items-center justify-center rounded-xl ${s.iconBg} shadow-velvet mb-5`}>
                  <Icon className="h-5 w-5 text-white" />
                </div>

                {/* Step label */}
                <span className="text-xs font-bold text-rosegold-500 uppercase tracking-widest mb-2">{s.step}</span>
                <h3 className="text-base font-bold text-plum-950 mb-2 leading-snug">{s.title}</h3>
                <p className="text-sm text-plum-600/70 leading-relaxed">{s.description}</p>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
