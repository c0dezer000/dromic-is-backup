import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Eye, Users, Clock, CheckCircle, AlertTriangle, MapPin, Calendar, Trash2, Loader2 } from 'lucide-react'
import { useEffect, useState } from 'react'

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
  onRefresh?: () => void;
}

const IncidentDataTable = ({ incidents, onRefresh }: IncidentDataTableProps) => {
  const [isGenerating, setIsGenerating] = useState(false)

  // Prevent navigation/refresh while generating and lock scroll
  useEffect(() => {
    if (!isGenerating) return
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', handler)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('beforeunload', handler)
      document.body.style.overflow = prev
    }
  }, [isGenerating])
  const handleDeleteIncident = async (incidentId: string) => {
    if (!confirm('Are you sure you want to delete this incident? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await fetch(`/api/incidents?id=${incidentId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        alert('Incident deleted successfully');
        onRefresh?.(); // Refresh the incidents list
      } else {
        const error = await response.json();
        alert(`Failed to delete incident: ${error.error}`);
      }
    } catch (error) {
      console.error('Error deleting incident:', error);
      alert('An error occurred while deleting the incident');
    }
  };
  return (
    <div className="space-y-4">
      {incidents.map((incident) => {
        // Ensure incident.incident_name is always a string
        let incidentName = 'Unknown Incident';
        if (typeof incident.incident_name === 'string') {
          incidentName = incident.incident_name;
        } else if (incident.incident_name && typeof incident.incident_name === 'object') {
          incidentName = 'name' in incident.incident_name ? (incident.incident_name as any).name : JSON.stringify(incident.incident_name);
        }
        // Ensure region is always a string
        let regionDisplay = 'Unknown Region';
        if (typeof incident.region === 'string') {
          regionDisplay = incident.region;
        } else if (incident.region && typeof incident.region === 'object') {
          regionDisplay = 'name' in incident.region ? (incident.region as any).name : JSON.stringify(incident.region);
        }
        // Placeholder for report generation
        const handleGenerateReport = async () => {
          setIsGenerating(true)
          try {
            const res = await fetch('/api/incidents/generate-report', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                incidentId: incident.id,
              }),
            });
            const result = await res.json();
            if (result.webViewLink) {
              window.open(result.webViewLink, '_blank');
            } else {
              alert(result.error || 'Failed to generate report');
            }
          } catch (err) {
            alert('Error generating report');
          } finally {
            setIsGenerating(false)
          }
        };
        return (
          <Card key={incident.id} className="border rounded-lg mb-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-xl font-semibold flex items-center gap-2">
                {incidentName}
                {incident.overall_status === 'Active' ? <AlertTriangle className="h-4 w-4 text-red-500" /> : null}
                {incident.overall_status === 'Monitoring' ? <Clock className="h-4 w-4 text-yellow-500" /> : null}
                {incident.overall_status === 'Resolved' ? <CheckCircle className="h-4 w-4 text-green-500" /> : null}
              </CardTitle>
              <Button
                className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
                onClick={handleGenerateReport}
                disabled={isGenerating}
                aria-busy={isGenerating}
              >
                {isGenerating ? (
                  <span className="inline-flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" /> Generating...
                  </span>
                ) : (
                  'Generate Report'
                )}
              </Button>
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
                  {regionDisplay}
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
              <div className="mt-2 flex gap-2">
                <Button variant="outline" size="sm" className="text-sm" disabled={isGenerating}>
                  <Eye className="h-4 w-4 mr-1" />
                  View Details
                </Button>
                <Button 
                  variant="destructive" 
                  size="sm" 
                  className="text-sm"
                  onClick={() => handleDeleteIncident(incident.id)}
                  disabled={isGenerating}
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  Delete
                </Button>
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
      {isGenerating && (
        <div className="fixed inset-0 z-[1000] bg-black/40 backdrop-blur-sm flex items-center justify-center">
          <div className="bg-white rounded-lg p-6 shadow-lg flex items-center gap-3">
            <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
            <div>
              <p className="font-medium">Generating report...</p>
              <p className="text-sm text-gray-500">Please wait. Don’t close or navigate away.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default IncidentDataTable;
