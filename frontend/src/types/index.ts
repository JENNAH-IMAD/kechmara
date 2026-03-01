// ─── API Wrappers ──────────────────────────────────────────────────────────
export interface ApiResponse<T = void> {
  success: boolean
  message?: string
  data: T
}

export interface PaginatedResult<T> {
  items: T[]
  totalCount: number
  totalPages: number
  currentPage: number
  page: number
  pageSize: number
  hasNext: boolean
  hasPrev: boolean
}

// ─── Auth ──────────────────────────────────────────────────────────────────
export interface User {
  id: string
  firstName: string
  lastName: string
  email: string
  phoneNumber?: string
  role: 'Admin' | 'Customer'
  isEmailVerified: boolean
  createdAt: string
}

export interface AuthResponse {
  accessToken: string
  refreshToken: string
  expiresAt: string
  user: User
}

export interface AuthState {
  user: User | null
  accessToken: string | null
  refreshToken: string | null
  isAuthenticated: boolean
  setAuth: (user: User, token: string, refreshToken: string) => void
  setUser: (user: User) => void
  logout: () => void
}

// ─── Category ─────────────────────────────────────────────────────────────
export interface Category {
  id: string
  name: string
  description?: string
  imageUrl?: string
  productCount: number
  createdAt?: string
}

export interface CategoryDto {
  id: string
  name: string
  description?: string
  imageUrl?: string
  productCount: number
  createdAt?: string
}

// ─── Product ──────────────────────────────────────────────────────────────
export interface ProductImage {
  id: string
  imageUrl: string
  isMain: boolean
  sortOrder: number
}

export interface ProductVariant {
  id: string
  size: string
  color: string
  colorHex?: string
  stockQuantity: number
  sku: string
  priceAdjustment?: number
  isActive: boolean
}

export interface ProductReview {
  id: string
  rating: number
  comment?: string
  reviewerName: string
  createdAt: string
}

export interface ProductSummary {
  id: string
  name: string
  price: number
  discountPrice?: number
  mainImageUrl?: string
  // frontend aliases
  image?: string
  badge?: string
  rating: number
  reviewCount: number
  reviews?: number
  inStock: boolean
  stockQuantity: number
  stock?: number
  sku?: string
  categoryId: string
  categoryName: string
  brand?: string
  gender?: string
  material?: string
  isFeatured: boolean
  isActive: boolean
  createdAt: string
}

export interface Product extends ProductSummary {
  description: string
  sku: string
  stockQuantity: number
  hasVariants: boolean
  images: ProductImage[]
  variants: ProductVariant[]
  reviewsList?: ProductReview[]
}

export interface ProductDto {
  id: string
  name: string
  description: string
  price: number
  discountPrice?: number
  finalPrice: number
  stockQuantity: number
  sku: string
  brand?: string
  material?: string
  gender?: string
  rating: number
  reviewCount: number
  isFeatured: boolean
  isActive: boolean
  hasVariants: boolean
  inStock: boolean
  categoryId: string
  categoryName: string
  images: ProductImage[]
  variants: ProductVariant[]
  reviews: ProductReview[]
  mainImageUrl?: string
  createdAt: string
}

// ─── Create/Update ────────────────────────────────────────────────────────
export interface CreateProductRequest {
  name: string
  description: string
  price: number
  discountPrice?: number
  stockQuantity: number
  sku: string
  brand?: string
  material?: string
  gender?: string
  isFeatured?: boolean
  categoryId: string
  imageUrls: string[]
  variants?: CreateVariantRequest[]
}

export interface UpdateProductRequest {
  name?: string
  description?: string
  price?: number
  discountPrice?: number
  stockQuantity?: number
  brand?: string
  material?: string
  gender?: string
  isFeatured?: boolean
  isActive?: boolean
  categoryId?: string
  imageUrls?: string[]
}

export interface CreateVariantRequest {
  size: string
  color: string
  colorHex?: string
  stockQuantity: number
  sku: string
  priceAdjustment?: number
}

// ─── Cart ─────────────────────────────────────────────────────────────────
export interface CartItem {
  id: string
  productId: string
  variantId?: string
  productName: string
  variantInfo?: string
  price: number
  quantity: number
  imageUrl?: string
  inStock: boolean
  subTotal: number
}

export interface Cart {
  id: string
  items: CartItem[]
  totalAmount: number
  itemCount: number
  updatedAt: string
}

// ─── Orders ───────────────────────────────────────────────────────────────
export type OrderStatus = 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled'

export interface CreateOrderRequest {
  shippingAddress: string
  paymentMethod: string
  couponCode?: string
  notes?: string
  shippingCost?: number
}

export interface CreateGuestOrderRequest {
  guestEmail: string
  guestFirstName: string
  guestLastName: string
  guestPhone?: string
  shippingAddress: string
  paymentMethod: string
  couponCode?: string
  notes?: string
  shippingCost?: number
  items: Array<{ productId: string; variantId?: string; quantity: number }>
}

export interface UpdateOrderStatusRequest {
  status: string
  paymentStatus?: string
  trackingNumber?: string
}

export interface OrderItem {
  id: string
  productId: string
  variantId?: string
  productName: string
  variantInfo?: string
  quantity: number
  price: number
  imageUrl?: string
  subTotal: number
}

export interface Order {
  id: string
  orderNumber: string
  isGuestOrder: boolean
  customerName?: string
  customerEmail?: string
  totalAmount: number
  shippingCost: number
  status: OrderStatus
  paymentStatus: string
  shippingAddress: string
  paymentMethod: string
  couponCode?: string
  discountAmount?: number
  notes?: string
  trackingNumber?: string
  createdAt: string
  shippedAt?: string
  deliveredAt?: string
  items: OrderItem[]
}

// ─── Admin DTOs ───────────────────────────────────────────────────────────
export interface DashboardDto {
  totalRevenue: number
  totalUsers: number
  totalOrders: number
  totalProducts: number
  pendingOrders: number
  lowStockCount: number
  guestOrders: number
  topProducts: TopProductDto[]
  recentOrders: RecentOrderDto[]
  monthlyRevenue: MonthlyRevenueDto[]
}

export interface TopProductDto {
  id: string
  name: string
  totalSold: number
  revenue: number
  imageUrl?: string
}

export interface RecentOrderDto {
  id: string
  orderNumber: string
  customerName: string
  totalAmount: number
  status: string
  isGuestOrder: boolean
  createdAt: string
}

export interface MonthlyRevenueDto {
  month: number
  year: number
  monthName: string
  revenue: number
  orders: number
}

export interface LowStockProductDto {
  id: string
  name: string
  sku: string
  stockQuantity: number
  categoryName: string
}

export interface UserListDto {
  id: string
  firstName: string
  lastName: string
  email: string
  phoneNumber?: string
  role: string
  isEmailVerified: boolean
  orderCount: number
  totalSpent: number
  createdAt: string
}

export interface CreateAdminUserRequest {
  firstName: string
  lastName: string
  email: string
  password: string
  phoneNumber?: string
  role: string
}

export interface UpdateUserRequest {
  firstName?: string
  lastName?: string
  email?: string
  phoneNumber?: string
  role?: string
  isEmailVerified?: boolean
}

export interface CouponDto {
  id: string
  code: string
  discountPercentage: number
  expirationDate: string
  isActive: boolean
  maxUsage?: number
  usageCount: number
  createdAt: string
}

export interface CreateCouponRequest {
  code: string
  discountPercentage: number
  expirationDate: string
  isActive: boolean
  maxUsage?: number
}

// ─── Product Filters ──────────────────────────────────────────────────────
export interface ProductFilters {
  search?: string
  categoryId?: string
  minPrice?: number
  maxPrice?: number
  inStock?: boolean
  isFeatured?: boolean
  brand?: string
  gender?: string
  material?: string
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}
