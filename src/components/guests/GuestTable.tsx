import { useState, useMemo } from 'react'
import { Pencil, Trash2, ChevronUp, ChevronDown } from 'lucide-react'
import { type Guest } from '@/lib/types'
import { formatCurrency, formatPhone, getInviterLabel } from '@/lib/utils'

interface GuestTableProps {
  guests: Guest[]
  isLoading: boolean
  onEdit: (guest: Guest) => void
  onDelete: (guest: Guest) => void
}

type SortKey = 'name' | 'invited_by' | 'party_size' | 'table_number' | 'confirmed' | 'envelope_amount'
type SortDir = 'asc' | 'desc'

const PAGE_SIZE = 20

function SkeletonRow() {
  return (
    <tr className="animate-pulse">
      {Array.from({ length: 8 }).map((_, i) => (
        <td key={i} className="px-4 py-4">
          <div className="h-4 bg-border-light rounded w-20" />
        </td>
      ))}
    </tr>
  )
}

export default function GuestTable({ guests, isLoading, onEdit, onDelete }: GuestTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('name')
  const [sortDir, setSortDir] = useState<SortDir>('asc')
  const [page, setPage] = useState(0)

  const sorted = useMemo(() => {
    const arr = [...guests]
    arr.sort((a, b) => {
      const aVal = a[sortKey]
      const bVal = b[sortKey]
      if (aVal == null) return 1
      if (bVal == null) return -1
      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return sortDir === 'asc' ? aVal.localeCompare(bVal, 'vi') : bVal.localeCompare(aVal, 'vi')
      }
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortDir === 'asc' ? aVal - bVal : bVal - aVal
      }
      if (typeof aVal === 'boolean' && typeof bVal === 'boolean') {
        return sortDir === 'asc' ? (aVal === bVal ? 0 : aVal ? -1 : 1) : (aVal === bVal ? 0 : aVal ? 1 : -1)
      }
      return 0
    })
    return arr
  }, [guests, sortKey, sortDir])

  const totalPages = Math.ceil(sorted.length / PAGE_SIZE)
  const paged = sorted.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir('asc')
    }
    setPage(0)
  }

  function SortIcon({ column }: { column: SortKey }) {
    if (sortKey !== column) return <ChevronUp size={14} className="opacity-20" />
    return sortDir === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />
  }

  const columns: { key: SortKey; label: string; className?: string }[] = [
    { key: 'name', label: 'Tên' },
    { key: 'invited_by', label: 'Phía' },
    { key: 'party_size', label: 'Số người', className: 'text-center' },
    { key: 'table_number', label: 'Bàn', className: 'text-center' },
    { key: 'confirmed', label: 'Trạng thái' },
    { key: 'envelope_amount', label: 'Phong bì', className: 'text-right' },
  ]

  if (isLoading) {
    return (
      <div className="rounded-2xl bg-surface shadow-[var(--shadow-card)] overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-border-light/50">
              {columns.map((c) => (
                <th key={c.key} className="px-4 py-3 text-left text-[0.8rem] font-semibold text-text-muted uppercase tracking-wider">
                  {c.label}
                </th>
              ))}
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 5 }).map((_, i) => (
              <SkeletonRow key={i} />
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  if (guests.length === 0) {
    return (
      <div className="rounded-2xl bg-surface shadow-[var(--shadow-card)] p-12 text-center" data-testid="empty-state">
        <p className="text-text-muted text-[1.1rem]">Chưa có khách mời nào</p>
        <p className="text-text-muted text-[0.9rem] mt-1">Bấm "Thêm khách" để bắt đầu</p>
      </div>
    )
  }

  return (
    <div className="rounded-2xl bg-surface shadow-[var(--shadow-card)] overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full" data-testid="guest-table">
          <thead>
            <tr className="bg-border-light/50">
              {columns.map((col) => (
                <th
                  key={col.key}
                  onClick={() => toggleSort(col.key)}
                  className={`px-4 py-3 text-left text-[0.8rem] font-semibold text-text-muted uppercase tracking-wider cursor-pointer hover:text-primary transition-colors select-none ${col.className ?? ''}`}
                >
                  <span className="inline-flex items-center gap-1">
                    {col.label}
                    <SortIcon column={col.key} />
                  </span>
                </th>
              ))}
              <th className="px-4 py-3 text-[0.8rem] font-semibold text-text-muted uppercase tracking-wider">
                SĐT
              </th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border-light">
            {paged.map((guest) => (
              <tr
                key={guest.id}
                className="hover:bg-border-light/30 transition-colors"
                data-testid={`guest-row-${guest.id}`}
              >
                <td className="px-4 py-3.5 font-medium text-[0.95rem]">{guest.name}</td>
                <td className="px-4 py-3.5 text-[0.9rem]">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-primary/10 text-primary font-medium text-[0.8rem]">
                    {getInviterLabel(guest.invited_by)}
                  </span>
                </td>
                <td className="px-4 py-3.5 text-center text-[0.95rem] font-semibold">
                  {guest.party_size}
                </td>
                <td className="px-4 py-3.5 text-center text-[0.95rem]">
                  {guest.table_number ?? '—'}
                </td>
                <td className="px-4 py-3.5">
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-[0.8rem] font-semibold ${
                      guest.confirmed
                        ? 'bg-success-light text-success'
                        : 'bg-warning-light text-warning'
                    }`}
                  >
                    {guest.confirmed ? 'Đã xác nhận' : 'Chưa'}
                  </span>
                </td>
                <td className="px-4 py-3.5 text-right text-[0.95rem] font-semibold">
                  {guest.envelope_amount > 0 ? formatCurrency(guest.envelope_amount) : '—'}
                </td>
                <td className="px-4 py-3.5 text-[0.85rem] text-text-muted">
                  {formatPhone(guest.phone)}
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex gap-1">
                    <button
                      onClick={() => onEdit(guest)}
                      className="p-2 rounded-lg hover:bg-primary/10 text-primary transition-colors cursor-pointer"
                      aria-label={`Sửa ${guest.name}`}
                      data-testid={`edit-${guest.id}`}
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      onClick={() => onDelete(guest)}
                      className="p-2 rounded-lg hover:bg-accent/10 text-accent transition-colors cursor-pointer"
                      aria-label={`Xoá ${guest.name}`}
                      data-testid={`delete-${guest.id}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-4 py-3 border-t border-border-light">
          <span className="text-[0.85rem] text-text-muted">
            {sorted.length} khách mời · Trang {page + 1}/{totalPages}
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
              className="px-3 py-1.5 rounded-lg border border-border text-[0.85rem] font-medium disabled:opacity-40 hover:bg-border-light transition-colors cursor-pointer"
            >
              Trước
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={page >= totalPages - 1}
              className="px-3 py-1.5 rounded-lg border border-border text-[0.85rem] font-medium disabled:opacity-40 hover:bg-border-light transition-colors cursor-pointer"
            >
              Sau
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
