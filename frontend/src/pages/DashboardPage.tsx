import { Navigate } from 'react-router-dom'

// Legacy /dashboard route — redirects to new /admin panel
export function DashboardPage() {
  return <Navigate to="/admin" replace />
}
