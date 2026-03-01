import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { PageLayout } from '@/components/layout'
import { Button } from '@/components/ui'
import { productsService } from '@/services/products.service'
import { useCartStore } from '@/store/cart.store'
import { useAuthStore } from '@/store/auth.store'
import { formatPrice } from '@/utils'
import type { ProductDto } from '@/types'
import toast from 'react-hot-toast'

export function ProductPage() {
  const { id }   = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const { addItem, addGuestItem } = useCartStore()

  const [selectedImg, setImg]       = useState(0)
  const [selectedVariant, setVar]   = useState<string | null>(null)
  const [qty, setQty]               = useState(1)
  const [adding, setAdding]         = useState(false)

  const { data: product, isLoading, error } = useQuery<ProductDto>({
    queryKey: ['product', id],
    queryFn: async () => {
      const res = await productsService.getById(id!)
      return res.data.data
    },
    enabled: !!id,
  })

  const handleAddToCart = async () => {
    if (!product) return
    setAdding(true)
    try {
      if (isAuthenticated) {
        await addItem(product.id, product.name, qty, selectedVariant || undefined)
      } else {
        // Guest cart — add locally
        const img = product.mainImageUrl || product.images?.[0]?.imageUrl
        const variant = product.variants?.find(v => v.id === selectedVariant)
        addGuestItem({
          id: `${product.id}-${selectedVariant || 'default'}-${Date.now()}`,
          productId: product.id,
          variantId: selectedVariant || undefined,
          productName: product.name,
          variantInfo: variant ? `${variant.size} / ${variant.color}` : undefined,
          price: product.finalPrice,
          quantity: qty,
          imageUrl: img,
          inStock: product.inStock,
          subTotal: product.finalPrice * qty,
        })
        toast.success(`${product.name} added to cart`)
      }
    } finally {
      setAdding(false)
    }
  }

  if (isLoading) return (
    <PageLayout><div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin"/>
    </div></PageLayout>
  )

  if (error || !product) return (
    <PageLayout><div className="text-center py-16">
      <p className="text-2xl mb-4">Product not found</p>
      <Button onClick={() => navigate('/shop')}>Back to Shop</Button>
    </div></PageLayout>
  )

  const images    = (product.images?.length ?? 0) > 0
    ? product.images
    : [{ imageUrl: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=600', isMain: true, id: '0', sortOrder: 0 }]
  const safeVariants = product.variants ?? []
  const hasDiscount = product.discountPrice && product.discountPrice < product.price
  const discount  = hasDiscount ? Math.round(((product.price - product.discountPrice!) / product.price) * 100) : 0
  const variant   = safeVariants.find(v => v.id === selectedVariant)
  const inStock   = variant ? variant.stockQuantity > 0 : product.inStock
  const maxQty    = variant ? variant.stockQuantity : product.stockQuantity

  return (
    <PageLayout>
      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Images */}
        <div className="space-y-3">
          <div className="rounded-2xl overflow-hidden bg-surface-subtle aspect-square">
            <img src={images[selectedImg]?.imageUrl} alt={product.name} className="w-full h-full object-cover"/>
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <button key={i} onClick={() => setImg(i)}
                  className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 border-2 transition-all"
                  style={{ borderColor: i === selectedImg ? '#E8502A' : 'transparent' }}>
                  <img src={img.imageUrl} alt="" className="w-full h-full object-cover"/>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="space-y-5">
          {product.categoryName && (
            <p className="text-xs text-content-muted uppercase tracking-widest">{product.categoryName}</p>
          )}
          <h1 className="font-display text-3xl font-semibold leading-tight">{product.name}</h1>

          {/* Price */}
          <div className="flex items-baseline gap-3">
            <span className="font-display text-4xl font-semibold">{formatPrice(product.finalPrice)}</span>
            {hasDiscount && (
              <>
                <span className="text-lg text-content-muted line-through">{formatPrice(product.price)}</span>
                <span className="text-sm font-bold text-red-400 bg-red-400/10 px-2 py-0.5 rounded-full">-{discount}%</span>
              </>
            )}
          </div>

          {/* Rating */}
          {product.rating > 0 && (
            <div className="flex items-center gap-2 text-sm">
              <span className="text-yellow-400">{'★'.repeat(Math.round(product.rating))}</span>
              <span className="text-content-muted">{product.rating.toFixed(1)} ({product.reviewCount} reviews)</span>
            </div>
          )}

          <p className="text-content-muted leading-relaxed">{product.description}</p>

          {/* Variants */}
          {product.hasVariants && safeVariants.length > 0 && (
            <div className="space-y-3">
              {/* Sizes */}
              {[...new Set(safeVariants.map(v => v.size))].length > 0 && (
                <div>
                  <p className="text-sm font-medium mb-2">Size</p>
                  <div className="flex flex-wrap gap-2">
                    {[...new Set(safeVariants.map(v => v.size))].map(size => {
                      const v = safeVariants.find(v => v.size === size)
                      const outOfStock = safeVariants.filter(v => v.size === size).every(v => v.stockQuantity === 0)
                      const selected = variant?.size === size
                      return (
                        <button key={size}
                          onClick={() => {
                            const match = safeVariants.find(v => v.size === size)
                            if (match) setVar(match.id)
                          }}
                          disabled={outOfStock}
                          className="px-4 py-2 rounded-xl border text-sm font-medium transition-all disabled:opacity-40 disabled:line-through"
                          style={{ borderColor: selected ? '#E8502A' : 'var(--border)', background: selected ? 'rgba(232,80,42,0.12)' : 'transparent', color: selected ? '#E8502A' : 'inherit' }}>
                          {size}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
              {/* Colors */}
              {variant && (
                <div>
                  <p className="text-sm font-medium mb-2">Color: <span className="font-normal">{variant.color}</span></p>
                  <div className="flex gap-2">
                    {safeVariants.filter(v => v.size === variant.size).map(v => (
                      <button key={v.id} onClick={() => setVar(v.id)}
                        className="w-8 h-8 rounded-full border-2 transition-all"
                        style={{ background: v.colorHex || '#000', borderColor: v.id === selectedVariant ? '#E8502A' : 'transparent' }}
                        title={v.color}/>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Product details */}
          <div className="grid grid-cols-2 gap-2 text-sm">
            {product.brand && <div className="flex justify-between border-b border-surface-border pb-1.5"><span className="text-content-muted">Brand</span><span>{product.brand}</span></div>}
            {product.material && <div className="flex justify-between border-b border-surface-border pb-1.5"><span className="text-content-muted">Material</span><span>{product.material}</span></div>}
            {product.gender && <div className="flex justify-between border-b border-surface-border pb-1.5"><span className="text-content-muted">For</span><span>{product.gender}</span></div>}
            {product.sku && <div className="flex justify-between border-b border-surface-border pb-1.5"><span className="text-content-muted">SKU</span><span className="font-mono text-xs">{product.sku}</span></div>}
          </div>

          {/* Qty + Add to Cart */}
          <div className="flex gap-3">
            <div className="flex items-center border border-surface-border rounded-xl overflow-hidden">
              <button onClick={() => setQty(q => Math.max(1, q - 1))} className="w-10 h-12 hover:bg-surface-subtle transition-colors">-</button>
              <span className="w-10 text-center font-medium">{qty}</span>
              <button onClick={() => setQty(q => Math.min(maxQty || 99, q + 1))} className="w-10 h-12 hover:bg-surface-subtle transition-colors">+</button>
            </div>
            <Button full size="lg" loading={adding} onClick={handleAddToCart} disabled={!inStock}>
              {inStock ? (adding ? 'Adding…' : 'Add to Cart') : 'Out of Stock'}
            </Button>
          </div>

          {inStock && maxQty <= 5 && (
            <p className="text-sm text-orange-400">⚠️ Only {maxQty} left in stock!</p>
          )}

          {/* Stock badge */}
          <div className="inline-flex items-center gap-2 text-sm">
            <div className="w-2 h-2 rounded-full" style={{ background: inStock ? '#22D3A0' : '#F87171' }}/>
            <span className="text-content-muted">{inStock ? 'In Stock' : 'Out of Stock'}</span>
          </div>
        </div>
      </div>

      {/* Reviews */}
      {product.reviews && product.reviews.length > 0 && (
        <div className="max-w-5xl mx-auto mt-12 space-y-4">
          <h2 className="font-display text-2xl font-semibold">Customer Reviews</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {product.reviews.slice(0, 6).map(review => (
              <div key={review.id} className="glass-card p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-sm">{review.reviewerName}</span>
                  <span className="text-yellow-400 text-sm">{'★'.repeat(review.rating)}</span>
                </div>
                {review.comment && <p className="text-sm text-content-muted">{review.comment}</p>}
                <p className="text-xs text-content-muted mt-2">{new Date(review.createdAt).toLocaleDateString()}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </PageLayout>
  )
}
