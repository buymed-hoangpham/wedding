import StatsCards from '@/components/dashboard/StatsCards'
import GuestsByInviterChart from '@/components/dashboard/GuestsByInviterChart'
import ConfirmationChart from '@/components/dashboard/ConfirmationChart'
import EnvelopeChart from '@/components/dashboard/EnvelopeChart'
import { useGuestStats } from '@/lib/queries'

export default function Dashboard() {
  const { data: stats, isLoading } = useGuestStats()

  return (
    <div className="space-y-6">
      <h2 className="font-[family-name:var(--font-display)] text-[1.75rem] font-semibold">Tổng quan</h2>
      <StatsCards stats={stats} isLoading={isLoading} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GuestsByInviterChart stats={stats} />
        <ConfirmationChart stats={stats} />
      </div>
      <EnvelopeChart stats={stats} />
    </div>
  )
}
