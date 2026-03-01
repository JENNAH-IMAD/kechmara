import { Routes, Route, Navigate } from 'react-router-dom'
import { HomePage }        from '@/pages/HomePage'
import { ShopPage }        from '@/pages/ShopPage'
import { ProductPage }     from '@/pages/ProductPage'
import { CartPage }        from '@/pages/CartPage'
import { CheckoutPage }    from '@/pages/CheckoutPage'
import { AuthPage }        from '@/pages/AuthPage'
import { OrdersPage }      from '@/pages/OrdersPage'
import { WishlistPage }    from '@/pages/WishlistPage'
import { TrackOrderPage }  from '@/pages/TrackOrderPage'
import { AdminLayout }     from '@/components/admin/AdminLayout'
import {
  AdminDashboard, AdminProducts, AdminOrders,
  AdminUsers, AdminInventory, AdminCategories, AdminCoupons,
} from '@/pages/admin'
import { useAuthStore }    from '@/store/auth.store'

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user } = useAuthStore()
  if (!isAuthenticated) return <Navigate to="/auth" replace/>
  if (user?.role !== 'Admin') return <Navigate to="/" replace/>
  return <>{children}</>
}

function AdminPage({ children }: { children: React.ReactNode }) {
  return (
    <AdminRoute>
      <AdminLayout>{children}</AdminLayout>
    </AdminRoute>
  )
}

export default function App() {
  return (
    <Routes>
      {/* Public store */}
      <Route path="/"              element={<HomePage />}/>
      <Route path="/shop"          element={<ShopPage />}/>
      <Route path="/product/:id"   element={<ProductPage />}/>
      <Route path="/cart"          element={<CartPage />}/>
      <Route path="/checkout"      element={<CheckoutPage />}/>
      <Route path="/auth"          element={<AuthPage />}/>
      <Route path="/orders"        element={<OrdersPage />}/>
      <Route path="/wishlist"      element={<WishlistPage />}/>
      <Route path="/track-order"   element={<TrackOrderPage />}/>

      {/* Admin */}
      <Route path="/admin"              element={<AdminPage><AdminDashboard /></AdminPage>}/>
      <Route path="/admin/products"     element={<AdminPage><AdminProducts /></AdminPage>}/>
      <Route path="/admin/orders"       element={<AdminPage><AdminOrders /></AdminPage>}/>
      <Route path="/admin/users"        element={<AdminPage><AdminUsers /></AdminPage>}/>
      <Route path="/admin/inventory"    element={<AdminPage><AdminInventory /></AdminPage>}/>
      <Route path="/admin/categories"   element={<AdminPage><AdminCategories /></AdminPage>}/>
      <Route path="/admin/coupons"      element={<AdminPage><AdminCoupons /></AdminPage>}/>

      {/* Legacy redirect */}
      <Route path="/dashboard" element={<Navigate to="/admin" replace/>}/>
      <Route path="*"          element={<Navigate to="/" replace/>}/>
    </Routes>
  )
}
