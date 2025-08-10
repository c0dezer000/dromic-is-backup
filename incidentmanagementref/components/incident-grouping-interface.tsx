"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Search, Plus, Link, AlertTriangle, MapPin, Calendar, Users } from "lucide-react"
import { IncidentSearchFilters } from "./incident-search-filters"
import { CreateMajorIncidentDialog } from "./create-major-incident-dialog"

interface Incident {
  id: string
  incident_name: string
  disaster_type: string
  category: string
  sub_category: string
  reported_datetime: string
  overall_status: string
  region: string
  province: string
  city_municipality: string
  barangay: string
  affected_families: number
  affected_individuals: number
  created_by_name: string
  incident_type: "Major" | "Minor"
  parent_incident_id?: string
  parent_incident_name?: string
}

const mockIncidents: Incident[] = [
  {
    id: "1",
    incident_name: "Flooding in Brgy. San Antonio",
    disaster_type: "Flood",
    category: "Natural Disaster",
    sub_category: "Flash Flood",
    reported_datetime: "2024-01-15T08:30:00",
    overall_status: "Validated",
    region: "Region IV-A",
    province: "Laguna",
    city_municipality: "Santa Rosa",
    barangay: "San Antonio",
    affected_families: 45,
    affected_individuals: 180,
    created_by_name: "LGU Santa Rosa",
    incident_type: "Minor",
  },
  {
    id: "2",
    incident_name: "Landslide in Brgy. Malitlit",
    disaster_type: "Landslide",
    category: "Natural Disaster",
    sub_category: "Rain-induced Landslide",
    reported_datetime: "2024-01-15T09:15:00",
    overall_status: "Validated",
    region: "Region IV-A",
    province: "Laguna",
    city_municipality: "Santa Rosa",
    barangay: "Malitlit",
    affected_families: 23,
    affected_individuals: 92,
    created_by_name: "LGU Santa Rosa",
    incident_type: "Minor",
  },
  {
    id: "3",
    incident_name: "Storm Surge in Brgy. Aplaya",
    disaster_type: "Storm Surge",
    category: "Natural Disaster",
    sub_category: "Coastal Flooding",
    reported_datetime: "2024-01-15T10:00:00",
    overall_status: "Validated",
    region: "Region IV-A",
    province: "Laguna",
    city_municipality: "Santa Rosa",
    barangay: "Aplaya",
    affected_families: 67,
    affected_individuals: 268,
    created_by_name: "LGU Santa Rosa",
    incident_type: "Minor",
  },
]

const mockMajorIncidents: Incident[] = [
  {
    id: "major-1",
    incident_name: "Typhoon Falcon",
    disaster_type: "Typhoon",
    category: "Natural Disaster",
    sub_category: "Tropical Cyclone",
    reported_datetime: "2024-01-15T06:00:00",
    overall_status: "Active",
    region: "Region IV-A",
    province: "Multiple",
    city_municipality: "Multiple",
    barangay: "Multiple",
    affected_families: 0,
    affected_individuals: 0,
    created_by_name: "Field Officer - Region IV-A",
    incident_type: "Major",
  },
]

export function IncidentGroupingInterface() {
  const [selectedIncidents, setSelectedIncidents] = useState<string[]>([])
  const [selectedMajorIncident, setSelectedMajorIncident] = useState<string>("")
  const [searchTerm, setSearchTerm] = useState("")
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [incidents, setIncidents] = useState(mockIncidents)
  const [majorIncidents, setMajorIncidents] = useState(mockMajorIncidents)

  const filteredIncidents = incidents.filter(
    (incident) =>
      incident.incident_type === "Minor" &&
      !incident.parent_incident_id &&
      (incident.incident_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        incident.barangay.toLowerCase().includes(searchTerm.toLowerCase()) ||
        incident.disaster_type.toLowerCase().includes(searchTerm.toLowerCase())),
  )

  const handleIncidentSelect = (incidentId: string, checked: boolean) => {
    if (checked) {
      setSelectedIncidents([...selectedIncidents, incidentId])
    } else {
      setSelectedIncidents(selectedIncidents.filter((id) => id !== incidentId))
    }
  }

  const handleGroupIncidents = () => {
    if (selectedIncidents.length === 0 || !selectedMajorIncident) return

    // Update incidents to link them to the major incident
    const updatedIncidents = incidents.map((incident) => {
      if (selectedIncidents.includes(incident.id)) {
        const majorIncident = majorIncidents.find((mi) => mi.id === selectedMajorIncident)
        return {
          ...incident,
          parent_incident_id: selectedMajorIncident,
          parent_incident_name: majorIncident?.incident_name,
        }
      }
      return incident
    })

    setIncidents(updatedIncidents)
    setSelectedIncidents([])
    setSelectedMajorIncident("")
  }

  return (
    <div className="space-y-6">
      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Search & Filter Incidents
          </CardTitle>
          <CardDescription>
            Find and filter minor incidents that need to be grouped under a major incident
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-4">
            <div className="flex-1">
              <Input
                placeholder="Search by incident name, barangay, or disaster type..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
              />
            </div>
            <IncidentSearchFilters />
          </div>
        </CardContent>
      </Card>

      {/* Grouping Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Link className="h-5 w-5" />
            Group Selected Incidents
          </CardTitle>
          <CardDescription>Select a major incident and link the selected minor incidents to it</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <label className="text-sm font-medium mb-2 block">Select Major Incident</label>
              <Select value={selectedMajorIncident} onValueChange={setSelectedMajorIncident}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a major incident..." />
                </SelectTrigger>
                <SelectContent>
                  {majorIncidents.map((incident) => (
                    <SelectItem key={incident.id} value={incident.id}>
                      {incident.incident_name} - {incident.disaster_type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={() => setShowCreateDialog(true)} variant="outline" className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Create Major Incident
            </Button>
            <Button
              onClick={handleGroupIncidents}
              disabled={selectedIncidents.length === 0 || !selectedMajorIncident}
              className="flex items-center gap-2"
            >
              <Link className="h-4 w-4" />
              Group {selectedIncidents.length} Incident{selectedIncidents.length !== 1 ? "s" : ""}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Incidents List */}
      <Card>
        <CardHeader>
          <CardTitle>Ungrouped Minor Incidents ({filteredIncidents.length})</CardTitle>
          <CardDescription>
            Select incidents to group under a major incident. Only validated incidents are shown.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredIncidents.map((incident) => (
              <div key={incident.id} className="border rounded-lg p-4 hover:bg-gray-50">
                <div className="flex items-start gap-4">
                  <Checkbox
                    checked={selectedIncidents.includes(incident.id)}
                    onCheckedChange={(checked) => handleIncidentSelect(incident.id, checked as boolean)}
                    className="mt-1"
                  />
                  <div className="flex-1 space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-lg">{incident.incident_name}</h3>
                        <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                          <span className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            {incident.barangay}, {incident.city_municipality}, {incident.province}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            {new Date(incident.reported_datetime).toLocaleDateString()}
                          </span>
                          <span className="flex items-center gap-1">
                            <Users className="h-4 w-4" />
                            {incident.affected_families} families, {incident.affected_individuals} individuals
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Badge variant="secondary">{incident.disaster_type}</Badge>
                        <Badge variant="outline">{incident.overall_status}</Badge>
                      </div>
                    </div>
                    <div className="text-sm text-gray-600">
                      <span className="font-medium">Reported by:</span> {incident.created_by_name}
                    </div>
                    <div className="text-sm">
                      <span className="font-medium">Category:</span> {incident.category} → {incident.sub_category}
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {filteredIncidents.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>No ungrouped incidents found matching your criteria.</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <CreateMajorIncidentDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        onIncidentCreated={(newIncident) => {
          setMajorIncidents([...majorIncidents, newIncident])
          setShowCreateDialog(false)
        }}
      />
    </div>
  )
}
