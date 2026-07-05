'use client'

import { useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'

export function useReferral() {
  const searchParams = useSearchParams()
  const [referralCode, setReferralCode] = useState<string | null>(null)

  useEffect(() => {
    const ref = searchParams.get('ref')
    if (ref) {
      setReferralCode(ref)
      sessionStorage.setItem('velvet_ref', ref)
    } else {
      const stored = sessionStorage.getItem('velvet_ref')
      if (stored) setReferralCode(stored)
    }
  }, [searchParams])

  return referralCode
}
