import { connectDB } from '@/lib/db'
import { Booking } from '@/models/Booking'
import { Payment } from '@/models/Payment'
import { formatNaira } from '@/lib/utils'
import { getSettings } from '@/lib/settings'
import { StatsCard } from '@/components/admin/StatsCard'
import { RiMoneyDollarCircleLine, RiPercentLine, RiGroupLine, RiLockLine } from 'react-icons/ri'

async function getRevenueStats() {
  await connectDB()
  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

  const [totalRevenue, monthRevenue, commissions, escrowHeld, referralPayouts] = await Promise.all([
    Payment.aggregate([{ $match: { status: 'success', type: 'booking' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
    Payment.aggregate([{ $match: { status: 'success', type: 'booking', createdAt: { $gte: startOfMonth } } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
    Booking.aggregate([{ $match: { escrowStatus: 'released' } }, { $group: { _id: null, total: { $sum: '$commission' } } }]),
    Booking.aggregate([{ $match: { escrowStatus: 'holding' } }, { $group: { _id: null, total: { $sum: '$total' } } }]),
    Payment.aggregate([{ $match: { type: 'referral_payout' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
  ])

  return {
    totalRevenue: totalRevenue[0]?.total ?? 0,
    monthRevenue: monthRevenue[0]?.total ?? 0,
    commissions: commissions[0]?.total ?? 0,
    escrowHeld: escrowHeld[0]?.total ?? 0,
    referralPayouts: referralPayouts[0]?.total ?? 0,
  }
}

export default async function AdminRevenuePage() {
  const [stats, settings] = await Promise.all([getRevenueStats(), getSettings()])

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-champagne-100">Revenue</h1>
        <p className="text-champagne-200/50 text-sm">Platform earnings breakdown</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatsCard title="Total Revenue" value={formatNaira(stats.totalRevenue)} icon={RiMoneyDollarCircleLine} color="green" />
        <StatsCard title="This Month" value={formatNaira(stats.monthRevenue)} icon={RiMoneyDollarCircleLine} color="blue" />
        <StatsCard title="Platform Commissions" value={formatNaira(stats.commissions)} icon={RiPercentLine} color="rosegold" />
        <StatsCard title="Escrow Held" value={formatNaira(stats.escrowHeld)} icon={RiLockLine} color="default" />
      </div>

      <div className="rounded-2xl bg-plum-900/40 border border-plum-700/30 p-6">
        <h2 className="text-sm font-bold text-champagne-200 uppercase tracking-wider mb-4">Commission Settings</h2>
        <div className="space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-champagne-200/60">Platform commission rate</span>
            <span className="font-bold text-rosegold-400">{settings.platformCommissionPercent}%</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-champagne-200/60">Referral commission rate</span>
            <span className="font-bold text-rosegold-400">{settings.referralCommissionPercent}%</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-champagne-200/60">Max referral bookings</span>
            <span className="font-bold text-champagne-100">{settings.maxReferralBookings} bookings</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-champagne-200/60">Total referral payouts</span>
            <span className="font-bold text-champagne-100">{formatNaira(stats.referralPayouts)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
