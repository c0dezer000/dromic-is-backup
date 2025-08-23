"use client";

import React from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface IncidentListTabProps {
  incidents: any[];
  selectedIncidents: string[];
  onIncidentSelection: (incidentId: string, selected: boolean) => void;
  onMergeClick: () => void;
  onRefresh: () => void;
  loading: boolean;
}

export default function IncidentListTab({
  incidents,
  selectedIncidents,
  onIncidentSelection,
  onMergeClick,
  onRefresh,
  loading,
  onBack
}: IncidentListTabProps & { onBack: () => void }) {
  // Get available incidents for merging (non-merged incidents)
  const mergableIncidents = incidents.filter(inc => !inc.is_merged);
  
  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  const getStatusBadge = (incident: any) => {
    if (incident.is_merged) {
      return <Badge variant="secondary">Merged</Badge>;
    }
    return <Badge variant="default">Active</Badge>;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading incidents...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Select Incidents to Merge</h2>
          <p className="text-gray-600 mt-1">
            Choose 2 or more active incidents to merge into a single parent incident.
            {selectedIncidents.length > 0 && (
              <span className="font-medium text-blue-600 ml-2">
                {selectedIncidents.length} incident{selectedIncidents.length !== 1 ? 's' : ''} selected
              </span>
            )}
          </p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline"
            onClick={onRefresh}
            disabled={loading}
          >
            Refresh
          </Button>
          <Button 
            onClick={onMergeClick}
            disabled={selectedIncidents.length < 2}
            className="flex items-center gap-2"
          >
            <span>⚡</span>
            Merge {selectedIncidents.length > 0 ? `${selectedIncidents.length} ` : ''}Incidents
          </Button>
          <Button
            variant="outline"
            onClick={onBack}
            className="ml-2"
          >
            ← Back
          </Button>
        </div>
      </div>

      {mergableIncidents.length === 0 ? (
        <Card>
          <CardContent className="flex items-center gap-3 p-6">
            <span className="text-yellow-600 text-xl">⚠️</span>
            <div>
              <p className="font-medium text-gray-900">No mergeable incidents available</p>
              <p className="text-gray-600">Only active (non-merged) incidents can be merged together.</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          <div className="text-sm text-gray-600 mb-4">
            Showing {mergableIncidents.length} mergeable incident{mergableIncidents.length !== 1 ? 's' : ''}
          </div>
          
          {mergableIncidents.map((incident) => (
            <Card key={incident.id} className={`transition-all duration-200 ${
              selectedIncidents.includes(incident.id) 
                ? 'ring-2 ring-blue-500 border-blue-200 bg-blue-50' 
                : 'hover:shadow-md'
            }`}>
              <CardContent className="p-6">
                <div className="flex items-start space-x-4">
                  <Checkbox
                    id={incident.id}
                    checked={selectedIncidents.includes(incident.id)}
                    onCheckedChange={(checked) => 
                      onIncidentSelection(incident.id, checked as boolean)
                    }
                    className="mt-1"
                  />
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-semibold text-lg text-gray-900">
                          {incident.incident_name}
                        </h3>
                        <div className="flex items-center gap-2 mt-1">
                          {getStatusBadge(incident)}
                          <span className="text-sm text-gray-500">
                            ID: {incident.id}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                      <div>
                        <span className="font-medium text-gray-700">Disaster Type:</span>
                        <span className="ml-2 text-gray-600">{incident.disaster_type || 'N/A'}</span>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Category:</span>
                        <span className="ml-2 text-gray-600">{incident.category || 'N/A'}</span>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Date Created:</span>
                        <span className="ml-2 text-gray-600">{formatDate(incident.date_created)}</span>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Created By:</span>
                        <span className="ml-2 text-gray-600">
                          {incident.created_by_name} ({incident.created_by_office})
                        </span>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Location:</span>
                        <span className="ml-2 text-gray-600">
                          {typeof incident.municipality === 'string' 
                            ? incident.municipality 
                            : incident.municipality?.name || 'N/A'}, {' '}
                          {typeof incident.region === 'string' 
                            ? incident.region 
                            : incident.region?.name || 'N/A'}
                        </span>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Affected:</span>
                        <span className="ml-2 text-gray-600">
                          {incident.total_affected_families || 0} families, {' '}
                          {incident.total_affected_individuals || 0} individuals
                        </span>
                      </div>
                    </div>
                    
                    {incident.summary && (
                      <div className="mt-3 pt-3 border-t border-gray-200">
                        <span className="font-medium text-gray-700 text-sm">Summary:</span>
                        <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                          {incident.summary}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {selectedIncidents.length > 0 && (
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-blue-700 font-medium">
                  {selectedIncidents.length} incident{selectedIncidents.length !== 1 ? 's' : ''} selected for merging
                </span>
              </div>
              <Button 
                onClick={onMergeClick}
                disabled={selectedIncidents.length < 2}
                size="sm"
                className="flex items-center gap-2"
              >
                <span>⚡</span>
                Continue to Merge Form
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
