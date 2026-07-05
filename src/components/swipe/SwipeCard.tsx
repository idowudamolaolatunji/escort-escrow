'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { RiMapPinLine, RiStarFill, RiVerifiedBadgeFill, RiSparkling2Fill, RiFireFill } from 'react-icons/ri'
import { cn, formatNaira } from '@/lib/utils'
import { useSwipe } from '@/hooks/useSwipe'
import type { SwipeDirection } from '@/hooks/useSwipe'

interface EscortCardData {
  _id: string
  username: string
  age: number
  city: string
  state: string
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
  user: { name: string; profilePhoto?: string }
}

interface SwipeCardProps {
  escort: EscortCardData
  onSwipe: (direction: SwipeDirection, escortId: string) => void
  onViewProfile: (escort: EscortCardData) => void
  stackIndex: number
  triggerDirection?: SwipeDirection | null
  onTriggerHandled?: () => void
}

export function SwipeCard({ escort, onSwipe, onViewProfile, stackIndex, triggerDirection, onTriggerHandled }: SwipeCardProps) {
  const [dragX, setDragX] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [isLeaving, setIsLeaving] = useState<SwipeDirection | null>(null)
  const startX = useRef(0)
  const currentX = useRef(0)
  const cardRef = useRef<HTMLDivElement>(null)

  const handleSwipe = useCallback((direction: SwipeDirection) => {
    if (direction === 'up') {
      onViewProfile(escort)
      setDragX(0)
      return
    }
    setIsLeaving(direction)
    setTimeout(() => {
      onSwipe(direction, escort._id)
    }, 350)
  }, [escort, onSwipe, onViewProfile])

  // Programmatic trigger from the floating action bar
  useEffect(() => {
    if (stackIndex === 0 && triggerDirection) {
      handleSwipe(triggerDirection)
      onTriggerHandled?.()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [triggerDirection])

  const { onTouchStart, onTouchEnd } = useSwipe({ onSwipe: handleSwipe })

  const handleMouseDown = (e: React.MouseEvent) => {
    if (stackIndex !== 0) return
    startX.current = e.clientX
    currentX.current = e.clientX
    setIsDragging(true)

    const handleMouseMove = (e: MouseEvent) => {
      const dx = e.clientX - startX.current
      currentX.current = e.clientX
      setDragX(dx)
    }

    const handleMouseUp = () => {
      setIsDragging(false)
      const dx = currentX.current - startX.current
      if (Math.abs(dx) > 80) {
        handleSwipe(dx > 0 ? 'right' : 'left')
      } else {
        setDragX(0)
      }
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
    }

    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)
  }

  const handleClick = () => {
    if (stackIndex === 0 && !isDragging && dragX === 0) onViewProfile(escort)
  }

  const rotation = stackIndex === 0 ? dragX * 0.08 : 0
  const scale = stackIndex === 0 ? 1 : stackIndex === 1 ? 0.95 : stackIndex === 2 ? 0.90 : 0.85
  const translateY = stackIndex === 0 ? 0 : stackIndex * 10
  const zIndex = 10 - stackIndex

  const leaveTransform = isLeaving === 'left'
    ? 'translateX(-150%) rotate(-20deg)'
    : isLeaving === 'right'
      ? 'translateX(150%) rotate(20deg)'
      : `translateX(${dragX}px) rotate(${rotation}deg)`

  const minRate = escort.rates.length > 0 ? Math.min(...escort.rates.map(r => r.price)) : null
  const isNew = escort.totalBookings === 0
  const isPopular = escort.rating >= 4.7 && escort.reviewCount >= 10

  return (
    <div
      ref={cardRef}
      className={cn(
        'absolute inset-0 rounded-3xl overflow-hidden cursor-grab active:cursor-grabbing select-none',
        'border border-plum-700/30 shadow-velvet-xl',
        isLeaving && 'transition-all duration-350 ease-in',
        !isLeaving && isDragging && '',
        !isLeaving && !isDragging && 'transition-transform duration-200',
        stackIndex > 0 && 'pointer-events-none'
      )}
      style={{
        transform: isLeaving ? leaveTransform : `translateX(${dragX}px) rotate(${rotation}deg) scale(${scale}) translateY(${translateY}px)`,
        zIndex,
        opacity: stackIndex > 3 ? 0 : 1,
      }}
      onMouseDown={handleMouseDown}
      onClick={handleClick}
      onTouchStart={stackIndex === 0 ? onTouchStart : undefined}
      onTouchEnd={stackIndex === 0 ? onTouchEnd : undefined}
    >
      {/* Photo */}
      <div className="relative h-full w-full bg-plum-900">
        {escort.photos[0] ? (
          <img
            src={escort.photos[0]}
            alt={escort.user.name}
            className="h-full w-full object-cover object-top"
            draggable={false}
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center bg-gradient-to-br from-plum-800 to-plum-950">
            <span className="text-6xl font-black text-rosegold-500/30">{escort.user.name[0]}</span>
          </div>
        )}

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-plum-950/95 via-plum-950/15 to-transparent" />

        {/* Swipe hint stamps */}
        {dragX > 40 && (
          <div className="absolute top-10 left-8 rotate-[-20deg] animate-in zoom-in-50 duration-150">
            <div className="rounded-2xl border-4 border-green-400 bg-green-400/10 backdrop-blur-sm px-5 py-2">
              <span className="text-3xl font-black text-green-400 tracking-wider">LIKE</span>
            </div>
          </div>
        )}
        {dragX < -40 && (
          <div className="absolute top-10 right-8 rotate-[20deg] animate-in zoom-in-50 duration-150">
            <div className="rounded-2xl border-4 border-red-400 bg-red-400/10 backdrop-blur-sm px-5 py-2">
              <span className="text-3xl font-black text-red-400 tracking-wider">PASS</span>
            </div>
          </div>
        )}

        {/* Top badges row */}
        <div className="absolute top-4 inset-x-4 flex items-start justify-between">
          <div className="flex flex-wrap gap-1.5">
            {escort.categories.slice(0, 2).map(c => (
              <span key={c.slug} className="rounded-full bg-plum-950/60 backdrop-blur-md border border-plum-600/30 px-2.5 py-1 text-xs font-medium text-champagne-200/80">
                {c.name}
              </span>
            ))}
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

          {escort.isVerified && (
            <div className="flex-shrink-0 rounded-full bg-plum-950/60 backdrop-blur-md p-1.5">
              <RiVerifiedBadgeFill className="h-4 w-4 text-rosegold-500" />
            </div>
          )}
        </div>

        {/* Bottom info */}
        <div className="absolute bottom-0 inset-x-0 p-5 pb-6">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold text-champagne-100 drop-shadow-sm">
                {escort.user.name}, {escort.age}
              </h2>
              <div className="flex items-center gap-1.5 mt-1">
                <RiMapPinLine className="h-3.5 w-3.5 text-rosegold-400" />
                <span className="text-sm text-champagne-200/80">{escort.city}</span>
                {escort.rating > 0 && (
                  <>
                    <span className="text-champagne-200/30">·</span>
                    <RiStarFill className="h-3.5 w-3.5 text-rosegold-500" />
                    <span className="text-sm text-champagne-200/80">{escort.rating.toFixed(1)}</span>
                    <span className="text-xs text-champagne-200/40">({escort.reviewCount})</span>
                  </>
                )}
              </div>
              {escort.tagline && (
                <p className="text-xs text-champagne-200/50 italic mt-1.5 line-clamp-1">"{escort.tagline}"</p>
              )}
            </div>
            {minRate && (
              <div className="text-right flex-shrink-0">
                <p className="text-xs text-champagne-200/40">from</p>
                <p className="text-base font-bold text-rosegold-400">{formatNaira(minRate)}</p>
              </div>
            )}
          </div>

          {/* Tap-for-more hint */}
          {stackIndex === 0 && (
            <div className="flex justify-center mt-3">
              <div className="flex items-center gap-1 rounded-full bg-plum-950/40 backdrop-blur-sm px-3 py-1">
                <div className="h-1 w-6 rounded-full bg-champagne-200/40" />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
