'use client'

import { useState, useCallback } from 'react'
import { motion, useMotionValue, useTransform, animate, type PanInfo } from 'framer-motion'
import { SearchBar } from '@/components/shared/SearchBar'
import {
  RiShieldCheckLine, RiStarFill, RiLockLine, RiHeart3Fill,
  RiVerifiedBadgeFill, RiMapPinLine, RiFlashlightLine,
} from 'react-icons/ri'

const ease = [0.22, 1, 0.36, 1] as const

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 28 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease },
})

const profiles = [
  {
    img: '/images/hero-img.jpg',
    name: 'Amara',
    age: 24,
    city: 'Lagos',
    tags: ['Short Time', 'Overnight'],
  },
  {
    img: '/images/hero-img2.jpg',
    name: 'Kemi',
    age: 22,
    city: 'Lagos',
    tags: ['Overnight', 'Weekend'],
  },
  {
    img: '/images/hero-img3.jpg',
    name: 'Adeola',
    age: 26,
    city: 'Abuja',
    tags: ['Short Time', 'Weekend'],
  },
]

// position config for each stack slot: 0 = top, 1 = mid, 2 = back
const stackPos = [
  { scale: 1,    y: 0,  rotate: 0,  zIndex: 30 },
  { scale: 0.93, y: 14, rotate: -4, zIndex: 20 },
  { scale: 0.86, y: 28, rotate: 5,  zIndex: 10 },
]

export function HeroSection() {
  // order[0] is the top card's profile index
  const [order, setOrder] = useState([0, 1, 2])
  const [swiping, setSwiping] = useState(false)

  const x = useMotionValue(0)
  const likeOpacity  = useTransform(x, [20,  80],  [0, 1])
  const nopeOpacity  = useTransform(x, [-80, -20], [1, 0])

  const handleDragEnd = useCallback(
    async (_: unknown, info: PanInfo) => {
      if (swiping) return
      if (Math.abs(info.offset.x) > 80 || Math.abs(info.velocity.x) > 500) {
        setSwiping(true)
        const dir = info.offset.x > 0 ? 1 : -1
        // fly card off screen
        await animate(x, dir * 700, { duration: 0.28, ease: [0.4, 0, 1, 1] })
        // reset x before state update so the recycled card doesn't flash at 700
        x.set(0)
        setOrder(prev => {
          const [first, ...rest] = prev
          return [...rest, first]
        })
        setSwiping(false)
      } else {
        // snap back
        animate(x, 0, { type: 'spring', stiffness: 420, damping: 28 })
      }
    },
    [x, swiping],
  )

  return (
    <section className="relative overflow-hidden bg-white pt-24 pb-20 lg:pt-32 lg:pb-28">
      {/* Ambient blobs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-[600px] w-[600px] rounded-full bg-plum-100 opacity-70 blur-3xl" />
        <div className="absolute -bottom-20 -left-40 h-[450px] w-[450px] rounded-full bg-rosegold-300/30 blur-3xl" />
        <div className="absolute top-1/3 right-1/3 h-[250px] w-[250px] rounded-full bg-blush-100/60 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

          {/* ── Left: copy ── */}
          <div className="max-w-xl">
            <motion.div {...fadeUp(0)} className="inline-flex items-center gap-2 rounded-full bg-plum-50 border border-plum-200 px-4 py-1.5 mb-6">
              <RiFlashlightLine className="h-3.5 w-3.5 text-rosegold-500" />
              <span className="text-xs font-semibold text-plum-700">250+ Verified Escorts Available Now</span>
            </motion.div>

            <motion.h1 {...fadeUp(0.1)} className="text-5xl sm:text-6xl font-black text-plum-950 leading-[1.06] mb-6">
              Find Your{' '}
              <span className="relative inline-block">
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-plum-700 via-plum-500 to-rosegold-500">
                  Perfect
                </span>
                <svg
                  className="absolute -bottom-1 left-0 w-full"
                  viewBox="0 0 160 8"
                  fill="none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M2 5C30 1.5 70 7 100 4.5C124 2.5 140 6.5 158 3.5"
                    stroke="url(#hero-underline)"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <defs>
                    <linearGradient id="hero-underline" x1="0" y1="0" x2="160" y2="0" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#8854AC" />
                      <stop offset="1" stopColor="#D6A87E" />
                    </linearGradient>
                  </defs>
                </svg>
              </span>
              <br />
              Hookup
            </motion.h1>

            <motion.p {...fadeUp(0.2)} className="text-lg text-plum-600/80 leading-relaxed mb-8">
              Discover, connect, and book verified Escorts across Nigeria, with every payment secured by escrow. Discreet. Safe. Reliable.
            </motion.p>

            <motion.div {...fadeUp(0.3)}>
              <SearchBar />
            </motion.div>

            <motion.div {...fadeUp(0.4)} className="mt-6 flex flex-wrap gap-2.5">
              {[
                { icon: RiShieldCheckLine, label: 'Verified Profiles' },
                { icon: RiLockLine,        label: 'Escrow Protected' },
                { icon: RiStarFill,        label: '4.8★ Average Rating' },
              ].map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="flex items-center gap-2 rounded-full bg-white border border-plum-200 px-4 py-2 shadow-sm"
                >
                  <Icon className="h-3.5 w-3.5 text-rosegold-500 flex-shrink-0" />
                  <span className="text-xs font-semibold text-plum-700">{label}</span>
                </div>
              ))}
            </motion.div>
          </div>

          {/* ── Right: swipeable card stack ── */}
          <div className="flex relative h-[560px] items-center justify-center">

            {/* Card stack — each card has a stable key = profile index */}
            <div className="relative w-[280px] h-[440px]">
              {/* Render back→mid→top in DOM order (top card rendered last = on top) */}
              {[...order].reverse().map((profileIdx, revI) => {
                const posIdx  = order.length - 1 - revI  // 0=top, 1=mid, 2=back
                const isTop   = posIdx === 0
                const pos     = stackPos[posIdx]
                const profile = profiles[profileIdx]

                return (
                  <motion.div
                    key={profileIdx}
                    animate={{ scale: pos.scale, y: pos.y, rotate: pos.rotate }}
                    style={isTop ? { x, zIndex: pos.zIndex } : { zIndex: pos.zIndex }}
                    drag={isTop && !swiping ? 'x' : false}
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.8}
                    onDragEnd={isTop ? handleDragEnd : undefined}
                    transition={{ type: 'spring', stiffness: 280, damping: 22 }}
                    className={`absolute inset-0 rounded-3xl overflow-hidden select-none ${
                      isTop ? 'cursor-grab active:cursor-grabbing shadow-velvet-xl' : ''
                    }`}
                  >
                    {/* Photo */}
                    <img
                      src={profile.img}
                      alt={profile.name}
                      className="h-full w-full object-cover object-top"
                      draggable={false}
                    />
                    {/* Gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-plum-950/88 via-plum-950/10 to-transparent" />

                    {/* Top-card-only overlays: status bar + LIKE/NOPE stamps */}
                    {isTop && (
                      <>
                        {/* LIKE stamp */}
                        <motion.div
                          style={{ opacity: likeOpacity }}
                          className="pointer-events-none absolute top-8 left-4 rounded-xl border-[3px] border-emerald-400 px-3 py-1 -rotate-12 bg-white/10 backdrop-blur-sm"
                        >
                          <span className="text-sm font-black text-emerald-400 tracking-[0.15em] uppercase">Like</span>
                        </motion.div>

                        {/* NOPE stamp */}
                        <motion.div
                          style={{ opacity: nopeOpacity }}
                          className="pointer-events-none absolute top-8 right-4 rounded-xl border-[3px] border-red-400 px-3 py-1 rotate-12 bg-white/10 backdrop-blur-sm"
                        >
                          <span className="text-sm font-black text-red-400 tracking-[0.15em] uppercase">Nope</span>
                        </motion.div>

                        {/* Status bar */}
                        <div className="absolute top-5 left-5 right-5 flex items-center justify-between">
                          <div className="flex items-center gap-1.5 rounded-full bg-black/30 backdrop-blur-sm px-3 py-1">
                            <span className="h-1.5 w-1.5 rounded-full bg-green-400 animate-pulse" />
                            <span className="text-[10px] font-medium text-champagne-200/90">Online now</span>
                          </div>
                          <div className="rounded-full bg-black/30 backdrop-blur-sm p-1.5">
                            <RiVerifiedBadgeFill className="h-4 w-4 text-rosegold-400" />
                          </div>
                        </div>
                      </>
                    )}

                    {/* Profile footer — visible on top 2 slots */}
                    {posIdx <= 1 && (
                      <div className="absolute bottom-0 inset-x-0 p-5">
                        <p className="text-base font-bold text-champagne-100 mb-1">
                          {profile.name}, {profile.age}
                        </p>
                        <div className="flex items-center gap-1.5 mb-3">
                          <RiMapPinLine className="h-3 w-3 text-rosegold-400" />
                          <span className="text-xs text-champagne-200/70">{profile.city}, Nigeria</span>
                          <div className="flex items-center gap-0.5 ml-auto">
                            {[1, 2, 3, 4, 5].map(i => (
                              <RiStarFill key={i} className="h-2.5 w-2.5 text-rosegold-400" />
                            ))}
                          </div>
                        </div>
                        <div className="flex gap-1.5">
                          {profile.tags.map(tag => (
                            <span
                              key={tag}
                              className="text-[9px] font-medium rounded-full bg-plum-700/60 border border-plum-600/30 px-2 py-0.5 text-champagne-200/70"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </motion.div>
                )
              })}

              {/* Swipe hint + progress dots */}
              <div className="absolute -bottom-9 inset-x-0 flex flex-col items-center gap-2">
                <div className="flex items-center gap-2">
                  {profiles.map((_, i) => (
                    <div
                      key={i}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        order[0] === i ? 'w-5 bg-rosegold-500' : 'w-1.5 bg-plum-200'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-[10px] text-plum-400 font-medium tracking-wide">← drag to swipe →</p>
              </div>
            </div>

            {/* Floating: match badge */}
            <motion.div
              animate={{ y: [-7, 3, -7] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute top-10 right-0 z-50 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-velvet-lg border border-plum-100"
            >
              <div className="h-9 w-9 flex-shrink-0 rounded-full bg-gradient-to-br from-rosegold-500 to-rosegold-600 flex items-center justify-center">
                <RiHeart3Fill className="h-4 w-4 text-white" />
              </div>
              <div>
                <p className="text-xs font-bold text-plum-900 leading-tight">New match!</p>
                <p className="text-[10px] text-plum-500">Escrow secured ✓</p>
              </div>
            </motion.div>

            {/* Floating: online count */}
            <motion.div
              animate={{ y: [5, -5, 5] }}
              transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut', delay: 0.7 }}
              className="absolute -left-4 bottom-32 z-50 rounded-2xl bg-white px-4 py-3 shadow-velvet-lg border border-plum-100"
            >
              <p className="text-[10px] font-semibold text-plum-500 mb-0.5">Active now</p>
              <p className="text-base font-black text-plum-900">127 Available</p>
            </motion.div>

            {/* Floating: rating badge */}
            <motion.div
              animate={{ y: [-4, 5, -4] }}
              transition={{ duration: 2.9, repeat: Infinity, ease: 'easeInOut', delay: 1.3 }}
              className="absolute right-4 bottom-20 z-50 rounded-xl bg-plum-900 px-3.5 py-2.5"
            >
              <div className="flex items-center gap-1.5">
                <RiStarFill className="h-3.5 w-3.5 text-rosegold-400" />
                <span className="text-sm font-black text-champagne-100">4.8</span>
              </div>
              <p className="text-[9px] text-champagne-200/60 mt-0.5">Platform rating</p>
            </motion.div>
          </div>

        </div>
      </div>
    </section>
  )
}
