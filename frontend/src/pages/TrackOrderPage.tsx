import { useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { PageLayout } from '@/components/layout'
import { ordersService } from '@/services/orders.service'
import { formatPrice } from '@/utils'
import type { Order } from '@/types'

const STATUS_STEPS = ['Pending','Processing','Shipped','Delivered']
const STATUS_COLOR: Record<string, string> = {
  Pending: '#F5C842', Processing: '#6C63FF', Shipped: '#22D3A0', Delivered: '#4ADE80', Cancelled: '#F87171'
}

export function TrackOrderPage() {
  const [params]   = useSearchParams()
  const id         = params.get('id')
  const email      = params.get('email')
  const [order, setOrder]   = useState<Order | null>(null)
  const [error, setError]   = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id || !email) { setError('Invalid tracking link'); setLoading(false); return }
    ordersService.getGuestOrder(id, email)
      .then(res => setOrder(res.data.data))
      .catch(() => setError('Order not found. Check your email address.'))
      .finally(() => setLoading(false))
  }, [id, email])

  if (loading) return (
    <PageLayout><div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin"/>
    </div></PageLayout>
  )

  if (error) return (
    <PageLayout><div className="max-w-md mx-auto text-center py-16">
      <p className="text-4xl mb-4">😕</p>
      <h2 className="font-semibold text-xl mb-2">{error}</h2>
      <Link to="/" className="text-primary hover:underline">← Back to Store</Link>
    </div></PageLayout>
  )

  if (!order) return null

  const statusIdx = STATUS_STEPS.indexOf(order.status)
  const isCancelled = order.status === 'Cancelled'

  return (
    <PageLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="text-center">
          <div className="text-5xl mb-3">{isCancelled ? '😔' : statusIdx >= 3 ? '🎉' : '📦'}</div>
          <h1 className="font-display text-3xl font-semibold">Order {order.orderNumber}</h1>
          <p className="text-content-muted mt-1">Placed on {new Date(order.createdAt).toLocaleDateString()}</p>
        </div>

        {/* Status progress */}
        {!isCancelled && (
          <div className="glass-card p-6">
            <div className="flex items-center justify-between">
              {STATUS_STEPS.map((s, i) => (
                <div key={s} className="flex items-center flex-1">
                  <div className="flex flex-col items-center gap-1">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
                      style={{ background: i <= statusIdx ? STATUS_COLOR[s] : 'var(--surface-subtle)', color: '#fff' }}>
                      {i < statusIdx ? '✓' : i === statusIdx ? '●' : '○'}
                    </div>
                    <span className="text-[10px] text-content-muted hidden sm:block">{s}</span>
                  </div>
                  {i < STATUS_STEPS.length - 1 && (
                    <div className="flex-1 h-0.5 mx-1" style={{ background: i < statusIdx ? STATUS_COLOR[STATUS_STEPS[i+1]] : 'var(--border)' }}/>
                  )}
                </div>
              ))}
            </div>
            {order.trackingNumber && (
              <p className="text-sm text-center mt-4">📦 Tracking: <strong>{order.trackingNumber}</strong></p>
            )}
          </div>
        )}

        {isCancelled && (
          <div className="glass-card p-5 text-center" style={{ borderColor: '#F87171' }}>
            <p className="text-red-400 font-semibold">This order has been cancelled.</p>
          </div>
        )}

        {/* Items */}
        <div className="glass-card p-5">
          <h3 className="font-semibold mb-4">Items ({order.items.length})</h3>
          <div className="space-y-3">
            {order.items.map(item => (
              <div key={item.id} className="flex items-center justify-between gap-3 border-b border-surface-border pb-3 last:border-0">
                <div>
                  <p className="font-medium">{item.productName}</p>
                  {item.variantInfo && <p className="text-xs text-content-muted">{item.variantInfo}</p>}
                  <p className="text-xs text-content-muted">Qty: {item.quantity} × {formatPrice(item.price)}</p>
                </div>
                <p className="font-semibold">{formatPrice(item.subTotal)}</p>
              </div>
            ))}
          </div>
          <div className="flex justify-between font-semibold text-lg mt-4 pt-3 border-t border-surface-border">
            <span>Total</span><span>{formatPrice(order.totalAmount)}</span>
          </div>
        </div>

        <div className="text-center">
          <Link to="/shop" className="inline-flex items-center gap-2 text-primary hover:underline font-medium">
            ← Continue Shopping
          </Link>
        </div>
      </div>
    </PageLayout>
  )
}
