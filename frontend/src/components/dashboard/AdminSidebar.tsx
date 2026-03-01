interface NavItem { id: string; label: string; icon: JSX.Element }
interface Props   { active: string; onSelect: (id: string) => void; items: NavItem[] }

export function AdminSidebar({ active, onSelect, items }: Props) {
  return (
    <aside style={{
      width: 224, flexShrink: 0,
      backgroundColor: 'var(--bg-secondary)',
      borderRight: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column',
      padding: '1.25rem 0.75rem',
    }}>
      {/* Logo */}
      <div style={{ padding: '0 0.5rem', marginBottom: '1.5rem' }}>
        <img src="/logo_s.png" alt="Kechmara" className="km-logo-img" style={{ width: 40, height: 40 }} />
      </div>

      <p style={{
        fontSize: '0.63rem', fontWeight: 700, letterSpacing: '0.1em',
        textTransform: 'uppercase', color: 'var(--text-muted)',
        padding: '0 0.75rem', marginBottom: '0.5rem',
      }}>Navigation</p>

      <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
        {items.map((item) => {
          const isActive = active === item.id
          return (
            <button key={item.id} onClick={() => onSelect(item.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: '0.625rem',
                padding: '0.625rem 0.75rem', borderRadius: '10px',
                fontSize: '0.875rem', fontWeight: isActive ? 600 : 500,
                textAlign: 'left', width: '100%', cursor: 'pointer',
                border: 'none', fontFamily: 'inherit',
                transition: 'all 0.18s',
                background: isActive ? 'rgba(232,80,42,0.12)' : 'transparent',
                color: isActive ? '#E8502A' : 'var(--text-muted)',
              }}
              onMouseEnter={e => { if (!isActive) {
                e.currentTarget.style.background = 'var(--nav-hover)'
                e.currentTarget.style.color = 'var(--text)'
              }}}
              onMouseLeave={e => { if (!isActive) {
                e.currentTarget.style.background = 'transparent'
                e.currentTarget.style.color = 'var(--text-muted)'
              }}}
            >
              <span style={{ color: isActive ? '#E8502A' : 'var(--text-muted)', flexShrink: 0 }}>
                {item.icon}
              </span>
              {item.label}
            </button>
          )
        })}
      </nav>

      {/* Logout */}
      <button style={{
        display: 'flex', alignItems: 'center', gap: '0.625rem',
        padding: '0.625rem 0.75rem', borderRadius: '10px',
        fontSize: '0.875rem', fontWeight: 500, width: '100%',
        cursor: 'pointer', border: 'none', fontFamily: 'inherit',
        background: 'transparent', color: '#F87171',
        transition: 'background 0.18s',
        marginTop: '0.5rem',
      }}
        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(248,113,113,0.1)' }}
        onMouseLeave={e => { e.currentTarget.style.background = 'transparent' }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
          <polyline points="16 17 21 12 16 7"/>
          <line x1="21" y1="12" x2="9" y2="12"/>
        </svg>
        Log Out
      </button>
    </aside>
  )
}
