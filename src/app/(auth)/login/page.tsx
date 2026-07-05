import type { Metadata } from 'next'
import { Suspense } from 'react'
import { LoginForm } from '@/components/auth/LoginForm'

export const metadata: Metadata = { title: 'Sign In' }

export default function LoginPage() {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-plum-900">Welcome back</h1>
        <p className="text-sm text-plum-500">Sign in to your Velvet Nigeria account</p>
      </div>
      <Suspense>
        <LoginForm />
      </Suspense>
    </div>
  )
}
