import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { connectDB } from '@/lib/db'
import { Escort } from '@/models/Escort'

export async function GET(req: NextRequest) {
  const session = await auth()
  if (session?.user?.role !== 'admin') {
    return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
  }

  await connectDB()
  const { searchParams } = new URL(req.url)
  const filter = searchParams.get('filter') ?? 'all'

  const query: Record<string, unknown> = {}
  if (filter === 'unverified') query.isVerified = false
  if (filter === 'featured') query.isFeatured = true

  const escorts = await Escort.find(query)
    .populate('user', 'name email isActive')
    .sort({ createdAt: -1 })
    .lean()

  return NextResponse.json({ success: true, data: escorts })
}
