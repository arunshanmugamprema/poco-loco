// src/components/product/RelatedProducts.tsx
import { prisma } from '@/lib/db/prisma'
import ProductCard from './ProductCard'

type Props = { currentSlug: string; category: string }

export default async function RelatedProducts({ currentSlug, category }: Props) {
  const products = await prisma.product.findMany({
    where: { isActive: true, category, slug: { not: currentSlug } },
    include: {
      variants: { where: { isActive: true } },
      reviews:  { select: { rating: true } },
    },
    take: 4,
    orderBy: { createdAt: 'desc' },
  })

  if (!products.length) return null

  return (
    <section className="border-t border-black/10 dark:border-white/10 pt-16">
      <h2 className="font-display text-2xl mb-8">You May Also Like</h2>
      <div className="product-grid">
        {products.map(p => <ProductCard key={p.id} product={p as any} />)}
      </div>
    </section>
  )
}
