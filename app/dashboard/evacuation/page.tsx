
import { auth } from '@/lib/auth';
import { Suspense } from 'react';
import EvacuationDashboard from '@/components/evacuation/dashboard/EvacuationDashboard';

export default async function DashboardEvacuationPage() {
  const session = await auth();
  return (
    <div className="space-y-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Suspense fallback={<div>Loading...</div>}>
          <EvacuationDashboard session={session} />
        </Suspense>
      </div>
    </div>
  );
}
