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


export const Category =
  mongoose.models.Category ?? mongoose.model<ICategory>('Category', CategorySchema)
