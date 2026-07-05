export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'disputed'

export type EscrowStatus = 'holding' | 'released' | 'refunded'

export interface MeetingLocation {
  address: string
  city: string
  state: string
  landmark?: string
}

export interface IBooking {
  _id: string
  bookingRef: string
  client: string | {
    _id: string
    name: string
    email: string
    phone?: string
  }
  escort: string | {
    _id: string
    username: string
    photos: string[]
    user: { name: string }
  }
  category: string | {
    _id: string
    name: string
    slug: string
  }
  status: BookingStatus
  meetingLocation: MeetingLocation
  preferredDate: string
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
  paidAt?: string
  releasedAt?: string
  createdAt: string
  updatedAt: string
}

export interface CreateBookingPayload {
  escortId: string
  categoryId: string
  fullName: string
  phone: string
  whatsapp?: string
  meetingLocation: MeetingLocation
  preferredDate: string
  preferredTime: string
  duration: number
  interests?: string[]
  specialRequests?: string
  diningPreference?: string
  transportPreference?: string
}

export interface BookingSummary {
  escortFee: number
  platformFee: number
  total: number
  commissionPercent: number
}
