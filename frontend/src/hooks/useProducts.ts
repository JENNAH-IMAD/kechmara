import { useQuery } from '@tanstack/react-query'
import { productsService } from '@/services/products.service'
import type { ProductFilters, ProductSummary, Product } from '@/types'

/**
 * Converts the frontend `ProductFilters` shape to the flat query-param object expected by
 * the backend. Undefined/falsy values are dropped so they don't pollute the URL.
 */
function filtersToParams(filters?: Partial<ProductFilters>) {
  if (!filters) return {}
  return {
    search:     filters.search     || undefined,
    categoryId: filters.categoryId || undefined,
    minPrice:   filters.minPrice,
    maxPrice:   filters.maxPrice,
    isFeatured: filters.isFeatured,
    inStock:    filters.inStock    || undefined,
    brand:      filters.brand      || undefined,
    gender:     filters.gender     || undefined,
    material:   filters.material   || undefined,
    sortBy:     filters.sortBy     || 'createdAt',
    sortOrder:  filters.sortOrder  || 'desc',
  }
}

/**
 * Normalizes a backend `ProductSummary` response to the frontend shape used by components.
 * - Maps `mainImageUrl` → `image` for consistent image access.
 * - Derives `badge` from the presence of `discountPrice`.
 * - Maps `stockQuantity` → `stock` and `reviewCount` → `reviews`.
 */
export function normalizeProduct(p: ProductSummary): ProductSummary {
  return {
    ...p,
    image:   p.mainImageUrl ?? p.image,
    badge:   p.discountPrice ? 'Sale' : undefined,
    stock:   p.stockQuantity,
    reviews: p.reviewCount,
  }
}

export function normalizeFullProduct(p: Product): Product {
  return {
    ...p,
    image:   p.images?.find(i => i.isMain)?.imageUrl ?? p.images?.[0]?.imageUrl ?? '',
    badge:   p.discountPrice ? 'Sale' : undefined,
    stock:   p.stockQuantity,
    reviews: p.reviewCount,
  }
}

export function useProducts(filters?: Partial<ProductFilters>, page = 1, pageSize = 12) {
  return useQuery({
    queryKey: ['products', filters, page, pageSize],
    queryFn: async () => {
      const params = filtersToParams(filters)
      const { data } = await productsService.getAll({ ...params, page, pageSize })
      const result = data.data
      return {
        ...result,
        items: result.items.map(normalizeProduct),
      }
    },
    staleTime: 1000 * 60 * 2,
  })
}

export function useProduct(id: string) {
  return useQuery({
    queryKey: ['product', id],
    queryFn: async () => {
      const { data } = await productsService.getById(id)
      return normalizeFullProduct(data.data)
    },
    enabled: !!id,
  })
}

export function useFeaturedProducts() {
  return useQuery({
    queryKey: ['products', 'featured'],
    queryFn: async () => {
      const { data } = await productsService.getFeatured()
      return data.data.map(normalizeFullProduct)
    },
    staleTime: 1000 * 60 * 5,
  })
}
