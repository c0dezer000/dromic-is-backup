'use client'

import { 
  Activity,
  AlertTriangle,
  Users,
  Shield,
  RefreshCw,
  User,
  ChevronDown,
  ChevronUp,
  Building,
  ChevronLeft,
  ChevronRight,
  Eye
} from 'lucide-react'
import { useState, useEffect, useCallback } from 'react'
import { IncidentDetailsModal } from './incident-details-modal'

interface UserProfile {
  id?: string;
  name: string;
  jobTitle?: string | null;
  division?: string | null;
  imageUrl?: string | null;
  email?: string | null;
}

interface ActivityDetails {
  type: string;
  category: string;
  targetTable: string | null;
  targetId: string | null;
  targetName: string | null;
  beforeState: Record<string, unknown> | null;
  afterState: Record<string, unknown> | null;
  changeSummary: string | null;
  status: string | null;
  notes: string | null;
}

interface SystemActivity {
  id: string
  message: string
  color: string
  timestamp: Date | string
  user: string
  userRole: string
  userProfile: UserProfile
  activityDetails: ActivityDetails
}

interface Pagination {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  hasNext: boolean;
  hasPrev: boolean;
}

interface ActivityFeedProps {
  initialActivities: SystemActivity[]
  initialPagination?: Pagination
  autoRefreshInterval?: number
  /** ISO string produced on the server to avoid hydration mismatch for time display */
  initialServerTimestamp?: string
}

export function ActivityFeed({ initialActivities, initialPagination, autoRefreshInterval = 60000, initialServerTimestamp }: ActivityFeedProps) {
  const [activities, setActivities] = useState<SystemActivity[]>(initialActivities || [])
  const [pagination, setPagination] = useState<Pagination>(initialPagination || {
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    hasNext: false,
    hasPrev: false
  })
  const [loading, setLoading] = useState(false)
  // Store lastUpdated as an ISO string to keep SSR/CSR consistent
  const [lastUpdated, setLastUpdated] = useState<string>(initialServerTimestamp || '')
  const [expandedActivity, setExpandedActivity] = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [mounted, setMounted] = useState(false)
  
  // Modal state
  const [showIncidentModal, setShowIncidentModal] = useState(false)
  const [selectedIncidentId, setSelectedIncidentId] = useState<string | null>(null)

  // Mark mounted to safely run client-only time calculations
  useEffect(() => {
    setMounted(true)
    // If no server timestamp was provided fallback once on mount
    if (!lastUpdated) {
      setLastUpdated(new Date().toISOString())
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Function to fetch activities for a specific page
  const fetchActivities = useCallback(async (page: number = currentPage) => {
    try {
      setLoading(true)
      const response = await fetch(`/api/activities?page=${page}&limit=5`)
      if (!response.ok) throw new Error('Failed to fetch activities')
      
      const data = await response.json()
      setActivities(data.activities)
      setPagination(data.pagination)
      setLastUpdated(new Date().toISOString())
    } catch (error) {
      console.error('Error fetching activities:', error)
    } finally {
      setLoading(false)
    }
  }, [currentPage])

  // Auto-refresh activities
  useEffect(() => {
    if (autoRefreshInterval <= 0) return

    const intervalId = setInterval(() => fetchActivities(currentPage), autoRefreshInterval)
    return () => clearInterval(intervalId)
  }, [autoRefreshInterval, currentPage, fetchActivities])

  // Manual refresh function - removed the duplicate one that was below
  const handleRefresh = () => {
    fetchActivities(currentPage)
  }

  // Handle page change
  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage)
    fetchActivities(newPage)
  }

  // Handle incident details modal
  const handleViewIncidentDetails = (incidentId: string) => {
    setSelectedIncidentId(incidentId)
    setShowIncidentModal(true)
  }

  const handleCloseIncidentModal = () => {
    setShowIncidentModal(false)
    setSelectedIncidentId(null)
  }

  // Helper function to get activity type and icon based on target table
  const getActivityType = (activity: SystemActivity) => {
    const targetTable = activity.activityDetails.targetTable
    
    switch (targetTable) {
      case 'incident':
      case 'incident_details':
        return { type: 'Incident', color: 'bg-red-100 text-red-800', icon: AlertTriangle }
      case 'assistance_records':
        return { type: 'Assistance', color: 'bg-blue-100 text-blue-800', icon: Users }
      case 'incident_team_deployment':
        return { type: 'QRT Deploy', color: 'bg-green-100 text-green-800', icon: Shield }
      case 'evacuation_center_report':
        return { type: 'Evacuation', color: 'bg-indigo-100 text-indigo-800', icon: Building }
      default:
        return { type: 'Activity', color: 'bg-gray-100 text-gray-800', icon: Activity }
    }
  }

  // Helper function to format relative time
  const formatRelativeTime = (timestamp: Date | string | undefined): string => {
    if (!mounted) return '' // avoid SSR/CSR mismatch
    if (!timestamp) return 'Unknown time'
    
    const now = new Date()
    const diffInMs = now.getTime() - new Date(timestamp).getTime()
    const diffInMinutes = Math.floor(diffInMs / (1000 * 60))
    const diffInHours = Math.floor(diffInMinutes / 60)
    const diffInDays = Math.floor(diffInHours / 24)

    if (diffInMinutes < 1) return 'Just now'
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`
    if (diffInHours < 24) return `${diffInHours}h ago`
    if (diffInDays < 30) return `${diffInDays}d ago`
    
    return new Date(timestamp).toLocaleDateString()
  }

  // Toggle activity details
  const toggleActivityDetails = (activityId: string) => {
    setExpandedActivity(expandedActivity === activityId ? null : activityId)
  }

  // Render detailed information based on activity type
  const renderDetailedInfo = (activity: SystemActivity) => {
    const { afterState, targetTable } = activity.activityDetails
    
    if (!afterState) return null

    switch (targetTable) {
      case 'incident':
        return (
          <div className="mt-2 p-3 bg-red-50 rounded-lg border border-red-200">
            <div className="text-sm font-medium text-red-800 mb-2">Incident Details</div>
            <div className="text-xs text-red-700 space-y-1">
              {afterState.disaster_type ? (
                <div><span className="font-medium">Disaster Type:</span> {String(afterState.disaster_type)}</div>
              ) : null}
              {afterState.category ? (
                <div><span className="font-medium">Category:</span> {String(afterState.category)}</div>
              ) : null}
              {afterState.sub_category ? (
                <div><span className="font-medium">Sub Category:</span> {String(afterState.sub_category)}</div>
              ) : null}
              {afterState.overall_status ? (
                <div><span className="font-medium">Status:</span> {String(afterState.overall_status)}</div>
              ) : null}
              {afterState.incident_type ? (
                <div><span className="font-medium">Type:</span> {String(afterState.incident_type)}</div>
              ) : null}
              {afterState.reported_datetime ? (
                <div><span className="font-medium">Reported:</span> {new Date(String(afterState.reported_datetime)).toLocaleString()}</div>
              ) : null}
              {afterState.summary ? (
                <div><span className="font-medium">Summary:</span> {String(afterState.summary)}</div>
              ) : null}
            </div>
          </div>
        )
      
      case 'assistance_records':
        return (
          <div className="mt-2 p-3 bg-blue-50 rounded-lg border border-blue-200">
            <div className="text-sm font-medium text-blue-800 mb-2">Assistance Details</div>
            <div className="text-xs text-blue-700 space-y-1">
              <div><span className="font-medium">Assistance ID:</span> {String(afterState.assistance_id)}</div>
              {afterState.validated_by ? (
                <div><span className="font-medium">Status:</span> Validated</div>
              ) : null}
              {afterState.validated_at ? (
                <div><span className="font-medium">Validated At:</span> {new Date(String(afterState.validated_at)).toLocaleString()}</div>
              ) : null}
              {afterState.validation_comments ? (
                <div><span className="font-medium">Comments:</span> {String(afterState.validation_comments)}</div>
              ) : null}
            </div>
          </div>
        )
      
      case 'incident_team_deployment':
        return (
          <div className="mt-2 p-3 bg-green-50 rounded-lg border border-green-200">
            <div className="text-sm font-medium text-green-800 mb-2">QRT Deployment Details</div>
            <div className="text-xs text-green-700 space-y-1">
              {afterState.deployment_type ? (
                <div><span className="font-medium">Type:</span> {String(afterState.deployment_type)}</div>
              ) : null}
              {afterState.deployment_area ? (
                <div><span className="font-medium">Area:</span> {String(afterState.deployment_area)}</div>
              ) : null}
              {afterState.deployment_status ? (
                <div><span className="font-medium">Status:</span> {String(afterState.deployment_status)}</div>
              ) : null}
              {afterState.priority ? (
                <div><span className="font-medium">Priority:</span> {String(afterState.priority)}</div>
              ) : null}
              {afterState.special_order_number ? (
                <div><span className="font-medium">Special Order:</span> {String(afterState.special_order_number)}</div>
              ) : null}
              {afterState.mission_description ? (
                <div><span className="font-medium">Mission:</span> {String(afterState.mission_description)}</div>
              ) : null}
              {afterState.estimated_arrival ? (
                <div><span className="font-medium">ETA:</span> {new Date(String(afterState.estimated_arrival)).toLocaleString()}</div>
              ) : null}
            </div>
          </div>
        )
      
      case 'evacuation_center_report':
        return (
          <div className="mt-2 p-3 bg-indigo-50 rounded-lg border border-indigo-200">
            <div className="text-sm font-medium text-indigo-800 mb-2">Evacuation Center Details</div>
            <div className="text-xs text-indigo-700 space-y-1">
              {afterState.center_name ? (
                <div><span className="font-medium">Center:</span> {String(afterState.center_name)}</div>
              ) : null}
              {afterState.address ? (
                <div><span className="font-medium">Address:</span> {String(afterState.address)}</div>
              ) : null}
              {afterState.families_inside_now !== undefined ? (
                <div><span className="font-medium">Families Inside:</span> {String(afterState.families_inside_now)}</div>
              ) : null}
              {afterState.persons_inside_now !== undefined ? (
                <div><span className="font-medium">Persons Inside:</span> {String(afterState.persons_inside_now)}</div>
              ) : null}
              {afterState.families_outside_now !== undefined ? (
                <div><span className="font-medium">Families Outside:</span> {String(afterState.families_outside_now)}</div>
              ) : null}
              {afterState.persons_outside_now !== undefined ? (
                <div><span className="font-medium">Persons Outside:</span> {String(afterState.persons_outside_now)}</div>
              ) : null}
              {afterState.capacity ? (
                <div><span className="font-medium">Capacity:</span> {String(afterState.capacity)}</div>
              ) : null}
              {afterState.evacuation_center_status ? (
                <div><span className="font-medium">Status:</span> {String(afterState.evacuation_center_status)}</div>
              ) : null}
            </div>
          </div>
        )
      
      default:
        return (
          <div className="mt-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
            <div className="text-sm font-medium text-gray-800 mb-2">Activity Details</div>
            <div className="text-xs text-gray-700 space-y-1">
              {Object.entries(afterState as Record<string, unknown>)
                .filter(([key]) => !['id', 'created_at', 'updated_at'].includes(key))
                .slice(0, 5)
                .map(([key, value]) => (
                  <div key={key}>
                    <span className="font-medium capitalize">{key.replace(/_/g, ' ')}:</span> {String(value)}
                  </div>
                ))}
            </div>
          </div>
        )
    }
  }

  // Render state changes
  const renderStateChanges = (activity: SystemActivity) => {
    const { changeSummary } = activity.activityDetails
    
    if (activity.activityDetails.type === 'CREATE') {
      return renderDetailedInfo(activity)
    }

    if (changeSummary && changeSummary !== 'Record updated') {
      return (
        <div className="mt-3 p-3 bg-amber-50 rounded-lg border border-amber-200">
          <div className="text-sm font-medium text-amber-800 mb-2">Changes Made</div>
          <div className="text-xs text-amber-700">
            {changeSummary}
          </div>
        </div>
      )
    }

    return null
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg">
      {/* Simple Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gray-100 rounded">
            <Activity className="w-5 h-5 text-gray-700" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">System Activity Feed</h3>
            <p className="text-sm text-gray-600">Live updates on incidents, assistance, QRT & evacuation</p>
          </div>
        </div>
        <button 
          className="p-2 hover:bg-gray-100 rounded transition-colors"
          onClick={handleRefresh}
          disabled={loading}
        >
          <RefreshCw className={`w-4 h-4 text-gray-600 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Activity List */}
      <div className="p-4">
        {activities.length === 0 ? (
          <div className="text-center py-8">
            <Activity className="w-8 h-8 text-gray-300 mx-auto mb-3" />
            <h4 className="font-medium text-gray-900 mb-1">No Activity Yet</h4>
            <p className="text-sm text-gray-500">System activity will appear here as incidents, assistance, QRT deployments, and evacuations are created or updated</p>
          </div>
        ) : (
          <div className="space-y-3">
            {activities.slice(0, 10).map((activity: SystemActivity, index: number) => {
              const activityInfo = getActivityType(activity)
              const IconComponent = activityInfo.icon
              const isExpanded = expandedActivity === activity.id
              
              return (
                <div key={activity.id || index} className="border border-gray-200 rounded p-3 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start gap-3">
                    {/* Activity Icon */}
                    <div className="flex-shrink-0 p-2 bg-gray-100 rounded">
                      <IconComponent className="w-4 h-4 text-gray-700" />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <p className="font-medium text-gray-900 text-sm">
                          {activity.message || 'No activity description'}
                        </p>
                        <span className="text-xs text-gray-500 whitespace-nowrap">
                          {formatRelativeTime(activity.timestamp)}
                        </span>
                      </div>
                      
                      {/* User Info */}
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center">
                          <User className="w-3 h-3 text-gray-600" />
                        </div>
                        <span className="text-sm text-gray-700 font-medium">
                          {activity.userProfile.name}
                        </span>
                        <span className="px-2 py-0.5 bg-gray-100 rounded-full text-xs text-gray-600">
                          {activity.userRole}
                        </span>
                      </div>
                      
                      {/* Changes Summary */}
                      {activity.activityDetails.changeSummary && (
                        <div className="text-xs text-gray-600 bg-gray-50 rounded p-2 mt-2">
                          {activity.activityDetails.changeSummary}
                        </div>
                      )}
                      
                      {/* Toggle Details */}
                      {(activity.activityDetails.beforeState || activity.activityDetails.afterState) && (
                        <div className="mt-2 flex items-center gap-2">
                          <button
                            onClick={() => toggleActivityDetails(activity.id)}
                            className="text-xs text-gray-500 hover:text-gray-700 flex items-center gap-1"
                          >
                            <span>{isExpanded ? 'Hide' : 'Show'} Details</span>
                            {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                          </button>
                          
                          {/* View Incident Details Button - Only for incidents */}
                          {activity.activityDetails.targetTable === 'incident' && activity.activityDetails.targetId && (
                            <button
                              onClick={() => handleViewIncidentDetails(activity.activityDetails.targetId!)}
                              className="text-xs bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-700 flex items-center gap-1"
                            >
                              <Eye className="w-3 h-3" />
                              View Full Details
                            </button>
                          )}
                        </div>
                      )}
                      
                      {/* Expanded Details */}
                      {isExpanded && (
                        <div className="mt-3 pt-3 border-t border-gray-100">
                          {renderStateChanges(activity)}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Pagination Controls */}
      {pagination.totalPages > 1 && (
        <div className="px-4 py-3 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">
                Page {pagination.currentPage} of {pagination.totalPages}
              </span>
              <span className="text-xs text-gray-400">
                ({pagination.totalItems} total items)
              </span>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => handlePageChange(pagination.currentPage - 1)}
                disabled={!pagination.hasPrev || loading}
                className="p-2 rounded border border-gray-300 text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              
              <div className="flex gap-1">
                {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                  const pageNum = i + Math.max(1, Math.min(
                    pagination.currentPage - 2,
                    pagination.totalPages - 4
                  ));
                  if (pageNum > pagination.totalPages) return null;
                  
                  return (
                    <button
                      key={`page-${pageNum}`}
                      onClick={() => handlePageChange(pageNum)}
                      disabled={loading}
                      className={`px-3 py-1 text-sm rounded transition-colors ${
                        pageNum === pagination.currentPage
                          ? 'bg-blue-600 text-white'
                          : 'border border-gray-300 text-gray-600 hover:bg-gray-100'
                      } disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>
              
              <button
                onClick={() => handlePageChange(pagination.currentPage + 1)}
                disabled={!pagination.hasNext || loading}
                className="p-2 rounded border border-gray-300 text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Footer */}
      <div className="px-4 py-3 border-t border-gray-200 bg-gray-50 text-xs text-center text-gray-500" suppressHydrationWarning>
        Last updated: {lastUpdated ? new Date(lastUpdated).toLocaleTimeString(undefined, { hour12: true }) : '—'}
      </div>

      {/* Incident Details Modal */}
      {showIncidentModal && selectedIncidentId && (
        <IncidentDetailsModal
          incidentId={selectedIncidentId}
          isOpen={showIncidentModal}
          onClose={handleCloseIncidentModal}
        />
      )}
    </div>
  )
}
