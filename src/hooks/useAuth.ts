'use client'

import { useSession, signOut } from 'next-auth/react'

export function useAuth() {
  const { data: session, status, update } = useSession()

  return {
    user: session?.user ?? null,
    isLoading: status === 'loading',
    isAuthenticated: !!session?.user,
    role: session?.user?.role ?? null,
    logout: () => signOut({ redirect: false }),
    refreshUser: () => update(),
  }
}
