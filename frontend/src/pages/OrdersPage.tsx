import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { PageLayout } from '@/components/layout'
import { Card, Badge, Button, OrderStatusBadge, Skeleton } from '@/components/ui'
import { ordersService } from '@/services/orders.service'
import { useAuthStore } from '@/store/auth.store'
import { formatPrice } from '@/utils'
import toast from 'react-hot-toast'
import type { Order } from '@/types'

const STATUS_STEPS = ['Pending', 'Processing', 'Shipped', 'Delivered']

export function OrdersPage() {
  const navigate           = useNavigate()
  const { isAuthenticated } = useAuthStore()

  useEffect(() => {
    if (!isAuthenticated) {
      toast.error('Please sign in to view your orders')
      navigate('/auth')
    }
  }, [isAuthenticated])

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['orders'],
    queryFn: async () => {
      const { data } = await ordersService.getAll(1, 20)
      return data.data
    },
    enabled: isAuthenticated,
  })

  const handleCancel = async (order: Order) => {
    if (!confirm(`Cancel order ${order.orderNumber}?`)) return
    try {
      await ordersService.cancel(order.id)
      toast.success('Order cancelled')
      refetch()
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      toast.error(msg ?? 'Cannot cancel this order')
    }
  }

  if (isLoading) return (
    <PageLayout>
      <h1 className="font-display text-5xl font-light tracking-tight mb-10">My Orders</h1>
      <div className="space-y-5">
        {[1,2,3].map(i => <Skeleton key={i} className="h-44 w-full" rounded="lg" />)}
      </div>
    </PageLayout>
  )

  const orders = data?.items ?? []

  return (
    <PageLayout>
      <div className="flex items-center justify-between mb-10">
        <h1 className="font-display text-5xl font-light tracking-tight">My Orders</h1>
        <Badge color="#6C63FF">{data?.totalCount ?? 0} orders</Badge>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-32 text-content-muted">
          <svg className="mx-auto mb-4 opacity-20" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round">
            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/>
          </svg>
          <p className="text-xl mb-6">No orders yet</p>
          <Button onClick={() => navigate('/shop')}>Start Shopping</Button>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => {
            const currentIdx = STATUS_STEPS.indexOf(order.status)
            return (
              <Card key={order.id} noHover padding={false}>
                <div className="p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
                    <div>
                      <div className="flex items-center gap-3 mb-1.5">
                        <span className="font-mono text-sm text-primary-light font-medium">{order.orderNumber}</span>
                        <OrderStatusBadge status={order.status as never} />
                        <Badge color={order.paymentStatus === 'Paid' ? '#22D3A0' : '#F5C842'}>
                          {order.paymentStatus}
                        </Badge>
                      </div>
                      <p className="text-sm text-content-muted">
                        {new Date(order.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                        {' · '}{order.items.length} item{order.items.length !== 1 ? 's' : ''}
                      </p>
                      <p className="text-xs text-content-muted mt-1 max-w-xs truncate">{order.shippingAddress}</p>
                    </div>
                    <div className="text-right flex flex-col items-end gap-3">
                      <span className="font-display text-3xl font-semibold">{formatPrice(order.totalAmount)}</span>
                      <div className="flex gap-2">
                        {(order.status === 'Pending' || order.status === 'Processing') && (
                          <Button variant="secondary" size="sm" onClick={() => handleCancel(order)}
                            icon={<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>}
                          >Cancel</Button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Items */}
                  <div className="flex gap-2 mb-5 flex-wrap">
                    {order.items.slice(0, 4).map(item => (
                      <div key={item.id} className="flex items-center gap-2 px-3 py-1.5 bg-surface-secondary rounded-xl text-xs">
                        <span className="font-medium">{item.productName}</span>
                        <span className="text-content-muted">×{item.quantity}</span>
                        <span className="text-primary-light font-semibold">{formatPrice(item.price)}</span>
                      </div>
                    ))}
                    {order.items.length > 4 && (
                      <span className="px-3 py-1.5 bg-surface-secondary rounded-xl text-xs text-content-muted">
                        +{order.items.length - 4} more
                      </span>
                    )}
                  </div>

                  {/* Progress */}
                  {order.status !== 'Cancelled' && (
                    <div className="flex gap-1.5">
                      {STATUS_STEPS.map((s, i) => (
                        <div key={s} className="flex flex-col flex-1 gap-1.5">
                          <div className={`h-1 rounded-full transition-colors duration-500 ${i <= currentIdx ? 'bg-primary' : 'bg-surface-border'}`} />
                          <span className={`text-[10px] uppercase tracking-wide ${i <= currentIdx ? 'text-primary-light' : 'text-content-muted'}`}>{s}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </PageLayout>
  )
}
