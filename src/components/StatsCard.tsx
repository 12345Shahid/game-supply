interface StatsCardProps {
  icon: string
  label: string
  value: string | number
  subtext?: string
  color?: 'default' | 'gold' | 'green' | 'purple'
}

const colorClasses = {
  default: 'from-dark-700 to-dark-800',
  gold: 'from-amber-900/30 to-orange-900/30 border-amber-500/30',
  green: 'from-emerald-900/30 to-green-900/30 border-emerald-500/30',
  purple: 'from-purple-900/30 to-indigo-900/30 border-purple-500/30',
}

export default function StatsCard({ icon, label, value, subtext, color = 'default' }: StatsCardProps) {
  return (
    <div className={`glass-card p-6 bg-gradient-to-br ${colorClasses[color]}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-gray-400 text-sm">{label}</p>
          <p className="text-3xl font-bold mt-2 stat-number">{value}</p>
          {subtext && <p className="text-xs text-gray-500 mt-1">{subtext}</p>}
        </div>
        <span className="text-3xl">{icon}</span>
      </div>
    </div>
  )
}
