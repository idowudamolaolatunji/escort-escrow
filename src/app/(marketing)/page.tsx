import { HeroSection } from '@/components/marketing/HeroSection'
import { StatsBar } from '@/components/marketing/StatsBar'
import { CategoriesSection } from '@/components/marketing/CategoriesSection'
import { FeaturedEscorts } from '@/components/marketing/FeaturedEscorts'
import { HowItWorks } from '@/components/marketing/HowItWorks'
import { TestimonialsSection } from '@/components/marketing/TestimonialsSection'
import { CitySection } from '@/components/marketing/CitySection'
import { TrustSection } from '@/components/marketing/TrustSection'
import { CTABanner } from '@/components/marketing/CTABanner'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Velvet Nigeria | Premium Escort Experiences',
  description: 'Discover verified escorts across Nigeria. Book with confidence — every payment secured by escrow.',
}

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <StatsBar />
      <CategoriesSection />
      <FeaturedEscorts />
      <HowItWorks />
      <TestimonialsSection />
      <CitySection />
      <TrustSection />
      <CTABanner />
    </>
  )
}
