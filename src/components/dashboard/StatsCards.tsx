import { type GuestStats } from '@/lib/types'
import { formatCurrency } from '@/lib/utils'
import { Users, UserCheck, UserX, Banknote } from 'lucide-react'

interface StatsCardsProps {
  stats: GuestStats | undefined
  isLoading: boolean
}

interface CardConfig {
  label: string
  value: string
  icon: React.ReactNode
  color: string
  bg: string
}

function SkeletonCard() {
  return (
    <div className="rounded-2xl bg-surface p-6 shadow-[var(--shadow-card)] animate-pulse">
      <div className="h-4 w-20 bg-border-light rounded mb-4" />
      <div className="h-10 w-28 bg-border-light rounded" />
    </div>
  )
}

export default function StatsCards({ stats, isLoading }: StatsCardsProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    )
  }

  const cards: CardConfig[] = [
    {
      label: 'Tổng khách mời',
      value: String(stats?.totalPartySize ?? 0),
      icon: <Users size={28} />,
      color: 'text-primary',
      bg: 'bg-[#FDF5E6]',
    },
    {
      label: 'Đã xác nhận',
      value: String(stats?.confirmedCount ?? 0),
      icon: <UserCheck size={28} />,
      color: 'text-success',
      bg: 'bg-success-light',
    },
    {
      label: 'Chưa xác nhận',
      value: String(stats?.pendingCount ?? 0),
      icon: <UserX size={28} />,
      color: 'text-warning',
      bg: 'bg-warning-light',
    },
    {
      label: 'Tổng tiền mừng',
      value: formatCurrency(stats?.totalEnvelope ?? 0),
      icon: <Banknote size={28} />,
      color: 'text-accent',
      bg: 'bg-[#FFF0F0]',
    },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-2xl bg-surface p-5 md:p-6 shadow-[var(--shadow-card)] transition-shadow duration-200 hover:shadow-[var(--shadow-card-hover)]"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-text-muted text-[0.85rem] font-medium">
              {card.label}
            </span>
            <div className={`${card.bg} ${card.color} p-2 rounded-xl`}>
              {card.icon}
            </div>
          </div>
          <p className={`text-[1.75rem] md:text-[2rem] font-bold leading-tight ${card.color}`}>
            {card.value}
          </p>
        </div>
      ))}
    </div>
  )
}
