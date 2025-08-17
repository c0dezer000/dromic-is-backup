import LGUIncidentDashboard from '@/components/incident-management/lgu/dashboard/IncidentDashboard'
import FOIncidentDashboard from '@/components/incident-management/fo/dashboard/IncidentDashboard'
import { auth } from '@/lib/auth'

export default async function IncidentManagementPage() {
  const session = await auth()
  const position = session?.user?.userLevel?.position?.toString?.().toLowerCase?.() || ''
  const isFO = position === 'fo' || position.includes('field') || position.includes('fo')

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {isFO ? <FOIncidentDashboard /> : <LGUIncidentDashboard />}
      </div>
    </div>
  )
}
