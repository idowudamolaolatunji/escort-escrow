import mongoose, { Document, Schema } from 'mongoose'

interface Rate {
  categoryId: mongoose.Types.ObjectId
  price: number
}

interface AvailabilitySlot {
  day: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday'
  timeSlots: string[]
}

export interface IEscort extends Document {
  _id: mongoose.Types.ObjectId
  user: mongoose.Types.ObjectId
  username: string
  bio?: string
  tagline?: string
  age: number
  city: string
  state: string
  photos: string[]
  categories: mongoose.Types.ObjectId[]
  services: string[]
  rates: Rate[]
  availability: AvailabilitySlot[]
  isAvailable: boolean
  totalBookings: number
  rating: number
  reviewCount: number
  isVerified: boolean
  verifiedAt?: Date
  isFeatured: boolean
  escrowBalance: number
  totalEarned: number
  commissionOverride?: number
  createdAt: Date
  updatedAt: Date
}

const RateSchema = new Schema<Rate>({
  categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
  price: { type: Number, required: true, min: 0 },
})

const AvailabilitySchema = new Schema<AvailabilitySlot>({
  day: {
    type: String,
    enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
    required: true,
  },
  timeSlots: [{ type: String }],
})

const EscortSchema = new Schema<IEscort>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    username: { type: String, required: true, unique: true, lowercase: true, trim: true },
    bio: { type: String, maxlength: 1000 },
    tagline: { type: String, maxlength: 200 },
    age: { type: Number, required: true, min: 18, max: 99 },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    photos: [{ type: String }],
    categories: [{ type: Schema.Types.ObjectId, ref: 'Category' }],
    services: [{ type: String, trim: true }],
    rates: [RateSchema],
    availability: [AvailabilitySchema],
    isAvailable: { type: Boolean, default: true },
    totalBookings: { type: Number, default: 0 },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0 },
    isVerified: { type: Boolean, default: false },
    verifiedAt: { type: Date },
    isFeatured: { type: Boolean, default: false },
    escrowBalance: { type: Number, default: 0 },
    totalEarned: { type: Number, default: 0 },
    commissionOverride: { type: Number, min: 0, max: 100 },
  },
  { timestamps: true }
)

EscortSchema.index({ city: 1, state: 1, isAvailable: 1, isVerified: 1 })
EscortSchema.index({ isFeatured: 1, rating: -1 })
EscortSchema.index({ categories: 1 })

export const Escort = mongoose.models.Escort ?? mongoose.model<IEscort>('Escort', EscortSchema)
