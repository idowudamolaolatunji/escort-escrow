import type { Metadata } from 'next'
import { Poppins } from 'next/font/google'
import { Providers } from '@/components/shared/Providers'
import { Toaster } from 'sonner'
import NextTopLoader from "nextjs-toploader";
import './globals.css'

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-poppins',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'Velvet Nigeria | Premium Escort Experiences',
    template: '%s | Velvet Nigeria',
  },
  description:
    'Velvet Nigeria: Premium escort experiences, secured and discreet. Browse verified escorts, book with escrow protection.',
  keywords: ['escort', 'escort', 'Nigeria', 'Lagos', 'Abuja', 'booking', 'verified'],
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'),
  openGraph: {
    type: 'website',
    siteName: 'Velvet Nigeria',
    title: 'Velvet Nigeria | Premium escort Experiences',
    description: 'Browse verified escorts and book with escrow protection.',
    images: [{ url: '/images/og-image.jpg', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Velvet Nigeria',
    description: 'Premium escort experiences, secured & discreet.',
    images: ['/images/og-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={poppins.variable} suppressHydrationWarning>
      <body className="min-h-screen bg-champagne-50 font-poppins antialiased">
        <NextTopLoader color="#C9956B" showSpinner={false} />
        <Providers>
          {children}
          <Toaster
            position="top-right"
            richColors
            toastOptions={{
              style: {
                fontFamily: 'Poppins, sans-serif',
              },
            }}
          />
        </Providers>
      </body>
    </html>
  )
}
