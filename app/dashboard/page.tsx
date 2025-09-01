import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Users, Shield, MapPin, Activity } from 'lucide-react'
import Link from 'next/link'

export default async function DashboardPage() {
  const session = await auth()

  // Fetch real data from database
  const totalIncidentsCount = await db.incident.count();
  
  const activeIncidentsCount = await db.incident.count({
    where: {
      overall_status: 'Active'
    }
  });

  const totalUsersCount = await db.account.count({
    where: {
      status: 'active'
    }
  });

  const stats = [
    {
      title: 'Active Users',
      value: totalUsersCount.toString(),
      description: 'Registered system users',
      icon: Users,
    },
    {
      title: 'Security Level',
      value: session?.user?.userLevel?.position || 'LGU',
      description: 'Your access level',
      icon: Shield,
    },
    {
      title: 'Total Incidents',
      value: totalIncidentsCount.toString(),
      description: 'All incidents in database',
      icon: MapPin,
    },
    {
      title: 'System Status',
      value: 'Online',
      description: 'All systems operational',
      icon: Activity,
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900 leading-8">
          Welcome back, {session?.user?.name}
        </h1>
        <p className="text-base text-neutral-500 leading-6">
          Disaster Risk Reduction and Management Information System
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title} className="border-neutral-300 hover:border-dromic-blue-300 transition-colors duration-200">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-neutral-900 leading-5">
                  {stat.title}
                </CardTitle>
                <Icon className="h-4 w-4 text-dromic-blue-500" />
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-neutral-300">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-neutral-900 leading-7">Recent Activity</CardTitle>
            <CardDescription className="text-sm text-neutral-500 leading-5">
              Latest system activities and updates
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <div className="w-2 h-2 bg-success rounded-full"></div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-neutral-900 leading-5">System initialized</p>
                  <p className="text-xs text-neutral-500 leading-4">Just now</p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="w-2 h-2 bg-dromic-blue-500 rounded-full"></div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-neutral-900 leading-5">User authentication configured</p>
                  <p className="text-xs text-neutral-500 leading-4">2 minutes ago</p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="w-2 h-2 bg-warning rounded-full"></div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-neutral-900 leading-5">Database connected</p>
                  <p className="text-xs text-neutral-500 leading-4">5 minutes ago</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-neutral-300">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-neutral-900 leading-7">Quick Actions</CardTitle>
            <CardDescription className="text-sm text-neutral-500 leading-5">
              Common tasks and shortcuts
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <button className="w-full text-left p-3 rounded-lg border border-neutral-300 hover:bg-neutral-100 hover:border-dromic-blue-300 transition-colors">
                <div className="font-medium text-neutral-900 text-base leading-6">Update Profile</div>
                <div className="text-sm text-neutral-500 leading-5">Manage your account information</div>
              </button>
              <Link
                href="/dashboard/incident-management"
                className="w-full block text-left p-3 rounded-lg border border-neutral-300 hover:bg-red-100 hover:border-red-300 transition-colors"
              >
                <div className="font-medium text-red-700 text-base leading-6">Incident Management</div>
                <div className="text-sm text-neutral-500 leading-5">Log and track disaster incidents</div>
              </Link>
              {(session?.user?.userLevel?.position === 'National' || session?.user?.userLevel?.position === 'Regional') && (
                <button className="w-full text-left p-3 rounded-lg border border-neutral-300 hover:bg-neutral-100 hover:border-dromic-blue-300 transition-colors">
                  <div className="font-medium text-neutral-900 text-base leading-6">Manage Users</div>
                  <div className="text-sm text-neutral-500 leading-5">Add or modify user accounts</div>
                </button>
              )}
              <button className="w-full text-left p-3 rounded-lg border border-neutral-300 hover:bg-neutral-100 hover:border-dromic-blue-300 transition-colors">
                <div className="font-medium text-neutral-900 text-base leading-6">View Reports</div>
                <div className="text-sm text-neutral-500 leading-5">Access system reports and analytics</div>
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}