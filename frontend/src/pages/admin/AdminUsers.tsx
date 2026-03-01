import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminService } from '@/services/admin.service'
import { formatPrice } from '@/utils'
import type { UserListDto, CreateAdminUserRequest, UpdateUserRequest } from '@/types'
import toast from 'react-hot-toast'

function UserModal({ user, onClose, onSave }: {
  user?: UserListDto | null; onClose: () => void
  onSave: (data: CreateAdminUserRequest | UpdateUserRequest) => void
}) {
  const isEdit = !!user
  const [form, setForm] = useState({
    firstName: user?.firstName || '',
    lastName:  user?.lastName  || '',
    email:     user?.email     || '',
    phone:     user?.phoneNumber || '',
    role:      user?.role      || 'Admin',
    password:  '',
    isEmailVerified: user?.isEmailVerified ?? true,
  })

  const submit = () => {
    if (!form.firstName || !form.lastName || !form.email) { toast.error('Name & email required'); return }
    if (!isEdit && !form.password) { toast.error('Password required'); return }
    const data: any = {
      firstName: form.firstName, lastName: form.lastName,
      email: form.email, phoneNumber: form.phone || undefined,
      role: form.role,
    }
    if (!isEdit) data.password = form.password
    if (isEdit) data.isEmailVerified = form.isEmailVerified
    onSave(data)
  }

  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }))

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="w-full max-w-md rounded-2xl border border-surface-border overflow-hidden"
        style={{ background: 'var(--card)' }}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-surface-border">
          <h2 className="font-semibold">{isEdit ? 'Edit User' : 'Create Admin User'}</h2>
          <button onClick={onClose} className="km-icon-btn">✕</button>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-content-muted block mb-1">First Name *</label>
              <input value={form.firstName} onChange={e => set('firstName', e.target.value)} className="input-base w-full"/>
            </div>
            <div>
              <label className="text-xs text-content-muted block mb-1">Last Name *</label>
              <input value={form.lastName} onChange={e => set('lastName', e.target.value)} className="input-base w-full"/>
            </div>
          </div>
          <div>
            <label className="text-xs text-content-muted block mb-1">Email *</label>
            <input type="email" value={form.email} onChange={e => set('email', e.target.value)} className="input-base w-full"/>
          </div>
          <div>
            <label className="text-xs text-content-muted block mb-1">Phone</label>
            <input value={form.phone} onChange={e => set('phone', e.target.value)} className="input-base w-full" placeholder="+212 6 00 00 00 00"/>
          </div>
          <div>
            <label className="text-xs text-content-muted block mb-1">Role</label>
            <select value={form.role} onChange={e => set('role', e.target.value)} className="input-base w-full">
              <option value="Admin">Admin</option>
              <option value="Customer">Customer</option>
            </select>
          </div>
          {!isEdit && (
            <div>
              <label className="text-xs text-content-muted block mb-1">Password *</label>
              <input type="password" value={form.password} onChange={e => set('password', e.target.value)}
                className="input-base w-full" placeholder="Min 8 chars, 1 uppercase, 1 number, 1 special"/>
            </div>
          )}
          {isEdit && (
            <label className="flex items-center gap-2 cursor-pointer">
              <div onClick={() => set('isEmailVerified', !form.isEmailVerified)}
                className="w-10 h-5 rounded-full transition-all relative"
                style={{ background: form.isEmailVerified ? '#22D3A0' : 'var(--surface-subtle)' }}>
                <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${form.isEmailVerified ? 'left-5' : 'left-0.5'}`}/>
              </div>
              <span className="text-sm">Email Verified</span>
            </label>
          )}
        </div>
        <div className="flex gap-3 px-6 py-4 border-t border-surface-border">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-surface-border text-sm">Cancel</button>
          <button onClick={submit} className="flex-1 py-2.5 rounded-xl text-white text-sm font-semibold"
            style={{ background: 'linear-gradient(135deg,#E8502A,#F06644)' }}>
            {isEdit ? 'Save' : 'Create User'}
          </button>
        </div>
      </div>
    </div>
  )
}

export function AdminUsers() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [role, setRole]     = useState('')
  const [page, setPage]     = useState(1)
  const [modal, setModal]   = useState<'create' | 'edit' | null>(null)
  const [selected, setSel]  = useState<UserListDto | null>(null)
  const [deleteId, setDel]  = useState<string | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', page, search, role],
    queryFn: async () => {
      const res = await adminService.getUsers(page, 20, role || undefined, search || undefined)
      return res.data.data
    },
  })

  const createMutation = useMutation({
    mutationFn: (d: CreateAdminUserRequest) => adminService.createUser(d),
    onSuccess: () => { toast.success('User created!'); qc.invalidateQueries({ queryKey: ['admin-users'] }); setModal(null) },
    onError:   (e: any) => toast.error(e.response?.data?.message || 'Error'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateUserRequest }) => adminService.updateUser(id, data),
    onSuccess: () => { toast.success('User updated!'); qc.invalidateQueries({ queryKey: ['admin-users'] }); setModal(null) },
    onError:   (e: any) => toast.error(e.response?.data?.message || 'Error'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminService.deleteUser(id),
    onSuccess: () => { toast.success('Deleted'); qc.invalidateQueries({ queryKey: ['admin-users'] }); setDel(null) },
    onError:   () => toast.error('Failed to delete'),
  })

  const handleSave = (data: any) => {
    if (modal === 'edit' && selected) updateMutation.mutate({ id: selected.id, data })
    else createMutation.mutate(data)
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 flex-wrap">
        <input value={search} onChange={e => { setSearch(e.target.value); setPage(1) }}
          placeholder="Search users…" className="input-base" style={{ width: 220 }}/>
        <select value={role} onChange={e => { setRole(e.target.value); setPage(1) }}
          className="input-base text-sm" style={{ width: 140 }}>
          <option value="">All Roles</option>
          <option value="Admin">Admin</option>
          <option value="Customer">Customer</option>
        </select>
        <button onClick={() => { setSel(null); setModal('create') }}
          className="ml-auto flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white"
          style={{ background: 'linear-gradient(135deg,#E8502A,#F06644)' }}>
          + Add Admin User
        </button>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-surface-border text-xs text-content-muted uppercase tracking-widest">
                <th className="text-left p-3 pl-5">User</th>
                <th className="text-left p-3">Role</th>
                <th className="text-right p-3">Orders</th>
                <th className="text-right p-3">Total Spent</th>
                <th className="text-center p-3">Verified</th>
                <th className="text-right p-3 pr-5">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && <tr><td colSpan={6} className="text-center py-10 text-content-muted">Loading…</td></tr>}
              {!isLoading && data?.items?.map(u => (
                <tr key={u.id} className="border-b border-surface-border last:border-0 hover:bg-surface-subtle transition-colors">
                  <td className="p-3 pl-5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                        style={{ background: 'linear-gradient(135deg,#E8502A,#F06644)' }}>
                        {u.firstName[0]}{u.lastName[0]}
                      </div>
                      <div>
                        <p className="font-medium">{u.firstName} {u.lastName}</p>
                        <p className="text-xs text-content-muted">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-3">
                    <span className="text-[11px] px-2 py-0.5 rounded-full font-semibold"
                      style={{ background: u.role === 'Admin' ? 'rgba(245,200,66,0.15)' : 'rgba(108,99,255,0.15)',
                               color: u.role === 'Admin' ? '#F5C842' : '#8B84FF' }}>
                      {u.role}
                    </span>
                  </td>
                  <td className="p-3 text-right text-content-muted">{u.orderCount}</td>
                  <td className="p-3 text-right font-semibold">{formatPrice(u.totalSpent)}</td>
                  <td className="p-3 text-center">
                    {u.isEmailVerified ? '✅' : '❌'}
                  </td>
                  <td className="p-3 pr-5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => { setSel(u); setModal('edit') }}
                        className="text-xs px-3 py-1.5 rounded-lg border border-surface-border hover:bg-surface-subtle transition-colors">
                        Edit
                      </button>
                      <button onClick={() => setDel(u.id)}
                        className="text-xs px-3 py-1.5 rounded-lg border border-red-400/30 text-red-400 hover:bg-red-400/10 transition-colors">
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 p-4 border-t border-surface-border">
            <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page === 1}
              className="px-3 py-1.5 rounded-lg border border-surface-border text-sm disabled:opacity-40">← Prev</button>
            <span className="text-sm text-content-muted">Page {page} of {data.totalPages}</span>
            <button onClick={() => setPage(p => p+1)} disabled={page >= data.totalPages}
              className="px-3 py-1.5 rounded-lg border border-surface-border text-sm disabled:opacity-40">Next →</button>
          </div>
        )}
      </div>

      {(modal === 'create' || modal === 'edit') && (
        <UserModal user={modal === 'edit' ? selected : null} onClose={() => setModal(null)} onSave={handleSave}/>
      )}

      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.6)' }}>
          <div className="glass-card p-6 max-w-sm w-full mx-4">
            <h3 className="font-semibold mb-2">Delete User?</h3>
            <p className="text-sm text-content-muted mb-6">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setDel(null)} className="flex-1 py-2 rounded-xl border border-surface-border text-sm">Cancel</button>
              <button onClick={() => deleteMutation.mutate(deleteId!)} disabled={deleteMutation.isPending}
                className="flex-1 py-2 rounded-xl bg-red-500 text-white text-sm font-semibold disabled:opacity-50">
                {deleteMutation.isPending ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
