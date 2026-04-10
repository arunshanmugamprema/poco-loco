// src/app/(store)/products/page.tsx
import { Suspense } from 'react'
import type { Metadata } from 'next'
import { prisma } from '@/lib/db/prisma'
import ProductCard from '@/components/product/ProductCard'
import ProductFiltersPanel from '@/components/product/ProductFiltersPanel'
import ProductSortBar from '@/components/product/ProductSortBar'
import ProductGridSkeleton from '@/components/product/ProductGridSkeleton'

export const metadata: Metadata = {
  title: 'All Products',
  description: 'Browse our full collection of premium heavyweight t-shirts.',
}

type SearchParams = {
  category?: string
  colors?:   string
  sizes?:    string
  minPrice?: string
  maxPrice?: string
  sort?:     string
  q?:        string
  page?:     string
}

const CATEGORIES = ['essentials', 'graphic', 'premium', 'seasonal']
const COLORS = [
  { name: 'Midnight Black', hex: '#1a1a1a' },
  { name: 'Cloud White',    hex: '#f5f5f0' },
  { name: 'Desert Sand',    hex: '#c9b89a' },
  { name: 'Forest Moss',    hex: '#4a7c59' },
  { name: 'Slate Blue',     hex: '#2d4a6e' },
  { name: 'Burnt Rust',     hex: '#8b3a2a' },
]
const SIZES = ['XS', 'S', 'M', 'L', 'XL', '2XL']

async function getProducts(params: SearchParams) {
  const page    = Math.max(1, parseInt(params.page ?? '1'))
  const perPage = 12
  const skip    = (page - 1) * perPage
  const where: any = { isActive: true }

  if (params.category) where.category = params.category
  if (params.q)        where.name = { contains: params.q, mode: 'insensitive' }
  if (params.colors) {
    const cols = params.colors.split(',').filter(Boolean)
    if (cols.length) where.variants = { some: { color: { in: cols }, isActive: true } }
  }
  if (params.sizes) {
    const szs = params.sizes.split(',').filter(Boolean)
    if (szs.length) where.variants = { ...(where.variants ?? {}), some: { size: { in: szs }, stock: { gt: 0 } } }
  }
  if (params.minPrice || params.maxPrice) {
    where.basePrice = {}
    if (params.minPrice) where.basePrice.gte = parseFloat(params.minPrice)
    if (params.maxPrice) where.basePrice.lte = parseFloat(params.maxPrice)
  }

  let orderBy: any = { createdAt: 'desc' }
  if (params.sort === 'price_asc')  orderBy = { basePrice: 'asc' }
  if (params.sort === 'price_desc') orderBy = { basePrice: 'desc' }
  if (params.sort === 'popular')    orderBy = { reviews: { _count: 'desc' } }

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where, orderBy, skip, take: perPage,
      include: {
        variants: { where: { isActive: true }, orderBy: { size: 'asc' } },
        reviews:  { select: { rating: true } },
      },
    }),
    prisma.product.count({ where }),
  ])

  return { products, total, page, pages: Math.ceil(total / perPage) }
}

// ── Wrapped client components needing their own Suspense ─────────────────────

function FiltersWrapper({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<div className="w-56 space-y-4 animate-pulse"><div className="h-4 skeleton w-3/4" /></div>}>
      <ProductFiltersPanel
        categories={CATEGORIES}
        colors={COLORS}
        sizes={SIZES}
        current={searchParams}
      />
    </Suspense>
  )
}

function SortWrapper({ total, sort }: { total: number; sort?: string }) {
  return (
    <Suspense fallback={<div className="h-8 skeleton w-48" />}>
      <ProductSortBar total={total} current={sort} />
    </Suspense>
  )
}

export default async function ProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const { products, total, page, pages } = await getProducts(searchParams)

  const heading = searchParams.category
    ? searchParams.category.charAt(0).toUpperCase() + searchParams.category.slice(1)
    : searchParams.q
      ? `Results for "${searchParams.q}"`
      : 'All Products'

  return (
    <div className="container-wide py-10 md:py-16">

      {/* Page header */}
      <div className="mb-8">
        <h1 className="font-display text-4xl mb-1">{heading}</h1>
        <p className="text-sm text-brand-500">{total} styles</p>
      </div>

      <div className="flex gap-10">

        {/* Filters sidebar */}
        <aside className="hidden lg:block w-56 flex-shrink-0">
          <FiltersWrapper searchParams={searchParams} />
        </aside>

        {/* Main content */}
        <div className="flex-1 min-w-0">
          <SortWrapper total={total} sort={searchParams.sort} />

          <Suspense fallback={<ProductGridSkeleton count={12} />}>
            {products.length > 0 ? (
              <div className="product-grid mt-6">
                {products.map((p, i) => (
                  <ProductCard key={p.id} product={p as any} priority={i < 4} />
                ))}
              </div>
            ) : (
              <div className="text-center py-24">
                <p className="font-display text-2xl mb-2">No products found</p>
                <p className="text-brand-500 text-sm">Try adjusting your filters or{' '}
                  <a href="/products" className="underline hover:text-accent">view all</a>
                </p>
              </div>
            )}
          </Suspense>

          {/* Pagination */}
          {pages > 1 && (
            <div className="flex justify-center gap-2 mt-12">
              {Array.from({ length: pages }, (_, i) => i + 1).map(p => {
                const params = new URLSearchParams()
                if (searchParams.category) params.set('category', searchParams.category)
                if (searchParams.q)        params.set('q',        searchParams.q)
                if (searchParams.sort)     params.set('sort',     searchParams.sort)
                if (searchParams.colors)   params.set('colors',   searchParams.colors)
                if (searchParams.sizes)    params.set('sizes',    searchParams.sizes)
                params.set('page', String(p))
                return (
                  <a
                    key={p}
                    href={`?${params.toString()}`}
                    className={`w-10 h-10 flex items-center justify-center text-sm font-medium
                      transition border ${p === page
                        ? 'bg-brand-900 text-white border-brand-900'
                        : 'border-black/15 dark:border-white/15 hover:border-brand-900 dark:hover:border-white'
                      }`}
                  >
                    {p}
                  </a>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
