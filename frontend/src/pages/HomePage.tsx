import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { PageLayout } from '@/components/layout'
import { ProductCard } from '@/components/product'
import { ProductCardSkeleton } from '@/components/ui'
import { useProducts } from '@/hooks/useProducts'
import { categoriesService } from '@/services/categories.service'
import type { ProductSummary } from '@/types'

// ─── Hero ─────────────────────────────────────────────────────────────────────
const HERO_IMAGES = [
  'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=1920&q=80',
  'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=1920&q=80',
  'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1920&q=80',
]

function Hero() {
  const navigate = useNavigate()
  const [imgIdx, setImgIdx] = useState(0)

  return (
    <section style={{ position: 'relative', height: '100vh', minHeight: 600, overflow: 'hidden' }}>
      {/* Background image */}
      <motion.img
        key={imgIdx}
        src={HERO_IMAGES[imgIdx]}
        alt="Kechmara Collection"
        initial={{ opacity: 0, scale: 1.04 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.2, ease: 'easeOut' }}
        style={{
          position: 'absolute', inset: 0, width: '100%', height: '100%',
          objectFit: 'cover', objectPosition: 'center top',
        }}
      />

      {/* Dark overlay */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'linear-gradient(to bottom, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0.55) 60%, rgba(0,0,0,0.72) 100%)',
      }} />

      {/* Content */}
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'flex-end',
        paddingBottom: '12vh', paddingLeft: '1.5rem', paddingRight: '1.5rem',
        textAlign: 'center',
      }}>
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.3, ease: 'easeOut' }}
        >
          {/* Season badge */}
          <p style={{
            fontSize: '0.7rem', letterSpacing: '0.18em', textTransform: 'uppercase',
            color: 'rgba(255,255,255,0.7)', marginBottom: '1.25rem', fontWeight: 500,
          }}>
            Spring · Summer 2026
          </p>

          {/* Main headline */}
          <h1 className="font-display" style={{
            fontSize: 'clamp(52px, 8vw, 110px)', fontWeight: 300,
            lineHeight: 0.95, letterSpacing: '-0.02em',
            color: '#fff', marginBottom: '1.5rem',
          }}>
            KECHMARA
          </h1>

          <p style={{
            fontSize: 'clamp(0.85rem, 1.5vw, 1rem)', color: 'rgba(255,255,255,0.72)',
            maxWidth: 480, margin: '0 auto 2.5rem', lineHeight: 1.7, letterSpacing: '0.02em',
          }}>
            Une vision du vêtement contemporain — élégance sans compromis.
          </p>

          {/* CTAs */}
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              onClick={() => navigate('/shop')}
              style={{
                padding: '0.85rem 2.5rem', fontSize: '0.8rem', fontWeight: 600,
                letterSpacing: '0.1em', textTransform: 'uppercase',
                background: '#fff', color: '#18120E',
                border: 'none', cursor: 'pointer', fontFamily: 'inherit',
                transition: 'opacity 0.2s',
              }}
              onMouseEnter={e => (e.currentTarget.style.opacity = '0.88')}
              onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
            >
              Shop Now
            </button>
            <button
              onClick={() => navigate('/shop')}
              style={{
                padding: '0.85rem 2.5rem', fontSize: '0.8rem', fontWeight: 600,
                letterSpacing: '0.1em', textTransform: 'uppercase',
                background: 'transparent', color: '#fff',
                border: '1px solid rgba(255,255,255,0.6)', cursor: 'pointer',
                fontFamily: 'inherit', transition: 'border-color 0.2s, background 0.2s',
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = '#fff'; e.currentTarget.style.background = 'rgba(255,255,255,0.08)' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.6)'; e.currentTarget.style.background = 'transparent' }}
            >
              Explore Collection
            </button>
          </div>
        </motion.div>

        {/* Slide indicators */}
        <div style={{ position: 'absolute', bottom: '4vh', display: 'flex', gap: '0.5rem' }}>
          {HERO_IMAGES.map((_, i) => (
            <button
              key={i}
              onClick={() => setImgIdx(i)}
              style={{
                width: i === imgIdx ? 28 : 8, height: 2,
                background: i === imgIdx ? '#E8502A' : 'rgba(255,255,255,0.4)',
                border: 'none', cursor: 'pointer', padding: 0,
                transition: 'width 0.3s, background 0.3s',
              }}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── New Arrivals ──────────────────────────────────────────────────────────────
function NewArrivals({ products, loading }: { products: ProductSummary[]; loading: boolean }) {
  const navigate = useNavigate()
  const display = products.slice(0, 4)

  return (
    <section style={{ padding: '6rem 0 5rem' }}>
      <div style={{ maxWidth: 1440, margin: '0 auto', padding: '0 2rem' }}>
        {/* Section header */}
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '2.5rem' }}>
          <div>
            <p style={{
              fontSize: '0.65rem', letterSpacing: '0.14em', textTransform: 'uppercase',
              color: 'var(--text-muted)', marginBottom: '0.6rem', fontWeight: 600,
            }}>
              Spring · Summer 2026
            </p>
            <h2 className="font-display" style={{
              fontSize: 'clamp(32px, 4vw, 52px)', fontWeight: 300,
              letterSpacing: '-0.01em', lineHeight: 1,
            }}>
              New Arrivals
            </h2>
          </div>
          <button
            onClick={() => navigate('/shop')}
            style={{
              fontSize: '0.8rem', fontWeight: 500, letterSpacing: '0.06em',
              color: 'var(--text-muted)', background: 'none', border: 'none',
              cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem',
              fontFamily: 'inherit', transition: 'color 0.2s',
            }}
            onMouseEnter={e => (e.currentTarget.style.color = '#E8502A')}
            onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}
          >
            View All
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
              <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
            </svg>
          </button>
        </div>

        {/* Product grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
          gap: '1.5rem',
        }}>
          {loading
            ? Array(4).fill(null).map((_, i) => <ProductCardSkeleton key={i} />)
            : display.map((p, i) => <ProductCard key={p.id} product={p as never} index={i} />)
          }
        </div>
      </div>
    </section>
  )
}

// ─── Editorial Split (Men / Women) ────────────────────────────────────────────
function EditorialSplit() {
  const navigate = useNavigate()

  const panels = [
    {
      label: 'Pour Homme',
      sub: 'Men\'s Collection',
      img: 'https://images.unsplash.com/photo-1617137968427-85924c800a22?w=900&q=80',
    },
    {
      label: 'Pour Femme',
      sub: 'Women\'s Collection',
      img: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=900&q=80',
    },
  ]

  return (
    <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', minHeight: 560 }}>
      {panels.map((panel, i) => (
        <motion.div
          key={panel.label}
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: i * 0.15 }}
          style={{ position: 'relative', overflow: 'hidden', cursor: 'pointer' }}
          onClick={() => navigate('/shop')}
        >
          <img
            src={panel.img}
            alt={panel.label}
            style={{
              width: '100%', height: '100%', minHeight: 480,
              objectFit: 'cover', objectPosition: 'center top',
              transition: 'transform 0.8s ease',
              display: 'block',
            }}
            onMouseEnter={e => ((e.currentTarget as HTMLImageElement).style.transform = 'scale(1.04)')}
            onMouseLeave={e => ((e.currentTarget as HTMLImageElement).style.transform = 'scale(1)')}
          />
          {/* Gradient overlay */}
          <div style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(to top, rgba(0,0,0,0.65) 0%, transparent 55%)',
          }} />
          {/* Text */}
          <div style={{ position: 'absolute', bottom: '2.5rem', left: '2rem' }}>
            <p style={{ fontSize: '0.65rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.7)', marginBottom: '0.4rem' }}>
              {panel.sub}
            </p>
            <h3 className="font-display" style={{ fontSize: 'clamp(28px, 3.5vw, 44px)', fontWeight: 300, color: '#fff', lineHeight: 1 }}>
              {panel.label}
            </h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '1rem', color: '#fff', fontSize: '0.8rem', letterSpacing: '0.08em' }}>
              <span>Discover</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
                <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
              </svg>
            </div>
          </div>
        </motion.div>
      ))}
    </section>
  )
}

// ─── Categories Strip ──────────────────────────────────────────────────────────
function CategoriesStrip() {
  const navigate = useNavigate()
  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data } = await categoriesService.getAll()
      return data.data
    },
    staleTime: 1000 * 60 * 10,
  })

  const items = (categories ?? []).slice(0, 6)
  if (!items.length) return null

  return (
    <section style={{ padding: '4rem 0', borderTop: '1px solid var(--border)' }}>
      <div style={{ maxWidth: 1440, margin: '0 auto', padding: '0 2rem' }}>
        <p style={{
          fontSize: '0.65rem', letterSpacing: '0.14em', textTransform: 'uppercase',
          color: 'var(--text-muted)', marginBottom: '2rem', fontWeight: 600,
        }}>
          Shop by Category
        </p>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          {items.map((cat) => (
            <button
              key={cat.id}
              onClick={() => navigate('/shop')}
              style={{
                padding: '0.6rem 1.4rem', fontSize: '0.82rem', fontWeight: 500,
                background: 'var(--bg-card)', color: 'var(--text-muted)',
                border: '1px solid var(--border)', cursor: 'pointer',
                fontFamily: 'inherit', borderRadius: 4,
                transition: 'color 0.2s, border-color 0.2s, background 0.2s',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.color = '#E8502A'
                e.currentTarget.style.borderColor = 'rgba(232,80,42,0.4)'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.color = 'var(--text-muted)'
                e.currentTarget.style.borderColor = 'var(--border)'
              }}
            >
              {cat.name}
              <span style={{ marginLeft: '0.5rem', opacity: 0.5, fontSize: '0.75rem' }}>
                {cat.productCount}
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── Featured Products ─────────────────────────────────────────────────────────
function FeaturedProducts({ products, loading }: { products: ProductSummary[]; loading: boolean }) {
  const navigate = useNavigate()

  return (
    <section style={{ padding: '6rem 0 5rem', background: 'var(--bg-secondary)' }}>
      <div style={{ maxWidth: 1440, margin: '0 auto', padding: '0 2rem' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '2.5rem' }}>
          <div>
            <p style={{
              fontSize: '0.65rem', letterSpacing: '0.14em', textTransform: 'uppercase',
              color: '#E8502A', marginBottom: '0.6rem', fontWeight: 600,
            }}>
              Curated
            </p>
            <h2 className="font-display" style={{
              fontSize: 'clamp(32px, 4vw, 52px)', fontWeight: 300, letterSpacing: '-0.01em', lineHeight: 1,
            }}>
              Featured Pieces
            </h2>
          </div>
          <button
            onClick={() => navigate('/shop')}
            style={{
              fontSize: '0.8rem', fontWeight: 500, letterSpacing: '0.06em',
              color: 'var(--text-muted)', background: 'none', border: 'none',
              cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem',
              fontFamily: 'inherit', transition: 'color 0.2s',
            }}
            onMouseEnter={e => (e.currentTarget.style.color = '#E8502A')}
            onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}
          >
            Shop All
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
              <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
            </svg>
          </button>
        </div>

        {/* Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
          gap: '1.5rem',
        }}>
          {loading
            ? Array(4).fill(null).map((_, i) => <ProductCardSkeleton key={i} />)
            : products.slice(0, 4).map((p, i) => <ProductCard key={p.id} product={p as never} index={i} />)
          }
        </div>
      </div>
    </section>
  )
}

// ─── Promo Banner ──────────────────────────────────────────────────────────────
function PromoBanner() {
  const navigate = useNavigate()
  return (
    <section style={{ position: 'relative', overflow: 'hidden' }}>
      <img
        src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1920&q=80"
        alt="Kechmara"
        style={{ width: '100%', height: 400, objectFit: 'cover', objectPosition: 'center', display: 'block' }}
      />
      <div style={{
        position: 'absolute', inset: 0,
        background: 'rgba(0,0,0,0.52)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column',
        textAlign: 'center', padding: '0 1.5rem',
      }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <p style={{ fontSize: '0.65rem', letterSpacing: '0.18em', textTransform: 'uppercase', color: '#E8502A', marginBottom: '1rem', fontWeight: 600 }}>
            Exclusive Offer
          </p>
          <h2 className="font-display" style={{ fontSize: 'clamp(32px, 5vw, 64px)', fontWeight: 300, color: '#fff', marginBottom: '0.5rem', lineHeight: 1 }}>
            30% Off Your First Order
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.7)', marginBottom: '2rem', fontSize: '0.9rem' }}>
            Use code <span style={{ color: '#E8502A', fontWeight: 600, fontFamily: 'monospace' }}>WELCOME30</span> at checkout
          </p>
          <button
            onClick={() => navigate('/shop')}
            style={{
              padding: '0.85rem 2.5rem', fontSize: '0.8rem', fontWeight: 600,
              letterSpacing: '0.1em', textTransform: 'uppercase',
              background: '#E8502A', color: '#fff',
              border: 'none', cursor: 'pointer', fontFamily: 'inherit',
              transition: 'background 0.2s',
            }}
            onMouseEnter={e => (e.currentTarget.style.background = '#C43E1C')}
            onMouseLeave={e => (e.currentTarget.style.background = '#E8502A')}
          >
            Shop the Sale
          </button>
        </motion.div>
      </div>
    </section>
  )
}

// ─── Newsletter ────────────────────────────────────────────────────────────────
function Newsletter() {
  return (
    <section style={{ padding: '6rem 2rem', textAlign: 'center' }}>
      <div style={{ maxWidth: 560, margin: '0 auto' }}>
        <p style={{
          fontSize: '0.65rem', letterSpacing: '0.14em', textTransform: 'uppercase',
          color: 'var(--text-muted)', marginBottom: '1rem', fontWeight: 600,
        }}>
          Stay Connected
        </p>
        <h2 className="font-display" style={{
          fontSize: 'clamp(28px, 4vw, 46px)', fontWeight: 300,
          letterSpacing: '-0.01em', marginBottom: '0.75rem', lineHeight: 1,
        }}>
          Join the Kechmara World
        </h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', fontSize: '0.9rem', lineHeight: 1.7 }}>
          Accès prioritaire aux nouvelles collections, offres exclusives et contenus éditoriaux.
        </p>
        <div style={{ display: 'flex', gap: '0', maxWidth: 420, margin: '0 auto' }}>
          <input
            placeholder="your@email.com"
            style={{
              flex: 1, padding: '0.85rem 1.25rem', fontSize: '0.875rem',
              background: 'var(--bg-card)', border: '1px solid var(--border)',
              borderRight: 'none', color: 'var(--text)', fontFamily: 'inherit',
              outline: 'none',
            }}
          />
          <button
            style={{
              padding: '0.85rem 1.5rem', fontSize: '0.78rem', fontWeight: 600,
              letterSpacing: '0.08em', textTransform: 'uppercase',
              background: '#E8502A', color: '#fff',
              border: 'none', cursor: 'pointer', fontFamily: 'inherit', flexShrink: 0,
              transition: 'background 0.2s',
            }}
            onMouseEnter={e => (e.currentTarget.style.background = '#C43E1C')}
            onMouseLeave={e => (e.currentTarget.style.background = '#E8502A')}
          >
            Subscribe
          </button>
        </div>
        <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '1rem' }}>
          Unsubscribe at any time. No spam.
        </p>
      </div>
    </section>
  )
}

// ─── Page ──────────────────────────────────────────────────────────────────────
export function HomePage() {
  const { data: result, isLoading } = useProducts({ isFeatured: true }, 1, 8)
  const products = result?.items ?? []

  return (
    <PageLayout noPadding fullWidth>
      <Hero />
      <NewArrivals products={products} loading={isLoading} />
      <EditorialSplit />
      <CategoriesStrip />
      <FeaturedProducts products={products.slice(4, 8)} loading={isLoading} />
      <PromoBanner />
      <Newsletter />
    </PageLayout>
  )
}
