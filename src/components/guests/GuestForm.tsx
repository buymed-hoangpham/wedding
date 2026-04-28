import { useState, useEffect, type FormEvent } from 'react'
import { X } from 'lucide-react'
import { type Guest, type GuestInsert, type InvitedBy, INVITER_OPTIONS, RELATIONSHIP_OPTIONS } from '@/lib/types'

interface GuestFormProps {
  guest?: Guest | null
  open: boolean
  onClose: () => void
  onSubmit: (data: GuestInsert) => void
  isSubmitting?: boolean
}

const INITIAL_STATE: GuestInsert = {
  name: '',
  phone: null,
  party_size: 1,
  relationship: null,
  invited_by: 'ba',
  table_number: null,
  confirmed: false,
  gift: null,
  envelope_amount: 0,
  notes: null,
}

export default function GuestForm({ guest, open, onClose, onSubmit, isSubmitting }: GuestFormProps) {
  const [form, setForm] = useState<GuestInsert>(INITIAL_STATE)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const isEdit = !!guest

  useEffect(() => {
    if (guest) {
      setForm({
        name: guest.name,
        phone: guest.phone,
        party_size: guest.party_size,
        relationship: guest.relationship,
        invited_by: guest.invited_by,
        table_number: guest.table_number,
        confirmed: guest.confirmed,
        gift: guest.gift,
        envelope_amount: guest.envelope_amount,
        notes: guest.notes,
      })
    } else {
      setForm(INITIAL_STATE)
    }
    setErrors({})
  }, [guest, open])

  function validate(): boolean {
    const errs: Record<string, string> = {}
    if (!form.name.trim()) errs.name = 'Vui lòng nhập tên'
    if (form.party_size < 1) errs.party_size = 'Số người phải ≥ 1'
    if (form.envelope_amount < 0) errs.envelope_amount = 'Số tiền không hợp lệ'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!validate()) return
    onSubmit(form)
  }

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={isEdit ? 'Sửa thông tin khách' : 'Thêm khách mới'}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Dialog */}
      <div className="relative bg-surface rounded-2xl shadow-[var(--shadow-dialog)] w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h2 className="font-[var(--font-display)] text-[1.35rem] font-semibold">
            {isEdit ? 'Sửa thông tin khách' : 'Thêm khách mới'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-border-light transition-colors cursor-pointer"
            aria-label="Đóng"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Tên */}
          <div>
            <label htmlFor="guest-name" className="block text-[0.9rem] font-medium mb-1.5">
              Tên khách <span className="text-accent">*</span>
            </label>
            <input
              id="guest-name"
              data-testid="guest-form-name"
              type="text"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="w-full px-4 py-3 rounded-xl border border-border bg-surface text-[1rem] transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              placeholder="Nhập tên khách..."
            />
            {errors.name && (
              <p className="text-accent text-[0.8rem] mt-1">{errors.name}</p>
            )}
          </div>

          {/* SĐT + Số người */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="guest-phone" className="block text-[0.9rem] font-medium mb-1.5">
                Số điện thoại
              </label>
              <input
                id="guest-phone"
                data-testid="guest-form-phone"
                type="tel"
                inputMode="numeric"
                value={form.phone ?? ''}
                onChange={(e) => {
                  const digits = e.target.value.replace(/\D/g, '').slice(0, 11)
                  setForm((f) => ({ ...f, phone: digits || null }))
                }}
                className="w-full px-4 py-3 rounded-xl border border-border bg-surface text-[1rem] transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="0901234567"
              />
            </div>
            <div>
              <label htmlFor="guest-party" className="block text-[0.9rem] font-medium mb-1.5">
                Số người đi
              </label>
              <input
                id="guest-party"
                data-testid="guest-form-party-size"
                type="number"
                min={1}
                value={form.party_size}
                onChange={(e) => setForm((f) => ({ ...f, party_size: parseInt(e.target.value) || 1 }))}
                className="w-full px-4 py-3 rounded-xl border border-border bg-surface text-[1rem] transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
              {errors.party_size && (
                <p className="text-accent text-[0.8rem] mt-1">{errors.party_size}</p>
              )}
            </div>
          </div>

          {/* Quan hệ + Phía */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="guest-relationship" className="block text-[0.9rem] font-medium mb-1.5">
                Quan hệ
              </label>
              <select
                id="guest-relationship"
                data-testid="guest-form-relationship"
                value={form.relationship ?? ''}
                onChange={(e) => setForm((f) => ({ ...f, relationship: e.target.value || null }))}
                className="w-full px-4 py-3 rounded-xl border border-border bg-surface text-[1rem] transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer"
              >
                <option value="">Chọn...</option>
                {RELATIONSHIP_OPTIONS.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="guest-inviter" className="block text-[0.9rem] font-medium mb-1.5">
                Phía mời <span className="text-accent">*</span>
              </label>
              <select
                id="guest-inviter"
                data-testid="guest-form-invited-by"
                value={form.invited_by}
                onChange={(e) => setForm((f) => ({ ...f, invited_by: e.target.value as InvitedBy }))}
                className="w-full px-4 py-3 rounded-xl border border-border bg-surface text-[1rem] transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer"
              >
                {INVITER_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Bàn + Xác nhận */}
          <div className="grid grid-cols-2 gap-3 items-end">
            <div>
              <label htmlFor="guest-table" className="block text-[0.9rem] font-medium mb-1.5">
                Số bàn
              </label>
              <input
                id="guest-table"
                data-testid="guest-form-table"
                type="number"
                min={1}
                value={form.table_number ?? ''}
                onChange={(e) => setForm((f) => ({ ...f, table_number: e.target.value ? parseInt(e.target.value) : null }))}
                className="w-full px-4 py-3 rounded-xl border border-border bg-surface text-[1rem] transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="VD: 5"
              />
            </div>
            <div className="flex items-center gap-3 pb-1">
              <button
                type="button"
                role="switch"
                aria-checked={form.confirmed}
                data-testid="guest-form-confirmed"
                onClick={() => setForm((f) => ({ ...f, confirmed: !f.confirmed }))}
                className={`relative w-12 h-7 rounded-full transition-colors cursor-pointer ${
                  form.confirmed ? 'bg-success' : 'bg-border'
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-6 h-6 rounded-full bg-white shadow transition-transform ${
                    form.confirmed ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
              <span className="text-[0.9rem] font-medium">
                {form.confirmed ? 'Đã xác nhận' : 'Chưa xác nhận'}
              </span>
            </div>
          </div>

          {/* Quà + Phong bì */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="guest-gift" className="block text-[0.9rem] font-medium mb-1.5">
                Quà tặng
              </label>
              <input
                id="guest-gift"
                data-testid="guest-form-gift"
                type="text"
                value={form.gift ?? ''}
                onChange={(e) => setForm((f) => ({ ...f, gift: e.target.value || null }))}
                className="w-full px-4 py-3 rounded-xl border border-border bg-surface text-[1rem] transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="VD: 1 chỉ vàng"
              />
            </div>
            <div>
              <label htmlFor="guest-envelope" className="block text-[0.9rem] font-medium mb-1.5">
                Phong bì (VNĐ)
              </label>
              <input
                id="guest-envelope"
                data-testid="guest-form-envelope"
                type="text"
                inputMode="numeric"
                value={form.envelope_amount ? new Intl.NumberFormat('vi-VN').format(form.envelope_amount) : ''}
                onChange={(e) => {
                  const raw = e.target.value.replace(/\D/g, '')
                  setForm((f) => ({ ...f, envelope_amount: Number(raw) || 0 }))
                }}
                className="w-full px-4 py-3 rounded-xl border border-border bg-surface text-[1rem] transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="500,000"
              />
              {errors.envelope_amount && (
                <p className="text-accent text-[0.8rem] mt-1">{errors.envelope_amount}</p>
              )}
            </div>
          </div>

          {/* Ghi chú */}
          <div>
            <label htmlFor="guest-notes" className="block text-[0.9rem] font-medium mb-1.5">
              Ghi chú
            </label>
            <textarea
              id="guest-notes"
              data-testid="guest-form-notes"
              value={form.notes ?? ''}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value || null }))}
              rows={2}
              className="w-full px-4 py-3 rounded-xl border border-border bg-surface text-[1rem] transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none"
              placeholder="Ghi chú thêm..."
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 rounded-xl border-2 border-border text-text font-semibold transition-colors hover:bg-border-light cursor-pointer"
            >
              Huỷ
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              data-testid="guest-form-submit"
              className="flex-1 px-4 py-3 rounded-xl bg-accent text-white font-semibold transition-all hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? 'Đang lưu...' : isEdit ? 'Cập nhật' : 'Thêm khách'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
