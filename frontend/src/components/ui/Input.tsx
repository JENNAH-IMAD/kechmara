import { InputHTMLAttributes, ReactNode, forwardRef } from 'react'
import { cn } from '@/utils'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
  leftIcon?: ReactNode
  rightIcon?: ReactNode
  wrapperClassName?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, leftIcon, rightIcon, wrapperClassName, className, ...props }, ref) => {
    return (
      <div className={cn('flex flex-col gap-1.5', wrapperClassName)}>
        {label && (
          <label className="text-[11px] font-medium text-content-muted uppercase tracking-widest">
            {label}
          </label>
        )}

        <div className="relative flex items-center">
          {leftIcon && (
            <span className="absolute left-3.5 text-content-muted pointer-events-none">
              {leftIcon}
            </span>
          )}

          <input
            ref={ref}
            className={cn(
              'input-base',
              leftIcon  && 'pl-10',
              rightIcon && 'pr-10',
              error     && 'border-status-error ring-2 ring-status-error/20',
              className,
            )}
            {...props}
          />

          {rightIcon && (
            <span className="absolute right-3.5 text-content-muted">{rightIcon}</span>
          )}
        </div>

        {error && <p className="text-xs text-status-error">{error}</p>}
        {hint && !error && <p className="text-xs text-content-muted">{hint}</p>}
      </div>
    )
  },
)

Input.displayName = 'Input'
