import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { Booking } from '@/models/Booking'
import { auth } from '@/auth'
import { getSettings } from '@/lib/settings'

function generateBookingRef() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let ref = 'VLT-'
  for (let i = 0; i < 8; i++) ref += chars[Math.floor(Math.random() * chars.length)]
  return ref
}

export async function GET(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()
    const { searchParams } = new URL(req.url)
    const role = searchParams.get('role') ?? 'client'
    const status = searchParams.get('status')

    const filter: Record<string, unknown> = {}
    if (role === 'escort') {
      const { Escort } = await import('@/models/Escort')
      const escort = await Escort.findOne({ user: session.user.id })
      if (!escort) return NextResponse.json({ success: true, data: [] })
      filter.escort = escort._id
    } else {
      filter.client = session.user.id
    }
    if (status) filter.status = status

    const bookings = await Booking.find(filter)
      .populate('escort', 'username photos user')
      .populate('client', 'name email')
      .populate('category', 'name slug')
      .sort({ createdAt: -1 })
      .lean()

    return NextResponse.json({ success: true, data: bookings })
  } catch (error) {
    console.error('GET /api/bookings error:', error)
    return NextResponse.json({ success: false, error: 'Failed to fetch bookings' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()
    const body = await req.json()

    const {
      escortId, categoryId, preferredDate, preferredTime,
      duration, meetingLocation, specialRequests, paystackRef,
      price, commission, total,
    } = body

    if (!escortId || !categoryId || !preferredDate || !paystackRef || !price) {
      return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 })
    }

    const settings = await getSettings()
    const commissionPct = settings.platformCommissionPercent / 100
    const calculatedCommission = commission ?? Math.round(price * commissionPct)
    const calculatedTotal = total ?? price + calculatedCommission

    const booking = await Booking.create({
      bookingRef: generateBookingRef(),
      client: session.user.id,
      escort: escortId,
      category: categoryId,
      status: 'pending',
      meetingLocation,
      preferredDate: new Date(preferredDate),
      preferredTime,
      duration,
      specialRequests,
      price,
      commission: calculatedCommission,
      total: calculatedTotal,
      paystackRef,
      escrowStatus: 'holding',
      paidAt: new Date(),
    })

    return NextResponse.json({ success: true, data: booking }, { status: 201 })
  } catch (error) {
    console.error('POST /api/bookings error:', error)
    return NextResponse.json({ success: false, error: 'Booking creation failed' }, { status: 500 })
  }
}
