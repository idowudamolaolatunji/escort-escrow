import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { connectDB } from '@/lib/db'
import { Settings } from '@/models/Settings'
import { getSettings } from '@/lib/settings'

export async function GET() {
  try {
    const settings = await getSettings()
    return NextResponse.json({ success: true, data: settings })
  } catch (error) {
    console.error('GET /api/settings error:', error)
    return NextResponse.json({ success: false, error: 'Failed to fetch settings' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  const session = await auth()
  if (session?.user?.role !== 'admin') {
    return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
  }

  try {
    await connectDB()
    const body = await req.json()

    const allowed = [
      'platformCommissionPercent',
      'referralCommissionPercent',
      'maxReferralBookings',
      'maxEscortPhotos',
      'minBookingPrice',
      'swipeCardsPerBatch',
      'maintenanceMode',
    ]
    const update: Record<string, unknown> = {}
    for (const key of allowed) {
      if (key in body) update[key] = body[key]
    }

    const settings = await Settings.findOneAndUpdate(
      {},
      { $set: update, $setOnInsert: {} },
      { new: true, upsert: true }
    )

    return NextResponse.json({ success: true, data: settings })
  } catch (error) {
    console.error('PATCH /api/settings error:', error)
    return NextResponse.json({ success: false, error: 'Failed to update settings' }, { status: 500 })
  }
}
