import { ReactNode } from 'react'
import { cn } from '@/utils'
import type { OrderStatus } from '@/types'
import { ORDER_STATUS_MAP } from '@/constants'

interface BadgeProps {
  children: ReactNode
  color?: string
  dot?: boolean
  className?: string
}

export function Badge({ children, color = '#6C63FF', dot = false, className }: BadgeProps) {
  return (
    <span
      className={cn('inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide border', className)}
      style={{
        color,
        background: `${color}22`,
        borderColor: `${color}44`,
      }}
    >
      {dot && (
        <span className="size-1.5 rounded-full inline-block" style={{ background: color }} />
      )}
      {children}
    </span>
  )
}

interface OrderStatusBadgeProps {
  status: OrderStatus
}

export function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  const entry = ORDER_STATUS_MAP[status] ?? { color: '#6B6A80' }
  return (
    <Badge color={entry.color} dot>
      {status}
    </Badge>
  )
}
