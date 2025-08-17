"use client";

import React, { useEffect, useState } from 'react'
import FOIncidentDataTable from '@/components/incident-management/fo/tables/FOIncidentDataTable'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function IncidentDashboardFO() {
  const [incidents, setIncidents] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<any>({})

  useEffect(() => {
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
        // Determine FO region from session via an endpoint or from the returned incident objects if session isn't available in browser.
        // Try to get session via /api/auth/session or rely on profile data in the returned incidents.
        // For now, filter by session-stored profile region if present.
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
        } else {
          // As fallback, just show incidents where region matches 'Region' within the data and warn
          setIncidents(data)
        }
      } catch (e) {
        console.error(e)
        setIncidents([])
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const refresh = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/incidents')
      const data = await res.json()
      setIncidents(data)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6 relative">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Field Office — Incident Management</h1>
          <p className="text-gray-600 mt-2">Field officers can view incidents within their region.</p>
        </div>

        <div className="bg-white rounded-xl shadow p-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-semibold">My Region Incidents</h2>
          </div>

          <FOIncidentDataTable incidents={incidents} onRefresh={refresh} />
        </div>

  {/* FO users cannot submit incident reports; submission UI intentionally removed */}
      </div>
    </div>
  )
}
