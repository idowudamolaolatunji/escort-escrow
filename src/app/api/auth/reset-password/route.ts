import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { User } from '@/models/User'
import { hashPassword } from '@/lib/passwords'
import crypto from 'crypto'
import { z } from 'zod'

const schema = z.object({
  token: z.string().min(1),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = schema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.errors[0].message },
        { status: 400 }
      )
    }

    const { token, password } = parsed.data

    const hashedToken = crypto.createHash('sha256').update(token).digest('hex')

    await connectDB()

    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpiry: { $gt: new Date() },
    })

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Reset link is invalid or has expired' },
        { status: 400 }
      )
    }

    const passwordHash = await hashPassword(password)

    await User.updateOne(
      { _id: user._id },
      {
        $set: { passwordHash },
        $unset: { passwordResetToken: '', passwordResetExpiry: '' },
      }
    )

    return NextResponse.json({ success: true, message: 'Password updated successfully' })
  } catch (err) {
    console.error('[reset-password]', err)
    return NextResponse.json({ success: false, error: 'Reset failed' }, { status: 500 })
  }
}
