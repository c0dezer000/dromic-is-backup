'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Users, Shield, Activity, AlertTriangle, CheckCircle } from 'lucide-react'

// Types
interface Profile {
  id: string
  QRT?: boolean | null
}

interface UserLevel {
  id: string
  position?: string | null
}

interface ActivityLog {
  log_id: string
  status?: string | null
}

interface Account {
  id: string
  status?: string | null
  failed_login_attempts: number
  last_login?: Date | null
  profile: Profile | null
  user_level: UserLevel | null
  activity_log: ActivityLog[]
}

interface AccountStatsProps {
  accounts: Account[]
  profiles?: Profile[] // Add profiles prop to get accurate QRT count
}

export function AccountStats({ accounts, profiles = [] }: AccountStatsProps) {
  // Calculate statistics
  const totalAccounts = accounts.length
  const activeAccounts = accounts.filter(acc => acc.status === 'active').length
  const pendingAccounts = accounts.filter(acc => acc.status === 'pending').length
  const lockedAccounts = accounts.filter(acc => acc.failed_login_attempts >= 5).length
  
  const recentlyActive = accounts.filter(acc => {
    if (!acc.last_login) return false
    const daysSinceLogin = (Date.now() - new Date(acc.last_login).getTime()) / (1000 * 60 * 60 * 24)
    return daysSinceLogin <= 7
  }).length

  // Use profiles array for accurate QRT member count to match QRTProfilesTable
  const qrtMembers = profiles.filter(profile => profile.QRT === true).length

  const adminUsers = accounts.filter(acc => 
    acc.user_level?.position === 'National' || 
    acc.user_level?.position === 'Regional' ||
    acc.user_level?.position === 'Admin'
  ).length

  const stats = [
    {
      title: 'Total Accounts',
      value: totalAccounts.toString(),
      description: 'All registered accounts',
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
      borderColor: 'border-blue-200',
    },
    {
      title: 'Active Accounts',
      value: activeAccounts.toString(),
      description: `${((activeAccounts / totalAccounts) * 100).toFixed(1)}% of total`,
      icon: CheckCircle,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
      borderColor: 'border-green-200',
    },
    {
      title: 'Admin Users',
      value: adminUsers.toString(),
      description: 'Admin, National & Regional',
      icon: Shield,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
      borderColor: 'border-purple-200',
    },
    {
      title: 'Recently Active',
      value: recentlyActive.toString(),
      description: 'Active in last 7 days',
      icon: Activity,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-100',
      borderColor: 'border-emerald-200',
    },
    {
      title: 'QRT Members',
      value: qrtMembers.toString(),
      description: 'Quick Response Team',
      icon: Users,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
      borderColor: 'border-orange-200',
    },
    {
      title: 'Security Issues',
      value: (lockedAccounts + pendingAccounts).toString(),
      description: `${lockedAccounts} locked, ${pendingAccounts} pending`,
      icon: AlertTriangle,
      color: 'text-red-600',
      bgColor: 'bg-red-100',
      borderColor: 'border-red-200',
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {stats.map((stat) => {
        const Icon = stat.icon
        return (
          <Card key={stat.title} className={`border-neutral-300 hover:${stat.borderColor} transition-colors duration-200`}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-neutral-900 leading-5">
                {stat.title}
              </CardTitle>
              <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                <Icon className={`h-4 w-4 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-neutral-900 leading-8">{stat.value}</div>
              <p className="text-xs text-neutral-500 leading-4">
                {stat.description}
              </p>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
