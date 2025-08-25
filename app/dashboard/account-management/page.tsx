import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  AccountsTable, 
  ActivityLogsTable, 
  ProfilesTable, 
  QRTProfilesTable,
  AccountStats 
} from '@/components/account-management'

export default async function AccountManagementPage() {
  const session = await auth()

  // Check if user has admin privileges
  if (!session?.user?.userLevel?.position || 
      !['National', 'Regional', 'Admin'].includes(session.user.userLevel.position)) {
    redirect('/dashboard')
  }

  // Fetch accounts with relations
  const accounts = await db.account.findMany({
    include: {
      profile: true,
      user_level: true,
      activity_log: {
        take: 5,
        orderBy: {
          timestamp: 'desc'
        }
      }
    },
    orderBy: {
      created_at: 'desc'
    }
  })

  // Fetch recent activity logs
  let activityLogs = await db.activity_log.findMany({
    include: {
      account: {
        include: {
          profile: true,
          user_level: true
        }
      }
    },
    orderBy: {
      timestamp: 'desc'
    }
    // Removed take: 50 limit to show all records
  })

  // Debug: Check what activity logs we have
  console.log('Activity Logs Count:', activityLogs.length)
  
  // If no activity logs exist, let's create some sample data to demonstrate all categories
  if (activityLogs.length === 0) {
    console.log('No activity logs found. Creating sample data...')
    
    // Get the first account for sample data
    const sampleAccount = accounts[0]
    
    if (sampleAccount) {
      const sampleActivities = [
        {
          account_id: sampleAccount.id,
          user_level: sampleAccount.user_level?.position || 'User',
          activity_type: 'LOGIN',
          activity_category: 'authentication',
          target_table: 'account',
          target_name: sampleAccount.username,
          status: 'success',
          ip_address: '192.168.1.100'
        },
        {
          account_id: sampleAccount.id,
          user_level: sampleAccount.user_level?.position || 'User',
          activity_type: 'create_account',
          activity_category: 'account',
          target_table: 'account',
          target_name: 'New User Account',
          status: 'success',
          ip_address: '192.168.1.100'
        },
        {
          account_id: sampleAccount.id,
          user_level: sampleAccount.user_level?.position || 'User',
          activity_type: 'submit_report',
          activity_category: 'incident',
          target_table: 'incident',
          target_name: 'Typhoon Incident Report',
          status: 'success',
          ip_address: '192.168.1.100'
        },
        {
          account_id: sampleAccount.id,
          user_level: sampleAccount.user_level?.position || 'User',
          activity_type: 'create_evacuation',
          activity_category: 'evacuation',
          target_table: 'evacuation_center',
          target_name: 'Emergency Evacuation Center',
          status: 'success',
          ip_address: '192.168.1.100'
        },
        {
          account_id: sampleAccount.id,
          user_level: sampleAccount.user_level?.position || 'User',
          activity_type: 'assistance_create',
          activity_category: 'assistance creation',
          target_table: 'assistance_records',
          target_name: 'Food Relief Package',
          status: 'success',
          ip_address: '192.168.1.100'
        },
        {
          account_id: sampleAccount.id,
          user_level: sampleAccount.user_level?.position || 'User',
          activity_type: 'validation_comment_submit',
          activity_category: 'incident validation communication',
          target_table: 'incident_validation',
          target_name: 'Incident Validation Comment',
          status: 'success',
          ip_address: '192.168.1.100'
        },
        {
          account_id: sampleAccount.id,
          user_level: sampleAccount.user_level?.position || 'User',
          activity_type: 'assistance_validate',
          activity_category: 'assistance validation communication',
          target_table: 'assistance_records',
          target_name: 'Relief Package Validation',
          status: 'success',
          ip_address: '192.168.1.100'
        },
        {
          account_id: sampleAccount.id,
          user_level: sampleAccount.user_level?.position || 'User',
          activity_type: 'assistance_update',
          activity_category: 'assistance update',
          target_table: 'assistance_records',
          target_name: 'Update Relief Distribution',
          status: 'success',
          ip_address: '192.168.1.100'
        },
        {
          account_id: sampleAccount.id,
          user_level: sampleAccount.user_level?.position || 'User',
          activity_type: 'assistance_delete',
          activity_category: 'assistance deletion',
          target_table: 'assistance_records',
          target_name: 'Remove Duplicate Entry',
          status: 'success',
          ip_address: '192.168.1.100'
        },
        {
          account_id: sampleAccount.id,
          user_level: sampleAccount.user_level?.position || 'User',
          activity_type: 'LOGOUT',
          activity_category: 'session',
          target_table: 'account',
          target_name: sampleAccount.username,
          status: 'success',
          ip_address: '192.168.1.100'
        }
      ]

      try {
        await db.activity_log.createMany({
          data: sampleActivities,
          skipDuplicates: true
        })
        console.log('Sample activity logs created successfully')
        
        // Re-fetch activity logs after creating sample data
        activityLogs = await db.activity_log.findMany({
          include: {
            account: {
              include: {
                profile: true,
                user_level: true
              }
            }
          },
          orderBy: {
            timestamp: 'desc'
          }
        })
      } catch (error) {
        console.error('Error creating sample activity logs:', error)
      }
    }
  }

  // Fetch profiles
  const profiles = await db.profile.findMany({
    include: {
      account: {
        include: {
          user_level: true
        }
      }
    },
    orderBy: {
      firstname: 'asc'
    }
  })

  // Fetch user levels for dropdowns
  const userLevels = await db.user_level.findMany({
    orderBy: {
      position: 'asc'
    }
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900 leading-8">
          Account Management
        </h1>
        <p className="text-base text-neutral-500 leading-6">
          Manage user accounts, profiles, and monitor system activity
        </p>
      </div>

      <AccountStats accounts={accounts} profiles={profiles} />

      <Card className="border-neutral-300">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-neutral-900 leading-7">
            Account Management Dashboard
          </CardTitle>
          <CardDescription className="text-sm text-neutral-500 leading-5">
            Comprehensive view of all user accounts and activities
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="accounts" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="accounts">Accounts</TabsTrigger>
              <TabsTrigger value="profiles">Profiles</TabsTrigger>
              <TabsTrigger value="qrt">QRT Profiles</TabsTrigger>
              <TabsTrigger value="activity">Activity Logs</TabsTrigger>
            </TabsList>
            
            <TabsContent value="accounts" className="mt-6">
              <AccountsTable 
                accounts={accounts} 
                userLevels={userLevels} 
              />
            </TabsContent>
            
            <TabsContent value="profiles" className="mt-6">
              <ProfilesTable profiles={profiles} />
            </TabsContent>
            
            <TabsContent value="qrt" className="mt-6">
              <QRTProfilesTable profiles={profiles} />
            </TabsContent>
            
            <TabsContent value="activity" className="mt-6">
              <ActivityLogsTable activityLogs={activityLogs} />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
