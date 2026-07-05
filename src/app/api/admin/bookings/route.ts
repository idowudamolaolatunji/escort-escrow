import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { connectDB } from '@/lib/db'
import { Booking } from '@/models/Booking'

export async function GET(req: NextRequest) {
  const session = await auth()
  if (session?.user?.role !== 'admin') {
    return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
  }

  await connectDB()
  const { searchParams } = new URL(req.url)
  const filter = searchParams.get('filter')

  const query: Record<string, unknown> = {}
  if (filter === 'disputed') query.status = 'disputed'
  if (filter === 'completed') query.status = 'completed'

  const bookings = await Booking.find(query)
    .populate('client', 'name email')
    .populate({ path: 'escort', populate: { path: 'user', select: 'name' } })
    .populate('category', 'name')
    .sort({ createdAt: -1 })
    .lean()

  return NextResponse.json({ success: true, data: bookings })
}
