import Image from 'next/image'
import Link from 'next/link'
import { cn } from '@/lib/utils'

interface LogoProps {
  variant?: 'wordmark' | 'icon' | 'full'
  theme?: 'light' | 'dark'
  size?: 'sm' | 'md' | 'lg'
  label?: string
  href?: string
  className?: string
}

// /public/logo/velvet-logo.svg + velvet-dark.svg both bundle the diamond icon
// and the "VELVET NIGERIA" wordmark into one 240x60 file — velvet-logo.svg has
// dark (#2D1B3D) text for light backgrounds, velvet-dark.svg has light
// (#F5ECD7) text for dark backgrounds. velvet-icon.svg (52x52) is icon-only
// and carries its own plum-950 tile background, so it works on either.
const wordmarkDimensions = {
  sm: { width: 110, height: 28 },
  md: { width: 150, height: 38 },
  lg: { width: 220, height: 55 },
}

const iconSize = {
  sm: 28,
  md: 36,
  lg: 56,
}

const textSize = {
  sm: 'text-sm leading-none',
  md: 'text-lg leading-none',
  lg: 'text-2xl leading-none',
}

const textTheme = {
  light: 'text-plum-900',
  dark: 'text-champagne-100',
}

export function Logo({
  variant = 'wordmark',
  theme = 'dark',
  size = 'md',
  label = 'Nigeria',
  href,
  className,
}: LogoProps) {
  // The generated wordmark files bake in "NIGERIA" — a custom label (e.g.
  // AdminSidebar's "Admin") can't be substituted into a static SVG, so those
  // fall back to a plain text mark instead of the real logo file.
  if (variant !== 'icon' && label !== 'Nigeria') {
    const mark = (
      <span className={cn('font-bold', textSize[size], textTheme[theme])}>
        Velvet <span className="text-rosegold-500">{label}</span>
      </span>
    )
    return href ? (
      <Link href={href} className={className}>{mark}</Link>
    ) : (
      <div className={className}>{mark}</div>
    )
  }

  if (variant === 'icon') {
    const px = iconSize[size]
    const img = <Image src="/logo/velvet-icon.svg" alt="Velvet Nigeria" width={px} height={px} />
    return href ? (
      <Link href={href} className={className}>{img}</Link>
    ) : (
      <div className={className}>{img}</div>
    )
  }

  const { width, height } = wordmarkDimensions[size]
  const src = theme === 'light' ? '/logo/velvet-logo.svg' : '/logo/velvet-dark.svg'
  const img = <Image src={src} alt="Velvet Nigeria" width={width} height={height} />

  return href ? (
    <Link href={href} className={className}>{img}</Link>
  ) : (
    <div className={className}>{img}</div>
  )
}
