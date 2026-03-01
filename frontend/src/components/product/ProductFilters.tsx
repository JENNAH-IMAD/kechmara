import type { ReactNode } from 'react'
import type { ProductFilters, Category } from '@/types'

const PRICE_RANGES = [
  { label: '0 – 500 MAD',   min: 0,    max: 500  },
  { label: '500 – 1 500 MAD', min: 500,  max: 1500 },
  { label: '1 500 – 3 500 MAD', min: 1500, max: 3500 },
  { label: '3 500 MAD +',    min: 3500, max: 99999 },
]

const MATERIALS = ['Cotton', 'Linen', 'Wool', 'Cashmere', 'Silk', 'Leather', 'Polyester', 'Denim']

interface FiltersProps {
  filters: Partial<ProductFilters>
  onChange: (f: Partial<ProductFilters>) => void
  categories?: Category[]
}

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h4 style={{
      fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.12em',
      textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.75rem',
    }}>
      {children}
    </h4>
  )
}

export function ProductFiltersPanel({ filters, onChange, categories }: FiltersProps) {
  const selectedCatId = filters.categoryId ?? ''

  const clearAll = () => onChange({ sortBy: filters.sortBy, sortOrder: filters.sortOrder })

  return (
    <aside style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <p style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
          Filters
        </p>
        <button
          onClick={clearAll}
          style={{ fontSize: '0.72rem', color: '#E8502A', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}
        >
          Clear all
        </button>
      </div>

      {/* Category */}
      <div>
        <SectionTitle>Category</SectionTitle>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
          <button
            onClick={() => onChange({ ...filters, categoryId: undefined })}
            style={{
              textAlign: 'left', padding: '0.4rem 0.65rem', fontSize: '0.84rem',
              fontWeight: !selectedCatId ? 600 : 400,
              color: !selectedCatId ? '#E8502A' : 'var(--text-muted)',
              background: !selectedCatId ? 'rgba(232,80,42,0.08)' : 'transparent',
              border: 'none', cursor: 'pointer', fontFamily: 'inherit',
              borderRadius: 6, transition: 'all 0.15s',
            }}
          >
            All Categories
          </button>
          {(categories ?? []).map((c) => (
            <button
              key={c.id}
              onClick={() => onChange({ ...filters, categoryId: c.id })}
              style={{
                textAlign: 'left', padding: '0.4rem 0.65rem', fontSize: '0.84rem',
                fontWeight: selectedCatId === c.id ? 600 : 400,
                color: selectedCatId === c.id ? '#E8502A' : 'var(--text-muted)',
                background: selectedCatId === c.id ? 'rgba(232,80,42,0.08)' : 'transparent',
                border: 'none', cursor: 'pointer', fontFamily: 'inherit',
                borderRadius: 6, transition: 'all 0.15s',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              }}
            >
              <span>{c.name}</span>
              <span style={{ fontSize: '0.72rem', opacity: 0.55 }}>{c.productCount}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <SectionTitle>Price Range</SectionTitle>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
          {PRICE_RANGES.map(({ label, min, max }) => {
            const active = filters.minPrice === min && filters.maxPrice === max
            return (
              <button
                key={label}
                onClick={() => onChange({ ...filters, minPrice: min, maxPrice: max })}
                style={{
                  textAlign: 'left', padding: '0.4rem 0.65rem', fontSize: '0.82rem',
                  fontWeight: active ? 600 : 400,
                  color: active ? '#E8502A' : 'var(--text-muted)',
                  background: active ? 'rgba(232,80,42,0.08)' : 'transparent',
                  border: `1px solid ${active ? 'rgba(232,80,42,0.3)' : 'transparent'}`,
                  cursor: 'pointer', fontFamily: 'inherit', borderRadius: 6,
                  transition: 'all 0.15s',
                }}
              >
                {label}
              </button>
            )
          })}
          {(filters.minPrice !== undefined || filters.maxPrice !== undefined) && (
            <button
              onClick={() => onChange({ ...filters, minPrice: undefined, maxPrice: undefined })}
              style={{ textAlign: 'left', fontSize: '0.72rem', color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer', padding: '0.2rem 0.65rem', fontFamily: 'inherit' }}
            >
              Clear price ×
            </button>
          )}
        </div>
      </div>

      {/* Material */}
      <div>
        <SectionTitle>Material</SectionTitle>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
          {MATERIALS.map((mat) => {
            const active = filters.material === mat
            return (
              <button
                key={mat}
                onClick={() => onChange({ ...filters, material: active ? undefined : mat })}
                style={{
                  padding: '0.3rem 0.7rem', fontSize: '0.76rem',
                  color: active ? '#E8502A' : 'var(--text-muted)',
                  background: active ? 'rgba(232,80,42,0.08)' : 'var(--bg-secondary)',
                  border: `1px solid ${active ? 'rgba(232,80,42,0.4)' : 'var(--border)'}`,
                  cursor: 'pointer', fontFamily: 'inherit', borderRadius: 4,
                  transition: 'all 0.15s',
                }}
              >
                {mat}
              </button>
            )
          })}
        </div>
      </div>

      {/* In Stock */}
      <div>
        <SectionTitle>Availability</SectionTitle>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}>
          <div
            onClick={() => onChange({ ...filters, inStock: !filters.inStock })}
            style={{
              width: 36, height: 20, borderRadius: 99, position: 'relative', flexShrink: 0,
              background: filters.inStock ? '#E8502A' : 'var(--bg-subtle)',
              transition: 'background 0.2s', cursor: 'pointer',
            }}
          >
            <div style={{
              position: 'absolute', top: 2, width: 16, height: 16,
              borderRadius: '50%', background: '#fff',
              left: filters.inStock ? 18 : 2,
              transition: 'left 0.2s',
            }} />
          </div>
          <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>In Stock Only</span>
        </label>
      </div>
    </aside>
  )
}
