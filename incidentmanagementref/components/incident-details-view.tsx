"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  MapPin,
  Calendar,
  Users,
  Home,
  AlertTriangle,
  CheckCircle,
  Clock,
  FileText,
  MessageSquare,
  Plus,
} from "lucide-react"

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

interface IncidentDetail {
  id: string
  barangay: string
  city_municipality: string
  province: string
  affected_families: number
  affected_individuals: number
  partially_damaged: number
  totally_damaged: number
  detail_status: string
  created_by_name: string
  reported_datetime: string
}

interface IncidentDetailsViewProps {
  incident: Incident
  open: boolean
  onClose: () => void
  userRole: "CO" | "FO" | "LGU"
}

const mockIncidentDetails: IncidentDetail[] = [
  {
    id: "1",
    barangay: "Balibago",
    city_municipality: "Santa Rosa",
    province: "Laguna",
    affected_families: 125,
    affected_individuals: 500,
    partially_damaged: 45,
    totally_damaged: 12,
    detail_status: "Validated",
    created_by_name: "LGU Santa Rosa",
    reported_datetime: "2024-01-15T10:30:00",
  },
  {
    id: "2",
    barangay: "Poblacion",
    city_municipality: "Biñan",
    province: "Laguna",
    affected_families: 89,
    affected_individuals: 356,
    partially_damaged: 23,
    totally_damaged: 8,
    detail_status: "Validated",
    created_by_name: "LGU Biñan",
    reported_datetime: "2024-01-15T11:15:00",
  },
  {
    id: "3",
    barangay: "Real",
    city_municipality: "Calamba",
    province: "Laguna",
    affected_families: 67,
    affected_individuals: 268,
    partially_damaged: 18,
    totally_damaged: 5,
    detail_status: "For Validation",
    created_by_name: "LGU Calamba",
    reported_datetime: "2024-01-15T12:00:00",
  },
]

export function IncidentDetailsView({ incident, open, onClose, userRole }: IncidentDetailsViewProps) {
  const [activeTab, setActiveTab] = useState("overview")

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

  const getDetailStatusBadge = (status: string) => {
    switch (status) {
      case "Validated":
        return <Badge variant="secondary">Validated</Badge>
      case "For Validation":
        return <Badge variant="default">For Validation</Badge>
      case "Draft":
        return <Badge variant="outline">Draft</Badge>
      case "Rejected":
        return <Badge variant="destructive">Rejected</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <div>
              <DialogTitle className="flex items-center gap-2 text-xl">
                {incident.incident_name}
                {getStatusIcon(incident.overall_status)}
              </DialogTitle>
              <DialogDescription className="flex items-center gap-4 mt-2">
                <span className="flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  {incident.region}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  {new Date(incident.reported_datetime).toLocaleDateString()}
                </span>
                <Badge variant="outline">{incident.disaster_type}</Badge>
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 overflow-hidden">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="details">Detail Reports</TabsTrigger>
            <TabsTrigger value="timeline">Timeline</TabsTrigger>
            <TabsTrigger value="actions">Actions</TabsTrigger>
          </TabsList>

          <ScrollArea className="h-[600px] mt-4">
            <TabsContent value="overview" className="space-y-6">
              {/* Summary Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                      <Users className="h-4 w-4 text-blue-500" />
                      Affected Families
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{incident.total_affected_families.toLocaleString()}</div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                      <Users className="h-4 w-4 text-green-500" />
                      Affected Individuals
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{incident.total_affected_individuals.toLocaleString()}</div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                      <FileText className="h-4 w-4 text-purple-500" />
                      Detail Reports
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{incident.total_details}</div>
                    <div className="text-xs text-gray-500">{incident.validated_details} validated</div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                      <Clock className="h-4 w-4 text-yellow-500" />
                      Pending Validation
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{incident.pending_details}</div>
                  </CardContent>
                </Card>
              </div>

              {/* Incident Information */}
              <Card>
                <CardHeader>
                  <CardTitle>Incident Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-600">Disaster Type</label>
                      <p className="text-sm">{incident.disaster_type}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Category</label>
                      <p className="text-sm">{incident.category}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Status</label>
                      <p className="text-sm flex items-center gap-2">
                        {getStatusIcon(incident.overall_status)}
                        {incident.overall_status}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Created By</label>
                      <p className="text-sm">{incident.created_by_name}</p>
                      <p className="text-xs text-gray-500">{incident.created_by_office}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="details" className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Detail Reports ({mockIncidentDetails.length})</h3>
                {userRole === "LGU" && (
                  <Button size="sm" className="flex items-center gap-2">
                    <Plus className="h-4 w-4" />
                    Add Report
                  </Button>
                )}
              </div>

              <div className="space-y-3">
                {mockIncidentDetails.map((detail) => (
                  <Card key={detail.id}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <h4 className="font-medium">
                              Brgy. {detail.barangay}, {detail.city_municipality}, {detail.province}
                            </h4>
                            {getDetailStatusBadge(detail.detail_status)}
                          </div>
                          <div className="grid grid-cols-4 gap-4 text-sm">
                            <div className="flex items-center gap-2">
                              <Users className="h-4 w-4 text-blue-500" />
                              <span>{detail.affected_families} families</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Users className="h-4 w-4 text-green-500" />
                              <span>{detail.affected_individuals} individuals</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Home className="h-4 w-4 text-yellow-500" />
                              <span>{detail.partially_damaged} partial</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Home className="h-4 w-4 text-red-500" />
                              <span>{detail.totally_damaged} total</span>
                            </div>
                          </div>
                          <div className="text-xs text-gray-500">
                            Reported by {detail.created_by_name} on{" "}
                            {new Date(detail.reported_datetime).toLocaleDateString()}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm">
                            View
                          </Button>
                          {userRole === "FO" && detail.detail_status === "For Validation" && (
                            <Button size="sm" className="flex items-center gap-2">
                              <MessageSquare className="h-4 w-4" />
                              Validate
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="timeline" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Incident Timeline</CardTitle>
                  <CardDescription>Chronological view of incident events and reports</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex gap-4 p-3 border-l-4 border-blue-500 bg-blue-50 rounded-r-lg">
                      <div className="flex-shrink-0">
                        <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                          <AlertTriangle className="h-4 w-4 text-white" />
                        </div>
                      </div>
                      <div>
                        <h4 className="font-medium">Incident Created</h4>
                        <p className="text-sm text-gray-600">
                          {incident.incident_name} was created by {incident.created_by_name}
                        </p>
                        <p className="text-xs text-gray-500">{new Date(incident.reported_datetime).toLocaleString()}</p>
                      </div>
                    </div>

                    {mockIncidentDetails.map((detail, index) => (
                      <div
                        key={detail.id}
                        className="flex gap-4 p-3 border-l-4 border-gray-300 bg-gray-50 rounded-r-lg"
                      >
                        <div className="flex-shrink-0">
                          <div className="w-8 h-8 bg-gray-400 rounded-full flex items-center justify-center">
                            <FileText className="h-4 w-4 text-white" />
                          </div>
                        </div>
                        <div>
                          <h4 className="font-medium">Detail Report Submitted</h4>
                          <p className="text-sm text-gray-600">
                            Report for Brgy. {detail.barangay}, {detail.city_municipality} submitted by{" "}
                            {detail.created_by_name}
                          </p>
                          <p className="text-xs text-gray-500">{new Date(detail.reported_datetime).toLocaleString()}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="actions" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Available Actions</CardTitle>
                  <CardDescription>Actions you can perform based on your role and incident status</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {userRole === "CO" && (
                    <div className="space-y-2">
                      <h4 className="font-medium">Central Office Actions</h4>
                      <div className="flex gap-2">
                        <Button variant="outline">Generate Report</Button>
                        <Button variant="outline">Export Data</Button>
                        <Button variant="outline">Update Status</Button>
                      </div>
                    </div>
                  )}

                  {userRole === "FO" && (
                    <div className="space-y-2">
                      <h4 className="font-medium">Field Officer Actions</h4>
                      <div className="flex gap-2">
                        <Button>Validate Reports</Button>
                        <Button variant="outline">Mount Data</Button>
                        <Button variant="outline">Generate Regional Report</Button>
                        <Button variant="outline">Update Incident Status</Button>
                      </div>
                    </div>
                  )}

                  {userRole === "LGU" && (
                    <div className="space-y-2">
                      <h4 className="font-medium">LGU Actions</h4>
                      <div className="flex gap-2">
                        <Button>Add Detail Report</Button>
                        <Button variant="outline">Update Existing Report</Button>
                        <Button variant="outline">View Validation Comments</Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </ScrollArea>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
