import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { categoriesService } from '@/services/categories.service'
import { adminService } from '@/services/admin.service'
import type { Category } from '@/types'
import toast from 'react-hot-toast'

const MODAL_VARIANTS = {
  backdrop: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit:    { opacity: 0 },
    transition: { duration: 0.2 },
  },
  panel: {
    initial: { opacity: 0, scale: 0.95, y: 12 },
    animate: { opacity: 1, scale: 1,    y: 0  },
    exit:    { opacity: 0, scale: 0.95, y: 12 },
    transition: { duration: 0.2, ease: [0.16, 1, 0.3, 1] },
  },
}

export function AdminCategories() {
  const qc = useQueryClient()
  const [modal, setModal] = useState<'create' | 'edit' | null>(null)
  const [selected, setSel] = useState<Category | null>(null)
  const [deleteId, setDel] = useState<string | null>(null)
  const [form, setForm]    = useState({ name: '', description: '' })

  const { data: categories, isLoading } = useQuery<Category[]>({
    queryKey: ['categories'],
    queryFn: async () => { const r = await categoriesService.getAll(); return r.data.data },
  })

  const createMutation = useMutation({
    mutationFn: () => adminService.createCategory(form),
    onSuccess: () => {
      toast.success('Category created!')
      qc.invalidateQueries({ queryKey: ['categories'] })
      setModal(null)
    },
    onError: (e: any) => toast.error(e.response?.data?.message || 'Error'),
  })

  const updateMutation = useMutation({
    mutationFn: () => adminService.updateCategory(selected!.id, form),
    onSuccess: () => {
      toast.success('Updated!')
      qc.invalidateQueries({ queryKey: ['categories'] })
      setModal(null)
    },
    onError: (e: any) => toast.error(e.response?.data?.message || 'Error'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminService.deleteCategory(id),
    onSuccess: () => {
      toast.success('Deleted')
      qc.invalidateQueries({ queryKey: ['categories'] })
      setDel(null)
    },
    onError: () => toast.error('Failed to delete — category may have products'),
  })

  const openCreate = () => { setForm({ name: '', description: '' }); setModal('create') }
  const openEdit   = (c: Category) => {
    setSel(c)
    setForm({ name: c.name, description: c.description || '' })
    setModal('edit')
  }
  const submit = () => {
    if (!form.name.trim()) { toast.error('Name required'); return }
    modal === 'edit' ? updateMutation.mutate() : createMutation.mutate()
  }
  const isPending = createMutation.isPending || updateMutation.isPending

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-lg">Categories</h2>
        <button
          onClick={openCreate}
          className="px-4 py-2.5 rounded-xl text-sm font-semibold text-white"
          style={{ background: 'linear-gradient(135deg,#E8502A,#F06644)' }}
        >
          + New Category
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading && <p className="text-content-muted col-span-3">Loading…</p>}
        {categories?.map(c => (
          <div key={c.id} className="glass-card p-5 flex items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold">{c.name}</h3>
              {c.description && <p className="text-sm text-content-muted mt-1">{c.description}</p>}
              <p className="text-xs text-primary mt-2">{c.productCount} products</p>
            </div>
            <div className="flex gap-2 flex-shrink-0">
              <button
                onClick={() => openEdit(c)}
                className="text-xs px-2.5 py-1 rounded-lg border border-surface-border hover:bg-surface-subtle transition-colors"
              >
                Edit
              </button>
              <button
                onClick={() => setDel(c.id)}
                className="text-xs px-2.5 py-1 rounded-lg border border-red-400/30 text-red-400 hover:bg-red-400/10 transition-colors"
              >
                Del
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Create / Edit Modal */}
      <AnimatePresence>
        {modal && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
            {...MODAL_VARIANTS.backdrop}
            onClick={e => { if (e.target === e.currentTarget) setModal(null) }}
          >
            <motion.div
              className="w-full max-w-sm rounded-2xl border border-surface-border overflow-hidden"
              style={{ background: 'var(--card)' }}
              {...MODAL_VARIANTS.panel}
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-surface-border">
                <h3 className="font-semibold">{modal === 'edit' ? 'Edit Category' : 'New Category'}</h3>
                <button onClick={() => setModal(null)} className="km-icon-btn">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                </button>
              </div>

              <div className="p-5 space-y-4">
                <div>
                  <label className="text-xs text-content-muted block mb-1">Name *</label>
                  <input
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    className="input-base w-full"
                    placeholder="e.g. Jackets"
                    onKeyDown={e => e.key === 'Enter' && submit()}
                  />
                </div>
                <div>
                  <label className="text-xs text-content-muted block mb-1">Description</label>
                  <textarea
                    value={form.description}
                    onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                    className="input-base w-full"
                    rows={2}
                    placeholder="Optional description"
                  />
                </div>
              </div>

              <div className="flex gap-3 px-5 py-4 border-t border-surface-border">
                <button
                  onClick={() => setModal(null)}
                  className="flex-1 py-2 rounded-xl border border-surface-border text-sm transition-colors hover:bg-surface-subtle"
                >
                  Cancel
                </button>
                <button
                  onClick={submit}
                  disabled={isPending}
                  className="flex-1 py-2 rounded-xl text-white text-sm font-semibold disabled:opacity-50 transition-opacity"
                  style={{ background: 'linear-gradient(135deg,#E8502A,#F06644)' }}
                >
                  {isPending ? 'Saving…' : modal === 'edit' ? 'Save' : 'Create'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteId && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
            {...MODAL_VARIANTS.backdrop}
          >
            <motion.div
              className="glass-card p-6 max-w-sm w-full"
              {...MODAL_VARIANTS.panel}
            >
              <h3 className="font-semibold mb-2">Delete Category?</h3>
              <p className="text-sm text-content-muted mb-6">Categories with products cannot be deleted.</p>
              <div className="flex gap-3">
                <button
                  onClick={() => setDel(null)}
                  className="flex-1 py-2 rounded-xl border border-surface-border text-sm hover:bg-surface-subtle transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => deleteMutation.mutate(deleteId!)}
                  disabled={deleteMutation.isPending}
                  className="flex-1 py-2 rounded-xl bg-red-500 text-white text-sm font-semibold disabled:opacity-50"
                >
                  {deleteMutation.isPending ? 'Deleting…' : 'Delete'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
