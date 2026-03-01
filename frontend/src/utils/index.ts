import { clsx, type ClassValue } from 'clsx'
// ─── Tailwind class merge ─────────────────────────────────────────────────────
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}

// ─── Number formatting ────────────────────────────────────────────────────────
export function formatPrice(value: number): string {
  return `${new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.round(value))} dh`
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value)
}

// ─── Percentage ───────────────────────────────────────────────────────────────
export function getDiscountPercent(price: number, original: number): number {
  if (original <= price) return 0
  return Math.round((1 - price / original) * 100)
}

// ─── Coupon logic ─────────────────────────────────────────────────────────────
export function applyCouponDiscount(discountPercent: number, subtotal: number): number {
  return Math.round((subtotal * discountPercent / 100) * 100) / 100
}

// ─── Input debounce ───────────────────────────────────────────────────────────
export function debounce<T extends (...args: unknown[]) => void>(fn: T, delay: number): T {
  let timer: ReturnType<typeof setTimeout>
  return ((...args: unknown[]) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), delay)
  }) as T
}

// ─── Local Storage helpers ────────────────────────────────────────────────────
export function localGet<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

export function localSet(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    console.warn('localStorage write failed')
  }
}

export function localRemove(key: string): void {
  localStorage.removeItem(key)
}

// ─── String helpers ───────────────────────────────────────────────────────────
export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase()
}

export function truncate(str: string, max: number): string {
  return str.length > max ? str.slice(0, max) + '…' : str
}

// ─── Scroll lock ──────────────────────────────────────────────────────────────
export function lockScroll(): void {
  document.body.style.overflow = 'hidden'
}

export function unlockScroll(): void {
  document.body.style.overflow = ''
}

// ─── Scroll to top ────────────────────────────────────────────────────────────
export function scrollToTop(): void {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
