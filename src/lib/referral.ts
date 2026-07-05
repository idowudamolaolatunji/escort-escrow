import { v4 as uuidv4 } from 'uuid'

export function generateReferralCode(): string {
  return uuidv4().replace(/-/g, '').substring(0, 8).toUpperCase()
}

export function buildReferralUrl(code: string, baseUrl?: string): string {
  const base = baseUrl ?? process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
  return `${base}/become-an-escort?ref=${code}`
}

export function extractReferralCode(url: string): string | null {
  try {
    const parsed = new URL(url)
    return parsed.searchParams.get('ref')
  } catch {
    return null
  }
}
