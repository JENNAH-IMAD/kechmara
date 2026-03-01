import { ReactNode } from 'react'
import { cn } from '@/utils'

export function AnimatedBackground({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('animated-bg', className)}>
      <div className="orb orb-1" aria-hidden="true" />
      <div className="orb orb-2" aria-hidden="true" />
      <div className="orb orb-3" aria-hidden="true" />
      <div className="orb orb-4" aria-hidden="true" />
      <div className="particle p1" aria-hidden="true" />
      <div className="particle p2" aria-hidden="true" />
      <div className="particle p3" aria-hidden="true" />
      <div className="particle p4" aria-hidden="true" />
      <div className="particle p5" aria-hidden="true" />
      <div className="particle p6" aria-hidden="true" />
      <div className="particle p7" aria-hidden="true" />
      <div className="particle p8" aria-hidden="true" />
      <div className="grid-overlay" aria-hidden="true" />
      <div className="vignette"    aria-hidden="true" />
      <div className="content-layer">{children}</div>
    </div>
  )
}
