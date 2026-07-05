import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { Escort } from '@/models/Escort'
import { User } from '@/models/User'
import '@/models/Category'

export async function GET(req: NextRequest) {
  try {
    await connectDB()

    const { searchParams } = new URL(req.url)
    const city = searchParams.get('city')
    const category = searchParams.get('category')
    const featured = searchParams.get('featured') === 'true'
    const sortParam = searchParams.get('sort') // 'newest' | undefined
    const limit = Math.min(parseInt(searchParams.get('limit') ?? '20'), 50)
    const page = Math.max(parseInt(searchParams.get('page') ?? '1'), 1)
    const skip = (page - 1) * limit

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const filter: Record<string, any> = { isAvailable: true }
    if (city) filter.city = { $regex: city, $options: 'i' }
    if (featured) filter.isFeatured = true

    const sortOrder = sortParam === 'newest'
      ? { createdAt: -1 as const }
      : { isFeatured: -1 as const, rating: -1 as const, totalBookings: -1 as const }

    const escorts = await Escort.find(filter)
      .populate('user', 'name profilePhoto isActive')
      .populate('categories', 'name slug')
      .sort(sortOrder)
      .skip(skip)
      .limit(limit)
      .lean()

    const filtered = escorts.filter((e) => {
      const u = e.user as { isActive?: boolean } | null
      if (!u || !u.isActive) return false
      if (category && e.categories) {
        const cats = e.categories as { slug?: string }[]
        return cats.some(c => c.slug === category)
      }
      return true
    })

    const total = await Escort.countDocuments(filter)

    return NextResponse.json({
      success: true,
      data: filtered,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    })
  } catch (error) {
    console.error('GET /api/escorts error:', error)
    return NextResponse.json({ success: false, error: 'Failed to fetch escorts' }, { status: 500 })
  }
}
