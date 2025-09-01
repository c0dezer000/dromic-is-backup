import LGUIncidentDashboard from '@/components/incident-management/lgu/dashboard/IncidentDashboard'
import FOIncidentDashboard from '@/components/incident-management/fo/dashboard/IncidentDashboard'
import COIncidentDashboard from '@/components/incident-management/co/dashboard/IncidentDashboard'
import { auth } from '@/lib/auth'

export default async function IncidentManagementPage() {
  const session = await auth()
  const position = session?.user?.userLevel?.position?.toString?.().toLowerCase?.() || ''
  // Treat FO and admin positions as FO-level dashboard
  const isFO = position === 'fo' || position.includes('field') || position.includes('fo') || position.includes('admin')
  // CO users: central/national/regional/co
  const isCO = position === 'co' || position.includes('co') || position.includes('central') || position.includes('national') || position.includes('regional')

  return (
    <div className="space-y-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {isFO ? <FOIncidentDashboard /> : isCO ? <COIncidentDashboard /> : <LGUIncidentDashboard />}
      </div>
    </div>
  )
}
