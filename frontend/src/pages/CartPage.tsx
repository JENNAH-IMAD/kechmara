import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { PageLayout } from '@/components/layout'
import { useCartStore } from '@/store/cart.store'
import { useAuthStore } from '@/store/auth.store'
import { formatPrice } from '@/utils'
import toast from 'react-hot-toast'

export function CartPage() {
  const navigate         = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const {
    serverCart, guestItems, getItems, getSubtotal, couponCode, applyCoupon,
    updateItem, removeItem, updateGuestItem, removeGuestItem,
    fetchCart, isLoading,
  } = useCartStore()

  const items     = getItems()
  const subtotal  = getSubtotal()
  const shipping  = 12
  const total     = subtotal + shipping

  useEffect(() => {
    if (isAuthenticated) fetchCart()
  }, [isAuthenticated])

  const handleUpdate = async (id: string, qty: number) => {
    if (isAuthenticated) {
      if (qty <= 0) await removeItem(id)
      else await updateItem(id, qty)
    } else {
      if (qty <= 0) removeGuestItem(id)
      else updateGuestItem(id, qty)
    }
  }

  const handleRemove = async (id: string) => {
    if (isAuthenticated) await removeItem(id)
    else removeGuestItem(id)
    toast.success('Removed from cart')
  }

  if (isLoading) return (
    <PageLayout><div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin"/>
    </div></PageLayout>
  )

  if (items.length === 0) return (
    <PageLayout>
      <div className="max-w-md mx-auto text-center py-16">
        <div className="text-6xl mb-6">🛒</div>
        <h2 className="font-display text-3xl font-semibold mb-3">Your cart is empty</h2>
        <p className="text-content-muted mb-8">Discover our clothing collection</p>
        <Link to="/shop" className="inline-block px-8 py-3 rounded-xl font-semibold text-white"
          style={{ background: 'linear-gradient(135deg,#E8502A,#F06644)' }}>
          Start Shopping
        </Link>
      </div>
    </PageLayout>
  )

  return (
    <PageLayout>
      <h1 className="font-display text-3xl font-semibold mb-8">
        Shopping Cart <span className="text-content-muted text-xl font-normal">({items.length} items)</span>
      </h1>

      {!isAuthenticated && (
        <div className="mb-5 p-4 rounded-2xl text-sm" style={{ background: 'rgba(108,99,255,0.1)', border: '1px solid rgba(108,99,255,0.2)', color: '#8B84FF' }}>
          You're shopping as a guest. <Link to="/auth" className="font-semibold underline">Sign in</Link> to save your cart or continue to checkout without an account.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Items */}
        <div className="lg:col-span-2 space-y-3">
          {items.map(item => (
            <div key={item.id} className="glass-card p-4 flex gap-4">
              <div className="w-20 h-20 rounded-xl overflow-hidden bg-surface-subtle flex-shrink-0">
                {item.imageUrl && <img src={item.imageUrl} alt={item.productName} className="w-full h-full object-cover"/>}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold">{item.productName}</p>
                    {item.variantInfo && <p className="text-xs text-content-muted mt-0.5">{item.variantInfo}</p>}
                    {!item.inStock && <span className="text-xs text-red-400">Out of stock</span>}
                  </div>
                  <button onClick={() => handleRemove(item.id)} className="text-content-muted hover:text-red-400 transition-colors text-xl leading-none flex-shrink-0">×</button>
                </div>
                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center gap-2 border border-surface-border rounded-xl overflow-hidden">
                    <button onClick={() => handleUpdate(item.id, item.quantity - 1)}
                      className="w-8 h-8 flex items-center justify-center hover:bg-surface-subtle transition-colors">-</button>
                    <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                    <button onClick={() => handleUpdate(item.id, item.quantity + 1)}
                      className="w-8 h-8 flex items-center justify-center hover:bg-surface-subtle transition-colors">+</button>
                  </div>
                  <span className="font-display text-lg font-semibold">{formatPrice(item.subTotal)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="glass-card p-5 h-fit sticky top-24">
          <h3 className="font-semibold mb-4">Order Summary</h3>
          
          {/* Coupon */}
          <div className="flex gap-2 mb-4">
            <input placeholder="Coupon code" defaultValue={couponCode || ''}
              id="coupon-input" className="input-base flex-1 text-sm"/>
            <button onClick={() => {
              const val = (document.getElementById('coupon-input') as HTMLInputElement).value.trim()
              if (val) { applyCoupon(val.toUpperCase()); toast.success('Coupon applied!') }
            }} className="px-3 py-2 rounded-xl border border-surface-border text-sm hover:bg-surface-subtle transition-colors">
              Apply
            </button>
          </div>
          {couponCode && <p className="text-xs text-green-400 mb-3">✓ Coupon <strong>{couponCode}</strong> applied</p>}

          <div className="space-y-2 text-sm mb-4">
            <div className="flex justify-between text-content-muted"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
            <div className="flex justify-between text-content-muted"><span>Shipping</span><span>{formatPrice(shipping)}</span></div>
            <div className="flex justify-between font-display text-lg font-semibold border-t border-surface-border pt-3 mt-3">
              <span>Total</span><span>{formatPrice(total)}</span>
            </div>
          </div>

          <button onClick={() => navigate('/checkout')} className="w-full py-3 rounded-xl font-semibold text-white mb-3"
            style={{ background: 'linear-gradient(135deg,#E8502A,#F06644)' }}>
            Proceed to Checkout →
          </button>
          <Link to="/shop" className="block text-center text-sm text-content-muted hover:text-primary transition-colors">
            ← Continue Shopping
          </Link>
        </div>
      </div>
    </PageLayout>
  )
}
