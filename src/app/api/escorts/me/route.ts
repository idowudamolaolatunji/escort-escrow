import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { connectDB } from '@/lib/db'
import { Escort } from '@/models/Escort'

export async function GET() {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()
    const escort = await Escort.findOne({ user: session.user.id })
      .populate('categories', 'name slug')
      .lean()

    if (!escort) {
      return NextResponse.json({ success: false, error: 'Escort profile not found' }, { status: 404 })
    }

    return NextResponse.json({ success: true, data: escort })
  } catch (error) {
    console.error('GET /api/escorts/me error:', error)
    return NextResponse.json({ success: false, error: 'Failed to fetch profile' }, { status: 500 })
  }
}
