'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { RiStarFill, RiMapPinLine, RiVerifiedBadgeFill, RiArrowRightLine, RiUser3Fill } from 'react-icons/ri'
import { formatNaira } from '@/lib/utils'

interface EscortCard {
  _id: string
  username: string
  user: { name: string; profilePhoto?: string }
  tagline?: string
  city: string
  state: string
  age: number
  photos: string[]
  rating: number
  reviewCount: number
  isVerified: boolean
  rates: { price: number }[]
}

function EscortSkeleton() {
  return (
    <div className="rounded-2xl overflow-hidden bg-plum-50 border border-plum-100 animate-pulse">
      <div className="aspect-[3/4] bg-plum-100" />
      <div className="p-4 space-y-2">
        <div className="h-4 bg-plum-100 rounded w-2/3" />
        <div className="h-3 bg-plum-100 rounded w-1/2" />
      </div>
    </div>
  )
}

export function FeaturedEscorts() {
  const { data, isLoading } = useQuery<{ success: boolean; data: EscortCard[] }>({
    queryKey: ['escorts', 'newest'],
    queryFn: () => fetch('/api/escorts?sort=newest&limit=6').then(r => r.json()),
    staleTime: 2 * 60 * 1000,
  })

  const escorts = data?.data ?? []

  return (
    <section className="bg-white py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-sm font-semibold text-rosegold-500 uppercase tracking-widest mb-3">Just Joined</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-plum-950">Newest Escorts</h2>
          </div>
          <Link
            href="/discover"
            className="hidden sm:flex items-center gap-2 text-sm font-semibold text-plum-700 hover:text-rosegold-500 transition-colors"
          >
            Start Swiping <RiArrowRightLine className="h-4 w-4" />
          </Link>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {isLoading
            ? Array.from({ length: 6 }).map((_, i) => <EscortSkeleton key={i} />)
            : escorts.length > 0
              ? escorts.map((escort, i) => (
                  <motion.div
                    key={escort._id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.45, delay: i * 0.07, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Link
                      href={`/escort/${escort.username}`}
                      className="group block rounded-2xl overflow-hidden bg-white border border-plum-100 hover:border-rosegold-400/50 hover:shadow-velvet transition-all duration-300"
                    >
                      <div className="relative aspect-[3/4] overflow-hidden bg-plum-50">
                        {(escort.photos?.[0] ?? escort.user?.profilePhoto) ? (
                          <img
                            src={escort.photos?.[0] ?? escort.user?.profilePhoto}
                            alt={escort.user.name}
                            className="h-full w-full object-cover object-top group-hover:scale-105 transition-transform duration-500 blur-[2px] group-hover:blur-0"
                          />
                        ) : (
                          <div className="h-full w-full flex flex-col items-center justify-center bg-gradient-to-br from-plum-100 via-plum-50 to-champagne-100 gap-2">
                            <div className="h-14 w-14 rounded-full bg-plum-200/60 flex items-center justify-center">
                              <RiUser3Fill className="h-8 w-8 text-plum-400/60" />
                            </div>
                            {escort.user?.name && (
                              <span className="text-xs font-semibold text-plum-400/70 tracking-wide">
                                {escort.user.name.split(' ')[0]}
                              </span>
                            )}
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-plum-950/80 via-transparent to-transparent" />

                        {escort.isVerified && (
                          <div className="absolute top-2 right-2">
                            <RiVerifiedBadgeFill className="h-5 w-5 text-rosegold-500 drop-shadow-sm" />
                          </div>
                        )}

                        <div className="absolute bottom-3 left-3 right-3">
                          <p className="text-sm font-bold text-champagne-100 truncate">{escort.user?.name}, {escort.age}</p>
                          <div className="flex items-center gap-1 mt-0.5">
                            <RiMapPinLine className="h-3 w-3 text-champagne-200/50 flex-shrink-0" />
                            <span className="text-xs text-champagne-200/50 truncate">{escort.city}</span>
                          </div>
                        </div>
                      </div>

                      <div className="px-3 py-2.5">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1">
                            <RiStarFill className="h-3 w-3 text-rosegold-500" />
                            <span className="text-xs font-semibold text-plum-700">
                              {escort.rating > 0 ? escort.rating.toFixed(1) : 'New'}
                            </span>
                          </div>
                          {escort.rates.length > 0 && (
                            <span className="text-xs text-rosegold-500 font-semibold">
                              {formatNaira(Math.min(...escort.rates.map(r => r.price)))}
                            </span>
                          )}
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))
              : Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="rounded-2xl overflow-hidden border border-plum-100 bg-plum-50/50">
                    <div className="aspect-[3/4] bg-gradient-to-br from-plum-100/50 to-plum-50 flex items-center justify-center">
                      <span className="text-4xl text-plum-300/40">✦</span>
                    </div>
                    <div className="p-3">
                      <div className="h-3 bg-plum-100 rounded w-2/3 mb-1.5" />
                      <div className="h-2.5 bg-plum-100 rounded w-1/2" />
                    </div>
                  </div>
                ))
          }
        </div>

        <div className="mt-8 text-center sm:hidden">
          <Link
            href="/discover"
            className="inline-flex items-center gap-2 text-sm font-semibold text-plum-700 hover:text-rosegold-500 transition-colors"
          >
            Start Swiping <RiArrowRightLine className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  )
}
