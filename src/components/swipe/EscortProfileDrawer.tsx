'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import {
  RiCloseLine, RiMapPinLine, RiStarFill, RiVerifiedBadgeFill,
  RiCalendarLine, RiShieldCheckLine, RiSparkling2Fill, RiFireFill,
} from 'react-icons/ri'
import { cn, formatNaira } from '@/lib/utils'

interface EscortDrawerData {
  _id: string
  username: string
  age: number
  city: string
  state: string
  bio?: string
  tagline?: string
  photos: string[]
  rating: number
  reviewCount: number
  totalBookings: number
  isVerified: boolean
  rates: { categoryId: string; price: number }[]
  categories: { _id: string; name: string; slug: string }[]
  services: string[]
  user: { name: string; profilePhoto?: string }
}

interface EscortProfileDrawerProps {
  escort: EscortDrawerData | null
  onClose: () => void
}

export function EscortProfileDrawer({ escort, onClose }: EscortProfileDrawerProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [activePhoto, setActivePhoto] = useState(0)

  useEffect(() => {
    if (escort && scrollRef.current) {
      scrollRef.current.scrollTop = 0
    }
    setActivePhoto(0)
    document.body.style.overflow = escort ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [escort])

  if (!escort) return null

  const getCategoryPrice = (catId: string) => {
    return escort.rates.find(r => r.categoryId === catId)?.price
  }

  const photoCount = escort.photos.length
  const isNew = escort.totalBookings === 0
  const isPopular = escort.rating >= 4.7 && escort.reviewCount >= 10

  const goToPhoto = (delta: number) => {
    if (photoCount === 0) return
    setActivePhoto(p => Math.min(Math.max(p + delta, 0), photoCount - 1))
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-plum-950/80 backdrop-blur-sm z-40"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="fixed bottom-0 inset-x-0 z-50 max-h-[90vh] rounded-t-3xl bg-champagne-50 shadow-velvet-xl flex flex-col">
        {/* Drag handle */}
        <div className="flex justify-center pt-3 pb-1 flex-shrink-0">
          <div className="h-1 w-10 rounded-full bg-plum-200" />
        </div>

        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-7 right-4 z-10 h-9 w-9 flex items-center justify-center rounded-full bg-plum-950/40 backdrop-blur-sm text-white hover:bg-plum-950/60 transition-all"
        >
          <RiCloseLine className="h-5 w-5" />
        </button>

        {/* Scrollable content */}
        <div ref={scrollRef} className="overflow-y-auto flex-1">
          {/* Stories-style photo carousel */}
          <div className="relative aspect-[4/5] w-full bg-plum-900 overflow-hidden">
            {photoCount > 0 ? (
              <img
                src={escort.photos[activePhoto]}
                alt={escort.user.name}
                className="h-full w-full object-cover object-top"
              />
            ) : (
              <div className="h-full w-full flex items-center justify-center bg-gradient-to-br from-plum-800 to-plum-950">
                <span className="text-6xl font-black text-rosegold-500/30">{escort.user.name[0]}</span>
              </div>
            )}

            {/* Gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-plum-950/80 via-transparent to-plum-950/30" />

            {/* Progress segments */}
            {photoCount > 1 && (
              <div className="absolute top-3 inset-x-3 flex gap-1.5">
                {escort.photos.map((_, i) => (
                  <div key={i} className="h-1 flex-1 rounded-full bg-white/30 overflow-hidden">
                    <div className={cn('h-full bg-white transition-all', i <= activePhoto ? 'w-full' : 'w-0')} />
                  </div>
                ))}
              </div>
            )}

            {/* Tap zones for prev/next */}
            {photoCount > 1 && (
              <>
                <button
                  aria-label="Previous photo"
                  onClick={() => goToPhoto(-1)}
                  className="absolute left-0 top-0 h-full w-1/2"
                />
                <button
                  aria-label="Next photo"
                  onClick={() => goToPhoto(1)}
                  className="absolute right-0 top-0 h-full w-1/2"
                />
              </>
            )}

            {/* Badges */}
            <div className="absolute top-8 left-3 flex flex-wrap gap-1.5">
              {isNew && (
                <span className="flex items-center gap-1 rounded-full bg-rosegold-500/90 backdrop-blur-md px-2.5 py-1 text-xs font-bold text-plum-950">
                  <RiSparkling2Fill className="h-3 w-3" /> New
                </span>
              )}
              {!isNew && isPopular && (
                <span className="flex items-center gap-1 rounded-full bg-orange-500/90 backdrop-blur-md px-2.5 py-1 text-xs font-bold text-plum-950">
                  <RiFireFill className="h-3 w-3" /> Popular
                </span>
              )}
            </div>

            {/* Name overlay on photo */}
            <div className="absolute bottom-4 left-4 right-4 pointer-events-none">
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-bold text-white drop-shadow-md">{escort.user.name}, {escort.age}</h2>
                {escort.isVerified && <RiVerifiedBadgeFill className="h-5 w-5 text-rosegold-400 drop-shadow-md" />}
              </div>
              {escort.tagline && (
                <p className="text-sm text-champagne-100/90 italic drop-shadow-md mt-0.5">"{escort.tagline}"</p>
              )}
            </div>
          </div>

          {/* Info */}
          <div className="px-5 py-5 space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1">
                <RiMapPinLine className="h-4 w-4 text-plum-400" />
                <span className="text-sm text-plum-500">{escort.city}, {escort.state}</span>
              </div>
              {escort.rating > 0 && (
                <div className="flex items-center gap-1">
                  <RiStarFill className="h-4 w-4 text-rosegold-500" />
                  <span className="text-sm font-medium text-plum-700">{escort.rating.toFixed(1)}</span>
                  <span className="text-xs text-plum-400">({escort.reviewCount} reviews)</span>
                </div>
              )}
              {escort.totalBookings > 0 && (
                <div className="flex items-center gap-1">
                  <RiCalendarLine className="h-4 w-4 text-plum-400" />
                  <span className="text-xs text-plum-500">{escort.totalBookings} bookings</span>
                </div>
              )}
            </div>

            {/* Bio */}
            {escort.bio && (
              <div>
                <h3 className="text-sm font-semibold text-plum-900 mb-2 uppercase tracking-wider">About</h3>
                <p className="text-sm text-plum-600 leading-relaxed">{escort.bio}</p>
              </div>
            )}

            {/* Rates */}
            {escort.categories.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-plum-900 mb-3 uppercase tracking-wider">Services & Rates</h3>
                <div className="space-y-2">
                  {escort.categories.map(cat => {
                    const price = getCategoryPrice(cat._id)
                    return (
                      <div key={cat._id} className="flex items-center justify-between rounded-xl bg-plum-50 border border-plum-100 px-4 py-3">
                        <span className="text-sm font-medium text-plum-700">{cat.name}</span>
                        {price && <span className="text-sm font-bold text-rosegold-500">{formatNaira(price)}</span>}
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Services */}
            {escort.services.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-plum-900 mb-3 uppercase tracking-wider">Offerings</h3>
                <div className="flex flex-wrap gap-2">
                  {escort.services.map(s => (
                    <span key={s} className="rounded-full bg-champagne-100 border border-plum-100 px-3 py-1 text-xs text-plum-600">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Escrow badge */}
            <div className="flex items-center gap-3 rounded-xl bg-plum-900/5 border border-plum-100 p-4">
              <RiShieldCheckLine className="h-5 w-5 text-rosegold-500 flex-shrink-0" />
              <p className="text-xs text-plum-500 leading-relaxed">
                Payment is held in escrow and only released to the Candidate after your experience is complete.
              </p>
            </div>

            {/* Book CTA */}
            <Link
              href={`/order/${escort._id}`}
              className="flex items-center justify-center gap-2 w-full rounded-xl bg-rosegold-500 py-4 text-base font-bold text-plum-950 hover:bg-rosegold-600 transition-all"
              onClick={onClose}
            >
              Book {escort.user.name}
            </Link>
          </div>
        </div>
      </div>
    </>
  )
}
