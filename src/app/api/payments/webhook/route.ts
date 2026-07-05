import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import { connectDB } from '@/lib/db'
import { Booking } from '@/models/Booking'
import { Payment } from '@/models/Payment'
import { Escort } from '@/models/Escort'
import { Referral } from '@/models/Referral'
import { User } from '@/models/User'
import { getSettings } from '@/lib/settings'

export async function POST(req: NextRequest) {
  try {
    const body = await req.text()
    const signature = req.headers.get('x-paystack-signature')
    const secret = process.env.PAYSTACK_WEBHOOK_SECRET

    if (!secret || !signature) {
      return NextResponse.json({ error: 'Missing webhook secret' }, { status: 400 })
    }

    const hash = crypto.createHmac('sha512', secret).update(body).digest('hex')
    if (hash !== signature) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
    }

    const event = JSON.parse(body)

    if (event.event === 'charge.success') {
      await connectDB()
      const { reference, metadata, amount } = event.data
      const amountNaira = amount / 100

      // Record payment
      await Payment.findOneAndUpdate(
        { paystackRef: reference },
        {
          paystackRef: reference,
          paystackId: event.data.id,
          amount: amountNaira,
          currency: 'NGN',
          status: 'success',
          type: 'booking',
          metadata,
        },
        { upsert: true }
      )

      // Find and update the booking
      const booking = await Booking.findOne({ paystackRef: reference })
      if (booking && booking.escrowStatus === 'holding') {
        booking.status = 'confirmed'
        await booking.save()

        // Check referral earnings
        const escort = await Escort.findById(booking.escort)
        if (escort) {
          const referral = await Referral.findOne({
            referredEscort: escort.user,
            status: 'active',
          })

          if (referral) {
            const settings = await getSettings()
            const referralPct = settings.referralCommissionPercent / 100
            const maxReferralBookings = settings.maxReferralBookings

            referral.totalBookings = (referral.totalBookings ?? 0) + 1

            if (referral.totalBookings <= maxReferralBookings) {
              const referralAmount = Math.round(booking.price * referralPct)
              referral.totalEarnings = (referral.totalEarnings ?? 0) + referralAmount

              await User.findByIdAndUpdate(referral.referrer, {
                $inc: { referralEarnings: referralAmount },
              })
            }

            if (referral.totalBookings >= maxReferralBookings) {
              referral.status = 'completed'
            }

            await referral.save()
          }
        }
      }
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Webhook error:', error)
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 })
  }
}
