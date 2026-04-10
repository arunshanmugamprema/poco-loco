'use client'
// src/components/admin/ProductForm.tsx
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { Plus, Trash2, Upload, X } from 'lucide-react'
import { slugify } from '@/lib/utils'

const variantSchema = z.object({
  sku:      z.string().min(1),
  color:    z.string().min(1),
  colorHex: z.string().regex(/^#[0-9a-f]{6}$/i, 'Invalid hex'),
  size:     z.string().min(1),
  stock:    z.coerce.number().int().min(0),
})

const schema = z.object({
  name:           z.string().min(1),
  slug:           z.string().min(1),
  description:    z.string().min(10),
  details:        z.string().optional(),
  category:       z.string().min(1),
  tags:           z.string().optional(),   // comma-separated
  basePrice:      z.coerce.number().positive(),
  basePriceInr:   z.coerce.number().optional(),
  isFeatured:     z.boolean().optional(),
  isActive:       z.boolean().optional(),
  seoTitle:       z.string().optional(),
  seoDescription: z.string().optional(),
  variants:       z.array(variantSchema).min(1, 'Add at least one variant'),
})
type FormData = z.infer<typeof schema>

const SIZES    = ['XS', 'S', 'M', 'L', 'XL', '2XL']
const COLORS   = ['Midnight Black','Cloud White','Desert Sand','Forest Moss','Slate Blue','Burnt Rust']
const HEXES    = ['#1a1a1a', '#f5f5f0', '#c9b89a', '#4a7c59', '#2d4a6e', '#8b3a2a']
const CATS     = ['essentials', 'graphic', 'premium', 'seasonal']

type Props = { product?: any; isEdit?: boolean }

export default function ProductForm({ product, isEdit }: Props) {
  const router  = useRouter()
  const [images, setImages]   = useState<string[]>(product?.images ?? [])
  const [imgUrl, setImgUrl]   = useState('')
  const [saving, setSaving]   = useState(false)

  const { register, handleSubmit, watch, setValue, control, formState: { errors } } =
    useForm<FormData>({
      resolver: zodResolver(schema),
      defaultValues: {
        name:        product?.name ?? '',
        slug:        product?.slug ?? '',
        description: product?.description ?? '',
        details:     product?.details ?? '',
        category:    product?.category ?? 'essentials',
        tags:        product?.tags?.join(', ') ?? '',
        basePrice:   product?.basePrice ?? 48,
        basePriceInr: product?.basePriceInr ?? undefined,
        isFeatured:  product?.isFeatured ?? false,
        isActive:    product?.isActive ?? true,
        seoTitle:    product?.seoTitle ?? '',
        seoDescription: product?.seoDescription ?? '',
        variants:    product?.variants ?? [
          { sku: '', color: COLORS[0], colorHex: HEXES[0], size: 'M', stock: 10 }
        ],
      },
    })

  const { fields, append, remove } = useFieldArray({ control, name: 'variants' })

  // Auto-generate slug from name
  const nameVal = watch('name')
  function handleNameBlur() {
    if (!isEdit && nameVal) setValue('slug', slugify(nameVal))
  }

  function addImageUrl() {
    if (!imgUrl.trim()) return
    setImages(prev => [...prev, imgUrl.trim()])
    setImgUrl('')
  }

  async function onSubmit(data: FormData) {
    setSaving(true)
    try {
      const body = {
        ...data,
        images,
        tags: data.tags ? data.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      }

      const url    = isEdit ? `/api/admin/products/${product.id}` : '/api/admin/products'
      const method = isEdit ? 'PUT' : 'POST'

      const res  = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error)

      toast.success(isEdit ? 'Product updated!' : 'Product created!')
      router.push('/admin/products')
      router.refresh()
    } catch (err: any) {
      toast.error(err.message ?? 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 max-w-3xl">

      {/* Basic info */}
      <section className="bg-white/3 border border-white/10 rounded-xl p-6 space-y-4">
        <h2 className="font-medium text-white/80 text-sm uppercase tracking-wider">Basic Info</h2>

        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="label text-white/40">Product Name</label>
            <input {...register('name')} onBlur={handleNameBlur}
              className="w-full bg-white/5 border border-white/12 px-4 py-2.5 text-sm text-white
                         placeholder:text-white/25 outline-none focus:border-white/30"
              placeholder="Essential Heavyweight Tee"
            />
            {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name.message}</p>}
          </div>
          <div>
            <label className="label text-white/40">Slug (URL)</label>
            <input {...register('slug')}
              className="w-full bg-white/5 border border-white/12 px-4 py-2.5 text-sm text-white
                         placeholder:text-white/25 outline-none focus:border-white/30 font-mono"
              placeholder="essential-heavyweight-tee"
            />
          </div>
          <div>
            <label className="label text-white/40">Category</label>
            <select {...register('category')}
              className="w-full bg-white/5 border border-white/12 px-4 py-2.5 text-sm text-white
                         outline-none focus:border-white/30">
              {CATS.map(c => <option key={c} value={c} className="bg-[#111] capitalize">{c}</option>)}
            </select>
          </div>
          <div className="col-span-2">
            <label className="label text-white/40">Description</label>
            <textarea {...register('description')} rows={3}
              className="w-full bg-white/5 border border-white/12 px-4 py-2.5 text-sm text-white
                         placeholder:text-white/25 outline-none focus:border-white/30 resize-none"
              placeholder="The product description shown to customers…"
            />
            {errors.description && <p className="text-red-400 text-xs mt-1">{errors.description.message}</p>}
          </div>
          <div className="col-span-2">
            <label className="label text-white/40">Details & Care (optional)</label>
            <textarea {...register('details')} rows={2}
              className="w-full bg-white/5 border border-white/12 px-4 py-2.5 text-sm text-white
                         placeholder:text-white/25 outline-none focus:border-white/30 resize-none"
              placeholder="100% ring-spun cotton, 300 GSM. Garment dyed…"
            />
          </div>
          <div>
            <label className="label text-white/40">Tags (comma-separated)</label>
            <input {...register('tags')}
              className="w-full bg-white/5 border border-white/12 px-4 py-2.5 text-sm text-white
                         placeholder:text-white/25 outline-none focus:border-white/30"
              placeholder="bestseller, heavyweight, classic"
            />
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="bg-white/3 border border-white/10 rounded-xl p-6 space-y-4">
        <h2 className="font-medium text-white/80 text-sm uppercase tracking-wider">Pricing</h2>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="label text-white/40">Base Price (USD)</label>
            <input {...register('basePrice')} type="number" step="0.01"
              className="w-full bg-white/5 border border-white/12 px-4 py-2.5 text-sm text-white
                         outline-none focus:border-white/30"
            />
            {errors.basePrice && <p className="text-red-400 text-xs mt-1">{errors.basePrice.message}</p>}
          </div>
          <div>
            <label className="label text-white/40">Price INR (optional)</label>
            <input {...register('basePriceInr')} type="number"
              className="w-full bg-white/5 border border-white/12 px-4 py-2.5 text-sm text-white
                         outline-none focus:border-white/30"
              placeholder="Leave blank to auto-convert"
            />
          </div>
          <div className="flex flex-col gap-3 pt-5">
            <label className="flex items-center gap-2 text-sm text-white/60 cursor-pointer">
              <input {...register('isActive')} type="checkbox" className="accent-white" />
              Active / Published
            </label>
            <label className="flex items-center gap-2 text-sm text-white/60 cursor-pointer">
              <input {...register('isFeatured')} type="checkbox" className="accent-white" />
              Featured on homepage
            </label>
          </div>
        </div>
      </section>

      {/* Images */}
      <section className="bg-white/3 border border-white/10 rounded-xl p-6 space-y-4">
        <h2 className="font-medium text-white/80 text-sm uppercase tracking-wider">Images</h2>
        <div className="flex gap-3 flex-wrap">
          {images.map((img, i) => (
            <div key={i} className="relative group">
              <img src={img} alt="" className="w-20 h-24 object-cover rounded" />
              <button type="button" onClick={() => setImages(prev => prev.filter((_, j) => j !== i))}
                className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 rounded-full
                           flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                <X size={10} className="text-white" />
              </button>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <input value={imgUrl} onChange={e => setImgUrl(e.target.value)}
            placeholder="Paste image URL (Unsplash, UploadThing, etc.)"
            className="flex-1 bg-white/5 border border-white/12 px-4 py-2.5 text-sm text-white
                       placeholder:text-white/25 outline-none focus:border-white/30"
          />
          <button type="button" onClick={addImageUrl}
            className="flex items-center gap-2 px-4 py-2.5 bg-white/10 border border-white/15
                       text-sm text-white hover:bg-white/15 transition">
            <Plus size={14} /> Add
          </button>
        </div>
        <p className="text-xs text-white/25">
          For production: use UploadThing or Supabase Storage. Paste URLs here.
        </p>
      </section>

      {/* Variants */}
      <section className="bg-white/3 border border-white/10 rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-medium text-white/80 text-sm uppercase tracking-wider">
            Variants ({fields.length})
          </h2>
          <button type="button"
            onClick={() => append({ sku: '', color: COLORS[0], colorHex: HEXES[0], size: 'M', stock: 10 })}
            className="flex items-center gap-1.5 text-xs text-white/50 hover:text-white transition px-3 py-1.5
                       border border-white/10 hover:border-white/25">
            <Plus size={12} /> Add Variant
          </button>
        </div>

        <div className="space-y-3">
          {fields.map((field, i) => (
            <motion.div key={field.id} layout
              className="grid grid-cols-[1fr_1fr_auto_auto_auto_auto] gap-2 items-center">
              <input {...register(`variants.${i}.sku`)}
                placeholder="SKU"
                className="bg-white/5 border border-white/10 px-3 py-2 text-xs text-white
                           placeholder:text-white/25 outline-none focus:border-white/25 font-mono"
              />
              <select {...register(`variants.${i}.color`)}
                onChange={e => {
                  const idx = COLORS.indexOf(e.target.value)
                  if (idx !== -1) setValue(`variants.${i}.colorHex`, HEXES[idx])
                }}
                className="bg-white/5 border border-white/10 px-3 py-2 text-xs text-white
                           outline-none focus:border-white/25">
                {COLORS.map(c => <option key={c} value={c} className="bg-[#111]">{c}</option>)}
              </select>
              <input {...register(`variants.${i}.colorHex`)} type="color"
                className="w-8 h-8 border border-white/10 bg-transparent cursor-pointer"
              />
              <select {...register(`variants.${i}.size`)}
                className="bg-white/5 border border-white/10 px-3 py-2 text-xs text-white
                           outline-none focus:border-white/25">
                {SIZES.map(s => <option key={s} value={s} className="bg-[#111]">{s}</option>)}
              </select>
              <input {...register(`variants.${i}.stock`)} type="number" min="0"
                placeholder="Stock"
                className="w-16 bg-white/5 border border-white/10 px-3 py-2 text-xs text-white
                           placeholder:text-white/25 outline-none focus:border-white/25 text-center"
              />
              <button type="button" onClick={() => remove(i)}
                className="p-2 text-white/30 hover:text-red-400 transition">
                <Trash2 size={13} />
              </button>
            </motion.div>
          ))}
        </div>

        {/* Bulk variant generator */}
        <div className="pt-4 border-t border-white/10">
          <p className="text-xs text-white/30 mb-2">Quick generate — all sizes for a color:</p>
          <div className="flex flex-wrap gap-2">
            {COLORS.map((color, ci) => (
              <button key={color} type="button"
                onClick={() => {
                  SIZES.forEach(size => append({
                    sku:      `${slugify(watch('name')).slice(0,6).toUpperCase()}-${color.replace(/\s+/g,'').slice(0,4).toUpperCase()}-${size}`,
                    color,
                    colorHex: HEXES[ci],
                    size,
                    stock:    10,
                  }))
                }}
                className="text-[10px] px-2 py-1 border border-white/10 text-white/40
                           hover:border-white/20 hover:text-white transition flex items-center gap-1.5"
              >
                <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ background: HEXES[ci] }} />
                {color}
              </button>
            ))}
          </div>
        </div>
        {errors.variants && <p className="text-red-400 text-xs">{errors.variants.message as string}</p>}
      </section>

      {/* SEO */}
      <section className="bg-white/3 border border-white/10 rounded-xl p-6 space-y-4">
        <h2 className="font-medium text-white/80 text-sm uppercase tracking-wider">SEO</h2>
        <div className="space-y-3">
          <div>
            <label className="label text-white/40">SEO Title (optional)</label>
            <input {...register('seoTitle')}
              className="w-full bg-white/5 border border-white/12 px-4 py-2.5 text-sm text-white
                         placeholder:text-white/25 outline-none focus:border-white/30"
              placeholder="Essential Heavyweight Tee — Poco Loco"
            />
          </div>
          <div>
            <label className="label text-white/40">Meta Description (optional)</label>
            <textarea {...register('seoDescription')} rows={2}
              className="w-full bg-white/5 border border-white/12 px-4 py-2.5 text-sm text-white
                         placeholder:text-white/25 outline-none focus:border-white/30 resize-none"
              placeholder="Premium 300 GSM heavyweight t-shirt…"
            />
          </div>
        </div>
      </section>

      {/* Submit */}
      <div className="flex gap-3">
        <button type="submit" disabled={saving}
          className="flex items-center gap-2 bg-white text-black px-6 py-3 text-sm font-semibold
                     hover:bg-white/90 transition disabled:opacity-50">
          {saving
            ? <span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
            : null
          }
          {isEdit ? 'Save Changes' : 'Create Product'}
        </button>
        <button type="button" onClick={() => router.back()}
          className="px-6 py-3 text-sm text-white/50 hover:text-white border border-white/10
                     hover:border-white/25 transition">
          Cancel
        </button>
      </div>
    </form>
  )
}
