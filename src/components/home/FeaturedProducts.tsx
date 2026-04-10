// src/components/home/FeaturedProducts.tsx
import ProductCard from '@/components/product/ProductCard'
import type { Product } from '@/types'

export default function FeaturedProducts({ products }: { products: Product[] }) {
  return (
    <div className="product-grid">
      {products.map((p, i) => (
        <ProductCard key={p.id} product={p} priority={i < 2} />
      ))}
    </div>
  )
}
