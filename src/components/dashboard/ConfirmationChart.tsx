import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import { type GuestStats } from '@/lib/types'

interface Props {
  stats: GuestStats | undefined
}

const COLORS = ['#3D8B37', '#E5A100']

export default function ConfirmationChart({ stats }: Props) {
  if (!stats) return null

  const data = [
    { name: 'Đã xác nhận', value: stats.confirmedCount },
    { name: 'Chưa xác nhận', value: stats.pendingCount },
  ]

  const total = stats.confirmedCount + stats.pendingCount

  return (
    <div className="rounded-2xl bg-surface p-5 md:p-6 shadow-[var(--shadow-card)]">
      <h3 className="text-[1.15rem] font-semibold mb-4 text-text">
        Tỷ lệ xác nhận
      </h3>
      <ResponsiveContainer width="100%" height={240}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={55}
            outerRadius={90}
            paddingAngle={3}
            dataKey="value"
            strokeWidth={0}
          >
            {data.map((_, index) => (
              <Cell key={index} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              borderRadius: 12,
              border: 'none',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
              fontSize: 15,
            }}
            formatter={(value: number) => [
              `${value} (${total > 0 ? Math.round((value / total) * 100) : 0}%)`,
              '',
            ]}
          />
          <Legend
            verticalAlign="bottom"
            iconType="circle"
            wrapperStyle={{ fontSize: 15, fontWeight: 500 }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
