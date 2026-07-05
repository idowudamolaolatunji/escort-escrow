'use client'

import { useState, useCallback, useEffect } from 'react'
import { RiCloseLine, RiHeartFill, RiRefreshLine, RiEyeFill } from 'react-icons/ri'
import { SwipeCard } from './SwipeCard'
import { EscortProfileDrawer } from './EscortProfileDrawer'
import type { SwipeDirection } from '@/hooks/useSwipe'

interface EscortData {
  _id: string
  username: string
  age: number
  city: string
  photos: string[]
  rating: number
  reviewCount: number
  totalBookings: number
  isVerified: boolean
  rates: { categoryId: string; price: number }[]
  categories: { _id: string; name: string; slug: string }[]
  services: string[]
  bio?: string
  tagline?: string
  state: string
  user: { name: string; profilePhoto?: string }
}

interface SwipeStackProps {
  escorts: EscortData[]
  onLoadMore?: () => void
  onLikedChange?: (count: number) => void
}

export function SwipeStack({ escorts, onLoadMore, onLikedChange }: SwipeStackProps) {
  const [dismissed, setDismissed] = useState<Set<string>>(new Set())
  const [liked,     setLiked]     = useState<Set<string>>(new Set())
  const [drawerEscort, setDrawerEscort]     = useState<EscortData | null>(null)
  const [pendingDirection, setPendingDirection] = useState<SwipeDirection | null>(null)

  const visible = escorts.filter(e => !dismissed.has(e._id))
  const topCard = visible[0]

  useEffect(() => {
    onLikedChange?.(liked.size)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liked.size])

  const handleSwipe = useCallback((direction: SwipeDirection, escortId: string) => {
    if (direction === 'right') setLiked(prev => new Set([...prev, escortId]))
    setDismissed(prev => {
      const next = new Set([...prev, escortId])
      if (escorts.length - next.size <= 3) onLoadMore?.()
      return next
    })
  }, [escorts.length, onLoadMore])

  // ── Empty state ──────────────────────────────────────────────────────────
  if (visible.length === 0) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center px-6">
          <div className="mx-auto mb-5 h-20 w-20 rounded-full bg-plum-50 border border-plum-100 flex items-center justify-center">
            <RiRefreshLine className="h-9 w-9 text-plum-300" />
          </div>
          <h3 className="text-xl font-bold text-plum-900 mb-1">You&apos;ve seen everyone!</h3>
          <p className="text-sm text-plum-400 leading-relaxed">
            Check back later — new companions join every day.
          </p>
          {liked.size > 0 && (
            <div className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-rosegold-500/10 border border-rosegold-200 px-4 py-2">
              <RiHeartFill className="h-4 w-4 text-rosegold-500" />
              <span className="text-sm font-semibold text-rosegold-600">
                {liked.size} companion{liked.size > 1 ? 's' : ''} liked
              </span>
            </div>
          )}
        </div>
      </div>
    )
  }

  // ── Stack + action bar ───────────────────────────────────────────────────
  return (
    <div className="flex flex-col h-full">
      {/* Card stack */}
      <div className="relative flex-1">
        {visible.slice(0, 4).map((escort, i) => (
          <SwipeCard
            key={escort._id}
            escort={escort}
            onSwipe={handleSwipe}
            onViewProfile={setDrawerEscort}
            stackIndex={i}
            triggerDirection={i === 0 ? pendingDirection : undefined}
            onTriggerHandled={() => setPendingDirection(null)}
          />
        ))}
      </div>

      {/* Action buttons */}
      <div className="flex items-center justify-center gap-4 pt-4 pb-1 flex-shrink-0">

        {/* Pass */}
        <button
          onClick={() => setPendingDirection('left')}
          aria-label="Pass"
          title="Pass"
          className="flex h-14 w-14 items-center justify-center rounded-full bg-white border border-red-100 shadow-velvet text-red-400 hover:scale-110 hover:shadow-velvet-lg hover:border-red-200 active:scale-95 transition-all"
        >
          <RiCloseLine className="h-7 w-7" />
        </button>

        {/* View full profile */}
        <button
          onClick={() => topCard && setDrawerEscort(topCard)}
          aria-label="View profile"
          title="View Profile"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white border border-plum-100 shadow-velvet text-plum-500 hover:scale-110 hover:shadow-velvet-lg hover:border-plum-300 active:scale-95 transition-all"
        >
          <RiEyeFill className="h-5 w-5" />
        </button>

        {/* Like */}
        <button
          onClick={() => setPendingDirection('right')}
          aria-label="Like"
          title="Like"
          className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-rosegold-400 to-rosegold-600 text-white shadow-velvet-lg hover:scale-110 hover:shadow-xl active:scale-95 transition-all"
        >
          <RiHeartFill className="h-7 w-7" />
        </button>
      </div>

      <EscortProfileDrawer
        escort={drawerEscort}
        onClose={() => setDrawerEscort(null)}
      />
    </div>
  )
}
