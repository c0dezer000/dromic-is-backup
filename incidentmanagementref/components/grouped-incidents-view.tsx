"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { ChevronDown, ChevronRight, Unlink, Search, MapPin, Calendar, Users, AlertTriangle } from "lucide-react"

interface GroupedIncident {
  majorIncident: {
    id: string
    incident_name: string
    disaster_type: string
    reported_datetime: string
    region: string
    overall_status: string
  }
  minorIncidents: Array<{
    id: string
    incident_name: string
    disaster_type: string
    barangay: string
    city_municipality: string
    province: string
    affected_families: number
    affected_individuals: number
    reported_datetime: string
    created_by_name: string
  }>
  totalAffectedFamilies: number
  totalAffectedIndividuals: number
}

const mockGroupedIncidents: GroupedIncident[] = [
  {
    majorIncident: {
      id: "major-1",
      incident_name: "Typhoon Falcon",
      disaster_type: "Typhoon",
      reported_datetime: "2024-01-15T06:00:00",
      region: "Region IV-A",
      overall_status: "Active",
    },
    minorIncidents: [
      {
        id: "1",
        incident_name: "Flooding in Brgy. San Antonio",
        disaster_type: "Flood",
        barangay: "San Antonio",
        city_municipality: "Santa Rosa",
        province: "Laguna",
        affected_families: 45,
        affected_individuals: 180,
        reported_datetime: "2024-01-15T08:30:00",
        created_by_name: "LGU Santa Rosa",
      },
      {
        id: "2",
        incident_name: "Landslide in Brgy. Malitlit",
        disaster_type: "Landslide",
        barangay: "Malitlit",
        city_municipality: "Santa Rosa",
        province: "Laguna",
        affected_families: 23,
        affected_individuals: 92,
        reported_datetime: "2024-01-15T09:15:00",
        created_by_name: "LGU Santa Rosa",
      },
      {
        id: "3",
        incident_name: "Storm Surge in Brgy. Aplaya",
        disaster_type: "Storm Surge",
        barangay: "Aplaya",
        city_municipality: "Santa Rosa",
        province: "Laguna",
        affected_families: 67,
        affected_individuals: 268,
        reported_datetime: "2024-01-15T10:00:00",
        created_by_name: "LGU Santa Rosa",
      },
    ],
    totalAffectedFamilies: 135,
    totalAffectedIndividuals: 540,
  },
]

export function GroupedIncidentsView() {
  const [searchTerm, setSearchTerm] = useState("")
  const [expandedGroups, setExpandedGroups] = useState<string[]>(["major-1"])
  const [groupedIncidents, setGroupedIncidents] = useState(mockGroupedIncidents)

  const filteredGroups = groupedIncidents.filter(
    (group) =>
      group.majorIncident.incident_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      group.majorIncident.disaster_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      group.minorIncidents.some((incident) => incident.incident_name.toLowerCase().includes(searchTerm.toLowerCase())),
  )

  const toggleGroup = (groupId: string) => {
    setExpandedGroups((prev) => (prev.includes(groupId) ? prev.filter((id) => id !== groupId) : [...prev, groupId]))
  }

  const handleUnlinkIncident = (majorIncidentId: string, minorIncidentId: string) => {
    setGroupedIncidents(
      (prev) =>
        prev
          .map((group) => {
            if (group.majorIncident.id === majorIncidentId) {
              const updatedMinorIncidents = group.minorIncidents.filter((incident) => incident.id !== minorIncidentId)
              return {
                ...group,
                minorIncidents: updatedMinorIncidents,
                totalAffectedFamilies: updatedMinorIncidents.reduce(
                  (sum, incident) => sum + incident.affected_families,
                  0,
                ),
                totalAffectedIndividuals: updatedMinorIncidents.reduce(
                  (sum, incident) => sum + incident.affected_individuals,
                  0,
                ),
              }
            }
            return group
          })
          .filter((group) => group.minorIncidents.length > 0), // Remove groups with no minor incidents
    )
  }

  return (
    <div className="space-y-6">
      {/* Search */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Search Grouped Incidents
          </CardTitle>
          <CardDescription>Search through major incidents and their linked sub-incidents</CardDescription>
        </CardHeader>
        <CardContent>
          <Input
            placeholder="Search by major incident name, disaster type, or sub-incident..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full"
          />
        </CardContent>
      </Card>

      {/* Grouped Incidents */}
      <div className="space-y-4">
        {filteredGroups.map((group) => (
          <Card key={group.majorIncident.id} className="overflow-hidden">
            <Collapsible
              open={expandedGroups.includes(group.majorIncident.id)}
              onOpenChange={() => toggleGroup(group.majorIncident.id)}
            >
              <CollapsibleTrigger asChild>
                <CardHeader className="cursor-pointer hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {expandedGroups.includes(group.majorIncident.id) ? (
                        <ChevronDown className="h-5 w-5 text-gray-500" />
                      ) : (
                        <ChevronRight className="h-5 w-5 text-gray-500" />
                      )}
                      <div>
                        <CardTitle className="text-xl">{group.majorIncident.incident_name}</CardTitle>
                        <CardDescription className="flex items-center gap-4 mt-1">
                          <span className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            {group.majorIncident.region}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            {new Date(group.majorIncident.reported_datetime).toLocaleDateString()}
                          </span>
                          <span className="flex items-center gap-1">
                            <Users className="h-4 w-4" />
                            {group.totalAffectedFamilies} families, {group.totalAffectedIndividuals} individuals
                          </span>
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="default">{group.majorIncident.disaster_type}</Badge>
                      <Badge variant="outline">{group.minorIncidents.length} sub-incidents</Badge>
                      <Badge variant="secondary">{group.majorIncident.overall_status}</Badge>
                    </div>
                  </div>
                </CardHeader>
              </CollapsibleTrigger>

              <CollapsibleContent>
                <CardContent className="pt-0">
                  <div className="border-t pt-4">
                    <h4 className="font-semibold mb-4 text-gray-700">
                      Linked Sub-Incidents ({group.minorIncidents.length})
                    </h4>
                    <div className="space-y-3">
                      {group.minorIncidents.map((incident) => (
                        <div key={incident.id} className="bg-gray-50 rounded-lg p-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h5 className="font-medium text-lg">{incident.incident_name}</h5>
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
                              <div className="text-sm text-gray-600 mt-2">
                                <span className="font-medium">Reported by:</span> {incident.created_by_name}
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline">{incident.disaster_type}</Badge>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleUnlinkIncident(group.majorIncident.id, incident.id)}
                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                              >
                                <Unlink className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </CollapsibleContent>
            </Collapsible>
          </Card>
        ))}

        {filteredGroups.length === 0 && (
          <Card>
            <CardContent className="text-center py-8">
              <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p className="text-gray-500">No grouped incidents found matching your search criteria.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
