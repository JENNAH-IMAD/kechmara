import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageLayout } from '@/components/layout'
import { useCartStore } from '@/store/cart.store'
import { useAuthStore } from '@/store/auth.store'
import { ordersService } from '@/services/orders.service'
import { formatPrice } from '@/utils'
import type { CreateOrderRequest, CreateGuestOrderRequest } from '@/types'
import toast from 'react-hot-toast'

type Step = 1 | 2 | 3 | 4

const SHIPPING_OPTIONS = [
  { id: 'standard', label: 'Standard Delivery', duration: '3-5 business days', cost: 12 },
  { id: 'express',  label: 'Express Delivery',  duration: '1-2 business days', cost: 25 },
  { id: 'overnight',label: 'Overnight Delivery', duration: 'Next day',         cost: 50 },
]

function StepDot({ step, current, label }: { step: number; current: number; label: string }) {
  const done   = current > step
  const active = current === step
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all"
        style={{
          background: done ? '#22D3A0' : active ? 'linear-gradient(135deg,#E8502A,#F06644)' : 'var(--surface-subtle)',
          color: done || active ? '#fff' : 'var(--text-muted)',
        }}>
        {done ? '✓' : step}
      </div>
      <span className="text-[11px] text-content-muted hidden sm:block">{label}</span>
    </div>
  )
}

export function CheckoutPage() {
  const navigate   = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const { getItems, getSubtotal, couponCode, clearCart } = useCartStore()
  const items      = getItems()
  const subtotal   = getSubtotal()

  const [step, setStep] = useState<Step>(1)
  const [loading, setLoading] = useState(false)

  // Shipping form
  const [shipping, setShipping] = useState({
    firstName: '', lastName: '', email: '', phone: '',
    address: '', city: '', zip: '', country: 'Morocco',
  })
  const [delivery, setDelivery] = useState('standard')
  const [payment, setPayment]   = useState('CashOnDelivery')
  const [notes, setNotes]       = useState('')

  const deliveryOption = SHIPPING_OPTIONS.find(s => s.id === delivery)!
  const shippingCost   = deliveryOption.cost
  const shippingAddr   = `${shipping.address}, ${shipping.city}, ${shipping.zip}, ${shipping.country}`
  const total          = subtotal + shippingCost

  const setS = (k: string, v: string) => setShipping(s => ({ ...s, [k]: v }))

  // Validate step 1
  const validateShipping = () => {
    if (!shipping.firstName || !shipping.lastName) { toast.error('Name required'); return false }
    if (!shipping.email || !shipping.email.includes('@')) { toast.error('Valid email required'); return false }
    if (!shipping.address || !shipping.city) { toast.error('Full address required'); return false }
    return true
  }

  const placeOrder = async () => {
    setLoading(true)
    try {
      if (isAuthenticated) {
        // Authenticated order (cart is server-side)
        const req: CreateOrderRequest = {
          shippingAddress: shippingAddr,
          paymentMethod: payment,
          couponCode: couponCode || undefined,
          notes: notes || undefined,
          shippingCost,
        }
        const res = await ordersService.create(req)
        const order = res.data.data
        await clearCart()
        toast.success('Order placed! 🎉')
        navigate(`/orders`)
      } else {
        // Guest order — send items directly
        const req: CreateGuestOrderRequest = {
          guestEmail:     shipping.email,
          guestFirstName: shipping.firstName,
          guestLastName:  shipping.lastName,
          guestPhone:     shipping.phone || undefined,
          shippingAddress: shippingAddr,
          paymentMethod:  payment,
          couponCode:     couponCode || undefined,
          notes:          notes || undefined,
          shippingCost,
          items: items.map(item => ({
            productId: item.productId,
            variantId: item.variantId || undefined,
            quantity:  item.quantity,
          })),
        }
        const res  = await ordersService.createGuest(req)
        const order = res.data.data
        await clearCart()
        toast.success('Order placed! Check your email for confirmation 🎉')
        // Redirect to guest order tracking
        navigate(`/track-order?id=${order.id}&email=${encodeURIComponent(shipping.email)}`)
      }
    } catch (e: any) {
      toast.error(e.response?.data?.message || 'Failed to place order')
    } finally {
      setLoading(false)
    }
  }

  if (items.length === 0) {
    navigate('/cart')
    return null
  }

  return (
    <PageLayout>
      <div className="max-w-4xl mx-auto">
        <h1 className="font-display text-3xl font-semibold mb-8">Checkout</h1>

        {/* Steps */}
        <div className="flex items-center justify-center gap-4 mb-8">
          {(['Shipping','Delivery','Payment','Review'] as const).map((label, i) => (
            <div key={label} className="flex items-center gap-2">
              <StepDot step={i+1} current={step} label={label}/>
              {i < 3 && <div className="w-8 sm:w-16 h-px" style={{ background: step > i+1 ? '#22D3A0' : 'var(--border)' }}/>}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left — Steps */}
          <div className="lg:col-span-2 space-y-4">
            {/* Step 1: Shipping */}
            {step === 1 && (
              <div className="glass-card p-6 space-y-4">
                <h2 className="font-semibold text-lg">Shipping Information</h2>
                {!isAuthenticated && (
                  <div className="p-3 rounded-xl text-sm" style={{ background: 'rgba(108,99,255,0.1)', border: '1px solid rgba(108,99,255,0.2)', color: '#8B84FF' }}>
                    Ordering as guest — no account needed!
                    <a href="/auth" className="ml-2 underline font-medium">Sign in</a> for order tracking.
                  </div>
                )}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-content-muted block mb-1">First Name *</label>
                    <input value={shipping.firstName} onChange={e => setS('firstName', e.target.value)} className="input-base w-full"/>
                  </div>
                  <div>
                    <label className="text-xs text-content-muted block mb-1">Last Name *</label>
                    <input value={shipping.lastName} onChange={e => setS('lastName', e.target.value)} className="input-base w-full"/>
                  </div>
                  <div>
                    <label className="text-xs text-content-muted block mb-1">Email *</label>
                    <input type="email" value={shipping.email} onChange={e => setS('email', e.target.value)} className="input-base w-full"/>
                  </div>
                  <div>
                    <label className="text-xs text-content-muted block mb-1">Phone</label>
                    <input value={shipping.phone} onChange={e => setS('phone', e.target.value)} className="input-base w-full" placeholder="+212 6 00 00 00 00"/>
                  </div>
                  <div className="col-span-2">
                    <label className="text-xs text-content-muted block mb-1">Address *</label>
                    <input value={shipping.address} onChange={e => setS('address', e.target.value)} className="input-base w-full" placeholder="Street address"/>
                  </div>
                  <div>
                    <label className="text-xs text-content-muted block mb-1">City *</label>
                    <input value={shipping.city} onChange={e => setS('city', e.target.value)} className="input-base w-full"/>
                  </div>
                  <div>
                    <label className="text-xs text-content-muted block mb-1">ZIP Code</label>
                    <input value={shipping.zip} onChange={e => setS('zip', e.target.value)} className="input-base w-full"/>
                  </div>
                  <div>
                    <label className="text-xs text-content-muted block mb-1">Country</label>
                    <select value={shipping.country} onChange={e => setS('country', e.target.value)} className="input-base w-full">
                      {['Morocco','France','Spain','Germany','UAE','USA','UK'].map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
                <button onClick={() => { if (validateShipping()) setStep(2) }}
                  className="w-full py-3 rounded-xl font-semibold text-white"
                  style={{ background: 'linear-gradient(135deg,#E8502A,#F06644)' }}>
                  Continue to Delivery →
                </button>
              </div>
            )}

            {/* Step 2: Delivery */}
            {step === 2 && (
              <div className="glass-card p-6 space-y-4">
                <h2 className="font-semibold text-lg">Delivery Method</h2>
                {SHIPPING_OPTIONS.map(opt => (
                  <label key={opt.id} className="flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all"
                    style={{ borderColor: delivery === opt.id ? '#E8502A' : 'var(--border)', background: delivery === opt.id ? 'rgba(232,80,42,0.08)' : 'transparent' }}>
                    <div className="flex items-center gap-3">
                      <input type="radio" value={opt.id} checked={delivery === opt.id} onChange={() => setDelivery(opt.id)} className="accent-primary"/>
                      <div>
                        <p className="font-medium">{opt.label}</p>
                        <p className="text-sm text-content-muted">{opt.duration}</p>
                      </div>
                    </div>
                    <span className="font-semibold">{formatPrice(opt.cost)}</span>
                  </label>
                ))}
                <div className="flex gap-3">
                  <button onClick={() => setStep(1)} className="flex-1 py-3 rounded-xl border border-surface-border text-sm">← Back</button>
                  <button onClick={() => setStep(3)} className="flex-1 py-3 rounded-xl font-semibold text-white"
                    style={{ background: 'linear-gradient(135deg,#E8502A,#F06644)' }}>Continue →</button>
                </div>
              </div>
            )}

            {/* Step 3: Payment */}
            {step === 3 && (
              <div className="glass-card p-6 space-y-4">
                <h2 className="font-semibold text-lg">Payment Method</h2>
                {[
                  { id: 'CashOnDelivery', label: 'Cash on Delivery', icon: '💵', desc: 'Pay when your order arrives' },
                  { id: 'BankTransfer',   label: 'Bank Transfer',    icon: '🏦', desc: 'Transfer to our bank account' },
                ].map(opt => (
                  <label key={opt.id} className="flex items-center gap-4 p-4 rounded-xl border cursor-pointer transition-all"
                    style={{ borderColor: payment === opt.id ? '#E8502A' : 'var(--border)', background: payment === opt.id ? 'rgba(232,80,42,0.08)' : 'transparent' }}>
                    <input type="radio" value={opt.id} checked={payment === opt.id} onChange={() => setPayment(opt.id)} className="accent-primary"/>
                    <span className="text-2xl">{opt.icon}</span>
                    <div>
                      <p className="font-medium">{opt.label}</p>
                      <p className="text-sm text-content-muted">{opt.desc}</p>
                    </div>
                  </label>
                ))}
                <div>
                  <label className="text-xs text-content-muted block mb-1">Order Notes (optional)</label>
                  <textarea value={notes} onChange={e => setNotes(e.target.value)} className="input-base w-full" rows={2} placeholder="Any special instructions…"/>
                </div>
                <div className="flex gap-3">
                  <button onClick={() => setStep(2)} className="flex-1 py-3 rounded-xl border border-surface-border text-sm">← Back</button>
                  <button onClick={() => setStep(4)} className="flex-1 py-3 rounded-xl font-semibold text-white"
                    style={{ background: 'linear-gradient(135deg,#E8502A,#F06644)' }}>Review Order →</button>
                </div>
              </div>
            )}

            {/* Step 4: Review */}
            {step === 4 && (
              <div className="glass-card p-6 space-y-5">
                <h2 className="font-semibold text-lg">Review Your Order</h2>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-content-muted mb-1">Shipping to</p>
                    <p className="font-medium">{shipping.firstName} {shipping.lastName}</p>
                    <p className="text-content-muted">{shippingAddr}</p>
                  </div>
                  <div>
                    <p className="text-content-muted mb-1">Payment</p>
                    <p className="font-medium">{payment === 'CashOnDelivery' ? '💵 Cash on Delivery' : '🏦 Bank Transfer'}</p>
                    <p className="text-content-muted">{deliveryOption.label}</p>
                  </div>
                </div>
                <div className="space-y-2">
                  {items.map(item => (
                    <div key={item.id} className="flex items-center justify-between gap-3 p-3 rounded-xl border border-surface-border">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{item.productName}</p>
                        {item.variantInfo && <p className="text-xs text-content-muted">{item.variantInfo}</p>}
                        <p className="text-xs text-content-muted">Qty: {item.quantity}</p>
                      </div>
                      <p className="font-semibold">{formatPrice(item.subTotal)}</p>
                    </div>
                  ))}
                </div>
                <div className="flex gap-3">
                  <button onClick={() => setStep(3)} className="flex-1 py-3 rounded-xl border border-surface-border text-sm">← Back</button>
                  <button onClick={placeOrder} disabled={loading} className="flex-1 py-3 rounded-xl font-semibold text-white disabled:opacity-50"
                    style={{ background: 'linear-gradient(135deg,#E8502A,#F06644)' }}>
                    {loading ? '⏳ Placing Order…' : '✅ Place Order'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right — Order Summary */}
          <div className="glass-card p-5 h-fit sticky top-24">
            <h3 className="font-semibold mb-4">Order Summary</h3>
            <div className="space-y-2 mb-4 max-h-52 overflow-y-auto">
              {items.map(item => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="truncate max-w-[140px] text-content-muted">{item.productName} ×{item.quantity}</span>
                  <span className="font-medium">{formatPrice(item.subTotal)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-surface-border pt-3 space-y-1.5 text-sm">
              <div className="flex justify-between text-content-muted"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
              <div className="flex justify-between text-content-muted"><span>Shipping</span><span>{formatPrice(shippingCost)}</span></div>
              {couponCode && <div className="flex justify-between text-green-400"><span>Coupon: {couponCode}</span><span>Applied</span></div>}
              <div className="flex justify-between font-display text-lg font-semibold border-t border-surface-border pt-2 mt-2">
                <span>Total</span><span>{formatPrice(total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  )
}
