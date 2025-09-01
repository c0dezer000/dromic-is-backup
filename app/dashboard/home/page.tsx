import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { 
  AlertTriangle,
  FileText,
  Users,
  Settings,
  Shield
} from 'lucide-react'
import Link from 'next/link'
import { ActivityFeed } from '@/components/home-page/activity-feed'
import { WelcomeHero } from '@/components/home-page/welcome-hero'
import { SystemStatus } from '@/components/home-page/system-status'
import { getRecentActivities } from '@/lib/activity-service'
import { getSystemStats } from '@/lib/stats-service'
import { StatsOverview } from '@/components/home-page/stats-overview'
import { db } from '@/lib/db'

export default async function HomePage() {
  const session = await auth()

  if (!session?.user) {
    redirect('/login')
  }

  // Fetch user profile data including region and city
  const userProfile = session.user.profileId ? await db.profile.findUnique({
    where: { id: session.user.profileId },
    select: {
      id: true,
      firstname: true,
      lastname: true,
      region: true,
      province: true,
      city: true,
      barangay: true,
      job_title: true,
      division: true,
      image_url: true
    }
  }) : null

  // Fetch recent activities from actual database tables
  const activitiesResult = await getRecentActivities(1, 5)
  
  // Fetch system stats
  const stats = await getSystemStats()

  // Format activities for the component
  const formattedActivities = activitiesResult.activities

  return (
    <div className="space-y-4">
      {/* Welcome Hero at the very top */}
      <WelcomeHero user={session.user} />

      {/* System Overview */}
      <StatsOverview stats={stats} />

      {/* Main Content Grid */}
      <div className="grid grid-cols-12 gap-4">
        {/* Left Column - Profile + Quick Actions */}
        <div className="col-span-12 lg:col-span-3 space-y-4">
          {/* User Profile Card */}
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <h3 className="font-semibold text-gray-900 mb-3">Profile</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium text-gray-600">
                    {userProfile?.firstname 
                      ? userProfile.firstname.charAt(0).toUpperCase()
                      : (session.user.name || 'U').charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className="font-medium text-gray-900">
                    {userProfile 
                      ? `${userProfile.firstname || ''} ${userProfile.lastname || ''}`.trim()
                      : session.user.name || 'User'}
                  </p>
                  <p className="text-sm text-gray-600">{session.user.email || 'No email'}</p>
                </div>
              </div>
              <div className="pt-2 border-t border-gray-100">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Access Level:</span>
                  <span className="text-sm font-medium text-gray-900">
                    {session.user.userLevel?.position || 'LGU'}
                  </span>
                </div>
                {userProfile?.region && (
                  <div className="flex justify-between items-center mt-1">
                    <span className="text-sm text-gray-600">Region:</span>
                    <span className="text-sm font-medium text-gray-900">{userProfile.region}</span>
                  </div>
                )}
                {userProfile?.city && (
                  <div className="flex justify-between items-center mt-1">
                    <span className="text-sm text-gray-600">City/Municipality:</span>
                    <span className="text-sm font-medium text-gray-900">{userProfile.city}</span>
                  </div>
                )}
                {userProfile?.province && (
                  <div className="flex justify-between items-center mt-1">
                    <span className="text-sm text-gray-600">Province:</span>
                    <span className="text-sm font-medium text-gray-900">{userProfile.province}</span>
                  </div>
                )}
                {userProfile?.job_title && (
                  <div className="flex justify-between items-center mt-1">
                    <span className="text-sm text-gray-600">Job Title:</span>
                    <span className="text-sm font-medium text-gray-900">{userProfile.job_title}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <h3 className="font-semibold text-gray-900 mb-3">Quick Actions</h3>
            <div className="space-y-2">
                    <Link href="/dashboard/incident-management">
                <Button variant="outline" className="w-full justify-start text-sm">
                  <AlertTriangle className="h-4 w-4 mr-2" />
                  Incident Management
                </Button>
              </Link>
              <Button variant="outline" className="w-full justify-start text-sm">
                <Users className="h-4 w-4 mr-2" />
                Evacuation Management
              </Button>
              <Button variant="outline" className="w-full justify-start text-sm">
                <FileText className="h-4 w-4 mr-2" />
                Assistance Management
              </Button>
              <Button variant="outline" className="w-full justify-start text-sm">
                <Shield className="h-4 w-4 mr-2" />
                QRT Management
              </Button>
              <Link href="/dashboard/profile">
                <Button variant="outline" className="w-full justify-start text-sm">
                  <Settings className="h-4 w-4 mr-2" />
                  Account Management
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Main Content Area - Activity Feed (widened) */}
        <div className="col-span-12 lg:col-span-9">
          <div className="bg-white border border-gray-200 rounded-lg">
            <ActivityFeed 
              initialActivities={formattedActivities} 
              initialPagination={activitiesResult.pagination}
              initialServerTimestamp={new Date().toISOString()}
              autoRefreshInterval={60000} 
            />
          </div>
        </div>
      </div>

      {/* System Status in footer */}
      <div className="mt-8">
        <SystemStatus />
      </div>
    </div>
  )
}
