import { HTMLAttributes, ReactNode } from 'react'
import { cn } from '@/utils'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  noHover?: boolean
  padding?: boolean
}

export function Card({ children, noHover = false, padding = true, className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'glass-card',
        noHover && 'no-hover',
        padding && 'p-6',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}
