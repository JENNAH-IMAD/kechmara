import { ReactNode, HTMLAttributes } from 'react'
import { cn } from '@/utils'

interface AuroraBackgroundProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode
  /** Extra intensity multiplier 0.05–0.4, default 0.18 */
  intensity?: 'subtle' | 'medium' | 'strong'
  /** Show radial vignette to darken edges */
  vignette?: boolean
}

const intensityMap = {
  subtle: 0.1,
  medium: 0.18,
  strong: 0.32,
}

/**
 * AuroraBackground — Aceternity-inspired aurora effect
 * Matches the official @aceternity/aurora-background implementation:
 *   animation: aurora 60s linear infinite
 *   backgroundPosition: 50%→350%
 *
 * Uses Kechmara orange brand palette.
 * Wrap any page content with this component.
 */
export function AuroraBackground({
  children,
  intensity = 'medium',
  vignette = true,
  className,
  ...props
}: AuroraBackgroundProps) {
  const opacity = intensityMap[intensity]

  return (
    <div
      className={cn('aurora-bg min-h-screen', className)}
      {...props}
    >
      {/* ── Aurora conic beam layer ── */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        {/* Layer 1 — primary orange sweep */}
        <div
          className="absolute animate-aurora"
          style={{
            inset: '-150%',
            backgroundImage: `
              conic-gradient(
                from 90deg at 50% 50%,
                #0C0B0A        0deg,
                #3A1A0E       55deg,
                #E8502A      110deg,
                #FF7A57      140deg,
                #0C0B0A      190deg,
                #C43E1C      240deg,
                #2A1008      290deg,
                #0C0B0A      360deg
              )
            `,
            backgroundSize: '300% 300%',
            backgroundRepeat: 'repeat',
            opacity,
            mixBlendMode: 'screen',
          }}
        />

        {/* Layer 2 — secondary warm offset sweep */}
        <div
          className="absolute animate-aurora"
          style={{
            inset: '-150%',
            animationDelay: '-30s',   /* offset so layers don't sync */
            backgroundImage: `
              conic-gradient(
                from 270deg at 50% 50%,
                #0C0B0A        0deg,
                #1A0D07       50deg,
                #F06644      100deg,
                #E8502A      160deg,
                #0C0B0A      210deg,
                #FF7A57      260deg,
                #0C0B0A      360deg
              )
            `,
            backgroundSize: '300% 300%',
            backgroundRepeat: 'repeat',
            opacity: opacity * 0.65,
            mixBlendMode: 'screen',
          }}
        />

        {/* Layer 3 — deep amber accent */}
        <div
          className="absolute animate-aurora"
          style={{
            inset: '-150%',
            animationDelay: '-15s',
            backgroundImage: `
              conic-gradient(
                from 180deg at 50% 50%,
                #0C0B0A        0deg,
                #4A2010       70deg,
                #F5C842      120deg,
                #E8502A      170deg,
                #0C0B0A      220deg,
                #3A1A0E      280deg,
                #0C0B0A      360deg
              )
            `,
            backgroundSize: '300% 300%',
            backgroundRepeat: 'repeat',
            opacity: opacity * 0.35,
            mixBlendMode: 'screen',
          }}
        />
      </div>

      {/* ── Radial vignette — darkens edges, keeps center readable ── */}
      {vignette && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background:
              'radial-gradient(ellipse 80% 70% at 50% 50%, transparent 40%, #0C0B0A 100%)',
          }}
        />
      )}

      {/* ── Content ── */}
      <div className="relative z-10">{children}</div>
    </div>
  )
}
