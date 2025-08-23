"use client";
import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Users, Clock, CheckCircle, AlertTriangle, MapPin, Calendar, Loader2, X, Save } from 'lucide-react'
import IncidentInlineViewer from '@/components/incident-management/lgu/tables/IncidentDataTable'

// Simplified CO incident data table adapted from LGU/FO implementations.
// This component is intentionally minimal: iterate incidents, show quick stats, and allow expand.

interface Props {
  incidents: any[];
  onRefresh?: () => void;
}

export default function COIncidentDataTable({ incidents, onRefresh }: Props) {
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const toggleExpand = (id: string) => setExpandedId(prev => prev === id ? null : id)
  const isNewIncident = (inc: any) => {
    try {
      if (!inc?.reported_datetime) return false
      const diff = Date.now() - new Date(inc.reported_datetime).getTime()
      return diff >= 0 && diff <= 24 * 60 * 60 * 1000
    } catch { return false }
  }

  return (
    <div className="space-y-4">
      {incidents.map((incident) => (
        <Card key={incident.id} className="border rounded-lg mb-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-xl font-semibold flex items-center gap-2">
              <div className="flex items-center gap-2">
                <span>{incident.incident_name || 'Unknown'}</span>
                {isNewIncident(incident) ? <Badge variant="destructive" className="ml-1">New</Badge> : null}
              </div>
              {incident.overall_status === 'Active' ? <AlertTriangle className="h-4 w-4 text-red-500" /> : null}
              {incident.overall_status === 'Monitoring' ? <Clock className="h-4 w-4 text-yellow-500" /> : null}
              {incident.overall_status === 'Resolved' ? <CheckCircle className="h-4 w-4 text-green-500" /> : null}
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="ghost" onClick={() => toggleExpand(incident.id)}>View</Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-2">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-blue-500" />
                <div>
                  <div className="font-medium">{incident.total_affected_families || 0}</div>
                  <div className="text-gray-500">Families</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-green-500" />
                <div>
                  <div className="font-medium">{incident.total_affected_individuals || 0}</div>
                  <div className="text-gray-500">Individuals</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <div>
                  <div className="font-medium">{incident.validated_details || 0}/{incident.total_details || 0}</div>
                  <div className="text-gray-500">Validated Reports</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-yellow-500" />
                <div>
                  <div className="font-medium">{incident.pending_details || 0}</div>
                  <div className="text-gray-500">Pending Validation</div>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4 text-sm text-gray-600 mb-2">
              <span className="flex items-center gap-1"><MapPin className="h-4 w-4" />{incident.region || 'Unknown'}</span>
              <span className="flex items-center gap-1"><Calendar className="h-4 w-4" />{incident.reported_datetime ? new Date(incident.reported_datetime).toLocaleDateString() : 'Unknown Date'}</span>
            </div>
            {expandedId === incident.id && (
              // Reuse the existing inline viewer for detail editing; the component exports default and is in lgu tables file
              // If you prefer a separate CO viewer, we can extract a shared viewer component.
              // @ts-ignore - importing IncidentInlineViewer directly from file that also exports default component
              (React.createElement((require('@/components/incident-management/lgu/tables/IncidentDataTable') as any).default, { incidentId: incident.id }))
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
