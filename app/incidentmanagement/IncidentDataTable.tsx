import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Eye, Users, Clock, CheckCircle, AlertTriangle, MapPin, Calendar } from 'lucide-react'

interface Incident {
  id: string;
  incident_name: string;
  disaster_type: string;
  category: string;
  overall_status: string;
  reported_datetime: string;
  region: string;
  created_by_name: string;
  created_by_office: string;
  total_affected_families: number;
  total_affected_individuals: number;
  total_details: number;
  validated_details: number;
  pending_details: number;
}

interface IncidentDataTableProps {
  incidents: Incident[];
}

const IncidentDataTable = ({ incidents }: IncidentDataTableProps) => {
  return (
    <div className="space-y-4">
      {incidents.map((incident) => {
        // Fix: incident.incident_name may be an object
        let incidentName = 'Unknown Incident';
        if (typeof incident.incident_name === 'string') {
          incidentName = incident.incident_name;
        } else if (incident.incident_name && typeof incident.incident_name === 'object' && 'name' in incident.incident_name) {
          incidentName = (incident.incident_name as any).name;
        }
        return (
          <Card key={incident.id} className="border rounded-lg">
            <CardHeader>
              <CardTitle className="text-xl font-semibold flex items-center gap-2">
                {incidentName}
                {incident.overall_status === 'Active' ? <AlertTriangle className="h-4 w-4 text-red-500" /> : null}
                {incident.overall_status === 'Monitoring' ? <Clock className="h-4 w-4 text-yellow-500" /> : null}
                {incident.overall_status === 'Resolved' ? <CheckCircle className="h-4 w-4 text-green-500" /> : null}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-2">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-blue-500" />
                  <div>
                    <div className="font-medium">{typeof incident.total_affected_families === 'number' ? incident.total_affected_families.toLocaleString() : '0'}</div>
                    <div className="text-gray-500">Families</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-green-500" />
                  <div>
                    <div className="font-medium">{typeof incident.total_affected_individuals === 'number' ? incident.total_affected_individuals.toLocaleString() : '0'}</div>
                    <div className="text-gray-500">Individuals</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <div>
                    <div className="font-medium">{typeof incident.validated_details === 'number' ? incident.validated_details : 0}/{typeof incident.total_details === 'number' ? incident.total_details : 0}</div>
                    <div className="text-gray-500">Validated Reports</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-yellow-500" />
                  <div>
                    <div className="font-medium">{typeof incident.pending_details === 'number' ? incident.pending_details : 0}</div>
                    <div className="text-gray-500">Pending Validation</div>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4 text-sm text-gray-600 mb-2">
                <span className="flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  {incident.region || 'Unknown Region'}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  {incident.reported_datetime ? new Date(incident.reported_datetime).toLocaleDateString() : 'Unknown Date'}
                </span>
                <Badge variant="outline">{incident.disaster_type || 'Unknown Type'}</Badge>
                <Badge variant="outline">{incident.overall_status || 'Unknown Status'}</Badge>
              </div>
              <div className="text-sm text-gray-600">
                <span className="font-medium">Created by:</span> {incident.created_by_name || 'Unknown'} ({incident.created_by_office || 'Unknown'})
              </div>
              <div className="mt-2">
                <button className="px-3 py-1 rounded bg-dromic-blue-500 text-white text-sm">View Details</button>
              </div>
            </CardContent>
          </Card>
        );
      })}
      {incidents.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-gray-300" />
          <p>No incidents found matching your criteria.</p>
        </div>
      )}
    </div>
  );
}

export default IncidentDataTable;
