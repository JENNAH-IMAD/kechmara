import { motion } from 'framer-motion'
import { useCartStore } from '@/store/cart.store'
import { formatPrice } from '@/utils'
import type { CartItem as CartItemType } from '@/types'

export function CartItem({ item }: { item: CartItemType }) {
  const { updateItem, removeItem } = useCartStore()

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className="glass-card no-hover p-5 flex items-center gap-5"
    >
      <img
        src={item.imageUrl}
        alt={item.productName}
        className="w-20 h-20 object-cover rounded-xl flex-shrink-0"
      />

      <div className="flex-1 min-w-0">
        <h3 className="font-medium text-base leading-tight mb-1 truncate">{item.productName}</h3>
        <p className="text-content-muted text-sm">{formatPrice(item.price)} each</p>
        {!item.inStock && (
          <p className="text-status-error text-xs mt-1">Low stock</p>
        )}
      </div>

      {/* Qty controls */}
      <div className="inline-flex items-center bg-surface-card border border-surface-border rounded-2xl overflow-hidden flex-shrink-0">
        <button
          onClick={() => item.quantity > 1
            ? updateItem(item.id, item.quantity - 1)
            : removeItem(item.id)
          }
          className="w-10 h-10 flex items-center justify-center hover:bg-surface-subtle transition-colors"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
            <line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
        </button>
        <span className="w-10 text-center font-semibold">{item.quantity}</span>
        <button
          onClick={() => updateItem(item.id, item.quantity + 1)}
          className="w-10 h-10 flex items-center justify-center hover:bg-surface-subtle transition-colors"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
        </button>
      </div>

      <div className="text-right flex-shrink-0">
        <p className="font-display text-xl font-semibold">{formatPrice(item.price * item.quantity)}</p>
      </div>

      <button
        onClick={() => removeItem(item.id)}
        className="w-9 h-9 flex items-center justify-center rounded-xl border border-surface-border hover:border-status-error/40 hover:text-status-error transition-all flex-shrink-0"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
          <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
        </svg>
      </button>
    </motion.div>
  )
}
