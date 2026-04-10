// src/app/(store)/products/[slug]/page.tsx
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { prisma } from '@/lib/db/prisma'
import ProductGallery from '@/components/product/ProductGallery'
import ProductInfo from '@/components/product/ProductInfo'
import ReviewsSection from '@/components/product/ReviewsSection'
import RelatedProducts from '@/components/product/RelatedProducts'

type Props = { params: { slug: string } }

async function getProduct(slug: string) {
  return prisma.product.findUnique({
    where: { slug, isActive: true },
    include: {
      variants: { where: { isActive: true }, orderBy: [{ color: 'asc' }, { size: 'asc' }] },
      reviews:  {
        include: { user: { select: { id: true, name: true, image: true } } },
        orderBy: { createdAt: 'desc' },
      },
    },
  })
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct(params.slug)
  if (!product) return { title: 'Product not found' }
  return {
    title:       product.seoTitle ?? product.name,
    description: product.seoDescription ?? product.description,
    openGraph: {
      title:  product.name,
      description: product.description,
      images: product.images[0] ? [{ url: product.images[0] }] : [],
    },
  }
}

export async function generateStaticParams() {
  const products = await prisma.product.findMany({ select: { slug: true } })
  return products.map(p => ({ slug: p.slug }))
}

export const revalidate = 60

export default async function ProductDetailPage({ params }: Props) {
  const product = await getProduct(params.slug)
  if (!product) notFound()

  const avgRating = product.reviews.length
    ? product.reviews.reduce((a, r) => a + r.rating, 0) / product.reviews.length
    : 0

  // Structured data (JSON-LD)
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type':    'Product',
    name:        product.name,
    description: product.description,
    image:       product.images,
    offers: {
      '@type':    'Offer',
      priceCurrency: 'USD',
      price:       product.basePrice,
      availability: product.variants.some(v => v.stock > 0)
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
    },
    aggregateRating: product.reviews.length ? {
      '@type':      'AggregateRating',
      ratingValue:  avgRating.toFixed(1),
      reviewCount:  product.reviews.length,
    } : undefined,
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="container-wide py-10 md:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 mb-20">
          <ProductGallery images={product.images} name={product.name} />
          <ProductInfo product={product as any} avgRating={avgRating} />
        </div>

        <ReviewsSection
          productId={product.id}
          reviews={product.reviews as any}
          avgRating={avgRating}
        />

        <RelatedProducts
          currentSlug={product.slug}
          category={product.category}
        />
      </div>
    </>
  )
}
