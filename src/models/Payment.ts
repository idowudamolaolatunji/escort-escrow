import mongoose, { Document, Schema } from 'mongoose'

export type PaymentStatus = 'initialized' | 'success' | 'failed'
export type PaymentType = 'booking' | 'referral_payout'

export interface IPayment extends Document {
  _id: mongoose.Types.ObjectId
  booking: mongoose.Types.ObjectId
  paystackRef: string
  paystackId?: string
  amount: number
  currency: string
  status: PaymentStatus
  type: PaymentType
  metadata?: Record<string, unknown>
  createdAt: Date
  updatedAt: Date
}

const PaymentSchema = new Schema<IPayment>(
  {
    booking: { type: Schema.Types.ObjectId, ref: 'Booking', required: true },
    paystackRef: { type: String, required: true, unique: true },
    paystackId: { type: String },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'NGN' },
    status: {
      type: String,
      enum: ['initialized', 'success', 'failed'],
      default: 'initialized',
    },
    type: {
      type: String,
      enum: ['booking', 'referral_payout'],
      default: 'booking',
    },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
)

PaymentSchema.index({ booking: 1 })
PaymentSchema.index({ status: 1 })

export const Payment =
  mongoose.models.Payment ?? mongoose.model<IPayment>('Payment', PaymentSchema)
