import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { User } from '@/models/User'
import { Escort } from '@/models/Escort'
import { hashPassword } from '@/lib/passwords'
import { generateReferralCode } from '@/lib/referral'
import { sendOTPEmail } from '@/lib/email'
import { slugify } from '@/lib/utils'
import { z } from 'zod'

const escortSignupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(2).max(100),
  phone: z.string().optional(),
  username: z.string().min(3).max(30).regex(/^[a-z0-9_]+$/, 'Username: lowercase letters, numbers, underscores only'),
  bio: z.string().max(1000).optional(),
  tagline: z.string().max(200).optional(),
  age: z.number().int().min(18).max(99),
  city: z.string().min(2),
  state: z.string().min(2),
  services: z.array(z.string()).optional(),
  referralCode: z.string().optional(),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = escortSignupSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.errors[0].message },
        { status: 400 }
      )
    }

    const { email, password, name, phone, username, bio, tagline, age, city, state, services, referralCode } = parsed.data

    await connectDB()

    // Check email uniqueness
    const existingEmail = await User.findOne({ email: email.toLowerCase() })
    if (existingEmail) {
      return NextResponse.json(
        { success: false, error: 'An account with this email already exists' },
        { status: 409 }
      )
    }

    // Check username uniqueness
    const cleanUsername = slugify(username)
    const existingUsername = await Escort.findOne({ username: cleanUsername })
    if (existingUsername) {
      return NextResponse.json(
        { success: false, error: 'This username is already taken' },
        { status: 409 }
      )
    }

    // Resolve referral
    let referredBy: string | undefined
    if (referralCode) {
      const referrer = await User.findOne({ referralCode: referralCode.toUpperCase() })
      if (referrer) referredBy = referrer._id.toString()
    }

    const passwordHash = await hashPassword(password)
    const newReferralCode = generateReferralCode()
    const otp = Math.floor(100000 + Math.random() * 900000).toString()
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000)

    // Create base user with escort role
    const user = await User.create({
      email: email.toLowerCase().trim(),
      passwordHash,
      name: name.trim(),
      phone: phone?.trim(),
      role: 'escort',
      referralCode: newReferralCode,
      referredBy,
      isVerified: false,
      isActive: true,
      otp,
      otpExpiry,
    })

    // Create escort profile
    await Escort.create({
      user: user._id,
      username: cleanUsername,
      bio: bio?.trim(),
      tagline: tagline?.trim(),
      age,
      city: city.trim(),
      state: state.trim(),
      services: services ?? [],
      isAvailable: true,
      isVerified: false,
      isFeatured: false,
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
          username: cleanUsername,
        },
        message: 'Profile created. Check your email for the verification code.',
      },
      { status: 201 }
    )
  } catch (err) {
    console.error('[become-an-escort]', err)
    return NextResponse.json({ success: false, error: 'Registration failed' }, { status: 500 })
  }
}
