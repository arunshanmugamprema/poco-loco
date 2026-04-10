// src/app/(admin)/products/[id]/edit/page.tsx
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/db/prisma'
import ProductForm from '@/components/admin/ProductForm'

export default async function EditProductPage({ params }: { params: { id: string } }) {
  const product = await prisma.product.findUnique({
    where:   { id: params.id },
    include: { variants: true },
  })
  if (!product) notFound()

  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold mb-2">Edit Product</h1>
      <p className="text-white/40 text-sm mb-8">{product.name}</p>
      <ProductForm product={product} isEdit />
    </div>
  )
}
