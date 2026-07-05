import type { Metadata } from 'next'
import { EscortSignupForm } from '@/components/auth/EscortSignupForm'
import { ReferralBadge } from '@/components/auth/ReferralBadge'

export const metadata: Metadata = { title: 'Join as Escort' }

interface EscortSignupPageProps {
  searchParams: Promise<{ ref?: string }>
}

export default async function EscortSignupPage({ searchParams }: EscortSignupPageProps) {
  const { ref } = await searchParams

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-plum-900">Become a companion</h1>
        <p className="text-sm text-plum-500">
          Join hundreds of verified escorts earning on Velvet Nigeria
        </p>
      </div>

      {ref && <ReferralBadge code={ref.toUpperCase()} />}

      <EscortSignupForm referralCode={ref?.toUpperCase()} />
    </div>
  )
}
