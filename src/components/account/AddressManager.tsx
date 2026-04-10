'use client'
// src/components/account/AddressManager.tsx
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Pencil, Trash2, MapPin, Check, Star } from 'lucide-react'
import toast from 'react-hot-toast'
import { cn } from '@/lib/utils'
import type { Address } from '@/types'

// ── Zod schema ────────────────────────────────────────────────────────────────

const schema = z.object({
  name:       z.string().min(2, 'Full name required'),
  line1:      z.string().min(3, 'Street address required'),
  line2:      z.string().optional(),
  city:       z.string().min(2, 'City required'),
  state:      z.string().min(2, 'State / region required'),
  postalCode: z.string().min(3, 'Postal code required'),
  country:    z.string().length(2, '2-letter code (US, IN, GB…)'),
  phone:      z.string().optional(),
  isDefault:  z.boolean().optional(),
})
type FormData = z.infer<typeof schema>

// ── Address card ─────────────────────────────────────────────────────────────

function AddressCard({
  address,
  onEdit,
  onDelete,
  onSetDefault,
  isDeleting,
}: {
  address:      Address
  onEdit:       (a: Address) => void
  onDelete:     (id: string) => void
  onSetDefault: (id: string) => void
  isDeleting:   string | null
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      className={cn(
        'border p-5 transition-colors relative',
        address.isDefault
          ? 'border-brand-900 dark:border-white bg-brand-50 dark:bg-brand-900/30'
          : 'border-black/10 dark:border-white/10 hover:border-black/20 dark:hover:border-white/20'
      )}
    >
      {/* Default badge */}
      {address.isDefault && (
        <span className="absolute top-3 right-3 flex items-center gap-1 text-[10px] font-semibold
                         uppercase tracking-widest text-brand-900 dark:text-white">
          <Star size={9} className="fill-current" /> Default
        </span>
      )}

      <div className="flex items-start gap-3 mb-4">
        <MapPin size={15} className="text-brand-400 mt-0.5 flex-shrink-0" />
        <div>
          <p className="font-medium text-sm">{address.name}</p>
          <p className="text-sm text-brand-500 leading-relaxed mt-0.5">
            {address.line1}
            {address.line2 ? `, ${address.line2}` : ''}
            <br />
            {address.city}, {address.state} {address.postalCode}
            <br />
            {address.country}
          </p>
          {address.phone && (
            <p className="text-xs text-brand-400 mt-1">{address.phone}</p>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3 border-t border-black/6 dark:border-white/6 pt-3">
        {!address.isDefault && (
          <button
            onClick={() => onSetDefault(address.id)}
            className="text-xs text-brand-400 hover:text-brand-900 dark:hover:text-white
                       transition flex items-center gap-1"
          >
            <Check size={11} /> Set as default
          </button>
        )}
        <button
          onClick={() => onEdit(address)}
          className="text-xs text-brand-400 hover:text-brand-900 dark:hover:text-white
                     transition flex items-center gap-1 ml-auto"
        >
          <Pencil size={11} /> Edit
        </button>
        <button
          onClick={() => onDelete(address.id)}
          disabled={isDeleting === address.id}
          className="text-xs text-brand-400 hover:text-red-500 transition flex items-center gap-1
                     disabled:opacity-40"
        >
          {isDeleting === address.id
            ? <span className="w-3 h-3 border border-current border-t-transparent rounded-full animate-spin" />
            : <Trash2 size={11} />
          }
          Delete
        </button>
      </div>
    </motion.div>
  )
}

// ── Inline form ───────────────────────────────────────────────────────────────

function AddressForm({
  initial,
  onSave,
  onCancel,
  saving,
}: {
  initial?:  Partial<FormData>
  onSave:    (data: FormData) => void
  onCancel:  () => void
  saving:    boolean
}) {
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      country:   'US',
      isDefault: false,
      ...initial,
    },
  })

  const fieldClass = 'input text-sm py-2.5'
  const Field = ({ name, label, ...props }: any) => (
    <div>
      <label className="label">{label}</label>
      <input {...register(name)} {...props} className={fieldClass} />
      {errors[name as keyof FormData] && (
        <p className="text-red-500 text-xs mt-1">
          {(errors[name as keyof FormData] as any)?.message}
        </p>
      )}
    </div>
  )

  return (
    <motion.form
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      onSubmit={handleSubmit(onSave)}
      className="border border-black/15 dark:border-white/15 p-5 space-y-4
                 bg-brand-50/50 dark:bg-brand-900/20"
    >
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <Field name="name" label="Full Name" placeholder="Jane Doe" />
        </div>
        <div className="col-span-2">
          <Field name="line1" label="Street Address" placeholder="123 Main Street" />
        </div>
        <div className="col-span-2">
          <label className="label">Apt / Suite (optional)</label>
          <input {...register('line2')} placeholder="Apt 4B, Floor 2…" className={fieldClass} />
        </div>
        <Field name="city" label="City" placeholder="New York" />
        <Field name="state" label="State / Region" placeholder="NY" />
        <Field name="postalCode" label="Postal Code" placeholder="10001" />
        <div>
          <label className="label">Country</label>
          <select {...register('country')} className={fieldClass}>
            {[
              { code: 'US', name: 'United States' },
              { code: 'IN', name: 'India' },
              { code: 'GB', name: 'United Kingdom' },
              { code: 'CA', name: 'Canada' },
              { code: 'AU', name: 'Australia' },
              { code: 'SG', name: 'Singapore' },
              { code: 'AE', name: 'UAE' },
              { code: 'DE', name: 'Germany' },
              { code: 'FR', name: 'France' },
            ].map(c => (
              <option key={c.code} value={c.code}>{c.name}</option>
            ))}
          </select>
        </div>
        <div className="col-span-2">
          <label className="label">Phone (optional)</label>
          <input {...register('phone')} type="tel" placeholder="+1 (555) 000-0000"
            className={fieldClass} />
        </div>
        <div className="col-span-2 flex items-center gap-2 pt-1">
          <input {...register('isDefault')} type="checkbox" id="isDefault"
            className="w-3.5 h-3.5 accent-brand-900" />
          <label htmlFor="isDefault" className="text-sm text-brand-600 dark:text-brand-400 cursor-pointer">
            Set as default shipping address
          </label>
        </div>
      </div>

      <div className="flex gap-2 pt-2">
        <button type="submit" disabled={saving} className="btn-primary py-2.5 px-6 text-sm">
          {saving
            ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            : 'Save Address'}
        </button>
        <button type="button" onClick={onCancel}
          className="btn-ghost text-sm px-5 py-2.5 text-brand-500 hover:text-brand-900">
          Cancel
        </button>
      </div>
    </motion.form>
  )
}

// ── Main component ────────────────────────────────────────────────────────────

export default function AddressManager({ initial }: { initial: Address[] }) {
  const [addresses, setAddresses] = useState<Address[]>(initial)
  const [mode,      setMode]      = useState<'list' | 'add' | 'edit'>('list')
  const [editing,   setEditing]   = useState<Address | null>(null)
  const [saving,    setSaving]    = useState(false)
  const [deleting,  setDeleting]  = useState<string | null>(null)

  async function handleSave(data: FormData) {
    setSaving(true)
    try {
      if (mode === 'edit' && editing) {
        const res  = await fetch(`/api/addresses/${editing.id}`, {
          method:  'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify(data),
        })
        const json = await res.json()
        if (!res.ok) throw new Error(json.error)
        setAddresses(prev => prev.map(a => a.id === editing.id ? json.address : a))
        toast.success('Address updated')
      } else {
        const res  = await fetch('/api/addresses', {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify(data),
        })
        const json = await res.json()
        if (!res.ok) throw new Error(json.error)
        // If new address is default, update others
        if (data.isDefault) {
          setAddresses(prev => [...prev.map(a => ({ ...a, isDefault: false })), json.address])
        } else {
          setAddresses(prev => [...prev, json.address])
        }
        toast.success('Address added')
      }
      setMode('list')
      setEditing(null)
    } catch (err: any) {
      toast.error(err.message ?? 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this address?')) return
    setDeleting(id)
    try {
      const res = await fetch(`/api/addresses/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Delete failed')
      setAddresses(prev => {
        const remaining = prev.filter(a => a.id !== id)
        // Promote next address to default if needed
        const deleted = prev.find(a => a.id === id)
        if (deleted?.isDefault && remaining.length > 0) {
          remaining[0] = { ...remaining[0], isDefault: true }
        }
        return remaining
      })
      toast.success('Address deleted')
    } catch {
      toast.error('Could not delete address')
    } finally {
      setDeleting(null)
    }
  }

  async function handleSetDefault(id: string) {
    try {
      const res = await fetch(`/api/addresses/${id}`, {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ isDefault: true }),
      })
      if (!res.ok) throw new Error()
      setAddresses(prev => prev.map(a => ({ ...a, isDefault: a.id === id })))
      toast.success('Default address updated')
    } catch {
      toast.error('Could not update default')
    }
  }

  function startEdit(address: Address) {
    setEditing(address)
    setMode('edit')
  }

  return (
    <div className="space-y-4">
      {/* Header row */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-brand-500">{addresses.length} saved address{addresses.length !== 1 ? 'es' : ''}</p>
        {mode === 'list' && (
          <button onClick={() => setMode('add')}
            className="flex items-center gap-1.5 text-sm font-medium hover:text-accent transition">
            <Plus size={14} /> Add Address
          </button>
        )}
      </div>

      {/* Add form */}
      <AnimatePresence>
        {mode === 'add' && (
          <AddressForm
            onSave={handleSave}
            onCancel={() => setMode('list')}
            saving={saving}
          />
        )}
      </AnimatePresence>

      {/* Address cards */}
      <AnimatePresence mode="popLayout">
        {addresses.map(address => (
          <div key={address.id}>
            <AnimatePresence>
              {mode === 'edit' && editing?.id === address.id ? (
                <AddressForm
                  key="form"
                  initial={{
                    name:       address.name,
                    line1:      address.line1,
                    line2:      address.line2 ?? '',
                    city:       address.city,
                    state:      address.state,
                    postalCode: address.postalCode,
                    country:    address.country,
                    phone:      address.phone ?? '',
                    isDefault:  address.isDefault,
                  }}
                  onSave={handleSave}
                  onCancel={() => { setMode('list'); setEditing(null) }}
                  saving={saving}
                />
              ) : (
                <AddressCard
                  key="card"
                  address={address}
                  onEdit={startEdit}
                  onDelete={handleDelete}
                  onSetDefault={handleSetDefault}
                  isDeleting={deleting}
                />
              )}
            </AnimatePresence>
          </div>
        ))}
      </AnimatePresence>

      {addresses.length === 0 && mode === 'list' && (
        <div className="text-center py-10 border border-dashed border-black/15 dark:border-white/15">
          <MapPin size={28} className="text-brand-200 dark:text-brand-700 mx-auto mb-3" />
          <p className="text-sm text-brand-400">No addresses saved yet</p>
          <button onClick={() => setMode('add')}
            className="mt-3 text-sm text-brand-900 dark:text-white underline underline-offset-2 hover:text-accent transition">
            Add your first address
          </button>
        </div>
      )}
    </div>
  )
}
