import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { connectDB } from '@/lib/db'
import { User } from '@/models/User'

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (session?.user?.role !== 'admin') {
    return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
  }

  await connectDB()
  const { id } = await params
  const body = await req.json()

  const allowed = ['isActive', 'isVerified', 'role']
  const update: Record<string, unknown> = {}
  for (const key of allowed) {
    if (key in body) update[key] = body[key]
  }

  const user = await User.findByIdAndUpdate(id, update, { new: true })
  if (!user) return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 })

  return NextResponse.json({ success: true, data: user })
}
