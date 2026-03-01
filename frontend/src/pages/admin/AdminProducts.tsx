import { useState, useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { productsService } from '@/services/products.service'
import { adminService } from '@/services/admin.service'
import { categoriesService } from '@/services/categories.service'
import { formatPrice } from '@/utils'
import type { ProductDto, CreateProductRequest, UpdateProductRequest, Category } from '@/types'
import toast from 'react-hot-toast'

const SIZES = ['XS','S','M','L','XL','XXL','XXXL']
const GENDERS = ['Men','Women','Unisex','Kids']
const MATERIALS = ['Cotton','Polyester','Wool','Linen','Silk','Leather','Denim','Cashmere']

// ── Image Uploader ──────────────────────────────────────────────────────────
function ImageUploader({ images, onChange }: { images: string[]; onChange: (urls: string[]) => void }) {
  const [uploading, setUploading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const upload = async (files: FileList) => {
    setUploading(true)
    const newUrls: string[] = []
    for (const file of Array.from(files)) {
      try {
        const res = await productsService.uploadImage(file)
        newUrls.push(res.data.data.url)
      } catch {
        toast.error(`Failed to upload ${file.name}`)
      }
    }
    onChange([...images, ...newUrls])
    setUploading(false)
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-2">
        {images.map((url, i) => (
          <div key={i} className="relative w-20 h-20 rounded-xl overflow-hidden border border-surface-border group">
            <img src={url} alt="" className="w-full h-full object-cover"/>
            <button type="button"
              onClick={() => onChange(images.filter((_, j) => j !== i))}
              className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-red-400 transition-opacity">
              ✕
            </button>
          </div>
        ))}
        <button type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="w-20 h-20 rounded-xl border-2 border-dashed border-surface-border flex flex-col items-center justify-center text-content-muted hover:border-primary transition-colors text-xs gap-1">
          {uploading ? (
            <div className="w-4 h-4 rounded-full border-2 border-primary border-t-transparent animate-spin"/>
          ) : (
            <>
              <span className="text-xl">+</span>
              <span>Upload</span>
            </>
          )}
        </button>
      </div>
      <input ref={inputRef} type="file" accept="image/*" multiple className="hidden"
        onChange={e => e.target.files && upload(e.target.files)}/>
      <p className="text-xs text-content-muted">Upload multiple images (JPG, PNG, WebP · max 10MB each)</p>
    </div>
  )
}

// ── Variant Row ─────────────────────────────────────────────────────────────
function VariantRow({ variant, index, onChange, onRemove }: {
  variant: any; index: number
  onChange: (i: number, field: string, val: any) => void
  onRemove: (i: number) => void
}) {
  return (
    <div className="flex gap-2 items-center">
      <select value={variant.size} onChange={e => onChange(index, 'size', e.target.value)}
        className="input-base text-sm" style={{ width: 80 }}>
        <option value="">Size</option>
        {SIZES.map(s => <option key={s} value={s}>{s}</option>)}
      </select>
      <input value={variant.color} onChange={e => onChange(index, 'color', e.target.value)}
        placeholder="Color" className="input-base text-sm" style={{ width: 80 }}/>
      <input type="color" value={variant.colorHex || '#000000'} onChange={e => onChange(index, 'colorHex', e.target.value)}
        className="w-8 h-8 rounded cursor-pointer border border-surface-border" title="Color hex"/>
      <input type="number" value={variant.stockQuantity} onChange={e => onChange(index, 'stockQuantity', Number(e.target.value))}
        placeholder="Qty" className="input-base text-sm" style={{ width: 70 }} min={0}/>
      <input value={variant.sku} onChange={e => onChange(index, 'sku', e.target.value)}
        placeholder="SKU" className="input-base text-sm flex-1"/>
      <button type="button" onClick={() => onRemove(index)} className="text-red-400 hover:text-red-300 text-lg leading-none">×</button>
    </div>
  )
}

// ── Product Form Modal ──────────────────────────────────────────────────────
function ProductModal({ product, categories, onClose, onSave }: {
  product?: ProductDto | null
  categories: Category[]
  onClose: () => void
  onSave: (data: any) => void
}) {
  const isEdit = !!product
  const [form, setForm] = useState({
    name: product?.name || '',
    description: product?.description || '',
    price: product?.price || 0,
    discountPrice: product?.discountPrice || '',
    stockQuantity: product?.stockQuantity || 0,
    sku: product?.sku || '',
    brand: product?.brand || '',
    material: product?.material || '',
    gender: product?.gender || '',
    isFeatured: product?.isFeatured || false,
    isActive: product?.isActive ?? true,
    categoryId: product?.categoryId || '',
    imageUrls: product?.images?.map(i => i.imageUrl) || [],
    variants: product?.variants?.map(v => ({
      size: v.size, color: v.color, colorHex: v.colorHex || '',
      stockQuantity: v.stockQuantity, sku: v.sku, priceAdjustment: v.priceAdjustment || 0
    })) || [],
  })

  const setField = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }))

  const addVariant = () => setField('variants', [...form.variants, { size: '', color: '', colorHex: '', stockQuantity: 0, sku: '', priceAdjustment: 0 }])
  const changeVariant = (i: number, field: string, val: any) => {
    const v = [...form.variants]; v[i] = { ...v[i], [field]: val }; setField('variants', v)
  }
  const removeVariant = (i: number) => setField('variants', form.variants.filter((_: any, j: number) => j !== i))

  const submit = () => {
    if (!form.name.trim()) { toast.error('Name is required'); return }
    if (!form.description.trim()) { toast.error('Description is required'); return }
    if (!form.categoryId) { toast.error('Category is required'); return }
    if (form.price <= 0) { toast.error('Price must be > 0'); return }
    const data: any = {
      ...form,
      price: Number(form.price),
      discountPrice: form.discountPrice ? Number(form.discountPrice) : undefined,
      stockQuantity: Number(form.stockQuantity),
      variants: form.variants.filter((v: any) => v.size && v.color && v.sku),
    }
    onSave(data)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 overflow-y-auto"
      style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="w-full max-w-2xl my-8 rounded-2xl border border-surface-border overflow-hidden"
        style={{ background: 'var(--card)' }}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-surface-border">
          <h2 className="font-semibold text-lg">{isEdit ? 'Edit Product' : 'Add New Product'}</h2>
          <button onClick={onClose} className="km-icon-btn">✕</button>
        </div>

        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Images */}
          <div>
            <label className="block text-sm font-medium mb-2">Images</label>
            <ImageUploader images={form.imageUrls} onChange={urls => setField('imageUrls', urls)}/>
          </div>

          {/* Basic info */}
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-xs text-content-muted mb-1">Product Name *</label>
              <input value={form.name} onChange={e => setField('name', e.target.value)} className="input-base w-full" placeholder="e.g. Classic White T-Shirt"/>
            </div>
            <div className="col-span-2">
              <label className="block text-xs text-content-muted mb-1">Description *</label>
              <textarea value={form.description} onChange={e => setField('description', e.target.value)} className="input-base w-full" rows={3} placeholder="Product description (required)..."/>
            </div>
            <div>
              <label className="block text-xs text-content-muted mb-1">Price (MAD) *</label>
              <input type="number" value={form.price} onChange={e => setField('price', e.target.value)} className="input-base w-full" min={0} step="0.01"/>
            </div>
            <div>
              <label className="block text-xs text-content-muted mb-1">Discount Price (MAD)</label>
              <input type="number" value={form.discountPrice} onChange={e => setField('discountPrice', e.target.value)} className="input-base w-full" min={0} step="0.01" placeholder="Optional"/>
            </div>
            <div>
              <label className="block text-xs text-content-muted mb-1">Stock Quantity *</label>
              <input type="number" value={form.stockQuantity} onChange={e => setField('stockQuantity', e.target.value)} className="input-base w-full" min={0}/>
            </div>
            <div>
              <label className="block text-xs text-content-muted mb-1">SKU</label>
              <input value={form.sku} onChange={e => setField('sku', e.target.value)} className="input-base w-full" placeholder="KM-001"/>
            </div>
            <div>
              <label className="block text-xs text-content-muted mb-1">Category *</label>
              <select value={form.categoryId} onChange={e => setField('categoryId', e.target.value)} className="input-base w-full">
                <option value="">Select category</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-content-muted mb-1">Brand</label>
              <input value={form.brand} onChange={e => setField('brand', e.target.value)} className="input-base w-full" placeholder="e.g. Kechmara"/>
            </div>
            <div>
              <label className="block text-xs text-content-muted mb-1">Gender</label>
              <select value={form.gender} onChange={e => setField('gender', e.target.value)} className="input-base w-full">
                <option value="">All</option>
                {GENDERS.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-content-muted mb-1">Material</label>
              <select value={form.material} onChange={e => setField('material', e.target.value)} className="input-base w-full">
                <option value="">Select</option>
                {MATERIALS.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
          </div>

          {/* Toggles */}
          <div className="flex gap-6">
            {[{ label: 'Featured', key: 'isFeatured' }, { label: 'Active', key: 'isActive' }].map(({ label, key }) => (
              <label key={key} className="flex items-center gap-2 cursor-pointer">
                <div onClick={() => setField(key, !form[key as keyof typeof form])}
                  className="w-10 h-5 rounded-full transition-all relative"
                  style={{ background: form[key as keyof typeof form] ? '#E8502A' : 'var(--surface-subtle)' }}>
                  <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${form[key as keyof typeof form] ? 'left-5' : 'left-0.5'}`}/>
                </div>
                <span className="text-sm">{label}</span>
              </label>
            ))}
          </div>

          {/* Variants */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium">Size/Color Variants</label>
              <button type="button" onClick={addVariant} className="text-xs text-primary hover:underline">+ Add Variant</button>
            </div>
            {form.variants.length === 0 && (
              <p className="text-xs text-content-muted">No variants — use stock quantity above for global stock.</p>
            )}
            <div className="space-y-2">
              {form.variants.map((v: any, i: number) => (
                <VariantRow key={i} variant={v} index={i} onChange={changeVariant} onRemove={removeVariant}/>
              ))}
            </div>
          </div>
        </div>

        <div className="flex gap-3 px-6 py-4 border-t border-surface-border">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-surface-border text-sm hover:bg-surface-subtle transition-colors">Cancel</button>
          <button onClick={submit} className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white"
            style={{ background: 'linear-gradient(135deg,#E8502A,#F06644)' }}>
            {isEdit ? 'Save Changes' : 'Create Product'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Main Page ───────────────────────────────────────────────────────────────
export function AdminProducts() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [modal, setModal] = useState<'create' | 'edit' | null>(null)
  const [selected, setSelected] = useState<ProductDto | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [showBulkImport, setShowBulkImport] = useState(false) // disabled

  const { data, isLoading } = useQuery({
    queryKey: ['admin-products', page, search],
    queryFn: async () => {
      const res = await adminService.getProducts({ page, pageSize: 15, search: search || undefined })
      return res.data.data
    },
  })

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => { const r = await categoriesService.getAll(); return r.data.data },
  })

  const createMutation = useMutation({
    mutationFn: (d: CreateProductRequest) => productsService.create(d),
    onSuccess: () => { toast.success('Product created!'); qc.invalidateQueries({ queryKey: ['admin-products'] }); setModal(null) },
    onError:   (e: any) => toast.error(e.response?.data?.message || 'Error creating product'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateProductRequest }) => productsService.update(id, data),
    onSuccess: () => { toast.success('Product updated!'); qc.invalidateQueries({ queryKey: ['admin-products'] }); setModal(null) },
    onError:   (e: any) => toast.error(e.response?.data?.message || 'Error'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => productsService.delete(id),
    onSuccess: () => { toast.success('Deleted'); qc.invalidateQueries({ queryKey: ['admin-products'] }); setDeleteId(null) },
    onError:   () => toast.error('Failed to delete'),
  })

  const handleSave = (formData: any) => {
    if (modal === 'edit' && selected) {
      updateMutation.mutate({ id: selected.id, data: formData })
    } else {
      createMutation.mutate(formData)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <input value={search} onChange={e => { setSearch(e.target.value); setPage(1) }}
          placeholder="Search products…" className="input-base" style={{ width: 280 }}/>
        <div className="flex gap-2">
          <button disabled={true}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border border-surface-border hover:bg-surface-subtle transition-colors">
            📦 Bulk Import
          </button>
          <button onClick={() => { setSelected(null); setModal('create') }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white"
            style={{ background: 'linear-gradient(135deg,#E8502A,#F06644)' }}>
            + Add Product
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-surface-border text-xs text-content-muted uppercase tracking-widest">
                <th className="text-left p-3 pl-5">Product</th>
                <th className="text-left p-3">Category</th>
                <th className="text-right p-3">Price</th>
                <th className="text-right p-3">Stock</th>
                <th className="text-center p-3">Status</th>
                <th className="text-right p-3 pr-5">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr><td colSpan={6} className="text-center py-10 text-content-muted">Loading…</td></tr>
              )}
              {!isLoading && data?.items?.map(p => (
                <tr key={p.id} className="border-b border-surface-border last:border-0 hover:bg-surface-subtle transition-colors">
                  <td className="p-3 pl-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg overflow-hidden bg-surface-subtle flex-shrink-0">
                        {(p as any).mainImageUrl && <img src={(p as any).mainImageUrl} alt={p.name} className="w-full h-full object-cover"/>}
                      </div>
                      <div>
                        <p className="font-medium">{p.name}</p>
                        <p className="text-xs text-content-muted">{(p as any).sku || p.id.substring(0,8)}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-3 text-content-muted">{(p as any).categoryName}</td>
                  <td className="p-3 text-right font-semibold">
                    {(p as any).discountPrice ? (
                      <span>
                        <span className="text-green-400">{formatPrice((p as any).discountPrice)}</span>
                        <span className="line-through text-content-muted text-xs ml-1">{formatPrice(p.price)}</span>
                      </span>
                    ) : formatPrice(p.price)}
                  </td>
                  <td className="p-3 text-right">
                    <span className={`font-medium ${(p as any).stockQuantity <= 5 ? 'text-red-400' : (p as any).stockQuantity <= 20 ? 'text-yellow-400' : 'text-green-400'}`}>
                      {(p as any).stockQuantity}
                    </span>
                  </td>
                  <td className="p-3 text-center">
                    <span className={`text-[11px] px-2 py-0.5 rounded-full font-semibold ${(p as any).isActive ? 'bg-green-400/10 text-green-400' : 'bg-gray-400/10 text-gray-400'}`}>
                      {(p as any).isActive ? 'Active' : 'Inactive'}
                    </span>
                    {(p as any).isFeatured && (
                      <span className="ml-1 text-[11px] px-2 py-0.5 rounded-full bg-yellow-400/10 text-yellow-400 font-semibold">Featured</span>
                    )}
                  </td>
                  <td className="p-3 pr-5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => { setSelected(p as any); setModal('edit') }}
                        className="text-xs px-3 py-1.5 rounded-lg border border-surface-border hover:bg-surface-subtle transition-colors">
                        Edit
                      </button>
                      <button onClick={() => setDeleteId(p.id)}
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
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              className="px-3 py-1.5 rounded-lg border border-surface-border text-sm disabled:opacity-40">← Prev</button>
            <span className="text-sm text-content-muted">Page {page} of {data.totalPages}</span>
            <button onClick={() => setPage(p => p + 1)} disabled={page >= data.totalPages}
              className="px-3 py-1.5 rounded-lg border border-surface-border text-sm disabled:opacity-40">Next →</button>
          </div>
        )}
      </div>

      {/* Modals */}
      {(modal === 'create' || modal === 'edit') && (
        <ProductModal
          product={modal === 'edit' ? selected : null}
          categories={categories}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}

      {showBulkImport && null}

      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.6)' }}>
          <div className="glass-card p-6 max-w-sm w-full mx-4">
            <h3 className="font-semibold mb-2">Delete Product?</h3>
            <p className="text-sm text-content-muted mb-6">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 py-2 rounded-xl border border-surface-border text-sm">Cancel</button>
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
