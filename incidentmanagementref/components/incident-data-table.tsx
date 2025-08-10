"use client"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Eye, Edit, Users, Clock, CheckCircle, AlertTriangle, MapPin, Calendar, Link } from "lucide-react"

interface Incident {
  id: string
  incident_name: string
  disaster_type: string
  category: string
  overall_status: string
  reported_datetime: string
  region: string
  created_by_name: string
  created_by_office: string
  total_affected_families: number
  total_affected_individuals: number
  total_details: number
  validated_details: number
  pending_details: number
}

interface IncidentDataTableProps {
  incidents: Incident[]
  userRole: "CO" | "FO" | "LGU"
  onViewDetails?: (incident: Incident) => void
  onEditIncident?: (incident: Incident) => void
  onAddReport?: (incident: Incident) => void
  onConsolidateIncidents?: () => void
}

export function IncidentDataTable({
  incidents,
  userRole,
  onViewDetails,
  onEditIncident,
  onAddReport,
  onConsolidateIncidents,
}: IncidentDataTableProps) {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Active":
        return <AlertTriangle className="h-4 w-4 text-red-500" />
      case "Monitoring":
        return <Clock className="h-4 w-4 text-yellow-500" />
      case "Resolved":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      default:
        return <Clock className="h-4 w-4 text-gray-500" />
    }
  }

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "Active":
        return "destructive"
      case "Monitoring":
        return "default"
      case "Resolved":
        return "secondary"
      default:
        return "outline"
    }
  }

  const canEdit = (incident: Incident) => {
    if (userRole === "CO") return true
    if (userRole === "FO" && incident.created_by_office.includes("Field Office")) return true
    return false
  }

  return (
    <div className="space-y-4">
      {userRole === "FO" && incidents.length > 1 && (
        <div className="mb-4">
          <Button onClick={onConsolidateIncidents} variant="outline" className="flex items-center gap-2 bg-transparent">
            <Link className="h-4 w-4" />
            Consolidate Related Incidents
          </Button>
        </div>
      )}

      {incidents.map((incident) => (
        <div key={incident.id} className="border rounded-lg p-6 hover:bg-gray-50 transition-colors">
          <div className="flex items-start justify-between">
            <div className="flex-1 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-xl font-semibold flex items-center gap-2">
                    {incident.incident_name}
                    {getStatusIcon(incident.overall_status)}
                  </h3>
                  <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      {incident.region}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {new Date(incident.reported_datetime).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Badge variant="outline">{incident.disaster_type}</Badge>
                  <Badge variant={getStatusBadgeVariant(incident.overall_status)}>{incident.overall_status}</Badge>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-blue-500" />
                  <div>
                    <div className="font-medium">{incident.total_affected_families.toLocaleString()}</div>
                    <div className="text-gray-500">Families</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-green-500" />
                  <div>
                    <div className="font-medium">{incident.total_affected_individuals.toLocaleString()}</div>
                    <div className="text-gray-500">Individuals</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <div>
                    <div className="font-medium">
                      {incident.validated_details}/{incident.total_details}
                    </div>
                    <div className="text-gray-500">Validated Reports</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-yellow-500" />
                  <div>
                    <div className="font-medium">{incident.pending_details}</div>
                    <div className="text-gray-500">Pending Validation</div>
                  </div>
                </div>
              </div>

              <div className="text-sm text-gray-600">
                <span className="font-medium">Created by:</span> {incident.created_by_name} (
                {incident.created_by_office})
              </div>
            </div>

            <div className="flex gap-2 ml-4">
              <Button
                variant="outline"
                size="sm"
                className="flex items-center gap-2 bg-transparent"
                onClick={() => onViewDetails?.(incident)}
              >
                <Eye className="h-4 w-4" />
                View Details
              </Button>
              {canEdit(incident) && (
                <Button
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2 bg-transparent"
                  onClick={() => onEditIncident?.(incident)}
                >
                  <Edit className="h-4 w-4" />
                  Edit
                </Button>
              )}
              {userRole === "LGU" && (
                <Button size="sm" className="flex items-center gap-2" onClick={() => onAddReport?.(incident)}>
                  <Users className="h-4 w-4" />
                  Add Report
                </Button>
              )}
            </div>
          </div>
        </div>
      ))}

      {incidents.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-gray-300" />
          <p>No incidents found matching your criteria.</p>
        </div>
      )}
    </div>
  )
}
