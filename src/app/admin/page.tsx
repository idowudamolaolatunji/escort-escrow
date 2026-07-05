import { connectDB } from '@/lib/db'
import { User } from '@/models/User'
import { Escort } from '@/models/Escort'
import { Booking } from '@/models/Booking'
import { Payment } from '@/models/Payment'
import { StatsCard } from '@/components/admin/StatsCard'
import { formatNaira } from '@/lib/utils'
import {
  RiGroupLine, RiUserStarLine, RiCalendarLine,
  RiMoneyDollarCircleLine, RiLockLine,
} from 'react-icons/ri'

async function getStats() {
  await connectDB()
  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

  const [totalUsers, totalEscorts, totalBookings, monthBookings, revenue, escrowHeld] = await Promise.all([
    User.countDocuments({ isActive: true }),
    Escort.countDocuments({ isVerified: true }),
    Booking.countDocuments(),
    Booking.countDocuments({ createdAt: { $gte: startOfMonth } }),
    Payment.aggregate([
      { $match: { status: 'success' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]),
    Booking.aggregate([
      { $match: { escrowStatus: 'holding' } },
      { $group: { _id: null, total: { $sum: '$total' } } },
    ]),
  ])

  return {
    totalUsers,
    totalEscorts,
    totalBookings,
    monthBookings,
    revenue: revenue[0]?.total ?? 0,
    escrowHeld: escrowHeld[0]?.total ?? 0,
  }
}

export default async function AdminDashboardPage() {
  const stats = await getStats()

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-champagne-100">Platform Overview</h1>
        <p className="text-champagne-200/50 text-sm mt-1">Real-time platform statistics</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 mb-8">
        <StatsCard
          title="Total Users"
          value={stats.totalUsers.toLocaleString()}
          icon={RiGroupLine}
          color="default"
        />
        <StatsCard
          title="Verified Escorts"
          value={stats.totalEscorts.toLocaleString()}
          icon={RiUserStarLine}
          color="rosegold"
        />
        <StatsCard
          title="Total Bookings"
          value={stats.totalBookings.toLocaleString()}
          subtitle={`${stats.monthBookings} this month`}
          icon={RiCalendarLine}
          color="blue"
        />
        <StatsCard
          title="Total Revenue"
          value={formatNaira(stats.revenue)}
          icon={RiMoneyDollarCircleLine}
          color="green"
        />
        <StatsCard
          title="Escrow Held"
          value={formatNaira(stats.escrowHeld)}
          icon={RiLockLine}
          color="rosegold"
        />
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Pending Escort Verifications', href: '/admin/escorts?filter=unverified', count: 0 },
          { label: 'Disputed Bookings', href: '/admin/bookings?filter=disputed', count: 0 },
          { label: 'Escrow Releases Pending', href: '/admin/bookings?filter=completed', count: 0 },
        ].map(item => (
          <a
            key={item.href}
            href={item.href}
            className="rounded-2xl bg-plum-900/30 border border-plum-700/20 p-5 hover:border-plum-600/40 transition-all group"
          >
            <p className="text-3xl font-black text-rosegold-400 mb-2">{item.count}</p>
            <p className="text-sm text-champagne-200/60 group-hover:text-champagne-200/80 transition-colors">
              {item.label}
            </p>
          </a>
        ))}
      </div>
    </div>
  )
}
