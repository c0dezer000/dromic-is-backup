"use client";

import React, { useEffect, useState } from 'react'
import FOIncidentDataTable from '@/components/incident-management/fo/tables/FOIncidentDataTable'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'

interface MergeFormData {
  incident_name: string
  disaster_type: string
  category: string
  subcategory: string
  summary: string
  mergeNotes: string
}

export default function IncidentDashboardFO() {
  const [incidents, setIncidents] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<any>({})
  const [showMergeDialog, setShowMergeDialog] = useState(false)
  const [selectedIncidents, setSelectedIncidents] = useState<string[]>([])
  const [mergeForm, setMergeForm] = useState<MergeFormData>({
    incident_name: '',
    disaster_type: '',
    category: 'Natural Disaster',
    subcategory: '',
    summary: '',
    mergeNotes: ''
  })
  const [merging, setMerging] = useState(false)
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null)

  useEffect(() => {
    fetchData()
  }, [])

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

  const handleIncidentSelection = (incidentId: string, selected: boolean) => {
    if (selected) {
      setSelectedIncidents(prev => [...prev, incidentId])
    } else {
      setSelectedIncidents(prev => prev.filter(id => id !== incidentId))
    }
  }

  const handleMergeSubmit = async () => {
    if (selectedIncidents.length < 2) {
      showNotification('error', 'Please select at least 2 incidents to merge')
      return
    }

    if (!mergeForm.incident_name.trim()) {
      showNotification('error', 'Please enter a name for the merged incident')
      return
    }

    setMerging(true)
    try {
      const response = await fetch('/api/incidents/merge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          parentIncident: mergeForm,
          incidentIds: selectedIncidents,
          mergeNotes: mergeForm.mergeNotes
        })
      })

      const result = await response.json()
      
      if (response.ok) {
        showNotification('success', `Successfully merged ${selectedIncidents.length} incidents. ${result.detailsCount} details merged.`)
        setShowMergeDialog(false)
        setSelectedIncidents([])
        setMergeForm({
          incident_name: '',
          disaster_type: '',
          category: 'Natural Disaster', 
          subcategory: '',
          summary: '',
          mergeNotes: ''
        })
        await refresh()
      } else {
        showNotification('error', result.error || 'Failed to merge incidents')
      }
    } catch (error) {
      console.error('Merge error:', error)
      showNotification('error', 'Failed to merge incidents')
    } finally {
      setMerging(false)
    }
  }

  // Get available incidents for merging (non-merged, active LGU incidents)
  const mergableIncidents = incidents.filter(inc => !inc.is_merged && inc.created_by_office !== 'FO')

  // Auto-populate merge form with common data from selected incidents
  useEffect(() => {
    if (selectedIncidents.length > 0) {
      const selected = incidents.filter(inc => selectedIncidents.includes(inc.id))
      const commonDisasterType = selected.every(inc => inc.disaster_type === selected[0].disaster_type) 
        ? selected[0].disaster_type : ''
      const commonCategory = selected.every(inc => inc.category === selected[0].category)
        ? selected[0].category : 'Natural Disaster'
      
      setMergeForm(prev => ({
        ...prev,
        disaster_type: commonDisasterType,
        category: commonCategory,
        incident_name: prev.incident_name || `Merged ${commonDisasterType || 'Incident'} - ${new Date().toLocaleDateString()}`,
        summary: prev.summary || `Merged incident containing ${selected.length} related ${commonDisasterType || 'incidents'} from LGU reports`
      }))
    }
  }, [selectedIncidents, incidents])

  return (
    <div className="min-h-screen bg-gray-50 p-6 relative">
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
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-semibold">My Region Incidents</h2>
            <div className="flex gap-2">
              <Button 
                onClick={() => setShowMergeDialog(true)}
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
            showMergeControls={true}
          />
        </div>

        {/* FO users cannot submit incident reports; submission UI intentionally removed */}
      </div>

      {/* Merge Dialog */}
      {showMergeDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">Merge LGU Incidents</h2>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowMergeDialog(false)}
                >
                  ✕
                </Button>
              </div>
            </div>
            
            <div className="p-6 space-y-6">
              {/* Incident Selection */}
              <div>
                <Label className="text-base font-medium">Select Incidents to Merge</Label>
                <p className="text-sm text-gray-600 mb-3">
                  Choose 2 or more LGU-filed incidents from your region to merge into a single parent incident.
                </p>
                
                {mergableIncidents.length === 0 ? (
                  <div className="flex items-center gap-2 p-4 border border-yellow-200 bg-yellow-50 rounded-lg">
                    <span className="text-yellow-600">⚠️</span>
                    <span className="text-yellow-800">No mergeable incidents available. Only active LGU incidents can be merged.</span>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-64 overflow-y-auto border rounded-lg p-3">
                    {mergableIncidents.map((incident) => (
                      <div key={incident.id} className="flex items-start space-x-3 p-3 border rounded-lg">
                        <Checkbox
                          id={incident.id}
                          checked={selectedIncidents.includes(incident.id)}
                          onCheckedChange={(checked) => 
                            handleIncidentSelection(incident.id, checked as boolean)
                          }
                        />
                        <div className="flex-1 min-w-0">
                          <div className="font-medium">{incident.incident_name}</div>
                          <div className="text-sm text-gray-600">
                            {incident.disaster_type} • {incident.category}
                          </div>
                          <div className="text-sm text-gray-500">
                            Created by: {incident.created_by_name} ({incident.created_by_office})
                          </div>
                          <div className="text-sm text-gray-500">
                            Families: {incident.total_affected_families || 0}, 
                            Individuals: {incident.total_affected_individuals || 0}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Parent Incident Form */}
              {selectedIncidents.length >= 2 && (
                <div className="space-y-4">
                  <Label className="text-base font-medium">Parent Incident Details</Label>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="incident_name">Incident Name *</Label>
                      <Input
                        id="incident_name"
                        value={mergeForm.incident_name}
                        onChange={(e) => setMergeForm(prev => ({...prev, incident_name: e.target.value}))}
                        placeholder="Enter name for merged incident"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="disaster_type">Disaster Type</Label>
                      <Input
                        id="disaster_type"
                        value={mergeForm.disaster_type}
                        onChange={(e) => setMergeForm(prev => ({...prev, disaster_type: e.target.value}))}
                        placeholder="e.g., Typhoon, Flood, Earthquake"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="category">Category</Label>
                      <Select
                        value={mergeForm.category}
                        onValueChange={(value) => setMergeForm(prev => ({...prev, category: value}))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Natural Disaster">Natural Disaster</SelectItem>
                          <SelectItem value="Man-made Disaster">Man-made Disaster</SelectItem>
                          <SelectItem value="Technological Disaster">Technological Disaster</SelectItem>
                          <SelectItem value="Public Health Emergency">Public Health Emergency</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="subcategory">Subcategory</Label>
                      <Input
                        id="subcategory"
                        value={mergeForm.subcategory}
                        onChange={(e) => setMergeForm(prev => ({...prev, subcategory: e.target.value}))}
                        placeholder="Optional subcategory"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="summary">Summary</Label>
                    <Textarea
                      id="summary"
                      value={mergeForm.summary}
                      onChange={(e) => setMergeForm(prev => ({...prev, summary: e.target.value}))}
                      placeholder="Brief description of the merged incident"
                      rows={3}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="mergeNotes">Merge Notes</Label>
                    <Textarea
                      id="mergeNotes"
                      value={mergeForm.mergeNotes}
                      onChange={(e) => setMergeForm(prev => ({...prev, mergeNotes: e.target.value}))}
                      placeholder="Optional notes about why these incidents are being merged"
                      rows={2}
                    />
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t">
                <Button
                  variant="outline"
                  onClick={() => setShowMergeDialog(false)}
                  disabled={merging}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleMergeSubmit}
                  disabled={selectedIncidents.length < 2 || merging || !mergeForm.incident_name.trim()}
                  className="flex items-center gap-2"
                >
                  {merging ? (
                    <>Processing...</>
                  ) : (
                    <>
                      <span>⚡</span>
                      Merge {selectedIncidents.length} Incidents
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
