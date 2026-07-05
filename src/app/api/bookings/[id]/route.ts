import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { Booking } from '@/models/Booking'
import { auth } from '@/auth'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()
    const { id } = await params

    const booking = await Booking.findById(id)
      .populate('escort', 'username photos user city')
      .populate('client', 'name email phone')
      .populate('category', 'name slug duration')
      .lean()

    if (!booking) {
      return NextResponse.json({ success: false, error: 'Booking not found' }, { status: 404 })
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const b = booking as any
    const clientId = b.client?._id?.toString() ?? b.client?.toString() ?? ''
    const isClient = clientId === session.user.id
    const isAdmin = session.user.role === 'admin'

    const { Escort } = await import('@/models/Escort')
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const escort = await Escort.findOne({ user: session.user.id }).lean() as any
    const isEscort = escort && b.escort?._id?.toString() === escort._id?.toString()

    if (!isClient && !isAdmin && !isEscort) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
    }

    return NextResponse.json({ success: true, data: booking })
  } catch (error) {
    console.error('GET /api/bookings/[id] error:', error)
    return NextResponse.json({ success: false, error: 'Failed to fetch booking' }, { status: 500 })
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()
    const { id } = await params
    const body = await req.json()

    const booking = await Booking.findById(id)
    if (!booking) {
      return NextResponse.json({ success: false, error: 'Booking not found' }, { status: 404 })
    }

    const isAdmin = session.user.role === 'admin'

    // Escorts can confirm/mark in_progress/completed
    if (body.status) {
      const allowedTransitions: Record<string, string[]> = {
        pending: ['confirmed', 'cancelled'],
        confirmed: ['in_progress', 'cancelled'],
        in_progress: ['completed'],
      }
      const current = booking.status
      if (!isAdmin && !allowedTransitions[current]?.includes(body.status)) {
        return NextResponse.json({ success: false, error: 'Invalid status transition' }, { status: 400 })
      }
      booking.status = body.status
    }

    if (isAdmin && body.escrowStatus) {
      booking.escrowStatus = body.escrowStatus
      if (body.escrowStatus === 'released') {
        booking.releasedAt = new Date()
      }
    }

    await booking.save()
    return NextResponse.json({ success: true, data: booking })
  } catch (error) {
    console.error('PATCH /api/bookings/[id] error:', error)
    return NextResponse.json({ success: false, error: 'Update failed' }, { status: 500 })
  }
}
