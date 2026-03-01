import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { adminService } from '@/services/admin.service'
import { formatPrice } from '@/utils'
import type { DashboardDto } from '@/types'

function Stat({ label, value, sub, color }: { label: string; value: string; sub?: string; color: string }) {
  return (
    <div className="glass-card p-5">
      <p className="text-xs text-content-muted uppercase tracking-widest mb-2">{label}</p>
      <p className="font-display text-3xl font-semibold" style={{ color }}>{value}</p>
      {sub && <p className="text-xs text-content-muted mt-1">{sub}</p>}
    </div>
  )
}

const STATUS_COLOR: Record<string, string> = {
  Pending: '#F5C842', Processing: '#6C63FF', Shipped: '#22D3A0',
  Delivered: '#4ADE80', Cancelled: '#F87171',
}

export function AdminDashboard() {
  const { data, isLoading } = useQuery<DashboardDto>({
    queryKey: ['admin-dashboard'],
    queryFn: async () => {
      const res = await adminService.getDashboard()
      return res.data.data
    },
    refetchInterval: 30000,
  })

  if (isLoading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin"/>
    </div>
  )

  const d = data!

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-semibold">Overview</h2>
        <span className="text-xs text-content-muted">Live data · refreshes every 30s</span>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat label="Total Revenue" value={formatPrice(d.totalRevenue)} color="#22D3A0"/>
        <Stat label="Total Orders"  value={String(d.totalOrders)} sub={`${d.pendingOrders} pending`} color="#6C63FF"/>
        <Stat label="Customers"     value={String(d.totalUsers)} sub={`${d.guestOrders} guest orders`} color="#E8502A"/>
        <Stat label="Products"      value={String(d.totalProducts)} sub={d.lowStockCount > 0 ? `⚠️ ${d.lowStockCount} low stock` : undefined} color="#F5C842"/>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Recent Orders</h3>
            <Link to="/admin/orders" className="text-xs text-primary hover:underline">View all →</Link>
          </div>
          <div className="space-y-2">
            {d.recentOrders.slice(0, 8).map(o => (
              <Link key={o.id} to={`/admin/orders?id=${o.id}`}
                className="flex items-center justify-between p-2.5 rounded-xl hover:bg-surface-subtle transition-colors">
                <div>
                  <p className="text-sm font-medium">{o.orderNumber}</p>
                  <p className="text-xs text-content-muted">{o.customerName} {o.isGuestOrder && '(guest)'}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold">{formatPrice(o.totalAmount)}</p>
                  <span className="inline-block text-[10px] px-2 py-0.5 rounded-full font-semibold"
                    style={{ background: `${STATUS_COLOR[o.status]}22`, color: STATUS_COLOR[o.status] }}>
                    {o.status}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Top Products */}
        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Top Products</h3>
            <Link to="/admin/products" className="text-xs text-primary hover:underline">Manage →</Link>
          </div>
          <div className="space-y-3">
            {d.topProducts.slice(0, 6).map((p, i) => (
              <div key={p.id} className="flex items-center gap-3">
                <span className="text-xs text-content-muted w-5 text-right">{i + 1}</span>
                <div className="w-9 h-9 rounded-lg overflow-hidden bg-surface-subtle flex-shrink-0">
                  {p.imageUrl && <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover"/>}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{p.name}</p>
                  <p className="text-xs text-content-muted">{p.totalSold} sold</p>
                </div>
                <p className="text-sm font-semibold text-green-400">{formatPrice(p.revenue)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Revenue chart */}
      {d.monthlyRevenue.length > 0 && (
        <div className="glass-card p-5">
          <h3 className="font-semibold mb-4">Monthly Revenue</h3>
          <div className="flex items-end gap-2 h-36">
            {d.monthlyRevenue.map((m, i) => {
              const max = Math.max(...d.monthlyRevenue.map(x => x.revenue)) || 1
              return (
                <div key={i} className="flex flex-col items-center gap-1 flex-1 group">
                  <div className="w-full rounded-t-md transition-all"
                    style={{
                      height: `${(m.revenue / max) * 100}%`,
                      background: i === d.monthlyRevenue.length - 1 ? 'linear-gradient(to top,#E8502A,#F06644)' : 'rgba(232,80,42,0.3)',
                      minHeight: 4,
                    }} title={`${m.monthName}: ${formatPrice(m.revenue)}`}/>
                  <span className="text-[10px] text-content-muted">{m.monthName.substring(0,3)}</span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
