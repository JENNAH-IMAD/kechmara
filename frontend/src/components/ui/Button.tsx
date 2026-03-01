import { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/utils'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'gold' | 'success'
type Size    = 'sm' | 'md' | 'lg' | 'xl'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  loading?: boolean
  icon?: ReactNode
  iconRight?: ReactNode
  full?: boolean
  children?: ReactNode
}

const variantClasses: Record<Variant, string> = {
  primary:   'btn-primary-gradient text-white hover:opacity-90',
  secondary: 'bg-surface-card border border-surface-border text-content hover:border-primary/30',
  ghost:     'bg-transparent border border-surface-border text-content hover:bg-surface-card',
  danger:    'bg-status-error/10 border border-status-error/25 text-status-error hover:bg-status-error/20',
  gold:      'bg-gradient-to-r from-status-gold to-yellow-500 text-yellow-900 font-semibold hover:opacity-90',
  success:   'bg-status-success/10 border border-status-success/25 text-status-success hover:bg-status-success/20',
}

const sizeClasses: Record<Size, string> = {
  sm: 'px-4 py-2 text-sm rounded-xl gap-1.5',
  md: 'px-5 py-2.5 text-sm rounded-xl gap-2',
  lg: 'px-6 py-3 text-base rounded-2xl gap-2',
  xl: 'px-8 py-4 text-base rounded-2xl gap-2.5',
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  iconRight,
  full = false,
  children,
  className,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center font-medium transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer select-none',
        variantClasses[variant],
        sizeClasses[size],
        full && 'w-full',
        className,
      )}
    >
      {loading ? (
        <span className="size-4 rounded-full border-2 border-white/20 border-t-white animate-spin" />
      ) : (
        icon
      )}
      {children}
      {!loading && iconRight}
    </button>
  )
}
