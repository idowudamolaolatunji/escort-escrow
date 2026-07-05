'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { RiMapPinLine, RiSearchLine, RiTimeLine, RiArrowDownSLine } from 'react-icons/ri'
import { cn } from '@/lib/utils'

const NIGERIAN_CITIES = [
  'Lagos', 'Abuja', 'Port Harcourt', 'Kano', 'Ibadan',
  'Benin City', 'Kaduna', 'Enugu', 'Warri', 'Owerri',
]

const CATEGORIES = [
  { value: '', label: 'All Services' },
  { value: 'short-time', label: 'Short Time' },
  { value: 'overnight', label: 'Overnight' },
  { value: 'weekend-getaway', label: 'Weekend Getaway' },
]

export function SearchBar() {
  const router = useRouter()
  const { data: session } = useSession()
  const [city, setCity] = useState('')
  const [category, setCategory] = useState('')

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (city) params.set('city', city)
    if (category) params.set('category', category)
    const searchUrl = `/discover${params.toString() ? '?' + params.toString() : ''}`

    if (!session?.user) {
      if (typeof window !== 'undefined') {
        localStorage.setItem('velvet_redirect', searchUrl)
      }
      router.push('/signup')
      return
    }

    router.push(searchUrl)
  }

  return (
    <form
      onSubmit={handleSearch}
      className="flex flex-col sm:flex-row items-stretch w-full max-w-xl rounded-2xl bg-white border border-plum-200 shadow-velvet overflow-hidden"
    >
      {/* City */}
      <div className="relative flex-1 border-b sm:border-b-0 sm:border-r border-plum-100">
        <RiMapPinLine className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-plum-400 z-10" />
        <select
          value={city}
          onChange={e => setCity(e.target.value)}
          className={cn(
            'w-full bg-transparent pl-10 pr-8 py-4 text-sm text-plum-800',
            'outline-none appearance-none cursor-pointer',
            !city && 'text-plum-400',
          )}
        >
          <option value="">All Cities</option>
          {NIGERIAN_CITIES.map(c => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <RiArrowDownSLine className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-plum-300" />
      </div>

      {/* Category */}
      <div className="relative flex-1 border-b sm:border-b-0 sm:border-r border-plum-100">
        <RiTimeLine className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-plum-400 z-10" />
        <select
          value={category}
          onChange={e => setCategory(e.target.value)}
          className={cn(
            'w-full bg-transparent pl-10 pr-8 py-4 text-sm text-plum-800',
            'outline-none appearance-none cursor-pointer',
          )}
        >
          {CATEGORIES.map(c => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>
        <RiArrowDownSLine className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-plum-300" />
      </div>

      {/* Search button */}
      <div className="p-1.5">
        <button
          type="submit"
          className={cn(
            'flex items-center justify-center gap-2 w-full sm:w-auto rounded-xl px-5 py-2.5',
            'bg-plum-900 text-champagne-100 text-sm font-semibold',
            'hover:bg-plum-800 transition-colors whitespace-nowrap',
          )}
        >
          <RiSearchLine className="h-4 w-4" />
          Find Now
        </button>
      </div>
    </form>
  )
}
