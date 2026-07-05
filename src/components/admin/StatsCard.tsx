import { cn } from '@/lib/utils'

interface StatsCardProps {
  title: string
  value: string | number
  subtitle?: string
  icon: React.ElementType
  trend?: number
  color?: 'default' | 'green' | 'rosegold' | 'blue'
}

const colorMap = {
  default: 'text-champagne-100 bg-plum-800/40',
  green: 'text-green-400 bg-green-500/10',
  rosegold: 'text-rosegold-400 bg-rosegold-500/10',
  blue: 'text-blue-400 bg-blue-500/10',
}

export function StatsCard({ title, value, subtitle, icon: Icon, trend, color = 'default' }: StatsCardProps) {
  return (
    <div className="rounded-2xl bg-plum-900/40 border border-plum-700/30 p-5">
      <div className="flex items-start justify-between mb-3">
        <div className={cn('h-10 w-10 rounded-xl flex items-center justify-center', colorMap[color])}>
          <Icon className="h-5 w-5" />
        </div>
        {trend !== undefined && (
          <span className={cn('text-xs font-medium', trend >= 0 ? 'text-green-400' : 'text-red-400')}>
            {trend >= 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>
      <p className="text-2xl font-black text-champagne-100 mb-0.5">{value}</p>
      <p className="text-xs font-medium text-champagne-200/50">{title}</p>
      {subtitle && <p className="text-xs text-champagne-200/30 mt-0.5">{subtitle}</p>}
    </div>
  )
}
