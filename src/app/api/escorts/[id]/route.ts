import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { Escort } from '@/models/Escort'
import { auth } from '@/auth'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB()
    const { id } = await params

    const escort = await Escort.findOne({
      $or: [{ _id: id.match(/^[0-9a-f]{24}$/i) ? id : null }, { username: id }],
    })
      .populate('user', 'name profilePhoto isActive')
      .populate('categories', 'name slug duration durationValue icon')
      .lean()

    if (!escort) {
      return NextResponse.json({ success: false, error: 'Escort not found' }, { status: 404 })
    }

    return NextResponse.json({ success: true, data: escort })
  } catch (error) {
    console.error('GET /api/escorts/[id] error:', error)
    return NextResponse.json({ success: false, error: 'Failed to fetch escort' }, { status: 500 })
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

    const escort = await Escort.findById(id)
    if (!escort) {
      return NextResponse.json({ success: false, error: 'Escort not found' }, { status: 404 })
    }

    const isOwner = escort.user.toString() === session.user.id
    const isAdmin = session.user.role === 'admin'
    if (!isOwner && !isAdmin) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
    }

    const allowed = [
      'bio', 'tagline', 'photos', 'services', 'rates',
      'availability', 'isAvailable', 'city', 'state',
    ]
    if (isAdmin) allowed.push('isVerified', 'isFeatured', 'commissionOverride')

    const update: Record<string, unknown> = {}
    for (const key of allowed) {
      if (key in body) update[key] = body[key]
    }

    const updated = await Escort.findByIdAndUpdate(id, update, { new: true })
    return NextResponse.json({ success: true, data: updated })
  } catch (error) {
    console.error('PATCH /api/escorts/[id] error:', error)
    return NextResponse.json({ success: false, error: 'Update failed' }, { status: 500 })
  }
}
