// src/types/index.ts

// ── Product ───────────────────────────────────────────────────────────────────

export type Variant = {
  id:       string
  sku:      string
  color:    string
  colorHex: string
  size:     string
  stock:    number
  isActive: boolean
}

export type Product = {
  id:             string
  slug:           string
  name:           string
  description:    string
  details?:       string
  category:       string
  tags:           string[]
  images:         string[]
  basePrice:      number
  basePriceInr?:  number
  isActive:       boolean
  isFeatured:     boolean
  seoTitle?:      string
  seoDescription?: string
  createdAt:      string
  updatedAt:      string
  variants:       Variant[]
  reviews?:       Review[]
  _count?:        { reviews: number }
  avgRating?:     number
}

// ── Cart ──────────────────────────────────────────────────────────────────────

export type CartItem = {
  id:        string
  productId: string
  variantId: string
  quantity:  number
  product:   Pick<Product, 'id' | 'name' | 'images' | 'basePrice' | 'basePriceInr' | 'slug'>
  variant:   Variant
}

// ── Order ─────────────────────────────────────────────────────────────────────

export type OrderStatus =
  | 'PENDING' | 'PAID' | 'IN_PRODUCTION'
  | 'SHIPPED' | 'DELIVERED' | 'REFUNDED' | 'CANCELLED'

export type OrderItem = {
  id:          string
  productName: string
  variantSku:  string
  color:       string
  size:        string
  quantity:    number
  unitPrice:   number
  total:       number
}

export type Order = {
  id:             string
  orderNumber:    string
  status:         OrderStatus
  currency:       string
  subtotal:       number
  shippingCost:   number
  tax:            number
  discount:       number
  total:          number
  couponCode?:    string
  paymentMethod?: string
  trackingNumber?: string
  carrier?:       string
  createdAt:      string
  items:          OrderItem[]
  address?:       Address
}

// ── User ──────────────────────────────────────────────────────────────────────

export type UserRole = 'CUSTOMER' | 'ADMIN'

export type User = {
  id:    string
  email: string
  name?: string
  image?: string
  role:  UserRole
}

// ── Address ───────────────────────────────────────────────────────────────────

export type Address = {
  id:         string
  name:       string
  line1:      string
  line2?:     string
  city:       string
  state:      string
  postalCode: string
  country:    string
  phone?:     string
  isDefault:  boolean
}

// ── Review ────────────────────────────────────────────────────────────────────

export type Review = {
  id:        string
  rating:    number
  title?:    string
  body:      string
  verified:  boolean
  createdAt: string
  user:      Pick<User, 'id' | 'name' | 'image'>
}

// ── Coupon ────────────────────────────────────────────────────────────────────

export type Coupon = {
  code:          string
  type:          'PERCENTAGE' | 'FIXED'
  value:         number
  minOrderValue?: number
}

// ── Currency ──────────────────────────────────────────────────────────────────

export type Currency = 'USD' | 'INR'

export type CurrencyConfig = {
  code:    Currency
  symbol:  string
  locale:  string
  convert: (usdPrice: number, inrOverride?: number | null) => number
}

// ── Filters ───────────────────────────────────────────────────────────────────

export type ProductFilters = {
  category?: string
  colors?:   string[]
  sizes?:    string[]
  minPrice?: number
  maxPrice?: number
  sortBy?:   'price_asc' | 'price_desc' | 'newest' | 'popular'
  q?:        string
}

// ── API responses ─────────────────────────────────────────────────────────────

export type ApiResponse<T> = {
  data?: T
  error?: string
  message?: string
}

export type PaginatedResponse<T> = {
  data:  T[]
  total: number
  page:  number
  pages: number
}
