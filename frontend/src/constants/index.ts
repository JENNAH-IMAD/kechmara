/// <reference types="vite/client" />

// ─── App ──────────────────────────────────────────────────────────────────────
export const APP_NAME = 'KECHMARA'
export const APP_TAGLINE = 'KM'
export const APP_DESCRIPTION = 'Curated premium products — Kechmara quality guaranteed.'
export const BRAND_COLOR = '#E8502A'

// ─── API ──────────────────────────────────────────────────────────────────────
export const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5050/api'

// ─── Auth ──────────────────────────────────────────────────────────────────────
export const TOKEN_KEY = 'ae_access_token'
export const REFRESH_TOKEN_KEY = 'ae_refresh_token'

// ─── Pagination ───────────────────────────────────────────────────────────────
export const DEFAULT_PAGE_SIZE = 12

// ─── Shipping options ─────────────────────────────────────────────────────────
export const SHIPPING_OPTIONS = [
  { id: 'standard', label: 'Standard Shipping', time: '5–7 business days', price: 12 },
  { id: 'express',  label: 'Express Shipping',  time: '1–2 business days', price: 25 },
  { id: 'overnight',label: 'Overnight Delivery', time: 'Next business day',  price: 45 },
] as const

// ─── Payment methods ──────────────────────────────────────────────────────────
export const PAYMENT_METHODS = [
  { id: 'stripe', label: 'Credit / Debit Card', sub: 'Visa, Mastercard, Amex', icon: 'credit-card' },
  { id: 'paypal', label: 'PayPal',               sub: 'Fast & secure checkout', icon: 'shield'      },
] as const

// ─── Order statuses ───────────────────────────────────────────────────────────
export const ORDER_STATUS_MAP: Record<string, { color: string; bg: string; border: string }> = {
  Pending:    { color: '#8A8178', bg: 'rgba(138,129,120,0.12)', border: 'rgba(138,129,120,0.2)'  },
  Processing: { color: '#FBBF24', bg: 'rgba(251,191,36,0.12)',  border: 'rgba(251,191,36,0.25)'  },
  Shipped:    { color: '#F06644', bg: 'rgba(240,102,68,0.12)',  border: 'rgba(240,102,68,0.25)'  },
  Delivered:  { color: '#22D3A0', bg: 'rgba(34,211,160,0.12)',  border: 'rgba(34,211,160,0.25)'  },
  Cancelled:  { color: '#F87171', bg: 'rgba(248,113,113,0.12)', border: 'rgba(248,113,113,0.25)' },
}

// ─── Clothing Categories (for static references) ──────────────────────────────
export const CATEGORIES = [
  { id: 'tshirts',   name: 'T-Shirts & Tops',    color: '#E8502A' },
  { id: 'shirts',    name: 'Shirts',              color: '#F06644' },
  { id: 'jackets',   name: 'Jackets & Outerwear', color: '#C43E1C' },
  { id: 'trousers',  name: 'Trousers & Pants',    color: '#FF7A57' },
  { id: 'dresses',   name: 'Dresses & Skirts',    color: '#6C63FF' },
  { id: 'knitwear',  name: 'Knitwear',            color: '#22D3A0' },
  { id: 'access',    name: 'Accessories',          color: '#E8502A' },
  { id: 'exclusives',name: 'Exclusives',           color: '#F5C842' },
]

// ─── Mock Products (clothing — used as fallback only) ─────────────────────────
export const MOCK_PRODUCTS = [
  {
    id: 1, name: 'KM Essential White Tee', price: 450, originalPrice: 450,
    rating: 4.9, reviews: 312, category: 'T-Shirts & Tops', badge: 'Best Seller', stock: 80,
    gender: 'Men', material: 'Cotton',
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80',
    description: 'Notre t-shirt signature en coton pima 200g. Coupe droite, col rond renforcé.',
    specifications: { Brand: 'Kechmara', Material: 'Coton Pima 200g', Fit: 'Regular', Care: 'Lavage 30°C', Gender: 'Men' },
  },
  {
    id: 2, name: 'KM Oxford Button-Down', price: 980, originalPrice: 980,
    rating: 4.8, reviews: 267, category: 'Shirts', badge: 'New', stock: 55,
    gender: 'Men', material: 'Cotton',
    image: 'https://images.unsplash.com/photo-1603252109303-2751441dd157?w=600&q=80',
    description: 'Chemise Oxford 100% coton. Col button-down, poche poitrine.',
    specifications: { Brand: 'Kechmara', Material: 'Oxford Cotton', Fit: 'Slim', Care: 'Lavage 30°C', Gender: 'Men' },
  },
  {
    id: 3, name: 'KM Varsity Bomber', price: 2800, originalPrice: 2800,
    rating: 4.9, reviews: 78, category: 'Jackets & Outerwear', badge: 'Limited', stock: 20,
    gender: 'Men', material: 'Wool',
    image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&q=80',
    description: 'Bomber varsity en laine bouillie avec bandes contrastées en cuir.',
    specifications: { Brand: 'Kechmara', Material: 'Laine bouillie', Fit: 'Regular', Care: 'Nettoyage à sec', Gender: 'Men' },
  },
  {
    id: 4, name: 'KM Linen Midi Dress', price: 1600, originalPrice: 1600,
    rating: 4.8, reviews: 234, category: 'Dresses & Skirts', badge: 'New', stock: 38,
    gender: 'Women', material: 'Linen',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&q=80',
    description: 'Robe midi en lin lavé. Col V, manches 3/4, ceinture à nouer.',
    specifications: { Brand: 'Kechmara', Material: 'Lin lavé', Fit: 'Relaxed', Care: 'Lavage 30°C', Gender: 'Women' },
  },
  {
    id: 5, name: 'KM Cashmere Cardigan', price: 3200, originalPrice: 3200,
    rating: 4.9, reviews: 77, category: 'Knitwear', badge: 'Exclusive', stock: 18,
    gender: 'Unisex', material: 'Cashmere',
    image: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=600&q=80',
    description: 'Cardigan en cachemire grade A, 2 fils. Boutons nacre, poches côté.',
    specifications: { Brand: 'Kechmara', Material: 'Cachemire Grade A', Fit: 'Relaxed', Care: 'Lavage main', Gender: 'Unisex' },
  },
  {
    id: 6, name: 'KM Tailored Blazer', price: 2600, originalPrice: 2600,
    rating: 4.8, reviews: 112, category: 'Jackets & Outerwear', badge: null, stock: 22,
    gender: 'Women', material: 'Wool',
    image: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=600&q=80',
    description: 'Blazer tailleur en laine crépon. Col tailleur, poches fendues.',
    specifications: { Brand: 'Kechmara', Material: 'Laine crépon', Fit: 'Tailored', Care: 'Nettoyage à sec', Gender: 'Women' },
  },
  {
    id: 7, name: 'KM Canvas Tote', price: 650, originalPrice: 650,
    rating: 4.8, reviews: 423, category: 'Accessories', badge: null, stock: 100,
    gender: 'Unisex', material: 'Cotton',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&q=80',
    description: 'Tote bag en canvas 100% coton épais. Anses longues, poche intérieure zippée.',
    specifications: { Brand: 'Kechmara', Material: 'Canvas Coton', Dimensions: '40×35×12cm', Gender: 'Unisex' },
  },
  {
    id: 8, name: 'KM Heritage Wool Coat', price: 6500, originalPrice: 6500,
    rating: 5.0, reviews: 22, category: 'Exclusives', badge: 'Edition Limitée', stock: 5,
    gender: 'Unisex', material: 'Wool',
    image: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=600&q=80',
    description: 'Manteau en lainage double face, savoir-faire marocain. Édition 100 pièces numérotées.',
    specifications: { Brand: 'Kechmara', Material: 'Lainage double face', Edition: '100 pièces', Gender: 'Unisex' },
  },
]

// ─── Mock Orders ──────────────────────────────────────────────────────────────
export const MOCK_ORDERS = [
  { id: '#KM-2026-001', date: 'Jan 12, 2026', status: 'Delivered' as const, items: 2, total: 1430, products: [MOCK_PRODUCTS[0], MOCK_PRODUCTS[1]] },
  { id: '#KM-2026-002', date: 'Jan 28, 2026', status: 'Shipped'   as const, items: 1, total: 2800, products: [MOCK_PRODUCTS[2]] },
  { id: '#KM-2026-003', date: 'Feb 5, 2026',  status: 'Processing' as const, items: 2, total: 4800, products: [MOCK_PRODUCTS[4]] },
  { id: '#KM-2026-004', date: 'Feb 20, 2026', status: 'Pending'   as const, items: 1, total: 650,  products: [MOCK_PRODUCTS[6]] },
]

// ─── Nav routes (public — no admin links) ─────────────────────────────────────
export const NAV_LINKS = [
  { label: 'Home',   path: '/' },
  { label: 'Shop',   path: '/shop' },
  { label: 'Orders', path: '/orders' },
]

// ─── Mega menu data (clothing brand) ─────────────────────────────────────────
export interface MegaMenuLink { label: string; to: string }
export interface MegaMenuCol  { title: string; links: MegaMenuLink[] }

export const MEGA_MENUS: Record<string, MegaMenuCol[]> = {
  'New Arrivals': [
    { title: 'JUST IN', links: [
      { label: 'This Week',    to: '/shop?sort=newest' },
      { label: 'Best Sellers', to: '/shop?sort=rating' },
      { label: 'Exclusives',   to: '/shop?cat=Exclusives' },
      { label: 'View All',     to: '/shop' },
    ]},
    { title: 'CLOTHING', links: [
      { label: 'T-Shirts', to: '/shop?cat=T-Shirts' },
      { label: 'Shirts',   to: '/shop?cat=Shirts' },
      { label: 'Jackets',  to: '/shop?cat=Jackets' },
      { label: 'Knitwear', to: '/shop?cat=Knitwear' },
      { label: 'Trousers', to: '/shop?cat=Trousers' },
    ]},
    { title: 'ACCESSORIES', links: [
      { label: 'Bags',     to: '/shop?cat=Accessories' },
      { label: 'Caps & Hats', to: '/shop?cat=Accessories' },
    ]},
  ],
  'Men': [
    { title: 'NEW IN', links: [
      { label: 'Exclusives',   to: '/shop?gender=Men&cat=Exclusives' },
      { label: 'Just Arrived', to: '/shop?gender=Men&sort=newest' },
      { label: 'Best Sellers', to: '/shop?gender=Men&sort=rating' },
    ]},
    { title: 'CLOTHING', links: [
      { label: 'T-Shirts', to: '/shop?gender=Men&cat=T-Shirts' },
      { label: 'Shirts',   to: '/shop?gender=Men&cat=Shirts' },
      { label: 'Knitwear', to: '/shop?gender=Men&cat=Knitwear' },
      { label: 'Jackets',  to: '/shop?gender=Men&cat=Jackets' },
      { label: 'Trousers', to: '/shop?gender=Men&cat=Trousers' },
    ]},
    { title: 'ACCESSORIES', links: [
      { label: 'Bags',      to: '/shop?gender=Men&cat=Accessories' },
      { label: 'Caps',      to: '/shop?gender=Men&cat=Accessories' },
      { label: 'Belts',     to: '/shop?gender=Men&cat=Accessories' },
      { label: 'Jewellery', to: '/shop?gender=Men&cat=Accessories' },
    ]},
  ],
  'Women': [
    { title: 'NEW IN', links: [
      { label: 'Exclusives',   to: '/shop?gender=Women&cat=Exclusives' },
      { label: 'Just Arrived', to: '/shop?gender=Women&sort=newest' },
      { label: 'Best Sellers', to: '/shop?gender=Women&sort=rating' },
    ]},
    { title: 'CLOTHING', links: [
      { label: 'Dresses', to: '/shop?gender=Women&cat=Dresses' },
      { label: 'Tops',    to: '/shop?gender=Women&cat=T-Shirts' },
      { label: 'Knitwear',to: '/shop?gender=Women&cat=Knitwear' },
      { label: 'Jackets', to: '/shop?gender=Women&cat=Jackets' },
      { label: 'Trousers',to: '/shop?gender=Women&cat=Trousers' },
      { label: 'Skirts',  to: '/shop?gender=Women&cat=Dresses' },
    ]},
    { title: 'ACCESSORIES', links: [
      { label: 'Bags',      to: '/shop?gender=Women&cat=Accessories' },
      { label: 'Scarves',   to: '/shop?gender=Women&cat=Accessories' },
      { label: 'Jewellery', to: '/shop?gender=Women&cat=Accessories' },
      { label: 'Belts',     to: '/shop?gender=Women&cat=Accessories' },
      { label: 'Hats',      to: '/shop?gender=Women&cat=Accessories' },
    ]},
  ],
  'Collections': [
    { title: 'SEASONS', links: [
      { label: 'Spring-Summer 2026', to: '/shop?sort=newest' },
      { label: 'Resort 2025',        to: '/shop' },
      { label: 'Autumn-Winter 2025', to: '/shop' },
    ]},
    { title: 'EDITORIAL', links: [
      { label: 'Essentials', to: '/shop' },
      { label: 'Gifting',    to: '/shop' },
      { label: 'Archive',    to: '/shop' },
    ]},
  ],
}


