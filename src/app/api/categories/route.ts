import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { Category } from '@/models/Category'
import { auth } from '@/auth'

export async function GET() {
  try {
    await connectDB()
    const categories = await Category.find({ isActive: true }).sort({ sortOrder: 1 }).lean()
    return NextResponse.json({ success: true, data: categories })
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to fetch categories' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (session?.user?.role !== 'admin') {
    return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
  }

  try {
    await connectDB()
    const body = await req.json()
    const category = await Category.create(body)
    return NextResponse.json({ success: true, data: category }, { status: 201 })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to create category'
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}
