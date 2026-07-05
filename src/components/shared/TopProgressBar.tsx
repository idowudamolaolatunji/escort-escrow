'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'

// Patch history methods once to detect navigation start
let patched = false
let listeners: Array<() => void> = []

function patchHistory(method: 'pushState' | 'replaceState') {
  const original = window.history[method].bind(window.history)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ;(window.history as any)[method] = function (...args: Parameters<typeof original>) {
    const result = original(...args)
    listeners.forEach(fn => fn())
    return result
  }
}

export function TopProgressBar() {
  const pathname = usePathname()
  const barRef = useRef<HTMLDivElement>(null)
  const completeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const start = () => {
    const bar = barRef.current
    if (!bar) return
    if (completeTimerRef.current) clearTimeout(completeTimerRef.current)
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current)
    bar.style.transition = 'none'
    bar.style.width = '0%'
    bar.style.opacity = '1'
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        bar.style.transition = 'width 25s linear'
        bar.style.width = '88%'
      })
    })
  }

  const complete = () => {
    const bar = barRef.current
    if (!bar) return
    if (completeTimerRef.current) clearTimeout(completeTimerRef.current)
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current)
    bar.style.transition = 'width 0.15s ease'
    bar.style.width = '100%'
    hideTimerRef.current = setTimeout(() => {
      if (barRef.current) {
        barRef.current.style.transition = 'opacity 0.25s ease'
        barRef.current.style.opacity = '0'
      }
    }, 150)
  }

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (!patched) {
      patchHistory('pushState')
      patchHistory('replaceState')
      patched = true
    }
    const listener = () => start()
    listeners.push(listener)
    return () => {
      listeners = listeners.filter(l => l !== listener)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Complete bar when pathname actually changes
  useEffect(() => {
    complete()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  return (
    <div
      ref={barRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        height: '3px',
        width: '0%',
        opacity: 0,
        backgroundColor: '#C9956B',
        boxShadow: '0 0 10px #C9956B88, 0 0 4px #D9A88288',
        zIndex: 99999,
        pointerEvents: 'none',
        borderRadius: '0 2px 2px 0',
      }}
    />
  )
}
