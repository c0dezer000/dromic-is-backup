"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CheckCircle, Clock, AlertTriangle, Users, FileText, MapPin, Link, Plus, Eye } from "lucide-react"
import { ValidationWorkflow } from "./validation-workflow"
import { IncidentConsolidationDialog } from "./incident-consolidation-dialog"

interface FOSummaryData {
  totalIncidents: number
  activeIncidents: number
  pendingValidations: number
  validatedReports: number
  totalAffectedFamilies: number
  totalAffectedIndividuals: number
  regionsManaged: number
}

const mockFOSummary: FOSummaryData = {
  totalIncidents: 8,
  activeIncidents: 3,
  pendingValidations: 12,
  validatedReports: 45,
  totalAffectedFamilies: 2850,
  totalAffectedIndividuals: 11400,
  regionsManaged: 2,
}

interface RegionalIncident {
  id: string
  incident_name: string
  disaster_type: string
  region: string
  status: string
  affected_families: number
  affected_individuals: number
  pending_validations: number
  validated_reports: number
  created_date: string
  can_consolidate: boolean
}

const mockRegionalIncidents: RegionalIncident[] = [
  {
    id: "1",
    incident_name: "Typhoon Karding - CALABARZON",
    disaster_type: "Typhoon",
    region: "Region IV-A",
    status: "Active",
    affected_families: 1250,
    affected_individuals: 5000,
    pending_validations: 8,
    validated_reports: 15,
    created_date: "2024-01-15T06:00:00",
    can_consolidate: true,
  },
  {
    id: "2",
    incident_name: "Flooding in Laguna Lake Area",
    disaster_type: "Flood",
    region: "Region IV-A",
    status: "Monitoring",
    affected_families: 450,
    affected_individuals: 1800,
    pending_validations: 3,
    validated_reports: 8,
    created_date: "2024-01-16T08:00:00",
    can_consolidate: true,
  },
  {
    id: "3",
    incident_name: "Landslide in Rizal Province",
    disaster_type: "Landslide",
    region: "Region IV-A",
    status: "Active",
    affected_families: 125,
    affected_individuals: 500,
    pending_validations: 1,
    validated_reports: 3,
    created_date: "2024-01-17T14:30:00",
    can_consolidate: true,
  },
]

export function FieldOfficerDashboard() {
  const [activeTab, setActiveTab] = useState("overview")
  const [showConsolidationDialog, setShowConsolidationDialog] = useState(false)
  const [incidents, setIncidents] = useState(mockRegionalIncidents)

  const consolidatableIncidents = incidents.filter(
    (incident) => incident.can_consolidate && (incident.status === "Active" || incident.status === "Monitoring"),
  )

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
            <div className="text-2xl font-bold">{mockFOSummary.activeIncidents}</div>
            <p className="text-xs text-muted-foreground">In your region</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Validations</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockFOSummary.pendingValidations}</div>
            <p className="text-xs text-muted-foreground">Reports awaiting review</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Validated Reports</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockFOSummary.validatedReports}</div>
            <p className="text-xs text-muted-foreground">Approved and mounted</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Affected</CardTitle>
            <Users className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockFOSummary.totalAffectedFamilies.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Families in region</p>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Regional Overview</TabsTrigger>
          <TabsTrigger value="validation">Validation Queue</TabsTrigger>
          <TabsTrigger value="consolidation">Consolidation</TabsTrigger>
          <TabsTrigger value="reports">Regional Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Regional Incidents Management</CardTitle>
                  <CardDescription>
                    Manage incidents in your region and coordinate with LGUs for comprehensive reporting
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setShowConsolidationDialog(true)}
                    className="flex items-center gap-2"
                    disabled={consolidatableIncidents.length < 2}
                  >
                    <Link className="h-4 w-4" />
                    Consolidate Incidents
                  </Button>
                  <Button className="flex items-center gap-2">
                    <Plus className="h-4 w-4" />
                    Create Incident
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {incidents.map((incident) => (
                  <div key={incident.id} className="border rounded-lg p-6 hover:bg-gray-50 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 space-y-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="text-lg font-semibold">{incident.incident_name}</h3>
                            <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                              <span className="flex items-center gap-1">
                                <MapPin className="h-4 w-4" />
                                {incident.region}
                              </span>
                              <span>Created: {new Date(incident.created_date).toLocaleDateString()}</span>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Badge variant="outline">{incident.disaster_type}</Badge>
                            <Badge variant={incident.status === "Active" ? "destructive" : "default"}>
                              {incident.status}
                            </Badge>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div className="flex items-center gap-2">
                            <Users className="h-4 w-4 text-blue-500" />
                            <div>
                              <div className="font-medium">{incident.affected_families.toLocaleString()}</div>
                              <div className="text-gray-500">Families</div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Users className="h-4 w-4 text-green-500" />
                            <div>
                              <div className="font-medium">{incident.affected_individuals.toLocaleString()}</div>
                              <div className="text-gray-500">Individuals</div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4 text-yellow-500" />
                            <div>
                              <div className="font-medium">{incident.pending_validations}</div>
                              <div className="text-gray-500">Pending</div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <CheckCircle className="h-4 w-4 text-green-500" />
                            <div>
                              <div className="font-medium">{incident.validated_reports}</div>
                              <div className="text-gray-500">Validated</div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-2 ml-4">
                        <Button variant="outline" size="sm" className="flex items-center gap-2 bg-transparent">
                          <Eye className="h-4 w-4" />
                          View Details
                        </Button>
                        {incident.pending_validations > 0 && (
                          <Button size="sm" className="flex items-center gap-2">
                            <FileText className="h-4 w-4" />
                            Validate ({incident.pending_validations})
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="validation" className="space-y-6">
          <ValidationWorkflow />
        </TabsContent>

        <TabsContent value="consolidation" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Link className="h-5 w-5" />
                Incident Consolidation Management
              </CardTitle>
              <CardDescription>
                Consolidate related incidents from multiple areas into unified response coordination
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <h4 className="font-medium text-blue-900 mb-2">Why Consolidate Incidents?</h4>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• Coordinate response efforts across multiple affected areas</li>
                    <li>• Provide unified reporting for related disaster events</li>
                    <li>• Streamline resource allocation and deployment</li>
                    <li>• Enable comprehensive impact assessment</li>
                  </ul>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Available for Consolidation</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-blue-600">{consolidatableIncidents.length}</div>
                      <p className="text-sm text-gray-600">Active incidents in your region</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Consolidation Benefits</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          <span>Unified command structure</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          <span>Coordinated resource deployment</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          <span>Comprehensive impact reporting</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <Button
                  onClick={() => setShowConsolidationDialog(true)}
                  disabled={consolidatableIncidents.length < 2}
                  className="w-full flex items-center gap-2"
                >
                  <Link className="h-4 w-4" />
                  Start Incident Consolidation Process
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Regional Reports & Analytics</CardTitle>
              <CardDescription>
                Generate comprehensive reports for your region and export data for higher-level coordination
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Quick Reports</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Button variant="outline" className="w-full justify-start bg-transparent">
                      <FileText className="h-4 w-4 mr-2" />
                      Daily Situation Report
                    </Button>
                    <Button variant="outline" className="w-full justify-start bg-transparent">
                      <Users className="h-4 w-4 mr-2" />
                      Affected Population Summary
                    </Button>
                    <Button variant="outline" className="w-full justify-start bg-transparent">
                      <MapPin className="h-4 w-4 mr-2" />
                      Geographic Impact Analysis
                    </Button>
                    <Button variant="outline" className="w-full justify-start bg-transparent">
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Validation Status Report
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Export Options</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Button variant="outline" className="w-full justify-start bg-transparent">
                      Export to Excel
                    </Button>
                    <Button variant="outline" className="w-full justify-start bg-transparent">
                      Generate PDF Report
                    </Button>
                    <Button variant="outline" className="w-full justify-start bg-transparent">
                      Send to Central Office
                    </Button>
                    <Button variant="outline" className="w-full justify-start bg-transparent">
                      Share with Partner Agencies
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {showConsolidationDialog && (
        <IncidentConsolidationDialog
          open={showConsolidationDialog}
          onClose={() => setShowConsolidationDialog(false)}
          incidents={incidents.map((incident) => ({
            id: incident.id,
            incident_name: incident.incident_name,
            disaster_type: incident.disaster_type,
            category: "Natural Disaster",
            overall_status: incident.status,
            reported_datetime: incident.created_date,
            region: incident.region,
            created_by_name: "Field Officer",
            created_by_office: "DSWD Field Office",
            total_affected_families: incident.affected_families,
            total_affected_individuals: incident.affected_individuals,
            total_details: incident.validated_reports + incident.pending_validations,
            validated_details: incident.validated_reports,
            pending_details: incident.pending_validations,
          }))}
          onConsolidate={(consolidatedIncident) => {
            // Add the consolidated incident to the list
            const newIncident: RegionalIncident = {
              id: consolidatedIncident.id,
              incident_name: consolidatedIncident.incident_name,
              disaster_type: consolidatedIncident.disaster_type,
              region: consolidatedIncident.region,
              status: consolidatedIncident.overall_status,
              affected_families: consolidatedIncident.total_affected_families,
              affected_individuals: consolidatedIncident.total_affected_individuals,
              pending_validations: consolidatedIncident.pending_details,
              validated_reports: consolidatedIncident.validated_details,
              created_date: consolidatedIncident.reported_datetime,
              can_consolidate: false, // Consolidated incidents cannot be further consolidated
            }
            setIncidents([newIncident, ...incidents])
            setShowConsolidationDialog(false)
          }}
        />
      )}
    </div>
  )
}
