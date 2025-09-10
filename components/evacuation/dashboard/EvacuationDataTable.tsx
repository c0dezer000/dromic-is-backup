
import React from 'react';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Users, MapPin, Home, AlertTriangle } from 'lucide-react';
import ActionMenu from '@/components/incident-management/ui/ActionMenu';
import { Skeleton } from '@/components/ui/skeleton';

interface EvacuationCenter {
  id: string;
  name: string;
  status: string;
  capacity: number;
  address: string;
  incidentName: string;
  incidentId: string;
}

interface Incident {
  id: string;
  name: string;
  evacuationCenters: Omit<EvacuationCenter, 'incidentName' | 'incidentId'>[];
}

interface EvacuationDataTableProps {
  incidents: Incident[];
  loading: boolean;
}

const EvacuationDataTable: React.FC<EvacuationDataTableProps> = ({ incidents, loading }) => {
  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      </div>
    );
  }

  // Flatten all evacuation centers with their incident name
  const centers: EvacuationCenter[] = incidents.flatMap((incident) =>
    (incident.evacuationCenters || []).map((ec) => ({
      ...ec,
      incidentName: incident.name,
      incidentId: incident.id,
    }))
  );

  if (!centers.length) {
    return <div>No evacuation centers found.</div>;
  }

  return (
    <div className="space-y-4">
      {/* One-column EC cards, incident management style */}
      {centers.map((center) => (
        <Card key={center.id} className="border rounded-lg">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              {center.name}
              {center.status === 'Active' ? <AlertTriangle className="h-4 w-4 text-red-500" /> : null}
            </CardTitle>
            {/* Status badge and actions */}
            <div className="flex items-center gap-2">
              <span className="inline-block px-2 py-1 text-xs rounded bg-gray-100 text-gray-700 border border-gray-200">{center.status || 'Unknown'}</span>
              <ActionMenu actions={[{ label: 'Edit', onClick: () => window.location.href = `/dashboard/evacuation/edit/${center.id}` }, { label: 'View', onClick: () => window.location.href = `/dashboard/evacuation/view/${center.id}` }]} />
            </div>
          </CardHeader>
          <CardContent>
            {/* Analytics row */}
            <div className="flex flex-wrap gap-6 mb-2">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-green-500" />
                <div>
                  <div className="font-medium">{center.capacity?.toLocaleString() ?? '0'}</div>
                  <div className="text-gray-500 text-xs">Capacity</div>
                </div>
              </div>
              {/* Add more EC analytics here if available */}
            </div>
            {/* Meta info */}
            <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-2">
              <span className="flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                {center.address || 'Unknown'}
              </span>
              <span className="flex items-center gap-1">
                Incident: {center.incidentName}
              </span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default EvacuationDataTable;

