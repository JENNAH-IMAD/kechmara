import type { MonthlyRevenueDto } from '@/types'
import { formatPrice } from '@/utils'

const FALLBACK_LABELS = ['J','F','M','A','M','J','J','A','S','O','N','D']
const FALLBACK_DATA   = [42, 58, 35, 74, 52, 80, 91, 68, 84, 62, 72, 95]

export function RevenueChart({ data }: { data?: MonthlyRevenueDto[] }) {
  const values = data && data.length > 0 ? data.map(d => d.revenue) : FALLBACK_DATA
  const labels = data && data.length > 0 ? data.map(d => d.monthName.substring(0, 1)) : FALLBACK_LABELS
  const max    = Math.max(...values) || 1

  return (
    <div className="glass-card no-hover p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-base font-semibold">Monthly Revenue</h3>
        <span className="text-xs text-content-muted">{new Date().getFullYear()}</span>
      </div>
      <div className="flex items-end gap-1.5 h-32">
        {values.map((v, i) => (
          <div key={i} className="flex flex-col items-center gap-1.5 flex-1 group">
            <div
              className="w-full rounded-t-md transition-all duration-500 relative"
              style={{
                height: `${(v / max) * 100}%`,
                background: i === values.length - 1
                  ? 'linear-gradient(to top, #6C63FF, #8B84FF)'
                  : 'rgba(108,99,255,0.35)',
                minHeight: 4,
              }}
              title={data ? formatPrice(v) : String(v)}
            />
            <span className="text-[10px] text-content-muted">{labels[i]}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
