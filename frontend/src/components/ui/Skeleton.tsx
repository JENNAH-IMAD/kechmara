import { cn } from '@/utils'

interface SkeletonProps {
  className?: string
  rounded?: 'sm' | 'md' | 'lg' | 'full'
}

export function Skeleton({ className, rounded = 'md' }: SkeletonProps) {
  const roundedMap = { sm: 'rounded', md: 'rounded-xl', lg: 'rounded-2xl', full: 'rounded-full' }
  return (
    <div
      className={cn(
        'skeleton',
        roundedMap[rounded],
        className,
      )}
    />
  )
}

export function ProductCardSkeleton() {
  return (
    <div className="glass-card no-hover overflow-hidden">
      <Skeleton className="w-full h-56" rounded="sm" />
      <div className="p-5 space-y-3">
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-3 w-1/4" />
        <div className="flex justify-between items-center pt-1">
          <Skeleton className="h-6 w-20" />
          <Skeleton className="h-8 w-28" rounded="lg" />
        </div>
      </div>
    </div>
  )
}
