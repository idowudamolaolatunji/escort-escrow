'use client'

import { useEffect, useRef } from 'react'
import { RiCloseLine, RiShieldCheckLine } from 'react-icons/ri'
import { formatNaira } from '@/lib/utils'

interface PaymentModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: (reference: string) => void
  amount: number
  email: string
  paystackPublicKey: string
  accessCode?: string
  escortName: string
}

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    PaystackPop?: any
  }
}

export function PaymentModal({
  isOpen, onClose, onSuccess, amount, email, paystackPublicKey, accessCode, escortName,
}: PaymentModalProps) {
  const initiated = useRef(false)

  useEffect(() => {
    if (!isOpen || !accessCode || initiated.current) return

    const script = document.getElementById('paystack-script') ?? (() => {
      const s = document.createElement('script')
      s.id = 'paystack-script'
      s.src = 'https://js.paystack.co/v1/inline.js'
      document.body.appendChild(s)
      return s
    })()

    const initPaystack = () => {
      if (!window.PaystackPop) return
      initiated.current = true
      const handler = window.PaystackPop.setup({
        key: paystackPublicKey,
        email,
        amount: Math.round(amount * 100),
        access_code: accessCode,
        currency: 'NGN',
        callback: (response: { reference: string }) => {
          initiated.current = false
          onSuccess(response.reference)
        },
        onClose: () => {
          initiated.current = false
          onClose()
        },
      })
      handler.openIframe()
    }

    if (script instanceof HTMLScriptElement && !script.src.includes('loaded')) {
      script.onload = initPaystack
    } else {
      initPaystack()
    }

    return () => { initiated.current = false }
  }, [isOpen, accessCode, amount, email, paystackPublicKey, onSuccess, onClose])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-plum-950/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-sm rounded-2xl bg-champagne-50 border border-plum-100 shadow-velvet-xl p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-plum-900">Secure Payment</h2>
          <button onClick={onClose} className="h-8 w-8 flex items-center justify-center rounded-full hover:bg-plum-100 text-plum-500 transition-all">
            <RiCloseLine className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3 mb-6">
          <div className="flex justify-between text-sm">
            <span className="text-plum-500">Booking with</span>
            <span className="font-medium text-plum-900">{escortName}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-plum-500">Total</span>
            <span className="font-bold text-rosegold-500 text-base">{formatNaira(amount)}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-xl bg-plum-900/5 border border-plum-100 p-4 mb-5">
          <RiShieldCheckLine className="h-4 w-4 text-rosegold-500 flex-shrink-0" />
          <p className="text-xs text-plum-500 leading-relaxed">
            Payment is held in escrow via Paystack. Funds are only released after your experience is complete.
          </p>
        </div>

        <div className="flex items-center justify-center gap-2 py-3">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-rosegold-500 border-t-transparent" />
          <span className="text-sm text-plum-500">Opening payment window…</span>
        </div>
      </div>
    </div>
  )
}
