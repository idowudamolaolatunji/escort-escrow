'use client'

import { useState, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { RiHeart3Fill, RiCompassDiscoverFill } from 'react-icons/ri'
import { useEscorts } from '@/hooks/useEscorts'
import { SwipeStack } from '@/components/swipe/SwipeStack'
import { cn } from '@/lib/utils'

const CITIES = ['Lagos', 'Abuja', 'Port Harcourt', 'Benin City', 'Ibadan', 'Enugu', 'Warri']
const CATEGORIES = [
  { label: 'Short Time', slug: 'short-time' },
  { label: 'Overnight',  slug: 'overnight' },
  { label: 'Weekend',    slug: 'weekend-getaway' },
]

// ── Inner component (needs Suspense for useSearchParams) ──────────────────────
function DiscoverInner({ onLikedChange }: { onLikedChange: (n: number) => void }) {
  const searchParams = useSearchParams()
  const router       = useRouter()
  const city     = searchParams.get('city')     ?? ''
  const category = searchParams.get('category') ?? ''

  const { data: settingsData } = useQuery({
    queryKey: ['settings'],
    queryFn: () => fetch('/api/settings').then(r => r.json()),
    staleTime: 5 * 60 * 1000,
  })

  const { data, fetchNextPage, hasNextPage, isLoading, isError } = useEscorts({
    city:     city     || undefined,
    category: category || undefined,
    limit: settingsData?.data?.swipeCardsPerBatch ?? 10,
  })

  const escorts = data?.pages.flatMap(p => p.data) ?? []

  const setFilter = (key: 'city' | 'category', value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value) params.set(key, value)
    else       params.delete(key)
    router.push(`/discover?${params.toString()}`)
  }

  const clearFilter = (key: 'city' | 'category') => {
    const params = new URLSearchParams(searchParams.toString())
    params.delete(key)
    router.push(`/discover?${params.toString()}`)
  }

  return (
    <div className="flex flex-col h-full">

      {/* ── Filter chips ────────────────────────────────────────────── */}
      <div className="px-4 pt-3 pb-2 space-y-2 flex-shrink-0 bg-white border-b border-plum-100">
        {/* Cities */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          <button
            onClick={() => clearFilter('city')}
            className={cn(
              'flex-shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all border',
              !city
                ? 'bg-plum-900 text-champagne-100 border-plum-900'
                : 'bg-white text-plum-500 border-plum-100 hover:border-plum-300',
            )}
          >
            All Cities
          </button>
          {CITIES.map(c => (
            <button
              key={c}
              onClick={() => setFilter('city', city === c ? '' : c)}
              className={cn(
                'flex-shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all border',
                city === c
                  ? 'bg-plum-900 text-champagne-100 border-plum-900'
                  : 'bg-white text-plum-500 border-plum-100 hover:border-plum-300',
              )}
            >
              {c}
            </button>
          ))}
        </div>

        {/* Categories */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5">
          <button
            onClick={() => clearFilter('category')}
            className={cn(
              'flex-shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all border',
              !category
                ? 'bg-rosegold-500 text-plum-950 border-rosegold-500'
                : 'bg-white text-plum-500 border-plum-100 hover:border-plum-300',
            )}
          >
            All Types
          </button>
          {CATEGORIES.map(cat => (
            <button
              key={cat.slug}
              onClick={() => setFilter('category', category === cat.slug ? '' : cat.slug)}
              className={cn(
                'flex-shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all border',
                category === cat.slug
                  ? 'bg-rosegold-500 text-plum-950 border-rosegold-500'
                  : 'bg-white text-plum-500 border-plum-100 hover:border-plum-300',
              )}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Card stack area ──────────────────────────────────────────── */}
      <div className="flex-1 relative overflow-hidden">
        {isLoading ? (
          <div className="h-full flex items-center justify-center">
            <div className="h-10 w-10 rounded-full border-2 border-rosegold-500 border-t-transparent animate-spin" />
          </div>
        ) : isError ? (
          <div className="h-full flex flex-col items-center justify-center gap-2 text-center px-8">
            <p className="text-2xl">😕</p>
            <p className="text-sm font-semibold text-plum-700">Couldn&apos;t load companions</p>
            <p className="text-xs text-plum-400">Check your connection and try again.</p>
          </div>
        ) : (
          <div className="h-full max-w-sm mx-auto w-full px-4 pb-4 pt-3">
            <SwipeStack
              escorts={escorts}
              onLoadMore={() => hasNextPage && fetchNextPage()}
              onLikedChange={onLikedChange}
            />
          </div>
        )}
      </div>
    </div>
  )
}

// ── Page shell ────────────────────────────────────────────────────────────────
export default function DiscoverPage() {
  const [likedCount, setLikedCount] = useState(0)

  return (
    <div className="h-[calc(100vh-3.5rem-4rem)] sm:h-[calc(100vh-3.5rem)] flex flex-col bg-champagne-50">

      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 bg-white border-b border-plum-100 flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-plum-50 border border-plum-100 flex items-center justify-center">
            <RiCompassDiscoverFill className="h-5 w-5 text-plum-700" />
          </div>
          <div>
            <h1 className="text-base font-bold text-plum-950 leading-none">Discover</h1>
            <p className="text-xs text-plum-400 mt-0.5">Find your perfect companion</p>
          </div>
        </div>

        {/* Liked counter */}
        <div className={cn(
          'flex items-center gap-1.5 rounded-full px-3.5 py-2 border transition-all',
          likedCount > 0
            ? 'bg-rosegold-500/10 border-rosegold-300 text-rosegold-600'
            : 'bg-plum-50 border-plum-100 text-plum-400',
        )}>
          <RiHeart3Fill className={cn('h-4 w-4', likedCount > 0 ? 'text-rosegold-500' : 'text-plum-300')} />
          <span className="text-sm font-bold">{likedCount}</span>
        </div>
      </div>

      {/* Content with Suspense boundary for useSearchParams */}
      <Suspense fallback={
        <div className="flex-1 flex items-center justify-center">
          <div className="h-10 w-10 rounded-full border-2 border-rosegold-500 border-t-transparent animate-spin" />
        </div>
      }>
        <DiscoverInner onLikedChange={setLikedCount} />
      </Suspense>
    </div>
  )
}
