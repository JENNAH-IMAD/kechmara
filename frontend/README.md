# Aetherstore – Premium E-Commerce Frontend

A production-ready, enterprise-grade React + TypeScript e-commerce frontend.

---

## 🚀 Tech Stack

| Layer          | Technology                         |
|---------------|-------------------------------------|
| Framework      | React 18 + Vite                    |
| Language       | TypeScript (strict)                |
| Styling        | Tailwind CSS v3                    |
| State          | Zustand (persisted)                |
| Data Fetching  | TanStack React Query               |
| Forms          | React Hook Form + Zod              |
| Animation      | Framer Motion                      |
| Routing        | React Router v6                    |
| HTTP Client    | Axios (JWT interceptor + refresh)  |
| Notifications  | React Hot Toast                    |

---

## 📁 Project Structure

```
src/
├── App.tsx                    # Root router
├── main.tsx                   # Entry + providers
│
├── components/
│   ├── ui/                    # Reusable primitives
│   │   ├── Button.tsx
│   │   ├── Badge.tsx
│   │   ├── Input.tsx
│   │   ├── Card.tsx
│   │   ├── Skeleton.tsx
│   │   ├── Stars.tsx
│   │   ├── Modal.tsx
│   │   ├── Drawer.tsx
│   │   └── index.ts
│   │
│   ├── layout/                # App shell
│   │   ├── Navbar.tsx         # Scrolled navbar + mobile drawer
│   │   ├── Footer.tsx
│   │   ├── PageLayout.tsx     # Page wrapper with animation
│   │   └── index.ts
│   │
│   ├── product/               # Product-domain components
│   │   ├── ProductCard.tsx    # Hover, wishlist, quick-add
│   │   ├── ProductFilters.tsx # Sidebar filter panel
│   │   └── index.ts
│   │
│   ├── cart/
│   │   ├── CartItem.tsx       # Line item with qty stepper
│   │   └── CartSummary.tsx    # Coupon + totals + CTA
│   │
│   ├── checkout/
│   │   └── StepIndicator.tsx  # Progress stepper
│   │
│   └── dashboard/
│       ├── AdminSidebar.tsx
│       ├── StatCard.tsx
│       └── RevenueChart.tsx
│
├── pages/
│   ├── HomePage.tsx           # Hero, categories, featured, promo, newsletter
│   ├── ShopPage.tsx           # Search, sort, filters, grid
│   ├── ProductPage.tsx        # Gallery, details, tabs
│   ├── CartPage.tsx
│   ├── CheckoutPage.tsx       # 4-step checkout with Stripe UI
│   ├── AuthPage.tsx           # Login / Register / Forgot
│   ├── OrdersPage.tsx
│   ├── WishlistPage.tsx
│   └── DashboardPage.tsx      # Admin panel
│
├── store/
│   ├── cart.store.ts          # Persisted cart (Zustand)
│   ├── auth.store.ts          # JWT auth state
│   ├── wishlist.store.ts      # Persisted wishlist
│   └── ui.store.ts            # Mobile menu, theme
│
├── services/
│   ├── api.ts                 # Axios + JWT interceptor + auto-refresh
│   ├── products.service.ts
│   ├── auth.service.ts
│   └── orders.service.ts
│
├── hooks/
│   ├── useProducts.ts         # TanStack Query wrapper
│   ├── useDebounce.ts
│   └── useScrolled.ts
│
├── types/
│   └── index.ts               # All TypeScript interfaces
│
├── constants/
│   └── index.ts               # Products, orders, routes, config
│
├── utils/
│   └── index.ts               # formatPrice, cn, localStorage, etc.
│
└── styles/
    └── globals.css            # Tailwind + custom design tokens
```

---

## 🛠️ Getting Started

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build
```

---

## 🔧 Environment Variables

Create a `.env` file:

```env
VITE_API_URL=http://localhost:5000/api
VITE_STRIPE_PUBLIC_KEY=pk_test_...
```

---

## 🔐 Backend Integration (.NET)

Replace the mock data in `src/constants/index.ts` with real API calls via the service files:

```ts
// src/hooks/useProducts.ts
import { productsService } from '@/services/products.service'

// Replace mock with:
queryFn: () => productsService.getAll(filters).then(r => r.data.data)
```

The Axios instance in `src/services/api.ts` automatically:
- Attaches JWT Bearer tokens to all requests
- Handles 401 → auto-refresh token → retry original request
- Redirects to `/auth` if refresh fails

---

## 💳 Stripe Integration

```bash
npm install @stripe/react-stripe-js @stripe/stripe-js
```

Wrap your checkout with `<Elements>` and replace the card input fields in `CheckoutPage.tsx` with `<CardElement />`.

---

## 🎨 Design Tokens

Colors, fonts, animations, and shadows are defined in:
- `tailwind.config.js` – Tailwind theme extension
- `src/styles/globals.css` – Custom CSS layers

---

## 📱 Responsive Breakpoints

| Screen | Grid      |
|--------|-----------|
| Mobile | 1 column  |
| sm     | 2 columns |
| lg     | 3–4 columns|

Navbar collapses to hamburger drawer on mobile.
Admin sidebar is desktop-only.
