import mongoose, { Document, Schema } from 'mongoose'

export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'disputed'

export type EscrowStatus = 'holding' | 'released' | 'refunded'

export interface IMeetingLocation {
  address: string
  city: string
  state: string
  landmark?: string
}

export interface IBooking extends Document {
  _id: mongoose.Types.ObjectId
  bookingRef: string
  client: mongoose.Types.ObjectId
  escort: mongoose.Types.ObjectId
  category: mongoose.Types.ObjectId
  status: BookingStatus
  meetingLocation: IMeetingLocation
  preferredDate: Date
  preferredTime: string
  duration: number
  specialRequests?: string
  interests?: string[]
  diningPreference?: string
  transportPreference?: string
  price: number
  commission: number
  total: number
  paystackRef?: string
  escrowStatus: EscrowStatus
  paidAt?: Date
  releasedAt?: Date
  createdAt: Date
  updatedAt: Date
}

const MeetingLocationSchema = new Schema<IMeetingLocation>({
  address: { type: String, required: true },
  city: { type: String, required: true },
  state: { type: String, required: true },
  landmark: { type: String },
})

const BookingSchema = new Schema<IBooking>(
  {
    bookingRef: { type: String, required: true, unique: true },
    client: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    escort: { type: Schema.Types.ObjectId, ref: 'Escort', required: true },
    category: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled', 'disputed'],
      default: 'pending',
    },
    meetingLocation: { type: MeetingLocationSchema, required: true },
    preferredDate: { type: Date, required: true },
    preferredTime: { type: String, required: true },
    duration: { type: Number, required: true, min: 1 },
    specialRequests: { type: String, maxlength: 500 },
    interests: [{ type: String }],
    diningPreference: { type: String },
    transportPreference: { type: String },
    price: { type: Number, required: true, min: 0 },
    commission: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 0 },
    paystackRef: { type: String },
    escrowStatus: {
      type: String,
      enum: ['holding', 'released', 'refunded'],
      default: 'holding',
    },
    paidAt: { type: Date },
    releasedAt: { type: Date },
  },
  { timestamps: true }
)

BookingSchema.index({ client: 1, createdAt: -1 })
BookingSchema.index({ escort: 1, status: 1 })

export const Booking =
  mongoose.models.Booking ?? mongoose.model<IBooking>('Booking', BookingSchema)
