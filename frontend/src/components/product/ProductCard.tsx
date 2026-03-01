import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import type { ProductSummary } from '@/types'
import { useCartStore } from '@/store/cart.store'
import { useWishlistStore } from '@/store/wishlist.store'
import { useAuthStore } from '@/store/auth.store'
import { getDiscountPercent, formatPrice } from '@/utils'
import { Badge } from '@/components/ui/Badge'
import { Stars } from '@/components/ui/Stars'
import { Button } from '@/components/ui/Button'
import toast from 'react-hot-toast'

interface ProductCardProps {
  product: ProductSummary
  index?: number
}

const BADGE_COLORS: Record<string, string> = {
  'Best Seller': '#8B84FF',
  New:           '#22D3A0',
  Sale:          '#F87171',
  Limited:       '#F5C842',
  Hot:           '#FB923C',
}

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const navigate  = useNavigate()
  const [imgHovered, setImgHovered] = useState(false)
  const [adding, setAdding] = useState(false)
  const { addItem, addGuestItem } = useCartStore()
  const { toggle, isInWishlist } = useWishlistStore()
  const { isAuthenticated } = useAuthStore()
  const inWishlist = isInWishlist(product.id)

  const price    = product.discountPrice ?? product.price
  const original = product.price
  const discount = product.discountPrice ? getDiscountPercent(product.discountPrice, original) : 0
  const stock    = product.inStock ? (product.stock ?? 99) : 0
  const image    = product.image ?? product.mainImageUrl ?? ''

  const handleQuickAdd = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (isAuthenticated) {
      setAdding(true)
      try {
        await addItem(product.id, product.name, 1)
      } finally {
        setAdding(false)
      }
    } else {
      // Guest cart — add locally
      addGuestItem({
        id: `${product.id}-default-${Date.now()}`,
        productId: product.id,
        productName: product.name,
        price: image ? (product.discountPrice ?? product.price) : product.price,
        quantity: 1,
        imageUrl: image,
        inStock: product.inStock,
        subTotal: product.discountPrice ?? product.price,
      })
      toast.success(`${product.name} added to cart`)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.35 }}
      className="glass-card overflow-hidden flex flex-col"
    >
      {/* ── Image ── */}
      <div
        className="relative overflow-hidden cursor-pointer"
        onMouseEnter={() => setImgHovered(true)}
        onMouseLeave={() => setImgHovered(false)}
        onClick={() => navigate(`/product/${product.id}`)}
        style={{ height: 224 }}
      >
        <img
          src={image}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500"
          style={{ transform: imgHovered ? 'scale(1.07)' : 'scale(1)' }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-surface-card/60 via-transparent to-transparent pointer-events-none" />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {product.badge && <Badge color={BADGE_COLORS[product.badge] ?? '#8B84FF'}>{product.badge}</Badge>}
          {discount > 0 && <Badge color="#F87171">-{discount}%</Badge>}
          {!product.inStock && <Badge color="#6B6A80">Out of Stock</Badge>}
        </div>

        {/* Wishlist */}
        <button
          aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
          onClick={(e) => { e.stopPropagation(); toggle(product as never) }}
          className="absolute top-3 right-3 w-9 h-9 rounded-xl bg-black/50 backdrop-blur-sm flex items-center justify-center transition-transform hover:scale-110"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill={inWishlist ? '#F87171' : 'none'} stroke={inWishlist ? '#F87171' : '#9CA3AF'} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
          </svg>
        </button>

        {/* Quick add on hover */}
        {imgHovered && stock > 0 && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="absolute bottom-3 left-3 right-3">
            <Button full size="sm" loading={adding} onClick={handleQuickAdd}
              icon={<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>}
            >Quick Add</Button>
          </motion.div>
        )}
      </div>

      {/* ── Info ── */}
      <div className="p-5 flex flex-col flex-1">
        <p className="text-[11px] text-content-muted uppercase tracking-widest mb-1">{product.categoryName}</p>
        <h3 className="text-sm font-medium mb-2 cursor-pointer hover:text-primary-light transition-colors leading-snug"
          onClick={() => navigate(`/product/${product.id}`)}>
          {product.name}
        </h3>

        <Stars rating={product.rating} reviews={product.reviews ?? 0} />

        <div className="flex items-center justify-between mt-auto pt-3">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-xl font-semibold">{formatPrice(price)}</span>
            {discount > 0 && (
              <span className="text-xs text-content-muted line-through">{formatPrice(original)}</span>
            )}
          </div>
          {stock > 0 && stock <= 5 && (
            <span className="text-xs text-status-warning">Only {stock} left</span>
          )}
        </div>
      </div>
    </motion.div>
  )
}
