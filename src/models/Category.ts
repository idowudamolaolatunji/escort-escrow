import mongoose, { Document, Schema } from 'mongoose'

export interface ICategory extends Document {
  _id: mongoose.Types.ObjectId
  name: string
  slug: string
  description: string
  duration: 'hours' | 'night' | 'days'
  durationValue: string
  baseMinPrice: number
  icon: string
  isActive: boolean
  sortOrder: number
  createdAt: Date
  updatedAt: Date
}

const CategorySchema = new Schema<ICategory>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, required: true },
    duration: { type: String, enum: ['hours', 'night', 'days'], required: true },
    durationValue: { type: String, required: true },
    baseMinPrice: { type: Number, required: true, min: 0 },
    icon: { type: String, required: true },
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
)

CategorySchema.index({ isActive: 1, sortOrder: 1 })

// Seed defaults on first run
export const CATEGORY_SEEDS = [
  {
    name: 'Short Time',
    slug: 'short-time',
    description: 'A few hours of premium hookup',
    duration: 'hours' as const,
    durationValue: '1-4',
    baseMinPrice: 15000,
    icon: 'RiTimeLine',
    isActive: true,
    sortOrder: 1,
  },
  {
    name: 'Overnight',
    slug: 'overnight',
    description: 'A full night of discreet hookup',
    duration: 'night' as const,
    durationValue: '1',
    baseMinPrice: 50000,
    icon: 'RiMoonLine',
    isActive: true,
    sortOrder: 2,
  },
  {
    name: 'Weekend Getaway',
    slug: 'weekend-getaway',
    description: 'An unforgettable weekend escape together',
    duration: 'days' as const,
    durationValue: '2-3',
    baseMinPrice: 120000,
    icon: 'RiSunLine',
    isActive: true,
    sortOrder: 3,
  },
]

export const Category =
  mongoose.models.Category ?? mongoose.model<ICategory>('Category', CategorySchema)
