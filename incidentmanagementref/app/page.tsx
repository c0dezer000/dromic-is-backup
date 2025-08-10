"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { IncidentDashboard } from "@/components/incident-dashboard"
import { IncidentDetailManagement } from "@/components/incident-detail-management"
import { ValidationWorkflow } from "@/components/validation-workflow"
import { UserRoleProvider } from "@/components/user-role-provider"
import { LGUDashboard } from "@/components/lgu-dashboard"
import { FieldOfficerDashboard } from "@/components/field-officer-dashboard"

export default function IncidentManagementSystem() {
  const [activeTab, setActiveTab] = useState("dashboard")
  const userRole = "LGU" // Assume userRole is provided by UserRoleProvider

  return (
    <UserRoleProvider>
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">DROMIC-IS Incident Management</h1>
            <p className="text-gray-600 mt-2">Disaster Risk Reduction and Management Information System</p>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="dashboard">
                {userRole === "LGU" ? "My Reports" : userRole === "FO" ? "Regional Management" : "National Overview"}
              </TabsTrigger>
              <TabsTrigger value="details">{userRole === "LGU" ? "Submit Reports" : "Incident Details"}</TabsTrigger>
              <TabsTrigger value="validation">Validation Workflow</TabsTrigger>
              <TabsTrigger value="reports">Reports & Analytics</TabsTrigger>
            </TabsList>

            <TabsContent value="dashboard" className="space-y-6">
              {userRole === "LGU" && <LGUDashboard />}
              {userRole === "FO" && <FieldOfficerDashboard />}
              {userRole === "CO" && <IncidentDashboard />}
            </TabsContent>

            <TabsContent value="details" className="space-y-6">
              <IncidentDetailManagement />
            </TabsContent>

            <TabsContent value="validation" className="space-y-6">
              <ValidationWorkflow />
            </TabsContent>

            <TabsContent value="reports" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Reports & Analytics</CardTitle>
                  <CardDescription>
                    Generate comprehensive reports and view analytics for incident management
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-500">Reports and analytics interface will be implemented here</p>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </UserRoleProvider>
  )
}
