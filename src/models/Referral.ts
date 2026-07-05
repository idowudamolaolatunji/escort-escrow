import mongoose, { Document, Schema } from 'mongoose'

export interface IReferral extends Document {
  _id: mongoose.Types.ObjectId
  referrer: mongoose.Types.ObjectId
  referred: mongoose.Types.ObjectId
  booking: mongoose.Types.ObjectId
  bookingAmount: number
  bonusAmount: number
  bookingCount: number
  isPaid: boolean
  paidAt?: Date
  createdAt: Date
  updatedAt: Date
}

const ReferralSchema = new Schema<IReferral>(
  {
    referrer: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    referred: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    booking: { type: Schema.Types.ObjectId, ref: 'Booking', required: true },
    bookingAmount: { type: Number, required: true, min: 0 },
    bonusAmount: { type: Number, required: true, min: 0 },
    bookingCount: { type: Number, required: true, min: 1 },
    isPaid: { type: Boolean, default: false },
    paidAt: { type: Date },
  },
  { timestamps: true }
)

ReferralSchema.index({ referrer: 1, isPaid: 1 })
ReferralSchema.index({ referred: 1 })
ReferralSchema.index({ booking: 1 })

export const Referral =
  mongoose.models.Referral ?? mongoose.model<IReferral>('Referral', ReferralSchema)
