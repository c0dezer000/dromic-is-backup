import { Badge } from '@/components/ui/badge'
import { 
  AlertTriangle, 
  Users, 
  Shield, 
  Home,
  TrendingUp,
  TrendingDown,
  Activity,
  MapPin
} from 'lucide-react'

interface StatsData {
  totalIncidents: number
  activeIncidents: number
  totalUsers: number
  qrtMembers: number
  evacuationCenters: number
  assistanceRecords: number
}

interface StatsOverviewProps {
  stats: StatsData
}

export function StatsOverview({ stats }: StatsOverviewProps) {
  const statsCards = [
    {
      title: 'Total Incidents',
      value: stats.totalIncidents,
      change: '+12%',
      changeType: 'increase' as const,
      icon: AlertTriangle,
      description: 'All registered incidents'
    },
    {
      title: 'Active Incidents',
      value: stats.activeIncidents,
      change: '-5%',
      changeType: 'decrease' as const,
      icon: Activity,
      description: 'Currently ongoing'
    },
    {
      title: 'System Users',
      value: stats.totalUsers,
      change: '+8%',
      changeType: 'increase' as const,
      icon: Users,
      description: 'Registered personnel'
    },
    {
      title: 'QRT Members',
      value: stats.qrtMembers,
      change: '+3%',
      changeType: 'increase' as const,
      icon: Shield,
      description: 'Quick Response Team'
    },
    {
      title: 'Evacuation Centers',
      value: stats.evacuationCenters,
      change: 'stable',
      changeType: 'stable' as const,
      icon: Home,
      description: 'Available centers'
    },
    {
      title: 'Assistance Records',
      value: stats.assistanceRecords,
      change: '+15%',
      changeType: 'increase' as const,
      icon: MapPin,
      description: 'Total assistance provided'
    }
  ]

  const getChangeIcon = (type: 'increase' | 'decrease' | 'stable') => {
    switch (type) {
      case 'increase':
        return <TrendingUp className="w-3 h-3 text-gray-600" />
      case 'decrease':
        return <TrendingDown className="w-3 h-3 text-gray-600" />
      default:
        return <Activity className="w-3 h-3 text-gray-600" />
    }
  }

  const formatNumber = (num: number): string => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M'
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K'
    }
    return num.toString()
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-gray-900">System Overview</h2>
        <Badge variant="outline" className="text-xs text-gray-600">
          Last updated: {new Date().toLocaleString()}
        </Badge>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {statsCards.map((stat, index) => {
          const IconComponent = stat.icon
          
          return (
            <div key={index} className="text-center">
              <div className="flex items-center justify-center mb-2">
                <div className="p-2 bg-gray-100 rounded-lg">
                  <IconComponent className="w-5 h-5 text-gray-700" />
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-2xl font-bold text-gray-900">
                  {formatNumber(stat.value)}
                </p>
                <p className="text-xs font-medium text-gray-600">
                  {stat.title}
                </p>
                <p className="text-xs text-gray-500">
                  {stat.description}
                </p>
                <div className="flex items-center justify-center gap-1">
                  {getChangeIcon(stat.changeType)}
                  <span className="text-xs font-medium text-gray-600">{stat.change}</span>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
