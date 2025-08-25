'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { X, AlertTriangle, Info, Clock, MapPin, Users, Home, Shield, ChevronDown, ChevronUp, ChevronLeft, ChevronRight } from 'lucide-react'

interface Profile {
  firstname: string | null
  lastname: string | null
  job_title: string | null
  division: string | null
}

interface IncidentDetail {
  id: string
  region: string | null
  province: string | null
  city_municipality: string | null
  barangay: string | null
  latitude: string | null
  longitude: string | null
  affected_families: number | null
  affected_individuals: number | null
  families_4ps: number | null
}

interface DamageAssessment {
  id: string
  partially_damaged: number | null
  totally_damaged: number | null
}

interface IncidentData {
  id: string
  incident_name: string | null
  disaster_type: string | null
  category: string | null
  sub_category: string | null
  report_type: string | null
  overall_status: string | null
  summary: string | null
  reported_datetime: string | null
  created_at: string
  updated_at: string
  incident_details: IncidentDetail[] | null
  incident_damaged_houses_assessment: DamageAssessment[] | null
  account_incident_created_byToaccount: {
    profile: Profile | null
  } | null
}

interface IncidentDetailsModalProps {
  isOpen: boolean
  onClose: () => void
  incidentId: string | null
}

type TabType = 'basic' | 'timeline' | 'location' | 'population' | 'damage' | 'creator'

export function IncidentDetailsModal({ isOpen, onClose, incidentId }: IncidentDetailsModalProps) {
  const [incident, setIncident] = useState<IncidentData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<TabType>('basic')
  
  // Pagination and collapse states
  const [locationPage, setLocationPage] = useState(1)
  const [populationPage, setPopulationPage] = useState(1)
  const [damagePage, setDamagePage] = useState(1)
  const [showSummary, setShowSummary] = useState(true)
  const [expandedAreas, setExpandedAreas] = useState<Record<string, boolean>>({})
  const [expandedLocations, setExpandedLocations] = useState<Record<string, boolean>>({})
  const [expandedDamage, setExpandedDamage] = useState<Record<string, boolean>>({})
  
  const ITEMS_PER_PAGE = 3

  const fetchIncidentDetails = useCallback(async (id: string) => {
    if (!id) return
    
    setLoading(true)
    setError(null)
    
    try {
      const response = await fetch(`/api/incidents/${id}`)
      
      if (!response.ok) {
        throw new Error(`Failed to fetch incident details: ${response.statusText}`)
      }
      
      const data = await response.json()
      setIncident(data)
    } catch (error) {
      console.error('Error fetching incident details:', error)
      setError(error instanceof Error ? error.message : 'Failed to load incident details')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (isOpen && incidentId) {
      fetchIncidentDetails(incidentId)
      setActiveTab('basic') // Reset to basic tab when modal opens
      // Reset pagination and collapse states
      setLocationPage(1)
      setPopulationPage(1)
      setDamagePage(1)
      setShowSummary(true)
      setExpandedAreas({})
      setExpandedLocations({})
      setExpandedDamage({})
    }
  }, [isOpen, incidentId, fetchIncidentDetails])

  // Reset pagination when tab changes
  useEffect(() => {
    setLocationPage(1)
    setPopulationPage(1)
    setDamagePage(1)
    // Reset expand states when changing tabs
    setExpandedAreas({})
    setExpandedLocations({})
    setExpandedDamage({})
  }, [activeTab])

  // Close modal with escape key
  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    
    if (isOpen) {
      window.addEventListener('keydown', handleEsc)
    }
    
    return () => {
      window.removeEventListener('keydown', handleEsc)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Not specified'
    try {
      return new Date(dateString).toLocaleString()
    } catch {
      return 'Invalid date'
    }
  }

  const getStatusColor = (status: string | null) => {
    switch (status?.toLowerCase()) {
      case 'active':
        return 'bg-red-100 text-red-800 border-red-200'
      case 'monitoring':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'closed':
        return 'bg-green-100 text-green-800 border-green-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  // Helper functions for pagination and collapsing
  const toggleAreaExpansion = (id: string) => {
    setExpandedAreas(prev => ({ ...prev, [id]: !prev[id] }))
  }

  const toggleLocationExpansion = (id: string) => {
    setExpandedLocations(prev => ({ ...prev, [id]: !prev[id] }))
  }

  const toggleDamageExpansion = (id: string) => {
    setExpandedDamage(prev => ({ ...prev, [id]: !prev[id] }))
  }

  const getPaginatedItems = <T,>(items: T[], page: number): T[] => {
    const startIndex = (page - 1) * ITEMS_PER_PAGE
    return items.slice(startIndex, startIndex + ITEMS_PER_PAGE)
  }

  const getTotalPages = (totalItems: number): number => {
    return Math.ceil(totalItems / ITEMS_PER_PAGE)
  }

  const PaginationControls = ({ 
    currentPage, 
    totalPages, 
    onPageChange 
  }: { 
    currentPage: number
    totalPages: number
    onPageChange: (page: number) => void
  }) => {
    if (totalPages <= 1) return null

    return (
      <div className="flex items-center justify-center gap-2 mt-4">
        <button
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage === 1}
          className="p-2 rounded border border-gray-200 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span className="text-sm text-gray-600 px-3">
          Page {currentPage} of {totalPages}
        </span>
        <button
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage === totalPages}
          className="p-2 rounded border border-gray-200 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    )
  }

  // Render tab content function
  const renderTabContent = () => {
    if (!incident) return null

    switch (activeTab) {
      case 'basic':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">Incident Name</label>
                <p className="text-gray-700 bg-gray-50 p-3 rounded border">{incident.incident_name || 'Not specified'}</p>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">Status</label>
                <span className={`inline-block px-3 py-1 rounded text-sm font-medium ${getStatusColor(incident.overall_status)}`}>
                  {incident.overall_status || 'Unknown'}
                </span>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">Disaster Type</label>
                <p className="text-gray-700 bg-gray-50 p-3 rounded border">{incident.disaster_type || 'Not specified'}</p>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">Category</label>
                <p className="text-gray-700 bg-gray-50 p-3 rounded border">{incident.category || 'Not specified'}</p>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">Sub Category</label>
                <p className="text-gray-700 bg-gray-50 p-3 rounded border">{incident.sub_category || 'Not specified'}</p>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">Report Type</label>
                <p className="text-gray-700 bg-gray-50 p-3 rounded border">{incident.report_type || 'Not specified'}</p>
              </div>
            </div>
            
            {incident.summary && (
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">Summary</label>
                <p className="text-gray-700 bg-gray-50 p-4 rounded border leading-relaxed">{incident.summary}</p>
              </div>
            )}
          </div>
        )

      case 'timeline':
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">Reported Date/Time</label>
              <p className="text-gray-700 bg-gray-50 p-3 rounded border">{formatDate(incident.reported_datetime)}</p>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">Created</label>
              <p className="text-gray-700 bg-gray-50 p-3 rounded border">{formatDate(incident.created_at)}</p>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">Last Updated</label>
              <p className="text-gray-700 bg-gray-50 p-3 rounded border">{formatDate(incident.updated_at)}</p>
            </div>
          </div>
        )

      case 'location':
        if (!incident.incident_details || incident.incident_details.length === 0) {
          return (
            <div className="text-center py-12">
              <MapPin className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No location details available</p>
            </div>
          )
        }

        const totalLocationPages = getTotalPages(incident.incident_details.length)
        const paginatedLocations = getPaginatedItems(incident.incident_details, locationPage)

        return (
          <div className="space-y-4">
            {/* Location Summary (always visible) */}
            <div className="bg-white border border-black/20 rounded">
              <div className="p-4">
                <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                  <span>Total Locations: {incident.incident_details.length}</span>
                </div>
                <div className="text-xs text-gray-500">
                  Barangays, municipalities and affected areas in this incident
                </div>
              </div>
            </div>

            {/* Paginated Location Cards */}
            {paginatedLocations.map((detail, index) => {
              const isExpanded = expandedLocations[detail.id] || false;
              
              return (
                <div key={detail.id} className="bg-white border border-black/20 rounded">
                  {/* Location Header - Always Visible */}
                  <div 
                    className="p-4 cursor-pointer hover:bg-gray-50 transition-colors duration-200"
                    onClick={() => toggleLocationExpansion(detail.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <div className="font-medium text-black">
                            {detail.barangay || `Location ${((locationPage - 1) * ITEMS_PER_PAGE) + index + 1}`}
                          </div>
                          <div className="text-sm text-gray-600">
                            • {detail.city_municipality || 'Unknown Municipality'}
                          </div>
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {detail.province || 'Unknown Province'} • {detail.region || 'Unknown Region'}
                        </div>
                      </div>
                      <div className="flex-shrink-0 ml-4">
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4 text-gray-400" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-gray-400" />
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Location Details - Collapsible */}
                  {isExpanded && (
                    <div className="px-4 pb-4 border-t border-gray-100">
                      <div className="pt-3 space-y-3">
                        {/* Coordinates */}
                        {(detail.latitude || detail.longitude) && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <div className="text-xs font-medium text-gray-700 uppercase tracking-wide mb-1">
                                Coordinates
                              </div>
                              <div className="text-sm text-gray-900">
                                {detail.latitude}, {detail.longitude}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Location Details Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <div className="text-xs font-medium text-gray-700 uppercase tracking-wide mb-1">
                              Municipality
                            </div>
                            <div className="text-sm text-gray-900">
                              {detail.city_municipality || 'Not specified'}
                            </div>
                          </div>
                          <div>
                            <div className="text-xs font-medium text-gray-700 uppercase tracking-wide mb-1">
                              Province
                            </div>
                            <div className="text-sm text-gray-900">
                              {detail.province || 'Not specified'}
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <div className="text-xs font-medium text-gray-700 uppercase tracking-wide mb-1">
                              Region
                            </div>
                            <div className="text-sm text-gray-900">
                              {detail.region || 'Not specified'}
                            </div>
                          </div>
                          <div>
                            <div className="text-xs font-medium text-gray-700 uppercase tracking-wide mb-1">
                              Barangay
                            </div>
                            <div className="text-sm text-gray-900">
                              {detail.barangay || 'Not specified'}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Pagination Controls for Location */}
            <PaginationControls
              currentPage={locationPage}
              totalPages={totalLocationPages}
              onPageChange={setLocationPage}
            />
          </div>
        )

      case 'population':
        if (!incident.incident_details || incident.incident_details.length === 0) {
          return (
            <div className="text-center py-12">
              <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No population data available</p>
            </div>
          )
        }

        const totalPopulationPages = getTotalPages(incident.incident_details.length)
        const paginatedPopulation = getPaginatedItems(incident.incident_details, populationPage)

        return (
          <div className="space-y-6">
            {/* Collapsible Summary Statistics */}
            <div className="border border-gray-200 rounded">
              <button
                onClick={() => setShowSummary(!showSummary)}
                className="w-full p-4 sm:p-6 flex items-center justify-between hover:bg-gray-50 transition-colors"
              >
                <h4 className="font-bold text-gray-900">Overall Impact Summary</h4>
                {showSummary ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
              </button>
              {showSummary && (
                <div className="border-t border-gray-200 p-4 sm:p-6">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="text-center">
                      <div className="text-xl sm:text-2xl font-bold text-gray-900">
                        {incident.incident_details.reduce((sum, detail) => sum + (detail.affected_families || 0), 0).toLocaleString()}
                      </div>
                      <div className="text-xs sm:text-sm text-gray-600 mt-1">Affected Families</div>
                    </div>
                    <div className="text-center">
                      <div className="text-xl sm:text-2xl font-bold text-gray-900">
                        {incident.incident_details.reduce((sum, detail) => sum + (detail.affected_individuals || 0), 0).toLocaleString()}
                      </div>
                      <div className="text-xs sm:text-sm text-gray-600 mt-1">Affected Individuals</div>
                    </div>
                    <div className="text-center">
                      <div className="text-xl sm:text-2xl font-bold text-gray-900">
                        {incident.incident_details.reduce((sum, detail) => sum + (detail.families_4ps || 0), 0).toLocaleString()}
                      </div>
                      <div className="text-xs sm:text-sm text-gray-600 mt-1">4Ps Families</div>
                    </div>
                    <div className="text-center">
                      <div className="text-xl sm:text-2xl font-bold text-gray-900">
                        {new Set(incident.incident_details.map(detail => detail.barangay).filter(Boolean)).size}
                      </div>
                      <div className="text-xs sm:text-sm text-gray-600 mt-1">Affected Barangays</div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Detailed breakdown with pagination */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-gray-900">Breakdown by Area ({incident.incident_details.length} total)</h4>
                {incident.incident_details.length > ITEMS_PER_PAGE && (
                  <div className="text-sm text-gray-600">
                    Showing {((populationPage - 1) * ITEMS_PER_PAGE) + 1}-{Math.min(populationPage * ITEMS_PER_PAGE, incident.incident_details.length)} of {incident.incident_details.length}
                  </div>
                )}
              </div>

              {paginatedPopulation.map((detail, index) => {
                const isExpanded = expandedAreas[detail.id]
                return (
                  <div key={detail.id} className="border border-gray-200 rounded">
                    <button
                      onClick={() => toggleAreaExpansion(detail.id)}
                      className="w-full p-4 sm:p-6 flex items-center justify-between hover:bg-gray-50 transition-colors"
                    >
                      <h5 className="font-semibold text-gray-900 text-left">
                        Area {((populationPage - 1) * ITEMS_PER_PAGE) + index + 1}: {detail.barangay ? `${detail.barangay}, ${detail.city_municipality || 'Unknown City'}` : `Area ${index + 1}`}
                        <span className="text-sm font-normal text-gray-600 ml-2">
                          ({(detail.affected_families || 0).toLocaleString()} families, {(detail.affected_individuals || 0).toLocaleString()} individuals)
                        </span>
                      </h5>
                      {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </button>
                    {isExpanded && (
                      <div className="border-t border-gray-200 p-4 sm:p-6">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div>
                            <label className="block text-sm font-semibold text-gray-900 mb-2">Affected Families</label>
                            <p className="text-gray-700 bg-gray-50 p-3 rounded border text-lg font-medium">{detail.affected_families?.toLocaleString() || '0'}</p>
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-gray-900 mb-2">Affected Individuals</label>
                            <p className="text-gray-700 bg-gray-50 p-3 rounded border text-lg font-medium">{detail.affected_individuals?.toLocaleString() || '0'}</p>
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-gray-900 mb-2">4Ps Families</label>
                            <p className="text-gray-700 bg-gray-50 p-3 rounded border text-lg font-medium">{detail.families_4ps?.toLocaleString() || '0'}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}

              <PaginationControls
                currentPage={populationPage}
                totalPages={totalPopulationPages}
                onPageChange={setPopulationPage}
              />
            </div>
          </div>
        )

      case 'damage':
        if (!incident.incident_damaged_houses_assessment || incident.incident_damaged_houses_assessment.length === 0) {
          return (
            <div className="text-center py-12">
              <Home className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No damage assessment data available</p>
            </div>
          )
        }

        const totalDamagePages = getTotalPages(incident.incident_damaged_houses_assessment.length)
        const paginatedDamage = getPaginatedItems(incident.incident_damaged_houses_assessment, damagePage)

        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-gray-900">Damage Assessment ({incident.incident_damaged_houses_assessment.length} total)</h4>
              {incident.incident_damaged_houses_assessment.length > ITEMS_PER_PAGE && (
                <div className="text-sm text-gray-600">
                  Showing {((damagePage - 1) * ITEMS_PER_PAGE) + 1}-{Math.min(damagePage * ITEMS_PER_PAGE, incident.incident_damaged_houses_assessment.length)} of {incident.incident_damaged_houses_assessment.length}
                </div>
              )}
            </div>

            {paginatedDamage.map((assessment, index) => {
              const isExpanded = expandedDamage[assessment.id]
              const totalDamaged = (assessment.partially_damaged || 0) + (assessment.totally_damaged || 0)
              
              return (
                <div key={assessment.id} className="border border-gray-200 rounded">
                  <button
                    onClick={() => toggleDamageExpansion(assessment.id)}
                    className="w-full p-4 sm:p-6 flex items-center justify-between hover:bg-gray-50 transition-colors"
                  >
                    <h5 className="font-semibold text-gray-900 text-left">
                      Assessment {((damagePage - 1) * ITEMS_PER_PAGE) + index + 1}
                      <span className="text-sm font-normal text-gray-600 ml-2">
                        ({totalDamaged.toLocaleString()} total houses damaged)
                      </span>
                    </h5>
                    {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </button>
                  {isExpanded && (
                    <div className="border-t border-gray-200 p-4 sm:p-6">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-semibold text-gray-900 mb-2">Partially Damaged Houses</label>
                          <p className="text-gray-700 bg-gray-50 p-3 rounded border text-lg font-medium">{assessment.partially_damaged?.toLocaleString() || '0'}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-gray-900 mb-2">Totally Damaged Houses</label>
                          <p className="text-gray-700 bg-gray-50 p-3 rounded border text-lg font-medium">{assessment.totally_damaged?.toLocaleString() || '0'}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}

            <PaginationControls
              currentPage={damagePage}
              totalPages={totalDamagePages}
              onPageChange={setDamagePage}
            />
          </div>
        )

      case 'creator':
        if (!incident.account_incident_created_byToaccount?.profile) {
          return (
            <div className="text-center py-12">
              <Shield className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No creator information available</p>
            </div>
          )
        }
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">Name</label>
              <p className="text-gray-700 bg-gray-50 p-3 rounded border">
                {`${incident.account_incident_created_byToaccount.profile.firstname || ''} ${incident.account_incident_created_byToaccount.profile.lastname || ''}`.trim() || 'Not specified'}
              </p>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">Job Title</label>
              <p className="text-gray-700 bg-gray-50 p-3 rounded border">{incident.account_incident_created_byToaccount.profile.job_title || 'Not specified'}</p>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">Division</label>
              <p className="text-gray-700 bg-gray-50 p-3 rounded border">{incident.account_incident_created_byToaccount.profile.division || 'Not specified'}</p>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="fixed inset-0 bg-grey bg-opacity-60 flex items-center justify-center z-50 p-2 sm:p-4">
      <div className="bg-white rounded-none sm:rounded-lg shadow-2xl w-full sm:max-w-6xl max-h-[95vh] sm:max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-gray-200 bg-white">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gray-100 rounded">
              <AlertTriangle className="w-5 h-5 sm:w-6 sm:h-6 text-gray-800" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-gray-900">Incident Details</h2>
              <p className="text-xs sm:text-sm text-gray-600 hidden sm:block">Comprehensive incident information</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded transition-colors"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* Content with sticky header/footer */}
        <div className="flex flex-col max-h-[calc(95vh-120px)] sm:max-h-[calc(90vh-120px)]">
          {loading ? (
            <div className="flex items-center justify-center py-16 flex-1">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-800"></div>
              <span className="ml-3 text-gray-600 text-sm sm:text-base">Loading incident details...</span>
            </div>
          ) : error ? (
            <div className="p-6 text-center flex-1 flex items-center justify-center">
              <div>
                <div className="text-gray-800 text-lg font-semibold mb-2">Error Loading Data</div>
                <p className="text-gray-600">{error}</p>
              </div>
            </div>
          ) : incident ? (
            <>
              {/* Tab Navigation - Sticky Header */}
              <div className="sticky top-0 z-10 border-b border-gray-200 bg-gray-50">
                <nav className="flex overflow-x-auto scrollbar-hide px-3 sm:px-6" aria-label="Tabs">
                  {[
                    { id: 'basic', name: 'Basic', fullName: 'Basic Info', icon: Info },
                    { id: 'timeline', name: 'Timeline', fullName: 'Timeline', icon: Clock },
                    { id: 'location', name: 'Location', fullName: 'Location', icon: MapPin },
                    { id: 'population', name: 'Population', fullName: 'Affected Population', icon: Users },
                    { id: 'damage', name: 'Damage', fullName: 'Damage Assessment', icon: Home },
                    { id: 'creator', name: 'Creator', fullName: 'Creator Info', icon: Shield },
                  ].map((tab) => {
                    const IconComponent = tab.icon
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as TabType)}
                        className={`${
                          activeTab === tab.id
                            ? 'border-gray-900 text-gray-900 bg-white'
                            : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
                        } whitespace-nowrap py-3 px-2 sm:px-4 border-b-2 font-medium text-xs sm:text-sm flex items-center gap-1 sm:gap-2 min-w-0 flex-shrink-0`}
                      >
                        <IconComponent className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                        <span className="hidden sm:inline">{tab.fullName}</span>
                        <span className="sm:hidden">{tab.name}</span>
                      </button>
                    )
                  })}
                </nav>
              </div>

              {/* Scrollable Tab Content */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6">
                {renderTabContent()}
              </div>

              {/* Sticky Footer */}
              <div className="sticky bottom-0 border-t border-gray-200 px-4 py-3 sm:px-6 sm:py-4 bg-gray-50">
                <div className="flex justify-end">
                  <button
                    onClick={onClose}
                    className="px-4 py-2 bg-gray-900 text-white rounded hover:bg-gray-800 transition-colors text-sm font-medium"
                  >
                    Close
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="p-6 text-center flex-1 flex items-center justify-center">
              <p className="text-gray-600">No incident data found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
