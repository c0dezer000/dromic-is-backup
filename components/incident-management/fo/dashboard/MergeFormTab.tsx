"use client";

import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface MergeFormData {
  incident_name: string;
  disaster_type: string;
  category: string;
  subcategory: string;
  summary: string;
  mergeNotes: string;
}

interface MergeFormTabProps {
  incidents: any[];
  selectedIncidents: string[];
  mergeForm: MergeFormData;
  setMergeForm: React.Dispatch<React.SetStateAction<MergeFormData>>;
  onSubmit: () => void;
  onBack: () => void;
  merging: boolean;
}

export default function MergeFormTab({
  incidents,
  selectedIncidents,
  mergeForm,
  setMergeForm,
  onSubmit,
  onBack,
  merging
}: MergeFormTabProps) {
  const selectedIncidentData = incidents.filter(inc => selectedIncidents.includes(inc.id));
  
  const totalFamilies = selectedIncidentData.reduce((sum, inc) => sum + (inc.total_affected_families || 0), 0);
  const totalIndividuals = selectedIncidentData.reduce((sum, inc) => sum + (inc.total_affected_individuals || 0), 0);

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Merge Incident Form</h2>
          <p className="text-gray-600 mt-1">
            Create a parent incident by merging {selectedIncidents.length} selected incidents.
          </p>
        </div>
        <Button 
          variant="outline"
          onClick={onBack}
          disabled={merging}
        >
          ← Back to List
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Selected Incidents Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span>📋</span>
              Selected Incidents ({selectedIncidents.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
              <div>
                <span className="text-sm font-medium text-gray-700">Total Affected Families:</span>
                <div className="text-lg font-bold text-blue-600">{totalFamilies}</div>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-700">Total Affected Individuals:</span>
                <div className="text-lg font-bold text-blue-600">{totalIndividuals}</div>
              </div>
            </div>
            
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {selectedIncidentData.map((incident, index) => (
                <div key={incident.id} className="p-3 border rounded-lg bg-white">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h4 className="font-medium text-sm">{incident.incident_name}</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className="text-xs">
                          {incident.disaster_type || 'N/A'}
                        </Badge>
                        <Badge variant="secondary" className="text-xs">
                          {incident.category || 'N/A'}
                        </Badge>
                      </div>
                    </div>
                    <span className="text-xs text-gray-500 font-mono">
                      #{index + 1}
                    </span>
                  </div>
                  
                  <div className="text-xs text-gray-600 space-y-1">
                    <div>
                      Created by: {incident.created_by_name} ({incident.created_by_office})
                    </div>
                    <div>
                      Date: {formatDate(incident.date_created)}
                    </div>
                    <div>
                      Affected: {incident.total_affected_families || 0} families, {' '}
                      {incident.total_affected_individuals || 0} individuals
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Merge Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span>⚡</span>
              Parent Incident Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="incident_name">Incident Name *</Label>
              <Input
                id="incident_name"
                value={mergeForm.incident_name}
                onChange={(e) => setMergeForm(prev => ({...prev, incident_name: e.target.value}))}
                placeholder="Enter name for merged incident"
                disabled={merging}
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="disaster_type">Disaster Type</Label>
                <Input
                  id="disaster_type"
                  value={mergeForm.disaster_type}
                  onChange={(e) => setMergeForm(prev => ({...prev, disaster_type: e.target.value}))}
                  placeholder="e.g., Typhoon, Flood, Earthquake"
                  disabled={merging}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select
                  value={mergeForm.category}
                  onValueChange={(value) => setMergeForm(prev => ({...prev, category: value}))}
                  disabled={merging}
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
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="subcategory">Subcategory</Label>
              <Input
                id="subcategory"
                value={mergeForm.subcategory}
                onChange={(e) => setMergeForm(prev => ({...prev, subcategory: e.target.value}))}
                placeholder="Optional subcategory"
                disabled={merging}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="summary">Summary</Label>
              <Textarea
                id="summary"
                value={mergeForm.summary}
                onChange={(e) => setMergeForm(prev => ({...prev, summary: e.target.value}))}
                placeholder="Brief description of the merged incident"
                rows={3}
                disabled={merging}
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
                disabled={merging}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Action Buttons */}
      <Card className="border-blue-200 bg-blue-50">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="text-blue-800">
              <div className="font-medium">Ready to merge {selectedIncidents.length} incidents</div>
              <div className="text-sm">
                This will create a new parent incident and mark the selected incidents as merged.
              </div>
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={onBack}
                disabled={merging}
              >
                Cancel
              </Button>
              <Button
                onClick={onSubmit}
                disabled={merging || !mergeForm.incident_name.trim()}
                className="flex items-center gap-2"
                size="lg"
              >
                {merging ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Processing...
                  </>
                ) : (
                  <>
                    <span>⚡</span>
                    Merge {selectedIncidents.length} Incidents
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
