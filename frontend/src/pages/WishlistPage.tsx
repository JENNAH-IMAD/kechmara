import { useNavigate } from 'react-router-dom'
import { PageLayout } from '@/components/layout'
import { ProductCard } from '@/components/product'
import { Button, Badge } from '@/components/ui'
import { useWishlistStore } from '@/store/wishlist.store'

export function WishlistPage() {
  const navigate = useNavigate()
  const { items, clear } = useWishlistStore()

  return (
    <PageLayout>
      <div className="flex items-center justify-between mb-10">
        <div>
          <h1 className="font-display text-5xl font-light tracking-tight mb-2">Wishlist</h1>
          <Badge color="#F87171">{items.length} saved items</Badge>
        </div>
        {items.length > 0 && (
          <Button variant="ghost" size="sm" onClick={clear}>Clear All</Button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-32 text-center">
          <svg className="mb-6 opacity-20" width="72" height="72" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
          </svg>
          <h2 className="font-display text-4xl font-light mb-3 tracking-tight">Your wishlist is empty</h2>
          <p className="text-content-muted mb-8">Save items you love to revisit later.</p>
          <Button size="lg" onClick={() => navigate('/shop')}>Discover Products</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {items.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
        </div>
      )}
    </PageLayout>
  )
}
