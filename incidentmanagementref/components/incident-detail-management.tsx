"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Search, Eye, Edit, MapPin, Users, Home, Calendar, MessageSquare } from "lucide-react"
import { useUserRole } from "./user-role-provider"
import { IncidentDetailForm } from "./incident-detail-form"

interface IncidentDetail {
  id: string
  incident_id: string
  incident_name: string
  region: string
  province: string
  city_municipality: string
  barangay: string
  affected_families: number
  affected_individuals: number
  partially_damaged: number
  totally_damaged: number
  detail_status: "Draft" | "For Validation" | "Validated" | "Rejected"
  created_by_name: string
  created_by_office: string
  reported_datetime: string
  validation_comments_count: number
}

const mockIncidentDetails: IncidentDetail[] = [
  {
    id: "detail-1",
    incident_id: "1",
    incident_name: "Typhoon Karding",
    region: "Region IV-A",
    province: "Laguna",
    city_municipality: "Santa Rosa",
    barangay: "Balibago",
    affected_families: 125,
    affected_individuals: 500,
    partially_damaged: 45,
    totally_damaged: 12,
    detail_status: "For Validation",
    created_by_name: "LGU Santa Rosa",
    created_by_office: "City Government of Santa Rosa",
    reported_datetime: "2024-01-15T10:30:00",
    validation_comments_count: 2,
  },
  {
    id: "detail-2",
    incident_id: "1",
    incident_name: "Typhoon Karding",
    region: "Region IV-A",
    province: "Laguna",
    city_municipality: "Biñan",
    barangay: "Poblacion",
    affected_families: 89,
    affected_individuals: 356,
    partially_damaged: 23,
    totally_damaged: 8,
    detail_status: "Validated",
    created_by_name: "LGU Biñan",
    created_by_office: "City Government of Biñan",
    reported_datetime: "2024-01-15T11:15:00",
    validation_comments_count: 1,
  },
  {
    id: "detail-3",
    incident_id: "1",
    incident_name: "Typhoon Karding",
    region: "Region IV-A",
    province: "Laguna",
    city_municipality: "Calamba",
    barangay: "Real",
    affected_families: 67,
    affected_individuals: 268,
    partially_damaged: 18,
    totally_damaged: 5,
    detail_status: "Draft",
    created_by_name: "LGU Calamba",
    created_by_office: "City Government of Calamba",
    reported_datetime: "2024-01-15T12:00:00",
    validation_comments_count: 0,
  },
]

export function IncidentDetailManagement() {
  const { userRole } = useUserRole()
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [incidentDetails, setIncidentDetails] = useState(mockIncidentDetails)

  const canCreateDetail = userRole === "LGU" || userRole === "FO"
  const canValidate = userRole === "FO"

  const filteredDetails = incidentDetails.filter((detail) => {
    const matchesSearch =
      detail.incident_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      detail.barangay.toLowerCase().includes(searchTerm.toLowerCase()) ||
      detail.city_municipality.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = statusFilter === "all" || detail.detail_status === statusFilter

    return matchesSearch && matchesStatus
  })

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

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Reports</CardTitle>
            <Eye className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{incidentDetails.length}</div>
            <p className="text-xs text-muted-foreground">Incident detail reports</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">For Validation</CardTitle>
            <MessageSquare className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {incidentDetails.filter((d) => d.detail_status === "For Validation").length}
            </div>
            <p className="text-xs text-muted-foreground">Awaiting field officer review</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Validated</CardTitle>
            <Users className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {incidentDetails.filter((d) => d.detail_status === "Validated").length}
            </div>
            <p className="text-xs text-muted-foreground">Approved and mounted</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Draft Reports</CardTitle>
            <Edit className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {incidentDetails.filter((d) => d.detail_status === "Draft").length}
            </div>
            <p className="text-xs text-muted-foreground">Incomplete submissions</p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Incident Detail Reports</CardTitle>
              <CardDescription>
                {userRole === "CO" && "View all incident detail reports nationwide"}
                {userRole === "FO" && "Validate and manage incident reports in your region"}
                {userRole === "LGU" && "Submit and manage incident reports for your jurisdiction"}
              </CardDescription>
            </div>
            {canCreateDetail && (
              <Button onClick={() => setShowCreateForm(true)} className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Add Report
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
                  placeholder="Search by incident name, barangay, or municipality..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="Draft">Draft</SelectItem>
                <SelectItem value="For Validation">For Validation</SelectItem>
                <SelectItem value="Validated">Validated</SelectItem>
                <SelectItem value="Rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Incident Details List */}
          <div className="space-y-4">
            {filteredDetails.map((detail) => (
              <div key={detail.id} className="border rounded-lg p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex-1 space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-lg font-semibold">{detail.incident_name}</h3>
                        <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                          <span className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            Brgy. {detail.barangay}, {detail.city_municipality}, {detail.province}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            {new Date(detail.reported_datetime).toLocaleDateString()}
                          </span>
                          {detail.validation_comments_count > 0 && (
                            <span className="flex items-center gap-1">
                              <MessageSquare className="h-4 w-4" />
                              {detail.validation_comments_count} comments
                            </span>
                          )}
                        </div>
                      </div>
                      <Badge variant={getStatusBadgeVariant(detail.detail_status)}>{detail.detail_status}</Badge>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-blue-500" />
                        <div>
                          <div className="font-medium">{detail.affected_families}</div>
                          <div className="text-gray-500">Families</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-green-500" />
                        <div>
                          <div className="font-medium">{detail.affected_individuals}</div>
                          <div className="text-gray-500">Individuals</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Home className="h-4 w-4 text-yellow-500" />
                        <div>
                          <div className="font-medium">{detail.partially_damaged}</div>
                          <div className="text-gray-500">Partially Damaged</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Home className="h-4 w-4 text-red-500" />
                        <div>
                          <div className="font-medium">{detail.totally_damaged}</div>
                          <div className="text-gray-500">Totally Damaged</div>
                        </div>
                      </div>
                    </div>

                    <div className="text-sm text-gray-600">
                      <span className="font-medium">Reported by:</span> {detail.created_by_name} (
                      {detail.created_by_office})
                    </div>
                  </div>

                  <div className="flex gap-2 ml-4">
                    <Button variant="outline" size="sm" className="flex items-center gap-2 bg-transparent">
                      <Eye className="h-4 w-4" />
                      View
                    </Button>
                    {(userRole === "LGU" || canValidate) && (
                      <Button variant="outline" size="sm" className="flex items-center gap-2 bg-transparent">
                        <Edit className="h-4 w-4" />
                        Edit
                      </Button>
                    )}
                    {canValidate && detail.detail_status === "For Validation" && (
                      <Button size="sm" className="flex items-center gap-2">
                        <MessageSquare className="h-4 w-4" />
                        Validate
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {filteredDetails.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <Eye className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>No incident detail reports found matching your criteria.</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {showCreateForm && (
        <IncidentDetailForm
          onClose={() => setShowCreateForm(false)}
          onSubmit={(newDetail) => {
            setIncidentDetails([newDetail, ...incidentDetails])
            setShowCreateForm(false)
          }}
          userRole={userRole}
        />
      )}
    </div>
  )
}
