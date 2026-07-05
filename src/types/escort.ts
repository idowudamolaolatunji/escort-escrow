export interface Rate {
  categoryId: string
  price: number
}

export interface AvailabilitySlot {
  day: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday'
  timeSlots: string[]
}

export interface IEscort {
  _id: string
  user: string | {
    _id: string
    name: string
    email: string
    profilePhoto?: string
  }
  username: string
  bio?: string
  tagline?: string
  age: number
  city: string
  state: string
  photos: string[]
  categories: string[] | ICategory[]
  services: string[]
  rates: Rate[]
  availability: AvailabilitySlot[]
  isAvailable: boolean
  totalBookings: number
  rating: number
  reviewCount: number
  isVerified: boolean
  verifiedAt?: string
  isFeatured: boolean
  escrowBalance: number
  totalEarned: number
  commissionOverride?: number
  createdAt: string
  updatedAt: string
}

export interface ICategory {
  _id: string
  name: string
  slug: string
  description: string
  duration: 'hours' | 'night' | 'days'
  durationValue: string
  baseMinPrice: number
  icon: string
  isActive: boolean
  sortOrder: number
}

export interface EscortSearchParams {
  city?: string
  state?: string
  category?: string
  minPrice?: number
  maxPrice?: number
  isAvailable?: boolean
  page?: number
  limit?: number
}

export interface EscortSignupPayload {
  email: string
  password: string
  name: string
  phone?: string
  username: string
  bio?: string
  tagline?: string
  age: number
  city: string
  state: string
  services?: string[]
  referralCode?: string
}

export interface EscortCardData {
  _id: string
  username: string
  age: number
  city: string
  state: string
  photos: string[]
  tagline?: string
  categories: ICategory[]
  rating: number
  reviewCount: number
  lowestRate?: number
  isVerified: boolean
  isAvailable: boolean
}
