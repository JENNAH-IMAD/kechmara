import React, { useEffect } from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import App from './App'
import './styles/globals.css'
import { useAuthStore } from './store/auth.store'
import { useCartStore } from './store/cart.store'

// Apply saved theme before first render
try {
  const raw = localStorage.getItem('km-ui')
  const theme = raw ? JSON.parse(raw)?.state?.theme ?? 'dark' : 'dark'
  document.documentElement.classList.add(theme)
} catch {
  document.documentElement.classList.add('dark')
}

const qc = new QueryClient({
  defaultOptions: { queries: { staleTime: 1000 * 60 * 5, retry: 1 } },
})

// Bootstrap component – load cart if user is authenticated
function AppWithBootstrap() {
  const { isAuthenticated } = useAuthStore()
  const { fetchCart }       = useCartStore()

  useEffect(() => {
    if (isAuthenticated) {
      fetchCart().catch(() => {/* ignore */})
    }
  }, [isAuthenticated])

  return (
    <>
      <App />
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: 'var(--bg-card)',
            color: 'var(--text)',
            border: '1px solid var(--border)',
            borderRadius: '14px',
            fontFamily: '"DM Sans", sans-serif',
            fontSize: '14px',
          },
          success: { iconTheme: { primary: '#22D3A0', secondary: 'var(--bg-card)' } },
          error:   { iconTheme: { primary: '#F87171', secondary: 'var(--bg-card)' } },
        }}
      />
    </>
  )
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={qc}>
      <BrowserRouter>
        <AppWithBootstrap />
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>,
)
