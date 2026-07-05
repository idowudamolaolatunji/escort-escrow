'use client'

import { RiGiftLine } from 'react-icons/ri'

interface ReferralBadgeProps {
  code: string
}

export function ReferralBadge({ code }: ReferralBadgeProps) {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-rosegold-400/30 bg-rosegold-500/10 px-4 py-3">
      <RiGiftLine className="h-5 w-5 shrink-0 text-rosegold-500" />
      <div>
        <p className="text-xs font-semibold text-rosegold-600 uppercase tracking-wide">Referral Applied</p>
        <p className="text-sm text-plum-700">
          You were referred with code <span className="font-mono font-bold text-rosegold-500">{code}</span>
        </p>
      </div>
    </div>
  )
}
