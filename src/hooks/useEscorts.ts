'use client'

import { useInfiniteQuery, useQuery } from '@tanstack/react-query'

interface EscortFilters {
  city?: string
  category?: string
  featured?: boolean
  limit?: number
}

async function fetchEscorts(filters: EscortFilters, page: number) {
  const params = new URLSearchParams()
  if (filters.city) params.set('city', filters.city)
  if (filters.category) params.set('category', filters.category)
  if (filters.featured) params.set('featured', 'true')
  params.set('limit', String(filters.limit ?? 10))
  params.set('page', String(page))

  const res = await fetch(`/api/escorts?${params.toString()}`)
  if (!res.ok) throw new Error('Failed to fetch escorts')
  return res.json()
}

export function useEscorts(filters: EscortFilters = {}) {
  return useInfiniteQuery({
    queryKey: ['escorts', filters],
    queryFn: ({ pageParam }) => fetchEscorts(filters, pageParam as number),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const { page, pages } = lastPage.pagination ?? {}
      return page < pages ? page + 1 : undefined
    },
    staleTime: 2 * 60 * 1000,
  })
}

export function useEscort(idOrUsername: string) {
  return useQuery({
    queryKey: ['escort', idOrUsername],
    queryFn: async () => {
      const res = await fetch(`/api/escorts/${idOrUsername}`)
      if (!res.ok) throw new Error('Failed to fetch escort')
      return res.json()
    },
    enabled: !!idOrUsername,
    staleTime: 5 * 60 * 1000,
  })
}
