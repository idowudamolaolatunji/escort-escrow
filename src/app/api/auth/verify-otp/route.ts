import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { User } from '@/models/User'
import { z } from 'zod'

const schema = z.object({
  email: z.string().email(),
  otp: z.string().length(6),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = schema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: 'Invalid request' }, { status: 400 })
    }

    const { email, otp } = parsed.data

    await connectDB()

    const user = await User.findOne({ email: email.toLowerCase() }).select('+otp +otpExpiry')
    if (!user) {
      return NextResponse.json({ success: false, error: 'Account not found' }, { status: 404 })
    }

    if (user.isVerified) {
      return NextResponse.json({ success: true, message: 'Already verified' })
    }

    if (!user.otp || !user.otpExpiry) {
      return NextResponse.json({ success: false, error: 'No active code — request a new one' }, { status: 400 })
    }

    if (new Date() > user.otpExpiry) {
      return NextResponse.json({ success: false, error: 'Code expired — request a new one' }, { status: 400 })
    }

    if (user.otp !== otp) {
      return NextResponse.json({ success: false, error: 'Incorrect code' }, { status: 400 })
    }

    await User.updateOne(
      { _id: user._id },
      { $set: { isVerified: true }, $unset: { otp: '', otpExpiry: '' } }
    )

    return NextResponse.json({ success: true, message: 'Email verified successfully' })
  } catch (err) {
    console.error('[verify-otp]', err)
    return NextResponse.json({ success: false, error: 'Verification failed' }, { status: 500 })
  }
}
