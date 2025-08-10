"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Link, Users, MapPin, Calendar, AlertTriangle } from "lucide-react"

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

interface IncidentConsolidationDialogProps {
  open: boolean
  onClose: () => void
  incidents: Incident[]
  onConsolidate: (consolidatedIncident: Incident) => void
}

export function IncidentConsolidationDialog({
  open,
  onClose,
  incidents,
  onConsolidate,
}: IncidentConsolidationDialogProps) {
  const [selectedIncidents, setSelectedIncidents] = useState<string[]>([])
  const [consolidatedName, setConsolidatedName] = useState("")
  const [consolidationReason, setConsolidationReason] = useState("")

  // Filter incidents that can be consolidated (same disaster type, active status)
  const consolidatableIncidents = incidents.filter(
    (incident) => incident.overall_status === "Active" || incident.overall_status === "Monitoring",
  )

  const handleIncidentSelect = (incidentId: string, checked: boolean) => {
    if (checked) {
      setSelectedIncidents([...selectedIncidents, incidentId])
    } else {
      setSelectedIncidents(selectedIncidents.filter((id) => id !== incidentId))
    }
  }

  const getSelectedIncidentsData = () => {
    return consolidatableIncidents.filter((incident) => selectedIncidents.includes(incident.id))
  }

  const calculateTotals = () => {
    const selected = getSelectedIncidentsData()
    return {
      totalFamilies: selected.reduce((sum, incident) => sum + incident.total_affected_families, 0),
      totalIndividuals: selected.reduce((sum, incident) => sum + incident.total_affected_individuals, 0),
      totalDetails: selected.reduce((sum, incident) => sum + incident.total_details, 0),
      validatedDetails: selected.reduce((sum, incident) => sum + incident.validated_details, 0),
      pendingDetails: selected.reduce((sum, incident) => sum + incident.pending_details, 0),
      regions: [...new Set(selected.map((incident) => incident.region))],
      disasterTypes: [...new Set(selected.map((incident) => incident.disaster_type))],
    }
  }

  const handleConsolidate = () => {
    if (selectedIncidents.length < 2 || !consolidatedName.trim()) return

    const totals = calculateTotals()
    const selectedData = getSelectedIncidentsData()
    const primaryIncident = selectedData[0]

    const consolidatedIncident: Incident = {
      id: `consolidated-${Date.now()}`,
      incident_name: consolidatedName,
      disaster_type: totals.disasterTypes.length === 1 ? totals.disasterTypes[0] : "Multi-Hazard",
      category: primaryIncident.category,
      overall_status: "Active",
      reported_datetime: new Date().toISOString(),
      region: totals.regions.length === 1 ? totals.regions[0] : "Multi-Region",
      created_by_name: "Field Officer - Consolidated",
      created_by_office: "DSWD Field Office",
      total_affected_families: totals.totalFamilies,
      total_affected_individuals: totals.totalIndividuals,
      total_details: totals.totalDetails,
      validated_details: totals.validatedDetails,
      pending_details: totals.pendingDetails,
    }

    onConsolidate(consolidatedIncident)
    setSelectedIncidents([])
    setConsolidatedName("")
    setConsolidationReason("")
  }

  const totals = calculateTotals()

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Link className="h-5 w-5" />
            Consolidate Related Incidents
          </DialogTitle>
          <DialogDescription>
            Group related incidents from multiple regions into a single consolidated incident for coordinated response.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Consolidation Form */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Consolidated Incident Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="consolidated_name">Consolidated Incident Name *</Label>
                <Input
                  id="consolidated_name"
                  value={consolidatedName}
                  onChange={(e) => setConsolidatedName(e.target.value)}
                  placeholder="e.g., Southwest Monsoon Enhanced by Typhoon Karding"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="consolidation_reason">Consolidation Reason</Label>
                <Textarea
                  id="consolidation_reason"
                  value={consolidationReason}
                  onChange={(e) => setConsolidationReason(e.target.value)}
                  placeholder="Explain why these incidents should be consolidated (e.g., same weather system, coordinated response needed)..."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Summary of Selected Incidents */}
          {selectedIncidents.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Consolidation Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">{totals.totalFamilies.toLocaleString()}</div>
                    <div className="text-sm text-blue-600">Total Families</div>
                  </div>
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">{totals.totalIndividuals.toLocaleString()}</div>
                    <div className="text-sm text-green-600">Total Individuals</div>
                  </div>
                  <div className="text-center p-3 bg-purple-50 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">{totals.regions.length}</div>
                    <div className="text-sm text-purple-600">Regions Affected</div>
                  </div>
                  <div className="text-center p-3 bg-orange-50 rounded-lg">
                    <div className="text-2xl font-bold text-orange-600">{selectedIncidents.length}</div>
                    <div className="text-sm text-orange-600">Incidents</div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex flex-wrap gap-2">
                    <span className="text-sm font-medium">Regions:</span>
                    {totals.regions.map((region) => (
                      <Badge key={region} variant="outline">
                        {region}
                      </Badge>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <span className="text-sm font-medium">Disaster Types:</span>
                    {totals.disasterTypes.map((type) => (
                      <Badge key={type} variant="secondary">
                        {type}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Available Incidents */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Select Incidents to Consolidate</CardTitle>
              <DialogDescription>Choose 2 or more related incidents to consolidate</DialogDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {consolidatableIncidents.map((incident) => (
                  <div
                    key={incident.id}
                    className={`border rounded-lg p-4 transition-colors ${
                      selectedIncidents.includes(incident.id) ? "bg-blue-50 border-blue-200" : "hover:bg-gray-50"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <Checkbox
                        checked={selectedIncidents.includes(incident.id)}
                        onCheckedChange={(checked) => handleIncidentSelect(incident.id, checked as boolean)}
                        className="mt-1"
                      />
                      <div className="flex-1 space-y-2">
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="font-semibold">{incident.incident_name}</h4>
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
                            <Badge variant="secondary">{incident.overall_status}</Badge>
                          </div>
                        </div>
                        <div className="grid grid-cols-3 gap-4 text-sm">
                          <div className="flex items-center gap-2">
                            <Users className="h-4 w-4 text-blue-500" />
                            <span>{incident.total_affected_families} families</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Users className="h-4 w-4 text-green-500" />
                            <span>{incident.total_affected_individuals} individuals</span>
                          </div>
                          <div className="text-gray-600">
                            {incident.validated_details}/{incident.total_details} validated
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                {consolidatableIncidents.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                    <p>No active incidents available for consolidation.</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={handleConsolidate}
            disabled={selectedIncidents.length < 2 || !consolidatedName.trim()}
            className="flex items-center gap-2"
          >
            <Link className="h-4 w-4" />
            Consolidate {selectedIncidents.length} Incidents
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
