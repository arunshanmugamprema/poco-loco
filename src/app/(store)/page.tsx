// src/app/(store)/page.tsx
import { Suspense } from 'react'
import { prisma } from '@/lib/db/prisma'
import HeroSection from '@/components/home/HeroSection'
import FeaturedProducts from '@/components/home/FeaturedProducts'
import CategoryGrid from '@/components/home/CategoryGrid'
import SocialProof from '@/components/home/SocialProof'
import NewsletterSection from '@/components/home/NewsletterSection'
import ProductGridSkeleton from '@/components/product/ProductGridSkeleton'

export const revalidate = 60  // ISR

async function getFeaturedProducts() {
  return prisma.product.findMany({
    where:   { isActive: true, isFeatured: true },
    include: {
      variants: { where: { isActive: true } },
      reviews:  { select: { rating: true } },
    },
    take: 4,
    orderBy: { createdAt: 'desc' },
  })
}

export default async function HomePage() {
  const featured = await getFeaturedProducts()

  return (
    <>
      <HeroSection />

      <section className="section container-wide">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-xs tracking-widest uppercase text-brand-500 mb-2">Curated</p>
            <h2 className="font-display text-4xl">Featured Pieces</h2>
          </div>
          <a href="/products" className="text-sm font-medium underline underline-offset-4
                                         hover:text-accent transition hidden md:block">
            View all
          </a>
        </div>
        <Suspense fallback={<ProductGridSkeleton count={4} />}>
          <FeaturedProducts products={featured as any} />
        </Suspense>
      </section>

      <CategoryGrid />
      <SocialProof />
      <NewsletterSection />
    </>
  )
}
