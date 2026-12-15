import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { WeeklyStudyPoint } from '../../types/learning.ts'

interface WeeklyStudyChartProps {
  readonly data: readonly WeeklyStudyPoint[]
  readonly height?: number
}

export function WeeklyStudyChart({
  data,
  height = 210,
}: WeeklyStudyChartProps) {
  const mutableData = data.map((d) => ({ ...d }))
  const peakDay = mutableData.reduce(
    (best, cur) => (cur.hours > best.hours ? cur : best),
    mutableData[0] ?? { day: '', hours: 0, target: 0 },
  ).day

  return (
    <div className="w-full min-w-0 overflow-hidden" style={{ height }}>
      <ResponsiveContainer
        width="100%"
        height="100%"
        minWidth={0}
        minHeight={150}
        initialDimension={{ width: 260, height }}
      >
        <BarChart
          data={mutableData}
          margin={{ top: 8, right: 8, left: -22, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EDE2D4" />
          <XAxis
            dataKey="day"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#526077', fontSize: 12, fontWeight: 500 }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) => `${v}h`}
            tick={{ fill: '#64748B', fontSize: 11 }}
          />
          <Tooltip
            cursor={{ fill: 'rgba(249, 115, 22, 0.08)' }}
            contentStyle={{
              backgroundColor: '#FFFCF8',
              borderColor: '#EDE2D4',
              borderRadius: '12px',
              fontSize: '12px',
              color: '#101C35',
            }}
            formatter={(val) => [`${val ?? 0} hrs`, 'Study Time']}
          />
          <Bar
            dataKey="hours"
            radius={[8, 8, 2, 2]}
            maxBarSize={32}
            isAnimationActive={false}
          >
            {mutableData.map((entry) => (
              <Cell
                key={entry.day}
                fill={entry.day === peakDay ? '#F97316' : '#FFB347'}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
