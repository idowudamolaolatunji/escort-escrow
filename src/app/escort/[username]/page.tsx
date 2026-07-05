import { notFound } from 'next/navigation'
import Link from 'next/link'
import { connectDB } from '@/lib/db'
import { Escort } from '@/models/Escort'
import { formatNaira } from '@/lib/utils'
import { RiMapPinLine, RiStarFill, RiVerifiedBadgeFill, RiCalendarLine, RiShieldCheckLine, RiSparkling2Fill, RiFireFill, RiHeart3Fill } from 'react-icons/ri'
import { Navbar } from '@/components/shared/Navbar'
import type { Metadata } from 'next'

interface Props { params: Promise<{ username: string }> }

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function getEscort(username: string): Promise<any> {
  await connectDB()
  return Escort.findOne({ username: username.toLowerCase() })
    .populate('user', 'name profilePhoto isActive')
    .populate('categories', 'name slug')
    .lean()
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params
  const escort = await getEscort(username)
  if (!escort) return { title: 'Companion Not Found' }
  const user = escort.user as { name: string }
  return {
    title: `${user.name} — Velvet Nigeria Companion`,
    description: escort.tagline ?? `Book ${user.name} on Velvet Nigeria. Verified companion based in ${escort.city}.`,
  }
}

export default async function EscortPublicProfile({ params }: Props) {
  const { username } = await params
  const escort = await getEscort(username)

  if (!escort) notFound()

  const user = escort.user as { name: string; profilePhoto?: string; isActive?: boolean }
  if (!user.isActive) notFound()

  const categories = escort.categories as { _id: { toString(): string }; name: string; slug: string }[]
  const minRate = escort.rates.length > 0 ? Math.min(...escort.rates.map((r: { price: number }) => r.price)) : null
  const isNew = escort.totalBookings === 0
  const isPopular = escort.rating >= 4.7 && escort.reviewCount >= 10

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-champagne-50 pt-16">
        {/* Hero */}
        <div className="bg-plum-950 pb-16 pt-10">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <div className="flex flex-col sm:flex-row gap-8 items-start">
              {/* Primary photo */}
              <div className="w-full sm:w-64 flex-shrink-0">
                <div className="relative rounded-2xl overflow-hidden aspect-[3/4] bg-plum-800">
                  {escort.photos[0] ? (
                    <img src={escort.photos[0]} alt={user.name} className="h-full w-full object-cover object-top" />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center">
                      <span className="text-6xl font-black text-rosegold-500/30">{user.name[0]}</span>
                    </div>
                  )}
                  {escort.isVerified && (
                    <div className="absolute top-3 right-3">
                      <RiVerifiedBadgeFill className="h-6 w-6 text-rosegold-500" />
                    </div>
                  )}
                  <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                    {isNew && (
                      <span className="flex items-center gap-1 rounded-full bg-rosegold-500/90 backdrop-blur-md px-2.5 py-1 text-xs font-bold text-plum-950">
                        <RiSparkling2Fill className="h-3 w-3" /> New
                      </span>
                    )}
                    {!isNew && isPopular && (
                      <span className="flex items-center gap-1 rounded-full bg-orange-500/90 backdrop-blur-md px-2.5 py-1 text-xs font-bold text-plum-950">
                        <RiFireFill className="h-3 w-3" /> Popular
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Details */}
              <div className="flex-1">
                <p className="text-xs font-medium text-rosegold-500 uppercase tracking-widest mb-2">Meet</p>
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-3xl font-bold text-champagne-100">{user.name}, {escort.age}</h1>
                </div>
                {escort.tagline && (
                  <p className="text-rosegold-400 italic mb-4">"{escort.tagline}"</p>
                )}
                <div className="flex flex-wrap gap-4 mb-6">
                  <div className="flex items-center gap-1.5 text-sm text-champagne-200/60">
                    <RiMapPinLine className="h-4 w-4 text-rosegold-500" />
                    {escort.city}, {escort.state}
                  </div>
                  {escort.rating > 0 && (
                    <div className="flex items-center gap-1.5 text-sm text-champagne-200/60">
                      <RiStarFill className="h-4 w-4 text-rosegold-500" />
                      {escort.rating.toFixed(1)} ({escort.reviewCount} reviews)
                    </div>
                  )}
                  {escort.totalBookings > 0 && (
                    <div className="flex items-center gap-1.5 text-sm text-champagne-200/60">
                      <RiCalendarLine className="h-4 w-4 text-plum-400" />
                      {escort.totalBookings} bookings completed
                    </div>
                  )}
                </div>

                {/* Categories */}
                <div className="flex flex-wrap gap-2 mb-6">
                  {categories.map(c => (
                    <span key={c.slug} className="rounded-full bg-plum-800/60 border border-plum-600/30 px-3 py-1 text-xs text-champagne-200/70">
                      {c.name}
                    </span>
                  ))}
                </div>

                {minRate && (
                  <p className="text-champagne-200/50 text-sm mb-6">
                    Starting from <span className="text-rosegold-400 font-bold text-base">{formatNaira(minRate)}</span>
                  </p>
                )}

                <Link
                  href={`/order/${escort._id.toString()}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-rosegold-500 px-8 py-3.5 text-sm font-bold text-plum-950 hover:bg-rosegold-600 transition-all"
                >
                  <RiHeart3Fill className="h-4 w-4" />
                  Book {user.name}
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="mx-auto max-w-4xl px-4 sm:px-6 py-12 space-y-10">
          {/* Photos grid */}
          {escort.photos.length > 1 && (
            <div>
              <h2 className="text-lg font-bold text-plum-900 mb-4">Photos</h2>
              <div className="grid grid-cols-3 gap-3">
                {escort.photos.map((photo: string, i: number) => (
                  <div key={i} className="rounded-xl overflow-hidden aspect-[3/4]">
                    <img src={photo} alt="" className="h-full w-full object-cover object-top" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Bio */}
          {escort.bio && (
            <div>
              <h2 className="text-lg font-bold text-plum-900 mb-4">About</h2>
              <p className="text-plum-600 leading-relaxed">{escort.bio}</p>
            </div>
          )}

          {/* Rates */}
          {categories.length > 0 && (
            <div>
              <h2 className="text-lg font-bold text-plum-900 mb-4">Services & Rates</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {categories.map((cat: { _id: { toString(): string }; name: string; slug: string }) => {
                  const rate = escort.rates.find((r: { categoryId: { toString(): string }; price: number }) => r.categoryId.toString() === cat._id.toString())
                  return (
                    <div key={cat.slug} className="rounded-xl bg-white border border-plum-100/60 p-5 shadow-velvet">
                      <h3 className="font-semibold text-plum-900 mb-1">{cat.name}</h3>
                      {rate && <p className="text-xl font-bold text-rosegold-500">{formatNaira(rate.price)}</p>}
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Services list */}
          {escort.services.length > 0 && (
            <div>
              <h2 className="text-lg font-bold text-plum-900 mb-4">Offerings</h2>
              <div className="flex flex-wrap gap-2">
                {escort.services.map((s: string) => (
                  <span key={s} className="rounded-full bg-champagne-100 border border-plum-100 px-4 py-1.5 text-sm text-plum-600">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Escrow notice */}
          <div className="flex items-start gap-4 rounded-2xl bg-plum-900 border border-plum-700/30 p-6">
            <RiShieldCheckLine className="h-6 w-6 text-rosegold-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-champagne-100 mb-1">Escrow Protected</p>
              <p className="text-sm text-champagne-200/60 leading-relaxed">
                Your payment is held securely by Paystack and only released to the companion after your experience is complete. You have full protection.
              </p>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
