"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Plus, Search, AlertTriangle, CheckCircle, Clock, Users, MapPin } from "lucide-react"
import { useUserRole } from "./user-role-provider"
import { CreateIncidentDialog } from "./create-incident-dialog"
import { IncidentDataTable } from "./incident-data-table"
import { IncidentConsolidationDialog } from "./incident-consolidation-dialog"
import { IncidentDetailsView } from "./incident-details-view"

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

const mockIncidents: Incident[] = [
  {
    id: "1",
    incident_name: "Typhoon Karding",
    disaster_type: "Typhoon",
    category: "Natural Disaster",
    overall_status: "Active",
    reported_datetime: "2024-01-15T06:00:00",
    region: "Region IV-A",
    created_by_name: "Central Office",
    created_by_office: "NDRRMC",
    total_affected_families: 1250,
    total_affected_individuals: 5000,
    total_details: 15,
    validated_details: 12,
    pending_details: 3,
  },
  {
    id: "2",
    incident_name: "Mayon Volcano Unrest",
    disaster_type: "Volcanic Eruption",
    category: "Natural Disaster",
    overall_status: "Monitoring",
    reported_datetime: "2024-01-10T14:30:00",
    region: "Region V",
    created_by_name: "Field Office Region V",
    created_by_office: "DSWD FO V",
    total_affected_families: 850,
    total_affected_individuals: 3400,
    total_details: 8,
    validated_details: 8,
    pending_details: 0,
  },
  {
    id: "3",
    incident_name: "Flooding in Metro Manila",
    disaster_type: "Flood",
    category: "Natural Disaster",
    overall_status: "Resolved",
    reported_datetime: "2024-01-05T08:15:00",
    region: "NCR",
    created_by_name: "Field Office NCR",
    created_by_office: "DSWD NCR",
    total_affected_families: 450,
    total_affected_individuals: 1800,
    total_details: 6,
    validated_details: 6,
    pending_details: 0,
  },
]

export function IncidentDashboard() {
  const { userRole } = useUserRole()
  const [searchTerm, setSearchTerm] = useState("")
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [incidents, setIncidents] = useState(mockIncidents)

  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null)
  const [editingIncident, setEditingIncident] = useState<Incident | null>(null)
  const [addingReportFor, setAddingReportFor] = useState<Incident | null>(null)
  const [showConsolidationDialog, setShowConsolidationDialog] = useState(false)

  const canCreateIncident = userRole === "CO" || userRole === "FO"

  const filteredIncidents = incidents.filter(
    (incident) =>
      incident.incident_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      incident.disaster_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      incident.region.toLowerCase().includes(searchTerm.toLowerCase()),
  )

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

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Incidents</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{incidents.filter((i) => i.overall_status === "Active").length}</div>
            <p className="text-xs text-muted-foreground">Requiring immediate attention</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Affected Families</CardTitle>
            <Users className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {incidents.reduce((sum, incident) => sum + incident.total_affected_families, 0).toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">Across all incidents</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Validations</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {incidents.reduce((sum, incident) => sum + incident.pending_details, 0)}
            </div>
            <p className="text-xs text-muted-foreground">Reports awaiting validation</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Regions Affected</CardTitle>
            <MapPin className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{new Set(incidents.map((incident) => incident.region)).size}</div>
            <p className="text-xs text-muted-foreground">Unique regions with incidents</p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Actions */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Incident Management</CardTitle>
              <CardDescription>
                {userRole === "CO" && "Manage all incidents nationwide"}
                {userRole === "FO" && "Manage incidents in your region and validate LGU reports"}
                {userRole === "LGU" && "View incidents and submit detailed reports for your jurisdiction"}
              </CardDescription>
            </div>
            {canCreateIncident && (
              <Button onClick={() => setShowCreateDialog(true)} className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Create Incident
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search incidents by name, type, or region..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </div>

          <IncidentDataTable
            incidents={filteredIncidents}
            userRole={userRole}
            onViewDetails={(incident) => setSelectedIncident(incident)}
            onEditIncident={(incident) => setEditingIncident(incident)}
            onAddReport={(incident) => setAddingReportFor(incident)}
            onConsolidateIncidents={() => setShowConsolidationDialog(true)}
          />
        </CardContent>
      </Card>

      <CreateIncidentDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        onIncidentCreated={(newIncident) => {
          setIncidents([newIncident, ...incidents])
          setShowCreateDialog(false)
        }}
        userRole={userRole}
      />

      {selectedIncident && (
        <IncidentDetailsView
          incident={selectedIncident}
          open={!!selectedIncident}
          onClose={() => setSelectedIncident(null)}
          userRole={userRole}
        />
      )}

      {showConsolidationDialog && userRole === "FO" && (
        <IncidentConsolidationDialog
          open={showConsolidationDialog}
          onClose={() => setShowConsolidationDialog(false)}
          incidents={incidents}
          onConsolidate={(consolidatedIncident) => {
            setIncidents([consolidatedIncident, ...incidents])
            setShowConsolidationDialog(false)
          }}
        />
      )}
    </div>
  )
}
