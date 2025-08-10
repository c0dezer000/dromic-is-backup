"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Plus, Search, FileText, Clock, CheckCircle, AlertTriangle, MapPin, Users } from "lucide-react"
import { IncidentDetailForm } from "./incident-detail-form"

interface LGUReport {
  id: string
  incident_name: string
  incident_id: string
  barangay: string
  affected_families: number
  affected_individuals: number
  detail_status: "Draft" | "For Validation" | "Validated" | "Rejected"
  reported_datetime: string
  validation_comments_count: number
  last_updated: string
}

const mockLGUReports: LGUReport[] = [
  {
    id: "1",
    incident_name: "Typhoon Karding",
    incident_id: "inc-1",
    barangay: "Balibago",
    affected_families: 125,
    affected_individuals: 500,
    detail_status: "Validated",
    reported_datetime: "2024-01-15T10:30:00",
    validation_comments_count: 2,
    last_updated: "2024-01-16T14:20:00",
  },
  {
    id: "2",
    incident_name: "Typhoon Karding",
    incident_id: "inc-1",
    barangay: "Tagapo",
    affected_families: 89,
    affected_individuals: 356,
    detail_status: "For Validation",
    reported_datetime: "2024-01-15T11:15:00",
    validation_comments_count: 1,
    last_updated: "2024-01-15T11:15:00",
  },
  {
    id: "3",
    incident_name: "Flooding in Laguna Lake",
    incident_id: "inc-2",
    barangay: "Aplaya",
    affected_families: 67,
    affected_individuals: 268,
    detail_status: "Draft",
    reported_datetime: "2024-01-16T08:00:00",
    validation_comments_count: 0,
    last_updated: "2024-01-16T08:00:00",
  },
]

export function LGUDashboard() {
  const [searchTerm, setSearchTerm] = useState("")
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [reports, setReports] = useState(mockLGUReports)

  const filteredReports = reports.filter(
    (report) =>
      report.incident_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.barangay.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "Draft":
        return "outline"
      case "For Validation":
        return "default"
      case "Validated":
        return "secondary"
      case "Rejected":
        return "destructive"
      default:
        return "outline"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Draft":
        return <FileText className="h-4 w-4 text-gray-500" />
      case "For Validation":
        return <Clock className="h-4 w-4 text-yellow-500" />
      case "Validated":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "Rejected":
        return <AlertTriangle className="h-4 w-4 text-red-500" />
      default:
        return <FileText className="h-4 w-4 text-gray-500" />
    }
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Reports</CardTitle>
            <FileText className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{reports.length}</div>
            <p className="text-xs text-muted-foreground">Incident detail reports</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">For Validation</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {reports.filter((r) => r.detail_status === "For Validation").length}
            </div>
            <p className="text-xs text-muted-foreground">Awaiting field officer review</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Validated</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{reports.filter((r) => r.detail_status === "Validated").length}</div>
            <p className="text-xs text-muted-foreground">Approved reports</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Draft Reports</CardTitle>
            <FileText className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{reports.filter((r) => r.detail_status === "Draft").length}</div>
            <p className="text-xs text-muted-foreground">Incomplete submissions</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>My Incident Reports</CardTitle>
              <CardDescription>Submit and manage incident detail reports for your jurisdiction</CardDescription>
            </div>
            <Button onClick={() => setShowCreateForm(true)} className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              New Report
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search by incident name or barangay..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </div>

          {/* Reports List */}
          <div className="space-y-4">
            {filteredReports.map((report) => (
              <div key={report.id} className="border rounded-lg p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex-1 space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-lg font-semibold flex items-center gap-2">
                          {report.incident_name}
                          {getStatusIcon(report.detail_status)}
                        </h3>
                        <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                          <span className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            Brgy. {report.barangay}
                          </span>
                          <span>Reported: {new Date(report.reported_datetime).toLocaleDateString()}</span>
                          <span>Updated: {new Date(report.last_updated).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <Badge variant={getStatusBadgeVariant(report.detail_status)}>{report.detail_status}</Badge>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-blue-500" />
                        <div>
                          <div className="font-medium">{report.affected_families}</div>
                          <div className="text-gray-500">Families</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-green-500" />
                        <div>
                          <div className="font-medium">{report.affected_individuals}</div>
                          <div className="text-gray-500">Individuals</div>
                        </div>
                      </div>
                      {report.validation_comments_count > 0 && (
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                          <span className="text-blue-600 font-medium">
                            {report.validation_comments_count} validation comments
                          </span>
                        </div>
                      )}
                    </div>

                    {report.detail_status === "Rejected" && (
                      <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-sm text-red-700">
                          <strong>Report Rejected:</strong> Please review validation comments and resubmit with
                          corrections.
                        </p>
                      </div>
                    )}

                    {report.detail_status === "For Validation" && (
                      <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                        <p className="text-sm text-yellow-700">
                          <strong>Under Review:</strong> Your report is being validated by the field officer.
                        </p>
                      </div>
                    )}

                    {report.detail_status === "Validated" && (
                      <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                        <p className="text-sm text-green-700">
                          <strong>Validated:</strong> Your report has been approved and mounted to the main incident.
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2 ml-4">
                    <Button variant="outline" size="sm" className="flex items-center gap-2 bg-transparent">
                      <FileText className="h-4 w-4" />
                      View
                    </Button>
                    {(report.detail_status === "Draft" || report.detail_status === "Rejected") && (
                      <Button variant="outline" size="sm" className="flex items-center gap-2 bg-transparent">
                        Edit
                      </Button>
                    )}
                    {report.validation_comments_count > 0 && (
                      <Button size="sm" className="flex items-center gap-2">
                        View Comments
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {filteredReports.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <FileText className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>No incident reports found matching your criteria.</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {showCreateForm && (
        <IncidentDetailForm
          onClose={() => setShowCreateForm(false)}
          onSubmit={(newDetail) => {
            const newReport: LGUReport = {
              id: `report-${Date.now()}`,
              incident_name: "Typhoon Karding", // This would come from the form
              incident_id: newDetail.incident_id,
              barangay: newDetail.barangay,
              affected_families: newDetail.affected_families,
              affected_individuals: newDetail.affected_individuals,
              detail_status: newDetail.detail_status,
              reported_datetime: newDetail.reported_datetime,
              validation_comments_count: 0,
              last_updated: newDetail.reported_datetime,
            }
            setReports([newReport, ...reports])
            setShowCreateForm(false)
          }}
          userRole="LGU"
        />
      )}
    </div>
  )
}
