import { cn } from '@/utils'

interface StepIndicatorProps {
  steps: string[]
  currentStep: number
  onStepClick?: (step: number) => void
}

export function StepIndicator({ steps, currentStep, onStepClick }: StepIndicatorProps) {
  return (
    <div className="flex items-center mb-10">
      {steps.map((label, i) => {
        const step    = i + 1
        const done    = currentStep > step
        const active  = currentStep === step
        const clickable = currentStep >= step

        return (
          <div key={label} className="flex items-center flex-1 last:flex-none">
            {/* Circle + Label */}
            <div className="flex flex-col items-center gap-1.5">
              <button
                disabled={!clickable}
                onClick={() => clickable && onStepClick?.(step)}
                className={cn(
                  'w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all duration-300',
                  done   && 'bg-status-success border-status-success text-white',
                  active && 'border-primary bg-primary/20 text-primary-light',
                  !done && !active && 'border-surface-border text-content-muted bg-surface-card',
                  clickable && 'cursor-pointer',
                )}
              >
                {done ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>
                ) : step}
              </button>
              <span className={cn('text-xs whitespace-nowrap', active ? 'text-content' : 'text-content-muted')}>
                {label}
              </span>
            </div>

            {/* Connector line */}
            {i < steps.length - 1 && (
              <div className={cn('flex-1 h-0.5 mx-2 mb-5 transition-colors duration-300', done ? 'bg-status-success' : 'bg-surface-border')} />
            )}
          </div>
        )
      })}
    </div>
  )
}
