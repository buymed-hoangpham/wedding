import { type Guest } from '@/lib/types'
import { formatCurrency, formatPhone, getInviterLabel } from '@/lib/utils'
import { Pencil, Trash2, Phone, Users } from 'lucide-react'

interface GuestCardProps {
  guest: Guest
  onEdit: (guest: Guest) => void
  onDelete: (guest: Guest) => void
}

export default function GuestCard({ guest, onEdit, onDelete }: GuestCardProps) {
  return (
    <div className="rounded-2xl bg-surface p-4 shadow-[var(--shadow-card)] transition-shadow hover:shadow-[var(--shadow-card-hover)]">
      <div className="flex items-start justify-between mb-2">
        <div>
          <h4 className="font-semibold text-[1.05rem]">{guest.name}</h4>
          <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-primary/10 text-primary font-medium text-[0.75rem]">
            {getInviterLabel(guest.invited_by)}
          </span>
        </div>
        <span className={`px-3 py-1 rounded-full text-[0.75rem] font-semibold ${guest.confirmed ? 'bg-success-light text-success' : 'bg-warning-light text-warning'}`}>
          {guest.confirmed ? 'Đã xác nhận' : 'Chưa'}
        </span>
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-[0.85rem] text-text-muted mt-3">
        {guest.phone && <span className="inline-flex items-center gap-1"><Phone size={14} />{formatPhone(guest.phone)}</span>}
        <span className="inline-flex items-center gap-1"><Users size={14} />{guest.party_size} người</span>
        {guest.table_number && <span>Bàn {guest.table_number}</span>}
        {guest.envelope_amount > 0 && <span className="font-semibold text-accent">{formatCurrency(guest.envelope_amount)}</span>}
      </div>
      <div className="flex gap-2 mt-3 pt-3 border-t border-border-light">
        <button onClick={() => onEdit(guest)} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-[0.85rem] font-medium text-primary hover:bg-primary/10 transition-colors cursor-pointer">
          <Pencil size={15} /> Sửa
        </button>
        <button onClick={() => onDelete(guest)} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-[0.85rem] font-medium text-accent hover:bg-accent/10 transition-colors cursor-pointer">
          <Trash2 size={15} /> Xoá
        </button>
      </div>
    </div>
  )
}
