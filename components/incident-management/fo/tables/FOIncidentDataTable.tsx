"use client";
import React from 'react'
import IncidentDataTable from '@/components/incident-management/lgu/tables/IncidentDataTable'

type Props = {
  incidents: any[]
  onRefresh: () => void
  showMergeControls?: boolean
}

/**
 * FOIncidentDataTable: Enhanced version of IncidentDataTable for FO users
 * with additional merge status indicators.
 */
export default function FOIncidentDataTable({ incidents, onRefresh, showMergeControls = false }: Props) {
  // Add merge status indicators for display
  const enhancedIncidents = incidents.map(incident => ({
    ...incident,
    // Add visual indicators for merge status
    incident_name: incident.is_merged 
      ? `${incident.incident_name} ${incident.merged_into ? '(Child)' : '(Parent)'}`
      : incident.incident_name
  }))

  return (
    <div className="space-y-4">
      {/* Merge status legend for FO users */}
      {showMergeControls && (
        <div className="flex items-center gap-4 text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <span>Active incidents (can be merged)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            <span>Merged incidents</span>
          </div>
          <div className="text-xs text-gray-500">
            Child incidents show "(Child)" and parent incidents show "(Parent)" in their names
          </div>
        </div>
      )}
      
      <IncidentDataTable 
        incidents={enhancedIncidents} 
        onRefresh={onRefresh}
      />
    </div>
  )
}
