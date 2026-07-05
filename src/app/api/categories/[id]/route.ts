import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { Category } from '@/models/Category'
import { auth } from '@/auth'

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
  const category = await Category.findByIdAndUpdate(id, body, { new: true })
  if (!category) return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 })
  return NextResponse.json({ success: true, data: category })
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (session?.user?.role !== 'admin') {
    return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
  }

  await connectDB()
  const { id } = await params
  await Category.findByIdAndDelete(id)
  return NextResponse.json({ success: true })
}
