// src/app/(store)/search/page.tsx
import type { Metadata } from 'next'
import { prisma } from '@/lib/db/prisma'
import ProductCard from '@/components/product/ProductCard'
import ProductGridSkeleton from '@/components/product/ProductGridSkeleton'
import { Suspense } from 'react'
import { Search } from 'lucide-react'
import SearchInput from '@/components/layout/SearchInput'

type Props = { searchParams: { q?: string } }

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const q = searchParams.q
  return {
    title: q ? `Search: "${q}"` : 'Search',
    description: q ? `Products matching "${q}"` : 'Search our collection',
  }
}

async function searchProducts(q: string) {
  if (!q.trim()) return []
  return prisma.product.findMany({
    where: {
      isActive: true,
      OR: [
        { name:        { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
        { category:    { contains: q, mode: 'insensitive' } },
        { tags:        { has: q.toLowerCase() } },
      ],
    },
    include: {
      variants: { where: { isActive: true } },
      reviews:  { select: { rating: true } },
    },
    take: 24,
    orderBy: { isFeatured: 'desc' },
  })
}

export default async function SearchPage({ searchParams }: Props) {
  const q        = searchParams.q?.trim() ?? ''
  const products = q ? await searchProducts(q) : []

  return (
    <div className="container-wide py-10 md:py-16">

      {/* Search bar */}
      <div className="max-w-xl mx-auto mb-12">
        <SearchInput initialValue={q} />
      </div>

      {!q ? (
        <div className="text-center py-20">
          <Search size={48} className="text-brand-200 dark:text-brand-700 mx-auto mb-4" />
          <p className="font-display text-2xl mb-2">What are you looking for?</p>
          <p className="text-brand-400 text-sm">Try "heavyweight tee", "oversized", or "black"</p>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="font-display text-3xl">
                {products.length > 0 ? `Results for "${q}"` : `No results for "${q}"`}
              </h1>
              {products.length > 0 && (
                <p className="text-brand-400 text-sm mt-1">{products.length} products</p>
              )}
            </div>
          </div>

          <Suspense fallback={<ProductGridSkeleton count={8} />}>
            {products.length > 0 ? (
              <div className="product-grid">
                {products.map((p, i) => (
                  <ProductCard key={p.id} product={p as any} priority={i < 4} />
                ))}
              </div>
            ) : (
              <div className="text-center py-16 border border-dashed border-black/15 dark:border-white/15">
                <p className="text-brand-400 mb-6">
                  We couldn't find anything matching "{q}".
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  {['Essentials', 'Heavyweight', 'Oversized', 'Graphic', 'Premium'].map(s => (
                    <a
                      key={s}
                      href={`/search?q=${encodeURIComponent(s)}`}
                      className="px-4 py-2 border border-black/12 dark:border-white/12 text-sm
                                 hover:border-brand-900 dark:hover:border-white transition"
                    >
                      {s}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </Suspense>
        </>
      )}
    </div>
  )
}
