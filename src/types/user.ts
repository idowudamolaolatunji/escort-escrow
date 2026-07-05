export type UserRole = 'client' | 'escort' | 'admin'

export interface IUser {
  _id: string
  email: string
  role: UserRole
  name: string
  phone?: string
  profilePhoto?: string
  isVerified: boolean
  isActive: boolean
  referralCode?: string
  referredBy?: string
  referralEarnings: number
  createdAt: string
  updatedAt: string
}

export interface AuthUser {
  userId: string
  email: string
  role: UserRole
}

export interface SessionData {
  user: AuthUser | null
  isLoading: boolean
}

export interface SignupPayload {
  email: string
  password: string
  name: string
  phone?: string
  referralCode?: string
}

export interface LoginPayload {
  email: string
  password: string
}

export interface LoginResponse {
  user: IUser
  accessToken: string
}
