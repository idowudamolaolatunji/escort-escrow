import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { connectDB } from '@/lib/db'
import { User } from '@/models/User'

export async function GET(req: NextRequest) {
  const session = await auth()
  if (session?.user?.role !== 'admin') {
    return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
  }

  await connectDB()
  const { searchParams } = new URL(req.url)
  const role = searchParams.get('role')

  const filter: Record<string, unknown> = {}
  if (role) filter.role = role

  const users = await User.find(filter).sort({ createdAt: -1 }).lean()
  return NextResponse.json({ success: true, data: users })
}
