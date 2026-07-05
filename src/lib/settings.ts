import { connectDB } from '@/lib/db'
import { Settings, type ISettings } from '@/models/Settings'

export type PlatformSettings = Pick<
  ISettings,
  | 'platformCommissionPercent'
  | 'referralCommissionPercent'
  | 'maxReferralBookings'
  | 'maxEscortPhotos'
  | 'minBookingPrice'
  | 'swipeCardsPerBatch'
  | 'maintenanceMode'
>

export async function getSettings(): Promise<PlatformSettings> {
  await connectDB()
  const settings = await Settings.findOneAndUpdate(
    {},
    { $setOnInsert: {} },
    { new: true, upsert: true }
  ).lean()
  return settings as unknown as PlatformSettings
}
