import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { EscortNav } from '@/components/escort/EscortNav'

export default async function EscortPortalLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()
  if (!session?.user) redirect('/login')
  if (session.user.role !== 'escort' && session.user.role !== 'admin') redirect('/discover')

  return (
    <div className="min-h-screen bg-champagne-50">
      <EscortNav />
      <main className="pb-16 sm:pb-0">{children}</main>
    </div>
  )
}
