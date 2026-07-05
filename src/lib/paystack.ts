import crypto from 'crypto'

const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY!
const PAYSTACK_BASE_URL = 'https://api.paystack.co'

interface PaystackResponse<T = unknown> {
  status: boolean
  message: string
  data: T
}

interface InitializeTransactionData {
  authorization_url: string
  access_code: string
  reference: string
}

interface VerifyTransactionData {
  id: number
  status: 'success' | 'failed' | 'abandoned'
  reference: string
  amount: number
  currency: string
  customer: { email: string }
  metadata: Record<string, unknown>
  paid_at: string
}

async function paystackRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<PaystackResponse<T>> {
  const res = await fetch(`${PAYSTACK_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Paystack request failed' }))
    throw new Error(error.message ?? 'Paystack request failed')
  }

  return res.json()
}

export async function initializeTransaction(params: {
  email: string
  amount: number
  reference: string
  metadata?: Record<string, unknown>
  callback_url?: string
}): Promise<InitializeTransactionData> {
  const response = await paystackRequest<InitializeTransactionData>('/transaction/initialize', {
    method: 'POST',
    body: JSON.stringify({
      ...params,
      amount: Math.round(params.amount * 100), // convert to kobo
    }),
  })
  return response.data
}

export async function verifyTransaction(reference: string): Promise<VerifyTransactionData> {
  const response = await paystackRequest<VerifyTransactionData>(
    `/transaction/verify/${reference}`
  )
  return response.data
}

export function verifyWebhookSignature(rawBody: string, signature: string): boolean {
  const hash = crypto
    .createHmac('sha512', process.env.PAYSTACK_WEBHOOK_SECRET!)
    .update(rawBody)
    .digest('hex')
  return hash === signature
}

export function generateReference(prefix = 'VLT'): string {
  const timestamp = Date.now().toString(36).toUpperCase()
  const random = Math.random().toString(36).substring(2, 7).toUpperCase()
  return `${prefix}-${timestamp}-${random}`
}
