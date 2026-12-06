import { cn } from '@/lib/cn'

const sizes = {
  sm: {
    icon: 'h-8 w-8',
    text: 'text-lg',
  },
  md: {
    icon: 'h-10 w-10',
    text: 'text-xl',
  },
  lg: {
    icon: 'h-14 w-14',
    text: 'text-3xl',
  },
}

export function LogoMark({ className }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="sahulat-mark" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#34d17f" />
          <stop offset="1" stopColor="#0b7a41" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#sahulat-mark)" />
      <path d="M32 13 L51 30 L51 49 L13 49 L13 30 Z" fill="#ffffff" />
      <path d="M32 24 C41 28 41 39 32 45 C23 39 23 28 32 24 Z" fill="#0b7a41" />
    </svg>
  )
}

export function Logo({ size = 'md', tone = 'dark', className }) {
  const current = sizes[size]
  const textColor = tone === 'light' ? 'text-white' : 'text-emerald-800'

  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <LogoMark className={current.icon} />
      <span className={cn('font-display font-extrabold tracking-tight', current.text, textColor)}>
        Sahulat
      </span>
    </span>
  )
}
