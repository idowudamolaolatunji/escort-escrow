'use client'

import { motion } from 'framer-motion'
import { RiStarFill, RiDoubleQuotesL } from 'react-icons/ri'

const testimonials = [
  {
    initial: 'E',
    name: 'Emeka O.',
    city: 'Lagos',
    service: 'Overnight Stay',
    rating: 5,
    text: "The escrow system gave me complete peace of mind. My payment was protected, and funds only released once I confirmed the experience. Booked three times — every single one delivered.",
  },
  {
    initial: 'T',
    name: 'Tunde A.',
    city: 'Abuja',
    service: 'Weekend Getaway',
    rating: 5,
    text: "Thorough verification, professional companions, zero surprises. I met exactly the person I expected. Velvet is a cut above every alternative I've tried.",
  },
  {
    initial: 'C',
    name: 'Chidi N.',
    city: 'Port Harcourt',
    service: 'Short Time',
    rating: 5,
    text: "Clean platform, fully discreet billing, and genuine companions. Exactly what this market has been missing. My first booking was flawless from start to finish.",
  },
]

export function TestimonialsSection() {
  return (
    <section className="bg-white py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="text-sm font-semibold text-rosegold-500 uppercase tracking-widest mb-3">Client Stories</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-plum-950 mb-4">What Our Clients Say</h2>
          <p className="text-plum-600/70 max-w-xl mx-auto leading-relaxed">
            Real experiences from verified clients on the Velvet Nigeria platform.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-2xl bg-white border border-plum-100 shadow-velvet p-7 flex flex-col hover:shadow-velvet-lg transition-shadow"
            >
              {/* Quote icon */}
              <RiDoubleQuotesL className="h-8 w-8 text-plum-200 mb-4 flex-shrink-0" />

              {/* Stars */}
              <div className="flex gap-1 mb-4">
                {Array.from({ length: t.rating }).map((_, j) => (
                  <RiStarFill key={j} className="h-4 w-4 text-rosegold-500" />
                ))}
              </div>

              {/* Quote text */}
              <p className="text-sm text-plum-700/80 leading-relaxed flex-1 mb-6">
                "{t.text}"
              </p>

              {/* Author */}
              <div className="flex items-center gap-3 pt-5 border-t border-plum-100">
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-plum-700 to-plum-500 flex items-center justify-center flex-shrink-0">
                  <span className="text-sm font-bold text-white">{t.initial}</span>
                </div>
                <div>
                  <p className="text-sm font-bold text-plum-900">{t.name}</p>
                  <p className="text-xs text-plum-500">
                    {t.city} &middot; <span className="text-rosegold-500 font-medium">{t.service}</span>
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
