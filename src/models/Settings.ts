import mongoose, { Document, Schema } from 'mongoose'

export interface ISettings extends Document {
  _id: mongoose.Types.ObjectId
  platformCommissionPercent: number
  referralCommissionPercent: number
  maxReferralBookings: number
  maxEscortPhotos: number
  minBookingPrice: number
  swipeCardsPerBatch: number
  maintenanceMode: boolean
  createdAt: Date
  updatedAt: Date
}

const SettingsSchema = new Schema<ISettings>(
  {
    platformCommissionPercent: { type: Number, required: true, min: 0, max: 100, default: 8 },
    referralCommissionPercent: { type: Number, required: true, min: 0, max: 100, default: 2 },
    maxReferralBookings: { type: Number, required: true, min: 1, default: 5 },
    maxEscortPhotos: { type: Number, required: true, min: 1, default: 6 },
    minBookingPrice: { type: Number, required: true, min: 0, default: 5000 },
    swipeCardsPerBatch: { type: Number, required: true, min: 1, default: 10 },
    maintenanceMode: { type: Boolean, required: true, default: false },
  },
  { timestamps: true }
)

export const Settings =
  mongoose.models.Settings ?? mongoose.model<ISettings>('Settings', SettingsSchema)
