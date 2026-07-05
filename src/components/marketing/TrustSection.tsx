'use client'

import { motion } from 'framer-motion'
import { RiShieldCheckLine, RiVerifiedBadgeFill, RiEyeOffLine, RiCustomerService2Line } from 'react-icons/ri'

const trustPoints = [
  {
    icon: RiShieldCheckLine,
    title: 'Escrow Protection',
    description: "Your payment is held safely until your experience is complete. No risk, no disputes — funds only release when you're satisfied.",
    iconBg: 'bg-rosegold-500/15',
    iconColor: 'text-rosegold-400',
  },
  {
    icon: RiVerifiedBadgeFill,
    title: 'Verified Profiles',
    description: 'Every companion is manually reviewed by our team. Fake profiles and catfishing have zero tolerance on Velvet.',
    iconBg: 'bg-plum-600/40',
    iconColor: 'text-champagne-200',
  },
  {
    icon: RiEyeOffLine,
    title: 'Discreet Billing',
    description: 'Payments appear as a neutral reference on your statement. Your privacy is our highest priority — always.',
    iconBg: 'bg-rosegold-500/15',
    iconColor: 'text-rosegold-400',
  },
  {
    icon: RiCustomerService2Line,
    title: '24/7 Support',
    description: 'Our team is available around the clock to resolve any booking issue, dispute, or concern quickly and discreetly.',
    iconBg: 'bg-plum-600/40',
    iconColor: 'text-champagne-200',
  },
]

export function TrustSection() {
  return (
    <section className="bg-plum-950 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="text-sm font-semibold text-rosegold-400 uppercase tracking-widest mb-3">Why Choose Us</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-champagne-100 mb-4">Built on Trust</h2>
          <p className="text-champagne-200/50 max-w-xl mx-auto leading-relaxed">
            Every feature of Velvet Nigeria is designed to protect both clients and companions.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {trustPoints.map(({ icon: Icon, title, description, iconBg, iconColor }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-2xl bg-plum-900/50 border border-plum-700/30 p-6 hover:bg-plum-800/50 transition-colors"
            >
              <div className={`h-12 w-12 rounded-xl ${iconBg} flex items-center justify-center mb-5`}>
                <Icon className={`h-6 w-6 ${iconColor}`} />
              </div>
              <h3 className="text-base font-bold text-champagne-100 mb-2">{title}</h3>
              <p className="text-sm text-champagne-200/50 leading-relaxed">{description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
