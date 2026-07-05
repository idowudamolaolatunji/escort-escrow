import { RiShieldCheckLine, RiLockLine, RiCheckLine } from 'react-icons/ri'
import { cn } from '@/lib/utils'

type EscrowStatus = 'holding' | 'released' | 'refunded'

interface EscrowBadgeProps {
  status: EscrowStatus
  className?: string
}

const config: Record<EscrowStatus, { icon: typeof RiShieldCheckLine; label: string; color: string }> = {
  holding: {
    icon: RiLockLine,
    label: 'Payment Secured',
    color: 'bg-rosegold-500/15 border-rosegold-500/30 text-rosegold-400',
  },
  released: {
    icon: RiCheckLine,
    label: 'Funds Released',
    color: 'bg-green-500/10 border-green-500/20 text-green-400',
  },
  refunded: {
    icon: RiShieldCheckLine,
    label: 'Refunded',
    color: 'bg-blue-500/10 border-blue-500/20 text-blue-400',
  },
}

export function EscrowBadge({ status, className }: EscrowBadgeProps) {
  const { icon: Icon, label, color } = config[status]
  return (
    <div className={cn('inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium', color, className)}>
      <Icon className="h-3.5 w-3.5" />
      {label}
    </div>
  )
}
