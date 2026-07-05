import { notFound, redirect } from 'next/navigation'
import { auth } from '@/auth'
import { connectDB } from '@/lib/db'
import { Escort } from '@/models/Escort'
import { BookingForm } from '@/components/booking/BookingForm'
import { Navbar } from '@/components/shared/Navbar'
import type { Metadata } from 'next'

interface Props { params: Promise<{ escortId: string }> }

export const metadata: Metadata = { title: 'Book Companion' }

export default async function OrderPage({ params }: Props) {
  const session = await auth()
  if (!session?.user) redirect('/login')

  const { escortId } = await params
  await connectDB()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const escort: any = await Escort.findById(escortId)
    .populate('user', 'name isActive')
    .populate('categories', '_id name slug')
    .lean()

  if (!escort) notFound()

  const user = escort.user as { name: string; isActive?: boolean }
  if (!user.isActive) notFound()

  const categories = escort.categories as { _id: { toString(): string }; name: string; slug: string }[]
  const rates = escort.rates.map((r: { categoryId: { toString(): string }; price: number }) => ({
    categoryId: r.categoryId.toString(),
    price: r.price,
  }))

  const serializedCategories = categories.map(c => ({
    _id: c._id.toString(),
    name: c.name,
    slug: c.slug,
  }))

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-champagne-50 pt-16">
        <div className="mx-auto max-w-2xl px-4 sm:px-6 py-10">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-plum-900 mb-1">Book {user.name}</h1>
            <p className="text-sm text-plum-500">Complete your booking details below. Payment is held in escrow until your experience is confirmed.</p>
          </div>

          <BookingForm
            escortId={escortId}
            escortName={user.name}
            categories={serializedCategories}
            rates={rates}
          />
        </div>
      </main>
    </>
  )
}
