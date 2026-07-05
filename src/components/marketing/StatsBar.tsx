'use client'

import { useRef, useEffect, useState } from 'react'
import { useInView } from 'framer-motion'

function Counter({
  to,
  prefix = '',
  suffix = '',
  decimals = 0,
}: {
  to: number
  prefix?: string
  suffix?: string
  decimals?: number
}) {
  const [val, setVal] = useState(0)
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })

  useEffect(() => {
    if (!inView) return
    const duration = 1800
    const start = performance.now()
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - p, 3)
      const current = parseFloat((to * eased).toFixed(decimals))
      setVal(current)
      if (p < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }, [inView, to, decimals])

  const display = decimals > 0 ? val.toFixed(decimals) : val.toLocaleString()

  return (
    <span ref={ref}>
      {prefix}{display}{suffix}
    </span>
  )
}

const stats = [
  { to: 250, suffix: '+', label: 'Verified Companions' },
  { to: 1250, suffix: '+', label: 'Happy Clients' },
  { to: 5, prefix: '₦', suffix: 'M+', label: 'Secured in Transactions' },
  { to: 4.75, suffix: '★', label: 'Average Platform Rating', decimals: 1 },
]

export function StatsBar() {
  return (
    <section className="bg-plum-900 py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10">
          {stats.map((s, i) => (
            <div
              key={s.label}
              className={`text-center ${i < stats.length - 1 ? 'md:border-r md:border-plum-700/40' : ''}`}
            >
              <p className="text-3xl sm:text-4xl font-black text-rosegold-400 mb-1.5 tabular-nums">
                <Counter to={s.to} prefix={s.prefix} suffix={s.suffix} decimals={s.decimals} />
              </p>
              <p className="text-sm text-champagne-200/50 font-medium">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
