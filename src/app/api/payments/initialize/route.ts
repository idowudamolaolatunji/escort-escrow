import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { connectDB } from '@/lib/db'
import { User } from '@/models/User'

export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()
    const body = await req.json()
    const { amount, escortId, categoryId, metadata } = body

    if (!amount || amount < 100) {
      return NextResponse.json({ success: false, error: 'Invalid amount' }, { status: 400 })
    }

    const user = await User.findById(session.user.id)
    if (!user) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 })
    }

    const paystackSecretKey = process.env.PAYSTACK_SECRET_KEY
    if (!paystackSecretKey) {
      return NextResponse.json({ success: false, error: 'Payment not configured' }, { status: 500 })
    }

    const response = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${paystackSecretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: user.email,
        amount: Math.round(amount * 100), // Paystack uses kobo
        currency: 'NGN',
        metadata: {
          custom_fields: [],
          escortId,
          categoryId,
          userId: session.user.id,
          ...metadata,
        },
        channels: ['card', 'bank', 'ussd', 'bank_transfer'],
      }),
    })

    const data = await response.json()

    if (!data.status) {
      console.error('Paystack init error:', data)
      return NextResponse.json({ success: false, error: 'Payment initialization failed' }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      data: {
        authorizationUrl: data.data.authorization_url,
        accessCode: data.data.access_code,
        reference: data.data.reference,
      },
    })
  } catch (error) {
    console.error('POST /api/payments/initialize error:', error)
    return NextResponse.json({ success: false, error: 'Payment initialization failed' }, { status: 500 })
  }
}
