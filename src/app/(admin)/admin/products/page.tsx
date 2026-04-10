'use client'
// src/app/(admin)/products/page.tsx
import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { Plus, Pencil, Trash2, Eye, ToggleLeft, ToggleRight, RefreshCw } from 'lucide-react'
import toast from 'react-hot-toast'

type Product = {
  id: string; name: string; slug: string; category: string;
  basePrice: number; isActive: boolean; isFeatured: boolean;
  images: string[]; _count: { variants: number; reviews: number }
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading,  setLoading]  = useState(true)
  const [search,   setSearch]   = useState('')

  async function load() {
    setLoading(true)
    const res = await fetch('/api/admin/products')
    const data = await res.json()
    setProducts(data.products ?? [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  async function toggleActive(id: string, current: boolean) {
    await fetch(`/api/admin/products/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !current }),
    })
    toast.success(!current ? 'Product published' : 'Product hidden')
    load()
  }

  async function deleteProduct(id: string, name: string) {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return
    await fetch(`/api/admin/products/${id}`, { method: 'DELETE' })
    toast.success('Product deleted')
    load()
  }

  const filtered = products.filter(p =>
    !search || p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold">Products</h1>
          <p className="text-white/40 text-sm mt-0.5">{products.length} total</p>
        </div>
        <div className="flex gap-3">
          <button onClick={load} className="btn-icon text-white/40 hover:text-white">
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
          <Link href="/admin/products/new"
            className="flex items-center gap-2 bg-white text-black px-4 py-2 text-sm font-medium hover:bg-white/90 transition rounded-none">
            <Plus size={15} /> New Product
          </Link>
        </div>
      </div>

      <input value={search} onChange={e => setSearch(e.target.value)}
        placeholder="Search products…"
        className="w-full max-w-xs bg-white/5 border border-white/10 px-4 py-2.5 text-sm
                   text-white placeholder:text-white/25 outline-none focus:border-white/30 mb-6"
      />

      {loading ? (
        <div className="text-white/30 text-sm text-center py-20">Loading…</div>
      ) : (
        <div className="border border-white/10 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-white/3 border-b border-white/10">
              <tr>
                {['Product', 'Category', 'Price', 'Variants', 'Reviews', 'Status', ''].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs text-white/40 uppercase tracking-wider font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map(p => (
                <motion.tr key={p.id} layout
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="hover:bg-white/3 transition"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {p.images[0] ? (
                        <Image src={p.images[0]} alt={p.name} width={40} height={48}
                          className="w-10 h-12 object-cover rounded" />
                      ) : (
                        <div className="w-10 h-12 bg-white/10 rounded" />
                      )}
                      <div>
                        <p className="font-medium text-white">{p.name}</p>
                        <p className="text-xs text-white/30 font-mono">{p.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="capitalize text-white/60">{p.category}</span>
                  </td>
                  <td className="px-4 py-3 font-medium">${p.basePrice}</td>
                  <td className="px-4 py-3 text-white/60">{p._count?.variants ?? '—'}</td>
                  <td className="px-4 py-3 text-white/60">{p._count?.reviews ?? 0}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => toggleActive(p.id, p.isActive)}
                      className={`flex items-center gap-1.5 text-xs font-medium transition
                        ${p.isActive ? 'text-green-400' : 'text-white/30'}`}>
                      {p.isActive ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                      {p.isActive ? 'Active' : 'Hidden'}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <Link href={`/products/${p.slug}`} target="_blank"
                        className="btn-icon text-white/30 hover:text-white w-8 h-8">
                        <Eye size={14} />
                      </Link>
                      <Link href={`/admin/products/${p.id}/edit`}
                        className="btn-icon text-white/30 hover:text-white w-8 h-8">
                        <Pencil size={14} />
                      </Link>
                      <button onClick={() => deleteProduct(p.id, p.name)}
                        className="btn-icon text-white/30 hover:text-red-400 w-8 h-8">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>

          {filtered.length === 0 && (
            <p className="text-center text-white/30 text-sm py-16">
              {search ? 'No products match your search.' : 'No products yet.'}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
