// src/app/(admin)/products/new/page.tsx
import ProductForm from '@/components/admin/ProductForm'

export default function NewProductPage() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold mb-8">New Product</h1>
      <ProductForm />
    </div>
  )
}
