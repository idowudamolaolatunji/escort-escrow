import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { ClientNav } from '@/components/shared/ClientNav'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()
  if (!session?.user) redirect('/login')

  const role = (session.user as { role?: string }).role
  if (role === 'escort') redirect('/escort/dashboard')
  if (role === 'admin')  redirect('/admin')

  return (
    <div className="min-h-screen bg-champagne-50">
      <ClientNav />
      <main className="pb-16 sm:pb-0">{children}</main>
    </div>
  )
}
