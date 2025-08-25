import LGUIncidentDashboard from '@/components/incident-management/lgu/dashboard/IncidentDashboard'
import FOIncidentDashboard from '@/components/incident-management/fo/dashboard/IncidentDashboard'
import COIncidentDashboard from '@/components/incident-management/co/dashboard/IncidentDashboard'
import { auth } from '@/lib/auth'
import { Suspense } from 'react'

export default async function IncidentManagementPage() {
  const session = await auth()
  const position = session?.user?.userLevel?.position?.toString?.().toLowerCase?.() || ''
  // Treat FO and admin positions as FO-level dashboard
  const isFO = position === 'fo' || position.includes('field') || position.includes('fo') || position.includes('admin')
  // CO users: central/national/regional/co
  const isCO = position === 'co' || position.includes('co') || position.includes('central') || position.includes('national') || position.includes('regional')

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <Suspense fallback={<div>Loading...</div>}>
          {isFO ? <FOIncidentDashboard /> : isCO ? <COIncidentDashboard /> : <LGUIncidentDashboard />}
        </Suspense>
      </div>
    </div>
  )
}
