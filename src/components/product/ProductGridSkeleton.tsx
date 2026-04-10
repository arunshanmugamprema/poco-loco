// src/components/product/ProductGridSkeleton.tsx
export default function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="product-grid">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="animate-pulse">
          <div className="aspect-[3/4] skeleton mb-3" />
          <div className="skeleton h-3 w-3/4 mb-2" />
          <div className="skeleton h-3 w-1/3" />
        </div>
      ))}
    </div>
  )
}
