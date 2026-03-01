import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminService } from '@/services/admin.service'
import type { CouponDto, CreateCouponRequest } from '@/types'
import toast from 'react-hot-toast'

export function AdminCoupons() {
  const qc = useQueryClient()
  const [modal, setModal] = useState(false)
  const [form, setForm]   = useState<CreateCouponRequest>({
    code: '', discountPercentage: 10,
    expirationDate: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
    isActive: true, maxUsage: undefined,
  })

  const { data: coupons, isLoading } = useQuery<CouponDto[]>({
    queryKey: ['coupons'],
    queryFn: async () => { const r = await adminService.getCoupons(); return r.data.data },
  })

  const createMutation = useMutation({
    mutationFn: (d: CreateCouponRequest) => adminService.createCoupon(d),
    onSuccess: () => { toast.success('Coupon created!'); qc.invalidateQueries({ queryKey: ['coupons'] }); setModal(false) },
    onError:   (e: any) => toast.error(e.response?.data?.message || 'Error'),
  })

  const toggleMutation = useMutation({
    mutationFn: (id: string) => adminService.toggleCoupon(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['coupons'] }) },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminService.deleteCoupon(id),
    onSuccess: () => { toast.success('Deleted'); qc.invalidateQueries({ queryKey: ['coupons'] }) },
    onError:   () => toast.error('Failed to delete'),
  })

  const submit = () => {
    if (!form.code.trim()) { toast.error('Code required'); return }
    if (form.discountPercentage <= 0 || form.discountPercentage > 100) { toast.error('Discount must be 1–100%'); return }
    createMutation.mutate(form)
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-lg">Coupons</h2>
        <button onClick={() => setModal(true)} className="px-4 py-2.5 rounded-xl text-sm font-semibold text-white"
          style={{ background: 'linear-gradient(135deg,#E8502A,#F06644)' }}>
          + New Coupon
        </button>
      </div>

      <div className="glass-card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-surface-border text-xs text-content-muted uppercase tracking-widest">
              <th className="text-left p-3 pl-5">Code</th>
              <th className="text-right p-3">Discount</th>
              <th className="text-center p-3">Usage</th>
              <th className="text-center p-3">Expires</th>
              <th className="text-center p-3">Active</th>
              <th className="text-right p-3 pr-5">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && <tr><td colSpan={6} className="text-center py-10 text-content-muted">Loading…</td></tr>}
            {!isLoading && coupons?.map(c => (
              <tr key={c.id} className="border-b border-surface-border last:border-0 hover:bg-surface-subtle transition-colors">
                <td className="p-3 pl-5">
                  <code className="font-mono font-bold text-primary">{c.code}</code>
                </td>
                <td className="p-3 text-right font-semibold text-green-400">{c.discountPercentage}%</td>
                <td className="p-3 text-center text-content-muted">
                  {c.usageCount}{c.maxUsage ? ` / ${c.maxUsage}` : ''}
                </td>
                <td className="p-3 text-center text-content-muted text-xs">
                  {new Date(c.expirationDate).toLocaleDateString()}
                  {new Date(c.expirationDate) < new Date() && (
                    <span className="ml-1 text-red-400">expired</span>
                  )}
                </td>
                <td className="p-3 text-center">
                  <button onClick={() => toggleMutation.mutate(c.id)}
                    className="w-9 h-5 rounded-full transition-all relative inline-block"
                    style={{ background: c.isActive ? '#22D3A0' : 'var(--surface-subtle)' }}>
                    <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${c.isActive ? 'left-4' : 'left-0.5'}`}/>
                  </button>
                </td>
                <td className="p-3 pr-5 text-right">
                  <button onClick={() => deleteMutation.mutate(c.id)}
                    className="text-xs px-3 py-1.5 rounded-lg border border-red-400/30 text-red-400 hover:bg-red-400/10 transition-colors">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {!isLoading && (!coupons || coupons.length === 0) && (
              <tr><td colSpan={6} className="text-center py-10 text-content-muted">No coupons yet</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Create modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.6)' }} onClick={e => { if (e.target === e.currentTarget) setModal(false) }}>
          <div className="w-full max-w-sm rounded-2xl border border-surface-border overflow-hidden" style={{ background: 'var(--card)' }}>
            <div className="flex items-center justify-between px-5 py-4 border-b border-surface-border">
              <h3 className="font-semibold">Create Coupon</h3>
              <button onClick={() => setModal(false)} className="km-icon-btn">✕</button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="text-xs text-content-muted block mb-1">Coupon Code *</label>
                <input value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))}
                  className="input-base w-full font-mono" placeholder="e.g. SUMMER20"/>
              </div>
              <div>
                <label className="text-xs text-content-muted block mb-1">Discount % *</label>
                <input type="number" min={1} max={100} value={form.discountPercentage}
                  onChange={e => setForm(f => ({ ...f, discountPercentage: Number(e.target.value) }))}
                  className="input-base w-full"/>
              </div>
              <div>
                <label className="text-xs text-content-muted block mb-1">Expiration Date *</label>
                <input type="date" value={form.expirationDate as string}
                  onChange={e => setForm(f => ({ ...f, expirationDate: e.target.value }))}
                  className="input-base w-full"/>
              </div>
              <div>
                <label className="text-xs text-content-muted block mb-1">Max Usage (optional)</label>
                <input type="number" min={1} placeholder="Unlimited"
                  onChange={e => setForm(f => ({ ...f, maxUsage: e.target.value ? Number(e.target.value) : undefined }))}
                  className="input-base w-full"/>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <div onClick={() => setForm(f => ({ ...f, isActive: !f.isActive }))}
                  className="w-10 h-5 rounded-full transition-all relative"
                  style={{ background: form.isActive ? '#22D3A0' : 'var(--surface-subtle)' }}>
                  <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${form.isActive ? 'left-5' : 'left-0.5'}`}/>
                </div>
                <span className="text-sm">Active</span>
              </label>
            </div>
            <div className="flex gap-3 px-5 py-4 border-t border-surface-border">
              <button onClick={() => setModal(false)} className="flex-1 py-2 rounded-xl border border-surface-border text-sm">Cancel</button>
              <button onClick={submit} disabled={createMutation.isPending} className="flex-1 py-2 rounded-xl text-white text-sm font-semibold disabled:opacity-50"
                style={{ background: 'linear-gradient(135deg,#E8502A,#F06644)' }}>
                {createMutation.isPending ? 'Creating…' : 'Create Coupon'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
