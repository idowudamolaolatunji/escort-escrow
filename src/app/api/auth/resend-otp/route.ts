import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { User } from '@/models/User'
import { sendOTPEmail } from '@/lib/email'
import { z } from 'zod'

const schema = z.object({ email: z.string().email() })

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = schema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: 'Invalid email' }, { status: 400 })
    }

    const { email } = parsed.data

    await connectDB()

    const user = await User.findOne({ email: email.toLowerCase() })
    if (!user) {
      // Return success to prevent email enumeration
      return NextResponse.json({ success: true, message: 'Code sent if account exists' })
    }

    if (user.isVerified) {
      return NextResponse.json({ success: false, error: 'Account is already verified' }, { status: 400 })
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString()
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000)

    await User.updateOne({ _id: user._id }, { otp, otpExpiry })
    await sendOTPEmail(user.email, user.name, otp)

    return NextResponse.json({ success: true, message: 'New code sent' })
  } catch (err) {
    console.error('[resend-otp]', err)
    return NextResponse.json({ success: false, error: 'Failed to resend code' }, { status: 500 })
  }
}
