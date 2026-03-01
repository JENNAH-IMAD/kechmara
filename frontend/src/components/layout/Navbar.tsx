import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useScrolled } from '@/hooks/useScrolled'
import { useCartStore } from '@/store/cart.store'
import { useWishlistStore } from '@/store/wishlist.store'
import { useUiStore } from '@/store/ui.store'
import { useAuthStore } from '@/store/auth.store'
import { authService } from '@/services/auth.service'
import { MEGA_MENUS } from '@/constants'
import { cn } from '@/utils'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import toast from 'react-hot-toast'

const NAV_ITEMS = Object.keys(MEGA_MENUS)

// ─── Mega menu editorial images per section ────────────────────────────────────
const MENU_IMAGES: Record<string, { src: string; label: string }> = {
  'New Arrivals': {
    src: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=400&q=80',
    label: 'New Season',
  },
  'Men': {
    src: 'https://images.unsplash.com/photo-1617137968427-85924c800a22?w=400&q=80',
    label: 'Pour Homme',
  },
  'Women': {
    src: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&q=80',
    label: 'Pour Femme',
  },
  'Collections': {
    src: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=400&q=80',
    label: 'Collections',
  },
}

// ─── SVG Icons ────────────────────────────────────────────────────────────────
const SVGIcons = {
  heart:       <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>,
  cart:        <><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></>,
  user:        <><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></>,
  logout:      <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></>,
  menu:        <><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></>,
  x:           <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>,
  shield:      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>,
  orders:      <><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="2"/></>,
  search:      <><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></>,
  chevron:     <polyline points="9 18 15 12 9 6"/>,
  chevronDown: <polyline points="6 9 12 15 18 9"/>,
}
type IconKey = keyof typeof SVGIcons

function Icon({ name, size = 20 }: { name: IconKey; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      {SVGIcons[name]}
    </svg>
  )
}

function NavIconBtn({ icon, badge, to, label }: {
  icon: IconKey; badge?: number; to: string; label: string
}) {
  return (
    <Link to={to} className="km-icon-btn relative" aria-label={label}>
      <Icon name={icon} />
      {badge !== undefined && badge > 0 && (
        <span className="absolute top-1 right-1 w-[16px] h-[16px] flex items-center justify-center
          rounded-full bg-primary text-white text-[9px] font-bold leading-none">
          {badge > 9 ? '9+' : badge}
        </span>
      )}
    </Link>
  )
}

// ─── Announcement Bar ─────────────────────────────────────────────────────────
function AnnouncementBar({ onClose }: { onClose: () => void }) {
  return (
    <div className="km-announcement">
      <span>Complimentary delivery on all orders · Free returns within 30 days</span>
      <button className="km-announcement-close" onClick={onClose} aria-label="Dismiss">
        <Icon name="x" size={12} />
      </button>
    </div>
  )
}

// ─── User Menu — JS state hover (fixes the gap-hover CSS bug) ─────────────────
function UserMenu() {
  const { user, isAuthenticated, logout } = useAuthStore()
  const { clearCart } = useCartStore()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const closeTimer = useRef<ReturnType<typeof setTimeout>>()

  const onEnter = () => { clearTimeout(closeTimer.current); setOpen(true) }
  const onLeave = () => { closeTimer.current = setTimeout(() => setOpen(false), 200) }

  const handleLogout = async () => {
    setOpen(false)
    try { await authService.logout() } catch {}
    logout()
    await clearCart()
    toast.success('Signed out')
    navigate('/')
  }

  if (!isAuthenticated || !user) {
    return (
      <Link to="/auth" className="km-icon-btn" aria-label="Sign In">
        <Icon name="user" />
      </Link>
    )
  }

  return (
    <div className="relative" onMouseEnter={onEnter} onMouseLeave={onLeave}>
      <button className="km-icon-btn relative" aria-label="Account">
        <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[11px] font-bold"
          style={{ background: 'linear-gradient(135deg,#E8502A,#F06644)' }}>
          {user.firstName?.[0]}{user.lastName?.[0]}
        </div>
        {user.role === 'Admin' && (
          <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-yellow-400 border border-surface-card flex items-center justify-center">
            <svg width="5" height="5" viewBox="0 0 24 24" fill="#000">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
            </svg>
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="absolute right-0 top-full w-52 z-[60]"
            style={{ marginTop: '6px' }}
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            onMouseEnter={onEnter}
            onMouseLeave={onLeave}
          >
            <div className="rounded-2xl border border-surface-border shadow-2xl overflow-hidden"
              style={{ background: 'var(--card)', backdropFilter: 'blur(20px)' }}>
              <div className="px-4 py-3 border-b border-surface-border">
                <p className="font-semibold text-sm">{user.firstName} {user.lastName}</p>
                <p className="text-xs text-content-muted truncate">{user.email}</p>
                <span className="inline-block mt-1.5 text-[10px] px-2 py-0.5 rounded-full font-semibold"
                  style={{
                    background: user.role === 'Admin' ? 'rgba(245,200,66,0.15)' : 'rgba(232,80,42,0.1)',
                    color: user.role === 'Admin' ? '#F5C842' : '#E8502A',
                  }}>
                  {user.role}
                </span>
              </div>
              <div className="p-2">
                <Link to="/orders" onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-surface-subtle transition-colors text-sm">
                  <Icon name="orders" size={14} /><span>My Orders</span>
                </Link>
                {user.role === 'Admin' && (
                  <Link to="/admin" onClick={() => setOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-surface-subtle transition-colors text-sm">
                    <Icon name="shield" size={14} /><span>Admin Panel</span>
                  </Link>
                )}
                <button onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-status-error/10 hover:text-status-error transition-colors text-sm text-content-muted">
                  <Icon name="logout" size={14} /><span>Sign Out</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── Section URLs for top-level nav clicks ────────────────────────────────────
const SECTION_URLS: Record<string, string> = {
  'New Arrivals': '/shop?sort=newest',
  'Men':          '/shop?gender=Men',
  'Women':        '/shop?gender=Women',
  'Collections':  '/shop',
}

// ─── Mega Menu Panel ──────────────────────────────────────────────────────────
// Outer panel only animates on show/hide (not on menu switch).
// Inner content cross-fades when switching between menu sections.
function MegaMenuPanel({
  menuKey,
  onMouseEnter,
  onMouseLeave,
  onNavigate,
}: {
  menuKey: string
  onMouseEnter: () => void
  onMouseLeave: () => void
  onNavigate: () => void
}) {
  const navigate = useNavigate()

  return (
    <motion.div
      className="km-mega-panel"
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={menuKey}
          className="km-mega-inner"
          style={{ gridTemplateColumns: `repeat(${(MEGA_MENUS[menuKey] ?? []).length}, 1fr) 280px` }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.1 }}
        >
          {(MEGA_MENUS[menuKey] ?? []).map((col) => (
            <div key={col.title}>
              <p className="km-mega-col-title">{col.title}</p>
              <ul style={{ listStyle: 'none' }}>
                {col.links.map((link) => (
                  <li key={link.label}>
                    <span
                      className="km-mega-col-link"
                      onClick={() => { navigate(link.to); onNavigate() }}
                    >
                      {link.label}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {MENU_IMAGES[menuKey] && (
            <div
              className="km-mega-img-wrap"
              style={{ cursor: 'pointer' }}
              onClick={() => { navigate(SECTION_URLS[menuKey] ?? '/shop'); onNavigate() }}
            >
              <img src={MENU_IMAGES[menuKey].src} alt={MENU_IMAGES[menuKey].label} />
              <div className="km-mega-img-label">
                <p style={{ fontSize: '0.7rem', letterSpacing: '0.1em', textTransform: 'uppercase', opacity: 0.8 }}>
                  Discover
                </p>
                <p style={{ fontSize: '1rem', fontWeight: 600, marginTop: 2 }}>
                  {MENU_IMAGES[menuKey].label}
                </p>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </motion.div>
  )
}

// ─── Main Navbar ──────────────────────────────────────────────────────────────
export function Navbar() {
  const scrolled   = useScrolled()
  const cartCount  = useCartStore((s) => s.getItemCount())
  const wishCount  = useWishlistStore((s) => s.items.length)
  const { mobileMenuOpen, setMobileMenu } = useUiStore()
  const { user, isAuthenticated, logout } = useAuthStore()
  const { clearCart } = useCartStore()
  const navigate   = useNavigate()

  // Announcement bar
  const [annVisible, setAnnVisible] = useState(() =>
    localStorage.getItem('km-ann-dismissed') !== '1'
  )

  // Mega menu state
  const [activeMenu, setActiveMenu] = useState<string | null>(null)
  const hideTimer = useRef<ReturnType<typeof setTimeout>>()

  // Mobile drawer accordion
  const [expandedItem, setExpandedItem] = useState<string | null>(null)

  // Header height → CSS variable
  const headerRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const update = () => {
      if (headerRef.current) {
        document.documentElement.style.setProperty(
          '--header-height',
          headerRef.current.offsetHeight + 'px'
        )
      }
    }
    update()
    const ro = new ResizeObserver(update)
    if (headerRef.current) ro.observe(headerRef.current)
    return () => ro.disconnect()
  }, [annVisible])

  const dismissAnn = () => {
    setAnnVisible(false)
    localStorage.setItem('km-ann-dismissed', '1')
  }

  const showMenu = (key: string) => {
    clearTimeout(hideTimer.current)
    setActiveMenu(key)
  }
  const scheduleHide = () => {
    hideTimer.current = setTimeout(() => setActiveMenu(null), 150)
  }

  const handleMobileLogout = async () => {
    try { await authService.logout() } catch {}
    logout(); await clearCart()
    setMobileMenu(false)
    toast.success('Signed out')
    navigate('/')
  }

  const closeMobileDrawer = () => {
    setMobileMenu(false)
    setExpandedItem(null)
  }

  return (
    <>
      <div ref={headerRef} className="km-header-wrap">
        {/* Announcement Bar */}
        {annVisible && <AnnouncementBar onClose={dismissAnn} />}

        {/* Main Nav */}
        <nav className={cn('km-nav', scrolled && 'scrolled')}>
          <div className="km-nav-inner">
            {/* LEFT: mega menu links (desktop) */}
            <div className="hidden md:flex items-center gap-0 flex-1">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item}
                  className={cn('km-link', activeMenu === item && 'menu-open')}
                  onMouseEnter={() => showMenu(item)}
                  onMouseLeave={scheduleHide}
                >
                  {item}
                </button>
              ))}
            </div>

            {/* CENTER: Logo (absolutely centered) */}
            <div className="km-nav-logo">
              <Link to="/" onClick={() => setActiveMenu(null)}>
                <img src="/logo.png" alt="Kechmara" style={{ height: 40, width: 'auto' }} />
              </Link>
            </div>

            {/* MOBILE: hamburger */}
            <button
              className="km-icon-btn md:hidden"
              onClick={() => { setMobileMenu(!mobileMenuOpen); setExpandedItem(null) }}
              aria-label="Menu"
            >
              <Icon name={mobileMenuOpen ? 'x' : 'menu'} />
            </button>

            {/* Spacer on mobile */}
            <div className="flex-1 md:hidden" />

            {/* RIGHT: action icons */}
            <div className="flex items-center gap-0 ml-auto">
              <Link to="/shop" className="km-icon-btn hidden md:flex" aria-label="Search">
                <Icon name="search" size={18} />
              </Link>
              <NavIconBtn icon="heart" badge={wishCount} to="/wishlist" label="Wishlist" />
              <NavIconBtn icon="cart"  badge={cartCount} to="/cart"     label="Cart" />
              <span className="hidden md:flex"><UserMenu /></span>
              <ThemeToggle />
            </div>
          </div>
        </nav>

        {/* Mega Menu Panel — no key on outer panel so it doesn't re-mount on switch */}
        <AnimatePresence>
          {activeMenu && MEGA_MENUS[activeMenu] && (
            <MegaMenuPanel
              menuKey={activeMenu}
              onMouseEnter={() => clearTimeout(hideTimer.current)}
              onMouseLeave={scheduleHide}
              onNavigate={() => setActiveMenu(null)}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={closeMobileDrawer}
              className="fixed inset-0 z-50 md:hidden"
              style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
            />

            {/* Drawer panel */}
            <motion.div
              className="km-drawer md:hidden"
              initial={{ x: '105%' }} animate={{ x: 0 }} exit={{ x: '105%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-5">
                <img src="/logo.png" alt="Kechmara" style={{ height: 32, width: 'auto' }} />
                <button className="km-icon-btn" onClick={closeMobileDrawer}>
                  <Icon name="x" />
                </button>
              </div>

              {/* User card */}
              {isAuthenticated && user && (
                <div className="flex items-center gap-3 p-3 rounded-2xl mb-5"
                  style={{ background: 'rgba(232,80,42,0.08)', border: '1px solid rgba(232,80,42,0.15)' }}>
                  <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                    style={{ background: 'linear-gradient(135deg,#E8502A,#F06644)' }}>
                    {user.firstName?.[0]}{user.lastName?.[0]}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm">{user.firstName} {user.lastName}</p>
                    <p className="text-xs truncate" style={{ color: '#F06644' }}>{user.role}</p>
                  </div>
                </div>
              )}

              {/* Nav sections — accordion */}
              <nav className="flex-1">
                {NAV_ITEMS.map((item) => {
                  const isExpanded = expandedItem === item
                  const cols = MEGA_MENUS[item] ?? []
                  return (
                    <div key={item} className="border-b border-surface-border">
                      <button
                        className="km-drawer-link border-b-0"
                        style={{ borderBottom: 'none' }}
                        onClick={() => setExpandedItem(isExpanded ? null : item)}
                      >
                        <span>{item}</span>
                        <motion.span
                          animate={{ rotate: isExpanded ? 90 : 0 }}
                          transition={{ duration: 0.2 }}
                          style={{ marginLeft: 'auto', opacity: 0.45 }}
                        >
                          <Icon name="chevron" size={14} />
                        </motion.span>
                      </button>

                      <AnimatePresence initial={false}>
                        {isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.22, ease: 'easeInOut' }}
                            style={{ overflow: 'hidden' }}
                          >
                            <div className="pb-3 pl-2 pr-1">
                              {cols.map((col) => (
                                <div key={col.title} className="mb-3 last:mb-0">
                                  <p className="text-[10px] font-bold tracking-widest uppercase mb-1.5"
                                    style={{ color: 'var(--text-muted)' }}>
                                    {col.title}
                                  </p>
                                  {col.links.map((link) => (
                                    <span
                                      key={link.label}
                                      className="block py-1.5 text-sm cursor-pointer transition-colors"
                                      style={{ color: 'var(--text-muted)' }}
                                      onMouseEnter={e => (e.currentTarget.style.color = '#E8502A')}
                                      onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}
                                      onClick={() => {
                                        navigate(link.to)
                                        closeMobileDrawer()
                                      }}
                                    >
                                      {link.label}
                                    </span>
                                  ))}
                                </div>
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )
                })}

                <Link to="/orders" className="km-drawer-link" onClick={closeMobileDrawer}>
                  My Orders
                </Link>

                {isAuthenticated && user?.role === 'Admin' && (
                  <Link
                    to="/admin"
                    className="km-drawer-link"
                    onClick={closeMobileDrawer}
                    style={{ color: '#F5C842' }}
                  >
                    Admin Panel
                    <span style={{ marginLeft: 'auto' }}>
                      <Icon name="shield" size={14} />
                    </span>
                  </Link>
                )}
              </nav>

              {/* Drawer footer */}
              <div className="flex flex-col gap-2 pt-4 mt-4 border-t border-surface-border">
                {isAuthenticated ? (
                  <button
                    onClick={handleMobileLogout}
                    className="py-3 px-4 rounded-xl font-semibold text-sm"
                    style={{ background: 'rgba(248,113,113,0.1)', color: '#F87171', border: '1px solid rgba(248,113,113,0.2)' }}
                  >
                    Sign Out
                  </button>
                ) : (
                  <Link
                    to="/auth"
                    onClick={closeMobileDrawer}
                    className="py-3 px-4 rounded-xl font-semibold text-sm text-center text-white"
                    style={{ background: 'linear-gradient(135deg,#E8502A,#F06644)' }}
                  >
                    Sign In
                  </Link>
                )}
                <div className="flex justify-center"><ThemeToggle /></div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
