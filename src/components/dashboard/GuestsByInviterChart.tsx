import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts'
import { type GuestStats } from '@/lib/types'
import { getInviterLabel } from '@/lib/utils'

interface Props {
  stats: GuestStats | undefined
}

const COLORS = ['#B8860B', '#D4A574', '#C75C5C', '#3D8B37']

export default function GuestsByInviterChart({ stats }: Props) {
  if (!stats) return null

  const data = (['ba', 'me', 'hoang', 'uyen'] as const).map((key) => ({
    name: getInviterLabel(key),
    guests: stats.byInviter[key]?.partySize ?? 0,
  }))

  return (
    <div className="rounded-2xl bg-surface p-5 md:p-6 shadow-[var(--shadow-card)]">
      <h3 className="text-[1.15rem] font-semibold mb-4 text-text">
        Số khách theo thành viên
      </h3>
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={data} layout="vertical" margin={{ left: 10, right: 30 }}>
          <XAxis type="number" tick={{ fontSize: 14 }} />
          <YAxis
            dataKey="name"
            type="category"
            tick={{ fontSize: 16, fontWeight: 600 }}
            width={65}
          />
          <Tooltip
            contentStyle={{
              borderRadius: 12,
              border: 'none',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
              fontSize: 15,
            }}
            formatter={(value: number) => [`${value} người`, 'Số khách']}
          />
          <Bar dataKey="guests" radius={[0, 8, 8, 0]} barSize={32}>
            {data.map((_, index) => (
              <Cell key={index} fill={COLORS[index % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
