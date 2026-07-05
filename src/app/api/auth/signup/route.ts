import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { User } from '@/models/User'
import { hashPassword } from '@/lib/passwords'
import { generateReferralCode } from '@/lib/referral'
import { sendOTPEmail } from '@/lib/email'
import { z } from 'zod'

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(2).max(100),
  phone: z.string().optional(),
  referralCode: z.string().optional(),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = signupSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.errors[0].message },
        { status: 400 }
      )
    }

    const { email, password, name, phone, referralCode } = parsed.data

    await connectDB()

    const existing = await User.findOne({ email: email.toLowerCase() })
    if (existing) {
      return NextResponse.json(
        { success: false, error: 'An account with this email already exists' },
        { status: 409 }
      )
    }

    let referredBy: string | undefined
    if (referralCode) {
      const referrer = await User.findOne({ referralCode: referralCode.toUpperCase() })
      if (referrer) referredBy = referrer._id.toString()
    }

    const passwordHash = await hashPassword(password)
    const newReferralCode = generateReferralCode()

    const otp = Math.floor(100000 + Math.random() * 900000).toString()
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000) // 10 min

    const user = await User.create({
      email: email.toLowerCase().trim(),
      passwordHash,
      name: name.trim(),
      phone: phone?.trim(),
      role: 'client',
      referralCode: newReferralCode,
      referredBy,
      isVerified: false,
      isActive: true,
      otp,
      otpExpiry,
    })

    await sendOTPEmail(user.email, user.name, otp)

    return NextResponse.json(
      {
        success: true,
        data: {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          role: user.role,
        },
        message: 'Account created. Check your email for the verification code.',
      },
      { status: 201 }
    )
  } catch (err) {
    console.error('[signup]', err)
    return NextResponse.json({ success: false, error: 'Registration failed' }, { status: 500 })
  }
}
