import { ReactNode } from 'react'

interface StatCardProps {
  label: string; value: string; change: string
  positive?: boolean; icon: ReactNode; color: string
}

export function StatCard({ label, value, change, positive = true, icon, color }: StatCardProps) {
  return (
    <div className="glass-card no-hover" style={{ padding: '1.5rem' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'1.25rem' }}>
        <div style={{ width:44, height:44, borderRadius:14,
          display:'flex', alignItems:'center', justifyContent:'center',
          background:`${color}20`, flexShrink: 0 }}>
          <span style={{ color }}>{icon}</span>
        </div>
        <span style={{
          fontSize:'0.7rem', fontWeight:700, padding:'0.28rem 0.65rem',
          borderRadius:'99px', letterSpacing:'0.02em',
          background: positive ? 'rgba(34,211,160,0.13)' : 'rgba(248,113,113,0.13)',
          color: positive ? '#15A37A' : '#C93535',
          border: `1px solid ${positive ? 'rgba(34,211,160,0.25)' : 'rgba(248,113,113,0.25)'}`,
        }}>
          {change}
        </span>
      </div>
      <div style={{ fontFamily:'Cormorant Garamond,serif', fontSize:'2.2rem',
        fontWeight:600, color:'var(--text)', marginBottom:'0.25rem', lineHeight:1 }}>
        {value}
      </div>
      <div style={{ fontSize:'0.85rem', color:'var(--text-muted)' }}>{label}</div>
    </div>
  )
}
