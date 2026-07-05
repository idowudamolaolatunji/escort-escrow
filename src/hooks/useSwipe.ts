'use client'

import { useCallback, useRef } from 'react'

export type SwipeDirection = 'left' | 'right' | 'up'

interface UseSwipeOptions {
  onSwipe: (direction: SwipeDirection) => void
  threshold?: number
}

export function useSwipe({ onSwipe, threshold = 80 }: UseSwipeOptions) {
  const startX = useRef(0)
  const startY = useRef(0)

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    startX.current = e.touches[0].clientX
    startY.current = e.touches[0].clientY
  }, [])

  const onTouchEnd = useCallback((e: React.TouchEvent) => {
    const dx = e.changedTouches[0].clientX - startX.current
    const dy = e.changedTouches[0].clientY - startY.current
    const absDx = Math.abs(dx)
    const absDy = Math.abs(dy)

    if (absDy > threshold && dy < 0 && absDy > absDx) {
      onSwipe('up')
    } else if (absDx > threshold && absDx > absDy) {
      onSwipe(dx > 0 ? 'right' : 'left')
    }
  }, [onSwipe, threshold])

  return { onTouchStart, onTouchEnd }
}
