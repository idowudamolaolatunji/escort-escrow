import mongoose, { Document, Schema } from 'mongoose'

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId
  email: string
  passwordHash?: string
  role: 'client' | 'escort' | 'admin'
  name: string
  phone?: string
  profilePhoto?: string
  isVerified: boolean
  isActive: boolean
  referralCode: string
  referredBy?: mongoose.Types.ObjectId
  referralEarnings: number
  // Email OTP
  otp?: string
  otpExpiry?: Date
  // Password reset
  passwordResetToken?: string
  passwordResetExpiry?: Date
  createdAt: Date
  updatedAt: Date
}

const UserSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: false, select: false },
    role: { type: String, enum: ['client', 'escort', 'admin'], default: 'client' },
    name: { type: String, required: true, trim: true },
    phone: { type: String, trim: true },
    profilePhoto: { type: String },
    isVerified: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    referralCode: { type: String, unique: true, sparse: true },
    referredBy: { type: Schema.Types.ObjectId, ref: 'User' },
    referralEarnings: { type: Number, default: 0 },
    otp: { type: String, select: false },
    otpExpiry: { type: Date, select: false },
    passwordResetToken: { type: String, select: false },
    passwordResetExpiry: { type: Date, select: false },
  },
  { timestamps: true }
)

UserSchema.index({ role: 1, isActive: 1 })

export const User = mongoose.models.User ?? mongoose.model<IUser>('User', UserSchema)
