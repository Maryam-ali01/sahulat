import { forwardRef } from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/cn'

const variants = {
  primary:
    'bg-emerald-700 text-white shadow-soft hover:bg-emerald-800 hover:shadow-glow active:bg-emerald-900',
  secondary:
    'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 active:bg-emerald-200',
  outline:
    'border border-emerald-700 bg-white text-emerald-800 hover:bg-emerald-50 active:bg-emerald-100',
  ghost:
    'bg-transparent text-ink-700 hover:bg-surface-muted hover:text-emerald-800',
  light:
    'bg-white text-emerald-800 shadow-soft hover:bg-emerald-50',
  danger:
    'border border-red-500 bg-white text-red-600 hover:bg-red-50 active:bg-red-100',
  dangerSolid:
    'bg-red-600 text-white hover:bg-red-700 active:bg-red-800',
}

const sizes = {
  sm: 'h-9 gap-1.5 rounded-lg px-3.5 text-sm',
  md: 'h-11 gap-2 rounded-xl px-5 text-sm',
  lg: 'h-12 gap-2.5 rounded-xl px-7 text-base',
}

export const Button = forwardRef(function Button(
  {
    as: Component = 'button',
    variant = 'primary',
    size = 'md',
    loading = false,
    disabled = false,
    fullWidth = false,
    leftIcon: LeftIcon,
    rightIcon: RightIcon,
    className,
    children,
    ...props
  },
  ref,
) {
  const isDisabled = disabled || loading
  const extraProps = Component === 'button' ? { type: props.type || 'button' } : {}

  return (
    <Component
      ref={ref}
      disabled={Component === 'button' ? isDisabled : undefined}
      aria-disabled={isDisabled || undefined}
      className={cn(
        'inline-flex select-none items-center justify-center whitespace-nowrap font-semibold transition-all duration-200',
        variants[variant],
        sizes[size],
        fullWidth && 'w-full',
        isDisabled && 'pointer-events-none opacity-60',
        className,
      )}
      {...extraProps}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        LeftIcon && <LeftIcon className="h-4 w-4" />
      )}
      {children}
      {!loading && RightIcon && <RightIcon className="h-4 w-4" />}
    </Component>
  )
})
