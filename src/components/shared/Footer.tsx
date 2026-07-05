import Link from 'next/link'
import { RiInstagramLine, RiTwitterXLine, RiWhatsappLine, RiShieldCheckLine } from 'react-icons/ri'
import { Logo } from '@/components/shared/Logo'

export function Footer() {
  return (
    <footer className="bg-plum-950 border-t border-plum-700/30">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1 space-y-4">
            <Logo theme="dark" size="md" />
            <p className="text-sm text-champagne-200/50 leading-relaxed">
              Premium companion experiences, secured and discreet. All transactions protected by escrow.
            </p>
            <div className="flex items-center gap-3">
              <a href="#" className="text-champagne-200/40 hover:text-rosegold-500 transition-colors">
                <RiInstagramLine className="h-5 w-5" />
              </a>
              <a href="#" className="text-champagne-200/40 hover:text-rosegold-500 transition-colors">
                <RiTwitterXLine className="h-5 w-5" />
              </a>
              <a href="#" className="text-champagne-200/40 hover:text-rosegold-500 transition-colors">
                <RiWhatsappLine className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Platform */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold text-champagne-100 uppercase tracking-wider">Platform</h4>
            <ul className="space-y-2">
              {[
                { label: 'Browse Escorts', href: '/discover' },
                { label: 'How It Works', href: '/#how-it-works' },
                { label: 'Services', href: '/#categories' },
                { label: 'Pricing', href: '/#how-it-works' },
              ].map(link => (
                <li key={link.label}>
                  <Link href={link.href} className="text-sm text-champagne-200/50 hover:text-champagne-100 transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Companions */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold text-champagne-100 uppercase tracking-wider">Companions</h4>
            <ul className="space-y-2">
              {[
                { label: 'Join as Escort', href: '/become-an-escort' },
                { label: 'Escort Dashboard', href: '/escort/dashboard' },
                { label: 'Referral Program', href: '/escort/dashboard' },
                { label: 'Verification', href: '/become-an-escort' },
              ].map(link => (
                <li key={link.label}>
                  <Link href={link.href} className="text-sm text-champagne-200/50 hover:text-champagne-100 transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold text-champagne-100 uppercase tracking-wider">Legal</h4>
            <ul className="space-y-2">
              {[
                { label: 'Privacy Policy', href: '/privacy' },
                { label: 'Terms of Service', href: '/terms' },
                { label: 'Cookie Policy', href: '/cookies' },
                { label: 'Content Policy', href: '/content-policy' },
              ].map(link => (
                <li key={link.label}>
                  <Link href={link.href} className="text-sm text-champagne-200/50 hover:text-champagne-100 transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 pt-6 border-t border-plum-700/30 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-champagne-200/30">
            © {new Date().getFullYear()} Velvet Nigeria. All rights reserved.
          </p>
          <div className="flex items-center gap-2 text-xs text-champagne-200/40">
            <RiShieldCheckLine className="h-4 w-4 text-rosegold-500/60" />
            <span>All payments secured by Paystack escrow</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
