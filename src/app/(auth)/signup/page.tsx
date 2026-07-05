import type { Metadata } from 'next'
import { ClientSignupForm } from '@/components/auth/ClientSignupForm'
import { ReferralBadge } from '@/components/auth/ReferralBadge'

export const metadata: Metadata = { title: 'Create Account' }

interface SignupPageProps {
  searchParams: Promise<{ ref?: string }>
}

export default async function SignupPage({ searchParams }: SignupPageProps) {
  const { ref } = await searchParams

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-plum-900">Create account</h1>
        <p className="text-sm text-plum-500">Join Velvet Nigeria for free — no subscription needed</p>
      </div>

      {ref && <ReferralBadge code={ref.toUpperCase()} />}

      <ClientSignupForm referralCode={ref?.toUpperCase()} />
    </div>
  )
}
