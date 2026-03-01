import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { PageLayout } from '@/components/layout'
import { ProductCard, ProductFiltersPanel } from '@/components/product'
import { Card, ProductCardSkeleton } from '@/components/ui'
import { useProducts } from '@/hooks/useProducts'
import { useDebounce } from '@/hooks/useDebounce'
import { useQuery } from '@tanstack/react-query'
import { categoriesService } from '@/services/categories.service'
import type { ProductFilters } from '@/types'

const SORT_OPTIONS = [
  { value: 'featured',   label: 'Featured'          },
  { value: 'price-asc',  label: 'Price: Low → High'  },
  { value: 'price-desc', label: 'Price: High → Low'  },
  { value: 'rating',     label: 'Top Rated'           },
  { value: 'newest',     label: 'Newest'              },
]

const GENDER_TABS = [
  { label: 'All',    value: undefined   },
  { label: 'Men',    value: 'Men'       },
  { label: 'Women',  value: 'Women'     },
  { label: 'Unisex', value: 'Unisex'   },
  { label: 'Kids',   value: 'Kids'      },
]

function sortValueToFilters(val: string): Partial<ProductFilters> {
  const map: Record<string, Partial<ProductFilters>> = {
    'featured':   { sortBy: 'createdAt', sortOrder: 'desc' },
    'price-asc':  { sortBy: 'price',     sortOrder: 'asc'  },
    'price-desc': { sortBy: 'price',     sortOrder: 'desc' },
    'rating':     { sortBy: 'rating',    sortOrder: 'desc' },
    'newest':     { sortBy: 'createdAt', sortOrder: 'desc' },
  }
  return map[val] ?? {}
}

export function ShopPage() {
  const [searchParams] = useSearchParams()
  const [search,      setSearch]      = useState('')
  const [sortValue,   setSortValue]   = useState('featured')
  const [filters,     setFilters]     = useState<Partial<ProductFilters>>({ sortBy: 'createdAt', sortOrder: 'desc' })
  const [page,        setPage]        = useState(1)
  const [activeGender, setActiveGender] = useState<string | undefined>(undefined)
  const debouncedSearch = useDebounce(search, 400)

  const { data: categoriesRes } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data } = await categoriesService.getAll()
      return data.data
    },
    staleTime: 1000 * 60 * 10,
  })

  // Sync gender + sort from URL params (?gender=Men&sort=newest)
  useEffect(() => {
    const urlGender = searchParams.get('gender') || undefined
    const urlSort   = searchParams.get('sort')   || undefined
    setActiveGender(urlGender)
    setPage(1)
    if (urlSort === 'newest') {
      setSortValue('newest')
      setFilters(f => ({ ...f, sortBy: 'createdAt', sortOrder: 'desc' }))
    } else if (urlSort === 'rating') {
      setSortValue('rating')
      setFilters(f => ({ ...f, sortBy: 'rating', sortOrder: 'desc' }))
    } else if (!urlSort) {
      // only reset sort when no sort param at all (avoid overwriting on cat-only links)
      setSortValue('featured')
      setFilters(f => ({ ...f, sortBy: 'createdAt', sortOrder: 'desc', categoryId: undefined }))
    }
  }, [searchParams])

  // Resolve ?cat=T-Shirts → real categoryId once categories are loaded
  useEffect(() => {
    const catParam = searchParams.get('cat')
    if (!catParam || !categoriesRes) return
    const found = categoriesRes.find(c =>
      c.name.toLowerCase().includes(catParam.toLowerCase())
    )
    setFilters(f => ({ ...f, categoryId: found?.id ?? undefined }))
  }, [searchParams, categoriesRes])

  const mergedFilters = {
    ...filters,
    search: debouncedSearch,
    gender: activeGender,
  }
  const { data: result, isLoading } = useProducts(mergedFilters, page, 12)

  const handleFilterChange = (f: Partial<ProductFilters>) => {
    setFilters(f)
    setPage(1)
  }

  const handleGenderChange = (gender: string | undefined) => {
    setActiveGender(gender)
    setPage(1)
  }

  return (
    <PageLayout>
      {/* Page header */}
      <div className="mb-6">
        <p style={{ fontSize: '0.65rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.5rem', fontWeight: 600 }}>
          Kechmara Collection
        </p>
        <div className="flex items-end justify-between flex-wrap gap-3">
          <h1 className="font-display text-5xl font-light tracking-tight">Shop</h1>
          <p className="text-content-muted text-sm">
            {result?.totalCount ?? 0} {(result?.totalCount ?? 0) === 1 ? 'piece' : 'pieces'}
          </p>
        </div>
      </div>

      {/* Gender tabs */}
      <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '0' }}>
        {GENDER_TABS.map((tab) => {
          const active = activeGender === tab.value
          return (
            <button
              key={tab.label}
              onClick={() => handleGenderChange(tab.value)}
              style={{
                padding: '0.65rem 1.1rem',
                fontSize: '0.82rem', fontWeight: active ? 600 : 400,
                letterSpacing: '0.02em',
                color: active ? '#E8502A' : 'var(--text-muted)',
                background: 'none', border: 'none', cursor: 'pointer',
                fontFamily: 'inherit',
                borderBottom: active ? '2px solid #E8502A' : '2px solid transparent',
                marginBottom: '-1px',
                transition: 'color 0.2s, border-color 0.2s',
              }}
              onMouseEnter={e => { if (!active) e.currentTarget.style.color = 'var(--text)' }}
              onMouseLeave={e => { if (!active) e.currentTarget.style.color = 'var(--text-muted)' }}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Search + sort bar */}
      <div className="flex gap-3 mb-8 flex-wrap">
        <div className="relative flex-1 min-w-[240px]">
          <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 text-content-muted" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            placeholder="Search pieces…"
            className="input-base pl-10"
          />
        </div>
        <select
          value={sortValue}
          onChange={(e) => { setSortValue(e.target.value); handleFilterChange({ ...filters, ...sortValueToFilters(e.target.value) }) }}
          className="input-base w-auto pr-8"
        >
          {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>

      <div className="flex gap-8 items-start">
        {/* Sidebar filters */}
        <div className="hidden lg:block w-52 flex-shrink-0">
          <Card noHover>
            <ProductFiltersPanel
              filters={filters}
              onChange={handleFilterChange}
              categories={categoriesRes}
            />
          </Card>
        </div>

        {/* Product grid */}
        <div className="flex-1">
          {!isLoading && result?.items.length === 0 && (
            <div className="text-center py-24 text-content-muted">
              <svg className="mx-auto mb-4 opacity-30" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              <p className="text-base">No pieces match your selection.</p>
              <button
                onClick={() => { handleFilterChange({}); handleGenderChange(undefined); setSearch(''); setSortValue('featured') }}
                className="mt-4 text-sm"
                style={{ color: '#E8502A', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}
              >
                Clear all filters →
              </button>
            </div>
          )}

          <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {isLoading
              ? Array(6).fill(null).map((_, i) => <ProductCardSkeleton key={i} />)
              : result?.items.map((p, i) => <ProductCard key={p.id} product={p as never} index={i} />)
            }
          </motion.div>

          {/* Pagination */}
          {result && result.totalPages > 1 && (
            <div className="flex justify-center items-center gap-3 mt-12">
              <button
                disabled={!result.hasPrev}
                onClick={() => setPage(p => p - 1)}
                style={{
                  padding: '0.6rem 1.2rem', fontSize: '0.82rem',
                  background: 'var(--bg-card)', border: '1px solid var(--border)',
                  color: 'var(--text-muted)', cursor: result.hasPrev ? 'pointer' : 'default',
                  opacity: result.hasPrev ? 1 : 0.38, fontFamily: 'inherit',
                  transition: 'border-color 0.2s',
                }}
                onMouseEnter={e => { if (result.hasPrev) e.currentTarget.style.borderColor = 'rgba(232,80,42,0.4)' }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)' }}
              >
                ← Prev
              </button>
              <span className="text-sm text-content-muted">
                {result.page} / {result.totalPages}
              </span>
              <button
                disabled={!result.hasNext}
                onClick={() => setPage(p => p + 1)}
                style={{
                  padding: '0.6rem 1.2rem', fontSize: '0.82rem',
                  background: 'var(--bg-card)', border: '1px solid var(--border)',
                  color: 'var(--text-muted)', cursor: result.hasNext ? 'pointer' : 'default',
                  opacity: result.hasNext ? 1 : 0.38, fontFamily: 'inherit',
                  transition: 'border-color 0.2s',
                }}
                onMouseEnter={e => { if (result.hasNext) e.currentTarget.style.borderColor = 'rgba(232,80,42,0.4)' }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)' }}
              >
                Next →
              </button>
            </div>
          )}
        </div>
      </div>
    </PageLayout>
  )
}
