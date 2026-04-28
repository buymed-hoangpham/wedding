import { type InvitedBy, INVITER_OPTIONS } from '@/lib/types'
import { Search } from 'lucide-react'

interface GuestFiltersProps {
  search: string
  onSearchChange: (value: string) => void
  inviterFilter: InvitedBy | null
  onInviterChange: (value: InvitedBy | null) => void
  confirmedFilter: boolean | null
  onConfirmedChange: (value: boolean | null) => void
}

export default function GuestFilters({
  search, onSearchChange,
  inviterFilter, onInviterChange,
  confirmedFilter, onConfirmedChange,
}: GuestFiltersProps) {
  const chipBase = 'px-3 py-1.5 rounded-full text-[0.8rem] font-medium transition-colors cursor-pointer whitespace-nowrap'
  const chipActive = 'bg-primary text-white shadow-sm'
  const chipInactive = 'bg-surface border border-border text-text-muted hover:bg-border-light hover:text-text'

  return (
    <div className="space-y-2.5">
      {/* Search */}
      <div className="relative">
        <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Tìm tên hoặc SĐT..."
          data-testid="search-input"
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-surface text-[0.9rem] transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </div>

      {/* Row 1: Inviter */}
      <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
        <span className="text-[0.75rem] text-text-muted font-medium shrink-0">Phía:</span>
        <button
          onClick={() => onInviterChange(null)}
          data-testid="filter-all"
          className={`${chipBase} ${inviterFilter === null ? chipActive : chipInactive}`}
        >
          Tất cả
        </button>
        {INVITER_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            onClick={() => onInviterChange(inviterFilter === opt.value ? null : opt.value)}
            data-testid={`filter-${opt.value}`}
            className={`${chipBase} ${inviterFilter === opt.value ? chipActive : chipInactive}`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Row 2: Status */}
      <div className="flex items-center gap-1.5">
        <span className="text-[0.75rem] text-text-muted font-medium shrink-0">Trạng thái:</span>
        {([
          { value: null, label: 'Tất cả', activeClass: chipActive },
          { value: true, label: 'Đã xác nhận', activeClass: 'bg-success text-white shadow-sm' },
          { value: false, label: 'Chưa', activeClass: 'bg-warning text-white shadow-sm' },
        ] as const).map((opt) => (
          <button
            key={String(opt.value)}
            onClick={() => onConfirmedChange(confirmedFilter === opt.value ? null : opt.value)}
            data-testid={`filter-confirmed-${opt.value}`}
            className={`${chipBase} ${confirmedFilter === opt.value ? opt.activeClass : chipInactive}`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  )
}
