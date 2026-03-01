import { Link } from 'react-router-dom'

const COLS: Record<string, string[]> = {
  Men:     ['New Arrivals', 'T-Shirts & Tops', 'Shirts', 'Jackets & Coats', 'Trousers', 'Accessories'],
  Women:   ['New Arrivals', 'Dresses', 'Tops & Knitwear', 'Jackets', 'Trousers & Skirts', 'Accessories'],
  'Customer Care': ['Help Center', 'Returns & Exchanges', 'Shipping Info', 'Size Guide', 'Contact Us'],
  About:   ['Our Story', 'Sustainability', 'Careers', 'Press', 'Legal'],
}

export function Footer() {
  return (
    <footer style={{ borderTop: '1px solid var(--border)', backgroundColor: 'var(--bg-secondary)' }}>
      <div style={{ maxWidth: 1440, margin: '0 auto', padding: '5rem 2rem 3rem' }}>

        {/* Top grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(200px, 280px) repeat(4, 1fr)',
          gap: '3rem',
          marginBottom: '4rem',
        }}>

          {/* Brand column */}
          <div>
            <Link to="/" style={{ display: 'inline-block', marginBottom: '1.5rem' }}>
              <img src="/logo.png" alt="Kechmara" style={{ height: 44, width: 'auto' }} />
            </Link>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.8, maxWidth: 220 }}>
              Une vision du vêtement contemporain — élégance sans compromis.
            </p>
            {/* Social icons */}
            <div style={{ display: 'flex', gap: '0.6rem', marginTop: '1.5rem' }}>
              {['instagram', 'twitter', 'facebook'].map(s => (
                <button key={s} style={{
                  width: 36, height: 36, borderRadius: 0, display: 'flex',
                  alignItems: 'center', justifyContent: 'center',
                  background: 'transparent', color: 'var(--text-muted)',
                  transition: 'color 0.2s', border: '1px solid var(--border)',
                }} aria-label={s}
                  onMouseEnter={e => (e.currentTarget.style.color = '#E8502A')}
                  onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    {s === 'instagram' && <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>}
                    {s === 'twitter' && <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>}
                    {s === 'facebook' && <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>}
                  </svg>
                </button>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(COLS).map(([title, links]) => (
            <div key={title}>
              <h4 style={{
                fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.12em',
                textTransform: 'uppercase', color: 'var(--text)',
                marginBottom: '1.25rem',
              }}>{title}</h4>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                {links.map(l => (
                  <li key={l}>
                    <Link
                      to="/shop"
                      style={{ fontSize: '0.85rem', color: 'var(--text-muted)', transition: 'color 0.2s' }}
                      onMouseEnter={e => (e.currentTarget.style.color = 'var(--text)')}
                      onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}
                    >
                      {l}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div style={{
          borderTop: '1px solid var(--border)', paddingTop: '1.75rem',
          display: 'flex', flexWrap: 'wrap', gap: '1rem',
          alignItems: 'center', justifyContent: 'space-between',
        }}>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            © 2026 <strong style={{ color: 'var(--text)' }}>KECHMARA</strong> — KM. All rights reserved.
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
              SSL Secured
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
