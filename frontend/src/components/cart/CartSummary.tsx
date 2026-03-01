import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCartStore } from '@/store/cart.store'
import { useAuthStore } from '@/store/auth.store'
import { formatPrice } from '@/utils'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import toast from 'react-hot-toast'

const SHIPPING_COST = 12

export function CartSummary() {
  const [couponInput, setCouponInput] = useState('')
  const navigate     = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const { getSubtotal, getTotal, couponCode, couponDiscount, applyCoupon, removeCoupon } = useCartStore()

  const subtotal = getSubtotal()
  const discount = subtotal * couponDiscount
  const total    = getTotal(SHIPPING_COST)

  const handleCheckout = () => {
    if (!isAuthenticated) {
      toast.error('Please sign in to checkout')
      navigate('/auth')
      return
    }
    navigate('/checkout')
  }

  return (
    <div className="glass-card no-hover p-7 sticky top-24">
      <h2 className="text-lg font-semibold mb-6">Order Summary</h2>

      {couponCode ? (
        <div className="flex items-center justify-between p-3 rounded-xl bg-status-success/10 border border-status-success/25 mb-5">
          <span className="text-sm text-status-success font-medium">✓ {couponCode} applied</span>
          <button onClick={removeCoupon} className="text-xs text-content-muted hover:text-content">Remove</button>
        </div>
      ) : (
        <div className="flex gap-2 mb-5">
          <Input
            placeholder="Coupon code (e.g. KECHMARA10)"
            value={couponInput}
            onChange={(e) => setCouponInput(e.target.value)}
            wrapperClassName="flex-1"
            onKeyDown={(e) => e.key === 'Enter' && applyCoupon(couponInput)}
          />
          <Button variant="ghost" size="sm" onClick={() => applyCoupon(couponInput)}>Apply</Button>
        </div>
      )}

      <div className="space-y-3 mb-4">
        <Row label="Subtotal" value={formatPrice(subtotal)} />
        {discount > 0 && <Row label={`Discount (${couponDiscount * 100}%)`} value={`-${formatPrice(discount)}`} valueClass="text-status-success" />}
        <Row label="Shipping" value={formatPrice(SHIPPING_COST)} />
      </div>

      <div className="border-t border-surface-border pt-4 flex justify-between items-center mb-6">
        <span className="font-semibold">Total</span>
        <span className="font-display text-3xl font-semibold">{formatPrice(total)}</span>
      </div>

      <Button full size="lg" onClick={handleCheckout}
        icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>}
      >
        Proceed to Checkout
      </Button>

      <p className="mt-4 text-center text-xs text-content-muted flex items-center justify-center gap-1.5">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
        Secure SSL checkout
      </p>
    </div>
  )
}

function Row({ label, value, valueClass = '' }: { label: string; value: string; valueClass?: string }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-content-muted">{label}</span>
      <span className={valueClass || 'text-content'}>{value}</span>
    </div>
  )
}
