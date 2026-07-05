'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { RiTimeLine, RiMoonLine, RiSunLine, RiArrowRightLine, RiShieldCheckLine } from 'react-icons/ri'

const categories = [
  {
    icon: RiTimeLine,
    name: 'Short Time',
    slug: 'short-time',
    description: 'A few hours of discreet hookup in your city. Perfect for a quick, unforgettable encounter.',
    duration: '1 – 4 hours',
    priceFrom: '₦15,000',
    accentBg: 'bg-rosegold-500/10',
    accentBorder: 'border-rosegold-500/20',
    iconBg: 'bg-rosegold-500/15',
    iconColor: 'text-rosegold-600',
    tag: 'Most Popular',
    tagColor: 'bg-rosegold-500/10 text-rosegold-600 border-rosegold-500/20',
  },
  {
    icon: RiMoonLine,
    name: 'Overnight',
    slug: 'overnight',
    description: 'An evening into the night. Dinner, great conversation, and a full overnight experience.',
    duration: 'Evening + Night',
    priceFrom: '₦45,000',
    accentBg: 'bg-plum-50',
    accentBorder: 'border-plum-200',
    iconBg: 'bg-plum-100',
    iconColor: 'text-plum-700',
    tag: 'Premium',
    tagColor: 'bg-plum-100 text-plum-700 border-plum-200',
  },
  {
    icon: RiSunLine,
    name: 'Weekend Getaway',
    slug: 'weekend-getaway',
    description: 'A full weekend retreat. Travel, luxury, and exclusive hookup tailored for you.',
    duration: '2 – 3 days',
    priceFrom: '₦120,000',
    accentBg: 'bg-champagne-100/50',
    accentBorder: 'border-champagne-200',
    iconBg: 'bg-champagne-200/60',
    iconColor: 'text-rosegold-600',
    tag: 'Exclusive',
    tagColor: 'bg-champagne-100 text-rosegold-600 border-champagne-200',
  },
]

export function CategoriesSection() {
  return (
    <section id="categories" className="bg-plum-50 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <p className="text-sm font-semibold text-rosegold-500 uppercase tracking-widest mb-3">Our Services</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-plum-950 mb-4">
            Choose Your Experience
          </h2>
          <p className="text-plum-600/70 max-w-xl mx-auto leading-relaxed">
            Every booking is secured by escrow — your payment is protected until the experience is complete.
          </p>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {categories.map((cat, i) => {
            const Icon = cat.icon
            return (
              <motion.div
                key={cat.slug}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
                className={`group relative rounded-2xl bg-white border ${cat.accentBorder} p-7 flex flex-col hover:shadow-velvet-lg hover:-translate-y-1 transition-all duration-300`}
              >
                {/* Tag */}
                <span className={`absolute top-5 right-5 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${cat.tagColor}`}>
                  {cat.tag}
                </span>

                {/* Icon */}
                <div className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ${cat.iconBg} mb-5`}>
                  <Icon className={`h-6 w-6 ${cat.iconColor}`} />
                </div>

                <h3 className="text-xl font-bold text-plum-950 mb-2">{cat.name}</h3>
                <p className="text-sm text-plum-600/70 leading-relaxed flex-1 mb-5">{cat.description}</p>

                {/* Duration + Price */}
                <div className="flex items-center justify-between mb-5 py-4 border-t border-plum-100">
                  <div>
                    <p className="text-[10px] text-plum-400 font-medium uppercase tracking-wider">Duration</p>
                    <p className="text-sm font-semibold text-plum-700">{cat.duration}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-plum-400 font-medium uppercase tracking-wider">Starting from</p>
                    <p className="text-sm font-bold text-rosegold-500">{cat.priceFrom}</p>
                  </div>
                </div>

                {/* Escrow note */}
                <div className="flex items-center gap-2 mb-5 text-xs text-plum-500/60">
                  <RiShieldCheckLine className="h-3.5 w-3.5 text-rosegold-500 flex-shrink-0" />
                  <span>Payment secured in escrow</span>
                </div>

                <Link
                  href={`/discover?category=${cat.slug}`}
                  className="flex items-center justify-center gap-2 rounded-xl bg-plum-900 py-3 text-sm font-semibold text-champagne-100 hover:bg-plum-800 transition-colors"
                >
                  Browse Escorts
                  <RiArrowRightLine className="h-4 w-4" />
                </Link>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
