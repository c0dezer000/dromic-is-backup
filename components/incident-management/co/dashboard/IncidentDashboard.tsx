"use client";

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import COIncidentDataTable from '../tables/COIncidentDataTable'
import { PHILIPPINE_REGIONS, getRegionFullName } from '@/lib/constants/regions'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

// NOTE: This file is created by mirroring the FO dashboard implementation.
// Customize filtering rules and privileges for CO users as needed.

export default function IncidentDashboardCO() {
  const router = useRouter()
  const [incidents, setIncidents] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<any>({})
  const [profileRegion, setProfileRegion] = useState<string | null>(null)
  const [selectedRegion, setSelectedRegion] = useState<string>('All')
  const [groupByRegion, setGroupByRegion] = useState<boolean>(true)

  useEffect(() => {
  fetchData()
  fetchProfile()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/incidents')
      if (!res.ok) {
        setIncidents([])
        return
      }
      const data = await res.json()

      // CO users typically oversee multiple LGUs within a region/cluster.
      // For now, show all incidents and let downstream filtering restrict the view.
      setIncidents(data)

      setStats({
        total: data.length,
        active: data.filter((inc: any) => !inc.is_merged).length,
        merged: data.filter((inc: any) => inc.is_merged).length,
        totalFamilies: data.reduce((sum: number, inc: any) => sum + (inc.total_affected_families || 0), 0),
        totalIndividuals: data.reduce((sum: number, inc: any) => sum + (inc.total_affected_individuals || 0), 0),
      })
    } catch (e) {
      console.error(e)
      setIncidents([])
    } finally {
      setLoading(false)
    }
  }

  const fetchProfile = async () => {
    try {
      const res = await fetch('/api/profile')
      if (!res.ok) return
      const data = await res.json()
      const region = data?.profile?.region || data?.profile?.region_name || null
      if (region) {
        setProfileRegion(region)
        // default selected region to user's assigned region for CO
        setSelectedRegion(region)
      }
    } catch (e) {
      console.error('Failed to fetch profile for CO region default', e)
    }
  }

  const refresh = async () => {
    await fetchData()
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6 relative">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Cluster/CO — Incident Management</h1>
          <p className="text-gray-600 mt-2">CO users can view, validate, and consolidate incidents across LGUs.</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Incidents</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total || 0}</div>
              <p className="text-xs text-muted-foreground">Visible to CO</p>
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
              <p className="text-xs text-muted-foreground">Total visible</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Affected Individuals</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalIndividuals || 0}</div>
              <p className="text-xs text-muted-foreground">Total visible</p>
            </CardContent>
          </Card>
        </div>

        <div className="bg-white rounded-xl shadow p-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-semibold">Incidents</h2>
            <div className="flex gap-2 items-center">
              <label className="text-sm text-gray-600">Region:</label>
              <select value={selectedRegion} onChange={(e) => setSelectedRegion(e.target.value)} className="border rounded px-2 py-1">
                <option value="All">All</option>
                {PHILIPPINE_REGIONS.map((r) => (
                  <option key={r} value={r}>{r} - {getRegionFullName(r as any)}</option>
                ))}
              </select>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={groupByRegion} onChange={(e) => setGroupByRegion(e.target.checked)} /> Group by region
              </label>
              <Button onClick={refresh} className="flex items-center gap-2">Refresh</Button>
            </div>
          </div>

          {/* Filter and grouping logic for CO users */}
          {groupByRegion && selectedRegion === 'All' ? (
            <div className="space-y-6">
              {PHILIPPINE_REGIONS.map((regionKey) => {
                const regionMatch = (incidents || []).filter((inc: any) => {
                  const incRegion = extractRegionName(inc.region)
                  if (!incRegion) return false
                  return incRegion.toLowerCase().includes(regionKey.toLowerCase()) || incRegion.toLowerCase().startsWith(regionKey.toLowerCase())
                })
                if (regionMatch.length === 0) return null

                // Group incidents by the original LGU incident they were filed under (based on detail.original_incident_id)
                const groups: Record<string, { original_incident_name: string; incidentsMap: Map<string, any> }> = {}
                regionMatch.forEach((inc: any) => {
                  const details = Array.isArray(inc.incident_details) ? inc.incident_details : []
                  if (details.length === 0) {
                    // fallback: group under the parent incident id
                    const key = `__parent_${inc.id}`
                    if (!groups[key]) groups[key] = { original_incident_name: inc.incident_name || 'Parent Incident', incidentsMap: new Map() }
                    groups[key].incidentsMap.set(inc.id, inc)
                  } else {
                    details.forEach((det: any) => {
                      const key = det.original_incident_id || det.incident_id || det.original_incident || `__parent_${inc.id}`
                      const name = det.original_incident_name || det.original_incident || inc.incident_name || ''
                      if (!groups[key]) groups[key] = { original_incident_name: name, incidentsMap: new Map() }
                      groups[key].incidentsMap.set(inc.id, inc)
                    })
                  }
                })

                return (
                  <div key={regionKey}>
                    <h3 className="text-xl font-semibold mb-2">{regionKey} — {getRegionFullName(regionKey as any)}</h3>
                    <div className="space-y-4">
                      {Object.keys(groups).map((groupKey) => {
                        const group = groups[groupKey]
                        const groupIncidents = Array.from(group.incidentsMap.values())
                        return (
                          <div key={groupKey} className="pb-4 border-b">
                            <div className="mb-3 p-2 bg-gray-100 rounded">
                              <div className="text-sm font-medium">Filed by LGU: {group.original_incident_name || groupIncidents[0]?.incident_name || '—'}</div>
                            </div>
                            <COIncidentDataTable incidents={groupIncidents} onRefresh={refresh} />
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            // Single region or ungrouped flat list
            <COIncidentDataTable incidents={(incidents || []).filter((inc: any) => {
              if (!selectedRegion || selectedRegion === 'All') return true
              const incRegion = extractRegionName(inc.region)
              if (!incRegion) return false
              return incRegion.toLowerCase().includes(selectedRegion.toLowerCase()) || incRegion.toLowerCase().startsWith(selectedRegion.toLowerCase())
            })} onRefresh={refresh} />
          )}
        </div>
      </div>
    </div>
  )
}

// Helper to normalize incident.region into a searchable name string
function extractRegionName(regionField: any): string {
  if (!regionField) return ''
  if (typeof regionField === 'string') return regionField
  if (typeof regionField === 'object') {
    if (Array.isArray(regionField)) return regionField[0]?.name || String(regionField[0] || '')
    if ('name' in regionField) return (regionField as any).name
    return JSON.stringify(regionField)
  }
  return String(regionField)
}
