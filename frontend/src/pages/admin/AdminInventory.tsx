import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminService } from '@/services/admin.service'
import { productsService } from '@/services/products.service'
import type { LowStockProductDto } from '@/types'
import toast from 'react-hot-toast'

function StockEditor({ product, onDone }: { product: LowStockProductDto; onDone: () => void }) {
  const qc = useQueryClient()
  const [val, setVal] = useState(String(product.stockQuantity))

  const mutation = useMutation({
    mutationFn: () => adminService.updateStock(product.id, Number(val)),
    onSuccess: () => {
      toast.success(`${product.name} stock → ${val}`)
      qc.invalidateQueries({ queryKey: ['low-stock'] })
      qc.invalidateQueries({ queryKey: ['admin-products'] })
      onDone()
    },
    onError: () => toast.error('Failed to update stock'),
  })

  return (
    <div className="flex items-center gap-2">
      <input
        type="number"
        value={val}
        min={0}
        onChange={e => setVal(e.target.value)}
        className="input-base text-sm"
        style={{ width: 80 }}
        onKeyDown={e => e.key === 'Enter' && mutation.mutate()}
      />
      <button
        onClick={() => mutation.mutate()}
        disabled={mutation.isPending}
        className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white disabled:opacity-50"
        style={{ background: 'linear-gradient(135deg,#E8502A,#F06644)' }}
      >
        {mutation.isPending ? '…' : 'Save'}
      </button>
      <button onClick={onDone} className="px-2 py-1.5 rounded-lg text-xs border border-surface-border hover:bg-surface-subtle">
        ✕
      </button>
    </div>
  )
}

export function AdminInventory() {
  const [editing, setEditing] = useState<string | null>(null)
  const [threshold, setThreshold] = useState(20)

  const { data: lowStock, isLoading } = useQuery<LowStockProductDto[]>({
    queryKey: ['low-stock', threshold],
    queryFn: async () => { const r = await adminService.getLowStock(threshold); return r.data.data },
  })

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="font-semibold text-lg">Stock Management</h2>
          <p className="text-sm text-content-muted">Click on a stock value to edit it inline</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-content-muted">Show stock ≤</span>
          <select value={threshold} onChange={e => setThreshold(Number(e.target.value))}
            className="input-base text-sm" style={{ width: 80 }}>
            {[5, 10, 20, 50, 100].map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-surface-border text-xs text-content-muted uppercase tracking-widest">
                <th className="text-left p-3 pl-5">Product</th>
                <th className="text-left p-3">SKU</th>
                <th className="text-left p-3">Category</th>
                <th className="text-left p-3">Gender</th>
                <th className="text-right p-3 pr-5">Stock</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && <tr><td colSpan={5} className="text-center py-10 text-content-muted">Loading…</td></tr>}
              {!isLoading && (!lowStock || lowStock.length === 0) && (
                <tr><td colSpan={5} className="text-center py-10 text-green-400 font-medium">✅ All products are well stocked!</td></tr>
              )}
              {!isLoading && lowStock?.map(p => (
                <tr key={p.id} className="border-b border-surface-border last:border-0 hover:bg-surface-subtle transition-colors">
                  <td className="p-3 pl-5">
                    <div className="flex items-center gap-3">
                      {(p as any).imageUrl && (
                        <div className="w-9 h-9 rounded-lg overflow-hidden flex-shrink-0">
                          <img src={(p as any).imageUrl} alt="" className="w-full h-full object-cover"/>
                        </div>
                      )}
                      <span className="font-medium">{p.name}</span>
                    </div>
                  </td>
                  <td className="p-3 text-content-muted font-mono text-xs">{p.sku}</td>
                  <td className="p-3 text-content-muted">{p.categoryName}</td>
                  <td className="p-3 text-content-muted">{(p as any).gender || '—'}</td>
                  <td className="p-3 pr-5 text-right">
                    {editing === p.id ? (
                      <div className="flex justify-end">
                        <StockEditor product={p} onDone={() => setEditing(null)} />
                      </div>
                    ) : (
                      <button
                        onClick={() => setEditing(p.id)}
                        className="flex items-center gap-2 ml-auto hover:opacity-70 transition-opacity"
                      >
                        <span className={`font-bold text-base ${
                          p.stockQuantity === 0 ? 'text-red-400' :
                          p.stockQuantity <= 5 ? 'text-orange-400' : 'text-yellow-400'
                        }`}>
                          {p.stockQuantity}
                        </span>
                        {p.stockQuantity === 0 && (
                          <span className="text-xs bg-red-400/10 text-red-400 px-2 py-0.5 rounded-full">Out of Stock</span>
                        )}
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-content-muted">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                        </svg>
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="glass-card p-4 text-sm text-content-muted">
        <p className="font-semibold text-content mb-1">💡 Tips</p>
        <p>Click any stock number to edit it. Changes are saved immediately to the database.</p>
        <p className="mt-1">Use the threshold selector to show more or fewer products.</p>
      </div>
    </div>
  )
}
