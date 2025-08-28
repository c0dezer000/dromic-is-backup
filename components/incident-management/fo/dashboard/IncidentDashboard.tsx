"use client";

import React, { useEffect, useState } from 'react'
import { signOut } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import FOIncidentDataTable from '@/components/incident-management/fo/tables/FOIncidentDataTable'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import ReportsAnalyticsPanel from '@/components/incident-management/lgu/ReportsAnalyticsPanel'

interface MergeFormData {
  incident_name: string
  disaster_type: string
  category: string
  subcategory: string
  summary: string
  mergeNotes: string
}

export default function IncidentDashboardFO() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const incidentId = searchParams.get('incidentId')
  const [activeTab, setActiveTab] = useState('my-reports')
  const [incidents, setIncidents] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<any>({})
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null)

  useEffect(() => {
    fetchData()
  }, [])

  // If URL contains incidentId, switch to Reports & Analytics tab
  useEffect(() => {
    if (incidentId) setActiveTab('reports-analytics')
  }, [incidentId])

  // Show notification helper
  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message })
    setTimeout(() => setNotification(null), 5000)
  }

  const fetchData = async () => {
    setLoading(true)
    try {
      // fetch incidents filtered by region for FO users
      const res = await fetch('/api/incidents')
      if (!res.ok) {
        setIncidents([])
        return
      }
      const data = await res.json()
      
      // The API already filters LGU users by municipality; for FO we'll filter by region name.
      const sessionRes = await fetch('/api/auth/session')
      let session: any = null
      if (sessionRes.ok) {
        session = await sessionRes.json()
      }

      const foRegion = session?.user?.profile?.region || session?.user?.profile?.region_name || session?.user?.profile?.region || null

      if (foRegion) {
        // Normalize strings for more tolerant matching (strip non-alnum and lowercase)
        const normalize = (s: any) => (s || '').toString().toLowerCase().replace(/[^a-z0-9]/g, '')
        const target = normalize(foRegion)
        // Normalize incoming incident.region which may be object { name } or string
        const filtered = data.filter((inc: any) => {
          const reg = inc.region
          const regName = typeof reg === 'string' ? reg : (reg && reg.name ? reg.name : '')
          return normalize(regName).includes(target)
        })
        setIncidents(filtered)
        
        // Calculate stats
        const activeIncidents = filtered.filter((inc: any) => !inc.is_merged)
        const mergedIncidents = filtered.filter((inc: any) => inc.is_merged)
        setStats({
          total: filtered.length,
          active: activeIncidents.length,
          merged: mergedIncidents.length,
          totalFamilies: activeIncidents.reduce((sum: number, inc: any) => sum + (inc.total_affected_families || 0), 0),
          totalIndividuals: activeIncidents.reduce((sum: number, inc: any) => sum + (inc.total_affected_individuals || 0), 0),
        })
      } else {
        // As fallback, just show incidents where region matches 'Region' within the data and warn
        setIncidents(data)
        setStats({
          total: data.length,
          active: data.filter((inc: any) => !inc.is_merged).length,
          merged: data.filter((inc: any) => inc.is_merged).length,
          totalFamilies: data.reduce((sum: number, inc: any) => sum + (inc.total_affected_families || 0), 0),
          totalIndividuals: data.reduce((sum: number, inc: any) => sum + (inc.total_affected_individuals || 0), 0),
        })
      }
    } catch (e) {
      console.error(e)
      setIncidents([])
    } finally {
      setLoading(false)
    }
  }

  const refresh = async () => {
    await fetchData()
  }

  const handleMergeRedirect = () => {
    router.push('/incidentmanagement/merge')
  }

  // Get available incidents for merging (non-merged, active LGU incidents)
  const mergableIncidents = incidents.filter(inc => !inc.is_merged && inc.created_by_office !== 'FO')

  return (
    <div className="min-h-screen bg-gray-50 p-6 relative">
      {/* Logout Button aligned to top right */}
      <button
        onClick={() => signOut()}
        className="absolute top-0 right-0 mt-4 mr-4 px-4 py-2 bg-red-600 text-white rounded-lg shadow hover:bg-red-700 transition-colors"
      >
        Logout
      </button>
      {/* Notification */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg ${
          notification.type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
        }`}>
          <div className="flex items-center justify-between">
            <span>{notification.message}</span>
            <button onClick={() => setNotification(null)} className="ml-2 text-white">
              ✕
            </button>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Field Office — Incident Management</h1>
          <p className="text-gray-600 mt-2">Field officers can view and merge incidents within their region.</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Incidents</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total || 0}</div>
              <p className="text-xs text-muted-foreground">In your region</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Incidents</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.active || 0}</div>
              <p className="text-xs text-muted-foreground">Not merged</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Merged Incidents</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.merged || 0}</div>
              <p className="text-xs text-muted-foreground">Combined incidents</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Affected Families</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalFamilies || 0}</div>
              <p className="text-xs text-muted-foreground">Total in active incidents</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Affected Individuals</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalIndividuals || 0}</div>
              <p className="text-xs text-muted-foreground">Total in active incidents</p>
            </CardContent>
          </Card>
        </div>

        <div className="bg-white rounded-xl shadow p-8">
          <Tabs value={activeTab} onValueChange={(val) => setActiveTab(val)}>
            <div className="p-4 border-b">
              <TabsList className="grid grid-cols-4 gap-2">
                <TabsTrigger value="my-reports">My Reports</TabsTrigger>
                <TabsTrigger value="submit-reports">Submit Reports</TabsTrigger>
                <TabsTrigger value="validation-workflow">Validation Workflow</TabsTrigger>
                <TabsTrigger value="reports-analytics">Reports & Analytics</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="my-reports" className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-semibold">My Region Incidents</h2>
                <div className="flex gap-2">
                  <Button 
                    onClick={handleMergeRedirect}
                    disabled={mergableIncidents.length < 2}
                    className="flex items-center gap-2"
                  >
                    <span>⚡</span>
                    Merge Incidents
                  </Button>
                </div>
              </div>

              <FOIncidentDataTable 
                incidents={incidents} 
                onRefresh={refresh}
              />
            </TabsContent>

            <TabsContent value="submit-reports" className="p-6">
              <h2 className="text-2xl font-semibold mb-2">Submit Incident Report</h2>
              <p className="text-gray-600">Field Office users cannot submit full incident reports from this dashboard. Please use the LGU portal or contact your LGU counterpart.</p>
            </TabsContent>

            <TabsContent value="validation-workflow" className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-2xl font-bold">Validation Workflow</h2>
                  <p className="text-gray-500">Manage reports returned for review by your office.</p>
                </div>
              </div>
              <FOIncidentDataTable incidents={incidents.filter(i => (i as any).has_rejected_details)} onRefresh={refresh} />
            </TabsContent>

            <TabsContent value="reports-analytics" className="p-6">
              {incidentId ? (
                <ReportsAnalyticsPanel incidentId={incidentId} isLGU={false} />
              ) : (
                <div className="text-center py-12">
                  <p className="text-gray-500">Select an incident from the "My Reports" tab to view detailed analytics.</p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>

        {/* FO users cannot submit incident reports; submission UI intentionally removed */}
      </div>
    </div>
  )
}
