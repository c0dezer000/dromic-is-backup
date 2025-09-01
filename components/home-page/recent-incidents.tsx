'use client'

import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { AlertTriangle, MapPin, Clock, RefreshCw } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { formatDistanceToNow } from 'date-fns'

interface IncidentStats {
  evacuationCenters: number
  qrtDeployed: number
  affectedFamilies: number
  affectedIndividuals: number
  damagedHouses: number
  partiallyDamaged: number
}

interface Incident {
  id: string
  name: string
  type: string
  status: string
  alertLevel: 'RED' | 'BLUE' | 'WHITE'
  date: Date | null
  updatedAt: Date | null
  location: string
  region: string
  fieldOfficer: string
  fieldOfficerPosition: string
  stats: IncidentStats
  summary: string
}

interface RecentIncidentsProps {
  initialIncidents: Incident[]
  autoRefreshInterval?: number // in milliseconds
}

export function RecentIncidents({ initialIncidents, autoRefreshInterval = 60000 }: RecentIncidentsProps) {
  const [incidents, setIncidents] = useState<Incident[]>(initialIncidents)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date())
  const router = useRouter()

  // Function to refresh incident data
  const refreshData = async () => {
    setIsRefreshing(true)
    try {
      const response = await fetch('/api/incidents/recent')
      if (response.ok) {
        const data = await response.json()
        setIncidents(data.incidents)
        setLastUpdated(new Date())
      }
    } catch (error) {
      console.error('Failed to refresh incidents:', error)
    } finally {
      setIsRefreshing(false)
    }
  }

  // Set up auto-refresh
  useEffect(() => {
    if (autoRefreshInterval > 0) {
      const interval = setInterval(refreshData, autoRefreshInterval)
      return () => clearInterval(interval)
    }
  }, [autoRefreshInterval])

  // Function to navigate to incident details
  const viewIncidentDetails = (id: string) => {
  router.push(`/dashboard/incident-management/incidents/${id}`)
  }

  // Get color scheme based on alert level
  const getColorScheme = (alertLevel: string) => {
    switch (alertLevel) {
      case 'RED':
        return {
          bg: 'bg-red-50 hover:bg-red-100',
          border: 'border-red-300',
          text: 'text-red-800',
          badge: 'bg-red-600 hover:bg-red-700 text-white',
          heading: 'text-red-800',
          dataLabel: 'text-red-700',
          dataBold: 'text-red-800',
          divider: 'border-red-200'
        }
      case 'BLUE':
        return {
          bg: 'bg-blue-50 hover:bg-blue-100',
          border: 'border-blue-300',
          text: 'text-blue-800',
          badge: 'bg-blue-600 hover:bg-blue-700 text-white',
          heading: 'text-blue-800',
          dataLabel: 'text-blue-700',
          dataBold: 'text-blue-800',
          divider: 'border-blue-200'
        }
      default:
        return {
          bg: 'bg-neutral-50 hover:bg-neutral-100',
          border: 'border-neutral-300',
          text: 'text-neutral-800',
          badge: 'bg-neutral-600 hover:bg-neutral-700 text-white',
          heading: 'text-neutral-800',
          dataLabel: 'text-neutral-700',
          dataBold: 'text-neutral-800',
          divider: 'border-neutral-200'
        }
    }
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-red-500" />
          <h2 className="text-xl font-bold text-neutral-900">Recent Incident Reports</h2>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {formatDistanceToNow(lastUpdated, { addSuffix: true })}
          </Badge>
          <button 
            onClick={refreshData} 
            disabled={isRefreshing}
            className="text-xs text-neutral-600 hover:text-dromic-blue-600 flex items-center gap-1"
          >
            <RefreshCw className={`h-3 w-3 ${isRefreshing ? 'animate-spin' : ''}`} />
            {isRefreshing ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </div>
      <p className="text-sm text-neutral-600 mb-4">
        Latest incidents reported by field officers and updates
      </p>
      
      <div className="space-y-4">
        {incidents.length === 0 ? (
          <Card className="border-neutral-300">
            <CardContent className="p-8 text-center">
              <p className="text-neutral-600">No recent incidents to display</p>
            </CardContent>
          </Card>
        ) : (
          incidents.map((incident) => {
            const colors = getColorScheme(incident.alertLevel)
            const updatedTimeAgo = incident.updatedAt 
              ? formatDistanceToNow(new Date(incident.updatedAt), { addSuffix: true })
              : 'Unknown'
            
            return (
              <Card 
                key={incident.id} 
                className={`${colors.border} ${colors.bg} transition-colors duration-200 cursor-pointer`}
                onClick={() => viewIncidentDetails(incident.id)}
              >
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2">
                      <Badge className={colors.badge}>
                        <AlertTriangle className="h-3 w-3 mr-1" />
                        {incident.alertLevel} ALERT
                      </Badge>
                      <div className={`text-xs ${colors.text} bg-white/60 px-2 py-1 rounded border ${colors.border}`}>
                        Field Officer: {incident.fieldOfficer}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-sm font-medium ${colors.text}`}>
                        {incident.date ? new Date(incident.date).toLocaleDateString() : 'Unknown date'}
                      </div>
                      <div className={`text-xs ${colors.dataLabel}`}>
                        Updated {updatedTimeAgo}
                      </div>
                    </div>
                  </div>
                  <CardTitle className={`text-lg ${colors.heading}`}>
                    {incident.name}
                  </CardTitle>
                  <div className="flex items-center gap-2 mt-2">
                    <MapPin className={`h-4 w-4 ${colors.dataLabel}`} />
                    <span className={`text-sm ${colors.text}`}>{incident.location}</span>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm mb-4">
                    <div className="space-y-1">
                      <div className={`${colors.dataLabel} font-medium`}>Evacuation Centers</div>
                      <div className={`text-2xl font-bold ${colors.dataBold}`}>{incident.stats.evacuationCenters}</div>
                    </div>
                    <div className="space-y-1">
                      <div className={`${colors.dataLabel} font-medium`}>QRT Deployed</div>
                      <div className={`text-2xl font-bold ${colors.dataBold}`}>{incident.stats.qrtDeployed}</div>
                    </div>
                    <div className="space-y-1">
                      <div className={`${colors.dataLabel} font-medium`}>Affected Families</div>
                      <div className={`text-2xl font-bold ${colors.dataBold}`}>{incident.stats.affectedFamilies.toLocaleString()}</div>
                    </div>
                    <div className="space-y-1">
                      <div className={`${colors.dataLabel} font-medium`}>Individuals</div>
                      <div className={`text-2xl font-bold ${colors.dataBold}`}>{incident.stats.affectedIndividuals.toLocaleString()}</div>
                    </div>
                    <div className="space-y-1">
                      <div className={`${colors.dataLabel} font-medium`}>Damaged Houses</div>
                      <div className={`text-2xl font-bold ${colors.dataBold}`}>{incident.stats.damagedHouses.toLocaleString()}</div>
                    </div>
                    <div className="space-y-1">
                      <div className={`${colors.dataLabel} font-medium`}>Partial Damage</div>
                      <div className={`text-2xl font-bold ${colors.dataBold}`}>{incident.stats.partiallyDamaged.toLocaleString()}</div>
                    </div>
                  </div>
                  {incident.summary && (
                    <div className={`border-t ${colors.divider} pt-3`}>
                      <p className={`text-sm ${colors.text}`}>
                        <strong>Latest Update:</strong> {incident.summary}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })
        )}
      </div>
    </div>
  )
}
