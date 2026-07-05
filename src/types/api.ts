export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> {
  success: boolean
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
    hasNext: boolean
    hasPrev: boolean
  }
}

export interface ApiError {
  success: false
  error: string
  statusCode?: number
}

export type SwipeDirection = 'left' | 'right' | 'up'

export interface SwipeAction {
  escortId: string
  direction: SwipeDirection
}

export interface InitializePaymentPayload {
  bookingRef: string
  amount: number
  email: string
  metadata?: Record<string, unknown>
}

export interface InitializePaymentResponse {
  authorizationUrl: string
  accessCode: string
  reference: string
}
