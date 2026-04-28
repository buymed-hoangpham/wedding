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
import { formatCurrency, getInviterLabel } from '@/lib/utils'

interface Props {
  stats: GuestStats | undefined
}

const COLORS = ['#B8860B', '#D4A574', '#C75C5C', '#3D8B37']

export default function EnvelopeChart({ stats }: Props) {
  if (!stats) return null

  const data = (['ba', 'me', 'hoang', 'uyen'] as const).map((key) => ({
    name: getInviterLabel(key),
    amount: stats.byInviter[key]?.envelope ?? 0,
  }))

  return (
    <div className="rounded-2xl bg-surface p-5 md:p-6 shadow-[var(--shadow-card)]">
      <h3 className="text-[1.15rem] font-semibold mb-4 text-text">
        Tiền mừng theo thành viên
      </h3>
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={data} margin={{ bottom: 5 }}>
          <XAxis
            dataKey="name"
            tick={{ fontSize: 15, fontWeight: 600 }}
          />
          <YAxis
            tick={{ fontSize: 13 }}
            tickFormatter={(v: number) =>
              v >= 1_000_000 ? `${v / 1_000_000}tr` : `${v / 1_000}k`
            }
          />
          <Tooltip
            contentStyle={{
              borderRadius: 12,
              border: 'none',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
              fontSize: 15,
            }}
            formatter={(value: number) => [formatCurrency(value), 'Tiền mừng']}
          />
          <Bar dataKey="amount" radius={[8, 8, 0, 0]} barSize={48}>
            {data.map((_, index) => (
              <Cell key={index} fill={COLORS[index % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
