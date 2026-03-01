import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ordersService } from '@/services/orders.service'
import { formatPrice } from '@/utils'
import type { Order, OrderStatus, UpdateOrderStatusRequest } from '@/types'
import toast from 'react-hot-toast'

const STATUS_OPTIONS = ['Pending','Processing','Shipped','Delivered','Cancelled']
const STATUS_COLOR: Record<string, string> = {
  Pending: '#F5C842', Processing: '#6C63FF', Shipped: '#22D3A0',
  Delivered: '#4ADE80', Cancelled: '#F87171',
}

function OrderDetail({ order, onClose, onUpdateStatus }: {
  order: Order; onClose: () => void
  onUpdateStatus: (id: string, data: UpdateOrderStatusRequest) => void
}) {
  const [status, setStatus]       = useState(order.status)
  const [paymentStatus, setPaySt] = useState(order.paymentStatus)
  const [tracking, setTracking]   = useState(order.trackingNumber || '')

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 overflow-y-auto"
      style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="w-full max-w-xl my-8 rounded-2xl border border-surface-border overflow-hidden"
        style={{ background: 'var(--card)' }}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-surface-border">
          <h2 className="font-semibold">Order {order.orderNumber}</h2>
          <button onClick={onClose} className="km-icon-btn">✕</button>
        </div>
        <div className="p-6 space-y-5">
          {/* Customer */}
          <div className="p-4 rounded-xl" style={{ background: 'var(--surface-subtle)' }}>
            <p className="text-xs text-content-muted mb-1">{order.isGuestOrder ? '👤 Guest Order' : '👤 Customer'}</p>
            <p className="font-medium">{order.customerName}</p>
            <p className="text-sm text-content-muted">{order.customerEmail}</p>
            <p className="text-sm mt-1">📍 {order.shippingAddress}</p>
            {order.trackingNumber && <p className="text-sm text-primary mt-1">📦 Tracking: {order.trackingNumber}</p>}
          </div>

          {/* Items */}
          <div>
            <h4 className="text-sm font-medium mb-2">Items ({order.items.length})</h4>
            <div className="space-y-2">
              {order.items.map(item => (
                <div key={item.id} className="flex items-center justify-between gap-3 p-2 rounded-lg border border-surface-border">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{item.productName}</p>
                    {item.variantInfo && <p className="text-xs text-content-muted">{item.variantInfo}</p>}
                    <p className="text-xs text-content-muted">Qty: {item.quantity} × {formatPrice(item.price)}</p>
                  </div>
                  <p className="font-semibold text-sm">{formatPrice(item.subTotal)}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Totals */}
          <div className="p-3 rounded-xl border border-surface-border space-y-1">
            <div className="flex justify-between text-sm text-content-muted">
              <span>Subtotal</span><span>{formatPrice(order.totalAmount - order.shippingCost)}</span>
            </div>
            {(order.discountAmount ?? 0) > 0 && (
              <div className="flex justify-between text-sm text-green-400">
                <span>Discount ({order.couponCode})</span><span>-{formatPrice(order.discountAmount!)}</span>
              </div>
            )}
            <div className="flex justify-between text-sm text-content-muted">
              <span>Shipping</span><span>{formatPrice(order.shippingCost)}</span>
            </div>
            <div className="flex justify-between font-semibold border-t border-surface-border pt-1 mt-1">
              <span>Total</span><span>{formatPrice(order.totalAmount)}</span>
            </div>
          </div>

          {/* Update status */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-content-muted block mb-1">Order Status</label>
              <select value={status} onChange={e => setStatus(e.target.value as OrderStatus)} className="input-base w-full text-sm">
                {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-content-muted block mb-1">Payment Status</label>
              <select value={paymentStatus} onChange={e => setPaySt(e.target.value)} className="input-base w-full text-sm">
                {['Pending','Paid','Failed','Refunded'].map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="col-span-2">
              <label className="text-xs text-content-muted block mb-1">Tracking Number</label>
              <input value={tracking} onChange={e => setTracking(e.target.value)} className="input-base w-full text-sm" placeholder="e.g. TRACK-123456"/>
            </div>
          </div>
          <button onClick={() => onUpdateStatus(order.id, { status, paymentStatus, trackingNumber: tracking || undefined })}
            className="w-full py-2.5 rounded-xl text-sm font-semibold text-white"
            style={{ background: 'linear-gradient(135deg,#E8502A,#F06644)' }}>
            Update Order
          </button>
        </div>
      </div>
    </div>
  )
}

export function AdminOrders() {
  const qc = useQueryClient()
  const [page, setPage]         = useState(1)
  const [statusFilter, setStatus] = useState('')
  const [selectedOrder, setOrder] = useState<Order | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-orders', page, statusFilter],
    queryFn: async () => {
      const res = await ordersService.getAllOrders(page, 20, statusFilter || undefined)
      return res.data.data
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateOrderStatusRequest }) => ordersService.updateStatus(id, data),
    onSuccess: () => { toast.success('Order updated!'); qc.invalidateQueries({ queryKey: ['admin-orders'] }); setOrder(null) },
    onError:   () => toast.error('Failed to update order'),
  })

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 flex-wrap">
        <select value={statusFilter} onChange={e => { setStatus(e.target.value); setPage(1) }}
          className="input-base text-sm" style={{ width: 160 }}>
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        {data && <span className="text-sm text-content-muted">{data.totalCount} orders</span>}
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-surface-border text-xs text-content-muted uppercase tracking-widest">
                <th className="text-left p-3 pl-5">Order</th>
                <th className="text-left p-3">Customer</th>
                <th className="text-right p-3">Total</th>
                <th className="text-center p-3">Status</th>
                <th className="text-center p-3">Payment</th>
                <th className="text-right p-3 pr-5">Date</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && <tr><td colSpan={6} className="text-center py-10 text-content-muted">Loading…</td></tr>}
              {!isLoading && data?.items?.map(o => (
                <tr key={o.id}
                  onClick={() => setOrder(o as Order)}
                  className="border-b border-surface-border last:border-0 hover:bg-surface-subtle cursor-pointer transition-colors">
                  <td className="p-3 pl-5">
                    <p className="font-medium">{o.orderNumber}</p>
                    {(o as any).isGuestOrder && <span className="text-[10px] text-content-muted">Guest</span>}
                  </td>
                  <td className="p-3">
                    <p className="font-medium">{(o as any).customerName}</p>
                    <p className="text-xs text-content-muted truncate max-w-[150px]">{(o as any).customerEmail}</p>
                  </td>
                  <td className="p-3 text-right font-semibold">{formatPrice(o.totalAmount)}</td>
                  <td className="p-3 text-center">
                    <span className="text-[11px] px-2 py-0.5 rounded-full font-semibold"
                      style={{ background: `${STATUS_COLOR[o.status]}22`, color: STATUS_COLOR[o.status] }}>
                      {o.status}
                    </span>
                  </td>
                  <td className="p-3 text-center">
                    <span className="text-[11px] px-2 py-0.5 rounded-full border border-surface-border">
                      {(o as any).paymentStatus}
                    </span>
                  </td>
                  <td className="p-3 pr-5 text-right text-content-muted text-xs">
                    {new Date(o.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 p-4 border-t border-surface-border">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              className="px-3 py-1.5 rounded-lg border border-surface-border text-sm disabled:opacity-40">← Prev</button>
            <span className="text-sm text-content-muted">Page {page} of {data.totalPages}</span>
            <button onClick={() => setPage(p => p + 1)} disabled={page >= data.totalPages}
              className="px-3 py-1.5 rounded-lg border border-surface-border text-sm disabled:opacity-40">Next →</button>
          </div>
        )}
      </div>

      {selectedOrder && (
        <OrderDetail
          order={selectedOrder}
          onClose={() => setOrder(null)}
          onUpdateStatus={(id, data) => updateMutation.mutate({ id, data })}
        />
      )}
    </div>
  )
}
