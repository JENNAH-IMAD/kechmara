import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/auth.store'
import { authService } from '@/services/auth.service'
import { useCartStore } from '@/store/cart.store'
import toast from 'react-hot-toast'

interface NavItem { label: string; path: string; icon: React.ReactNode }

const ICON = (d: string) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d={d}/>
  </svg>
)

const NAV: NavItem[] = [
  { label: 'Dashboard',  path: '/admin',          icon: ICON('M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z') },
  { label: 'Products',   path: '/admin/products',  icon: ICON('M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z') },
  { label: 'Orders',     path: '/admin/orders',    icon: ICON('M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 0-1-2h4a2 2 0 0 0-1 2') },
  { label: 'Users',      path: '/admin/users',     icon: ICON('M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M23 21v-2a4 4 0 0 1-3-3.87M16 3.13a4 4 0 0 1 0 7.75') },
  { label: 'Inventory',  path: '/admin/inventory', icon: ICON('M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z') },
  { label: 'Categories', path: '/admin/categories',icon: ICON('M4 6h16M4 12h16M4 18h7') },
  { label: 'Coupons',    path: '/admin/coupons',   icon: ICON('M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82zM7 7h.01') },
]

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation()
  const navigate  = useNavigate()
  const { user, logout } = useAuthStore()
  const { clearCart }    = useCartStore()
  const [collapsed, setCollapsed] = useState(false)

  const handleLogout = async () => {
    try { await authService.logout() } catch {}
    logout()
    await clearCart()
    toast.success('Signed out')
    navigate('/')
  }

  return (
    <div className="flex min-h-screen" style={{ background: 'var(--bg)' }}>
      {/* Sidebar */}
      <aside className="flex flex-col border-r border-surface-border transition-all duration-300"
        style={{ 
          width: collapsed ? 64 : 220, 
          background: 'var(--card)', 
          flexShrink: 0, 
          position: 'sticky', 
          top: 0, 
          height: '100vh' 
        }}>
        
        {/* Logo */}
        <div className="flex items-center justify-between px-3 py-4 border-b border-surface-border">
          {!collapsed && (
            <Link to="/" className="flex items-center gap-2">
              <img src="/logo_s.png" width={28} height={28} alt="KM"/>
              <span className="font-semibold text-sm">Admin</span>
            </Link>
          )}
          {collapsed && <img src="/logo_s.png" width={28} height={28} alt="KM" className="mx-auto"/>}
          <button onClick={() => setCollapsed(!collapsed)} className="km-icon-btn ml-auto" style={{ width: 28, height: 28 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {collapsed ? <path d="M9 18l6-6-6-6"/> : <path d="M15 18l-6-6 6-6"/>}
            </svg>
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-3 overflow-y-auto">
          {NAV.map(item => {
            const active = location.pathname === item.path || 
              (item.path !== '/admin' && location.pathname.startsWith(item.path))
            return (
              <Link key={item.path} to={item.path}
                className="flex items-center gap-3 mx-2 px-3 py-2.5 rounded-xl mb-0.5 transition-all text-sm"
                style={{
                  background: active ? 'rgba(232,80,42,0.12)' : 'transparent',
                  color: active ? '#E8502A' : 'var(--text-muted)',
                  fontWeight: active ? 600 : 400,
                }}
                title={collapsed ? item.label : undefined}>
                <span style={{ flexShrink: 0 }}>{item.icon}</span>
                {!collapsed && <span>{item.label}</span>}
              </Link>
            )
          })}
        </nav>

        {/* User info + logout */}
        <div className="border-t border-surface-border p-3">
          {!collapsed && user && (
            <div className="flex items-center gap-2 mb-2 px-2">
              <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                style={{ background: 'linear-gradient(135deg,#E8502A,#F06644)' }}>
                {user.firstName[0]}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold truncate">{user.firstName} {user.lastName}</p>
                <p className="text-[10px] text-content-muted truncate">{user.email}</p>
              </div>
            </div>
          )}
          <button onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3 py-2 rounded-xl hover:bg-status-error/10 hover:text-status-error transition-colors text-sm text-content-muted"
            title={collapsed ? 'Sign Out' : undefined}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-10 border-b border-surface-border px-6 py-3 flex items-center justify-between"
          style={{ background: 'var(--card)', backdropFilter: 'blur(12px)' }}>
          <div>
            <h1 className="font-semibold text-sm">
              {NAV.find(n => location.pathname === n.path || (n.path !== '/admin' && location.pathname.startsWith(n.path)))?.label ?? 'Admin'}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/" className="text-xs text-content-muted hover:text-primary transition-colors">← View Store</Link>
            {user && (
              <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-semibold"
                style={{ background: 'rgba(245,200,66,0.15)', color: '#F5C842' }}>
                ⭐ {user.firstName} (Admin)
              </span>
            )}
          </div>
        </header>

        <div className="p-6">{children}</div>
      </main>
    </div>
  )
}
