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

const iconDimensions = {
  sm: 'h-7 w-7 rounded-lg',
  md: 'h-9 w-9 rounded-xl',
  lg: 'h-14 w-14 rounded-2xl',
}

const iconLetterSize = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-xl',
}

const wordmarkSize = {
  sm: 'text-sm leading-none',
  md: 'text-lg leading-none',
  lg: 'text-2xl leading-none',
}

const wordmarkTheme = {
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
  const iconCls = cn(
    'bg-gradient-rosegold flex items-center justify-center flex-shrink-0',
    iconDimensions[size],
    size === 'lg' && 'shadow-[0_0_40px_rgba(201,149,107,0.3)]',
  )

  // Icon-only — className applies directly to the icon box so mx-auto works
  if (variant === 'icon') {
    if (href) {
      return (
        <Link href={href} className={cn(iconCls, className)}>
          <span className={cn('font-black text-plum-950', iconLetterSize[size])}>V</span>
        </Link>
      )
    }
    return (
      <div className={cn(iconCls, className)}>
        <span className={cn('font-black text-plum-950', iconLetterSize[size])}>V</span>
      </div>
    )
  }

  const wordmark = (
    <span className={cn('font-bold', wordmarkSize[size], wordmarkTheme[theme])}>
      Velvet <span className="text-rosegold-500">{label}</span>
    </span>
  )

  const inner = (
    <>
      {variant === 'full' && (
        <div className={iconCls}>
          <span className={cn('font-black text-plum-950', iconLetterSize[size])}>V</span>
        </div>
      )}
      {wordmark}
    </>
  )

  if (href) {
    return (
      <Link href={href} className={cn('flex items-center gap-2', className)}>
        {inner}
      </Link>
    )
  }

  return (
    <div className={cn('flex items-center gap-2', className)}>
      {inner}
    </div>
  )
}
