"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  FileText, 
  Users, 
  Building, 
  Calendar, 
  MapPin, 
  AlertTriangle,
  Plus,
  Eye
  ,
  Pencil
} from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
// removed useSession to avoid client auth fetch issues in reports panel
import { IncidentInlineViewer } from '@/components/incident-management/lgu/tables/IncidentDataTable';
import AddBarangayForm from '@/components/incident-management/lgu/forms/AddBarangayForm';
// EvacuationCenterPreview was intentionally not used here so we render full details inline

interface IncidentDetail {
  id: string;
  region?: string;
  province?: string;
  city_municipality?: string;
  barangay?: string;
  affected_families?: number;
  affected_individuals?: number;
  families_4ps?: number;
  summary?: string;
  detail_status?: string;
  disaster_type?: string;
  category?: string;
  reported_datetime?: string;
  validation_comments?: string;
  validated_at?: string;
  validated_by?: string;
}

interface Incident {
  id: string;
  incident_name?: string;
  disaster_type?: string;
  category?: string;
  overall_status?: string;
  reported_datetime?: string;
  summary?: string;
  total_affected_families?: number;
  total_affected_individuals?: number;
  total_families_4ps?: number;
  total_partially_damaged?: number;
  total_totally_damaged?: number;
  incident_details?: IncidentDetail[];
}

interface EvacuationCenterReport {
  evacuation_report_id: string;
  name_of_evacuation_center: string;
  address?: string;
  origin_brgy_name?: string;
  capacity?: number;
  evacuation_center_status?: string;
  inside_ec_persons_now?: number;
  outside_ec_persons_now?: number;
  inside_ec_families_now?: number;
  outside_ec_families_now?: number;
  inside_ec_families_cumulative?: number;
  inside_ec_persons_cumulative?: number;
  selected_ec_id?: string | null;
  latitude?: string;
  longitude?: string;
  created_at: string;
  evacuation_center_contacts?: any[];
  evacuation_center_facilities?: any[];
  evacuee_demographics?: any[];
  evacuee_sectoral_group?: any[];
  incident_details?: {
    id: string;
    incident_id: string;
    barangay?: string;
    city_municipality?: string;
    province?: string;
    region?: string;
  };
}

interface ReportsAnalyticsPanelProps {
  incidentId: string;
  detailId?: string;
  isLGU?: boolean; // if true, show LGU editing controls; FO will pass false
}

export default function ReportsAnalyticsPanel({ incidentId, detailId, isLGU = true }: ReportsAnalyticsPanelProps) {
  const [incident, setIncident] = useState<Incident | null>(null);
  const [evacuationReports, setEvacuationReports] = useState<EvacuationCenterReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [createNewDetail, setCreateNewDetail] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedEvacReport, setSelectedEvacReport] = useState<EvacuationCenterReport | null>(null);
  const [viewerDetailId, setViewerDetailId] = useState<string | null>(null);
  const [selectedDetailId, setSelectedDetailId] = useState<string | null>(detailId || null);
  const router = useRouter();
  const searchParams = useSearchParams();
  // Determine role from prop; LGU users can edit, FO users should only validate
  const isFO = !isLGU

  useEffect(() => {
  const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch incident data
        const incidentResponse = await fetch(`/api/incidents/${incidentId}`);
        if (!incidentResponse.ok) {
          throw new Error('Failed to fetch incident');
        }
        const incidentData = await incidentResponse.json();
        setIncident(incidentData);

        // Fetch evacuation center reports
        const evacuationResponse = await fetch(`/api/evacuation-centers?incidentId=${incidentId}`);
        if (!evacuationResponse.ok) {
          throw new Error('Failed to fetch evacuation reports');
        }
        const evacuationData = await evacuationResponse.json();
        setEvacuationReports(evacuationData.reports || []);
        
        // Set default selected evacuation report
        if (evacuationData.reports && evacuationData.reports.length > 0) {
          setSelectedEvacReport(evacuationData.reports[0]);
          // If no explicit detail selected, prefer the first report's detail
          if (!selectedDetailId && evacuationData.reports[0].incident_details) {
            setSelectedDetailId(evacuationData.reports[0].incident_details.id);
          }
        }

      } catch (err: any) {
        console.error('Error fetching data:', err);
        setError(err.message || 'Failed to load data');
      } finally {
        setLoading(false);
      }
    };

    if (incidentId) {
      fetchData();
    }
  }, [incidentId]);

  // If the parent passes a detailId prop, keep selection in sync
  useEffect(() => {
    if (detailId) setSelectedDetailId(detailId);
  }, [detailId]);

  // Respect optional URL query parameters (panel, detailId) to set initial view
  useEffect(() => {
    try {
      const panel = searchParams?.get?.('panel')
      const urlDetail = searchParams?.get?.('detailId')
      if (panel && ['overview', 'incident-details', 'evacuation-center'].includes(panel)) {
        setActiveTab(panel)
      }
      if (urlDetail) setSelectedDetailId(urlDetail)
    } catch (e) {
      // ignore search param parsing errors
    }
  }, [searchParams])

  // Helper to refresh just the incident
  const fetchIncident = async () => {
    if (!incidentId) return;
    try {
      const res = await fetch(`/api/incidents/${incidentId}`);
      if (!res.ok) return;
      const json = await res.json();
      setIncident(json);
    } catch (e) {
      // ignore
    }
  };

  const handleCreateEvacuationCenter = () => {
    router.push(`/dashboard/evacuation?incidentId=${incidentId}${detailId ? `&detailId=${detailId}` : ''}`);
  };

  const handleCreateEvacuationCenterForDetail = (dId?: string | null) => {
    const q = dId ? `&detailId=${dId}` : (detailId ? `&detailId=${detailId}` : '');
    router.push(`/dashboard/evacuation?incidentId=${incidentId}${q}`);
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString();
  };

  const getStatusBadgeColor = (status?: string) => {
    switch (status?.toLowerCase()) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'validated':
        return 'bg-blue-100 text-blue-800';
      case 'draft':
        return 'bg-yellow-100 text-yellow-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <Card className="w-full">
        <CardHeader>
          <Skeleton className="h-6 w-48" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-32 w-full" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="w-full">
        <CardContent className="p-6">
          <div className="flex items-center gap-2 text-red-600">
            <AlertTriangle className="h-5 w-5" />
            <span>Error: {error}</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!incident) {
    return (
      <Card className="w-full">
        <CardContent className="p-6">
          <div className="text-center text-gray-500">
            <FileText className="h-12 w-12 mx-auto mb-2" />
            <p>No incident data found</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const totalCurrentEvacuees = (selectedEvacReport?.inside_ec_persons_now || 0) + (selectedEvacReport?.outside_ec_persons_now || 0);
  const totalCurrentFamilies = (selectedEvacReport?.inside_ec_families_now || 0) + (selectedEvacReport?.outside_ec_families_now || 0);

  return (
    <div className="w-full space-y-6">
      {/* Incident Detail Card */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                {incident.incident_name || 'Untitled Incident'}
              </CardTitle>
              <div className="flex items-center gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  {formatDate(incident.reported_datetime)}
                </div>
                <div className="flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  {incident.total_affected_individuals || 0} individuals
                </div>
              </div>
            </div>
            <Badge className={getStatusBadgeColor(incident.overall_status)}>
              {incident.overall_status || 'Unknown'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <div className="text-lg font-bold text-blue-600">{incident.total_affected_families || 0}</div>
              <div className="text-sm text-blue-600">Affected Families</div>
            </div>
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <div className="text-lg font-bold text-green-600">{incident.total_affected_individuals || 0}</div>
              <div className="text-sm text-green-600">Affected Individuals</div>
            </div>
            <div className="text-center p-3 bg-purple-50 rounded-lg">
              <div className="text-lg font-bold text-purple-600">{incident.total_families_4ps || 0}</div>
              <div className="text-sm text-purple-600">4Ps Families</div>
            </div>
            <div className="text-center p-3 bg-orange-50 rounded-lg">
              <div className="text-lg font-bold text-orange-600">
                {(incident.total_partially_damaged || 0) + (incident.total_totally_damaged || 0)}
              </div>
              <div className="text-sm text-orange-600">Damaged Houses</div>
            </div>
          </div>
          {incident.summary && (
            <div className="text-sm text-gray-600">
              <strong>Summary:</strong> {incident.summary}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tabs Panel */}
      <Card>
        <CardContent className="p-6">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="p-0 border-b">
              <TabsList className="grid w-full grid-cols-3 gap-2">
                <TabsTrigger value="overview" className="flex items-center justify-center gap-2 py-2">Overview</TabsTrigger>
                <TabsTrigger value="incident-details" className="flex items-center justify-center gap-2 py-2">Incident Details</TabsTrigger>
                <TabsTrigger value="evacuation-center" className="flex items-center justify-center gap-2 py-2">Evacuation Center</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="overview" className="mt-6">
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Incident Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Disaster Type:</span>
                        <span className="text-sm font-medium">{incident.disaster_type || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Category:</span>
                        <span className="text-sm font-medium">{incident.category || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Status:</span>
                        <Badge className={getStatusBadgeColor(incident.overall_status)} variant="outline">
                          {incident.overall_status || 'Unknown'}
                        </Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Details Count:</span>
                        <span className="text-sm font-medium">{incident.incident_details?.length || 0}</span>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Evacuation Summary</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Centers Established:</span>
                        <span className="text-sm font-medium">{evacuationReports.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Current Evacuees:</span>
                        <span className="text-sm font-medium">{totalCurrentEvacuees}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Current Families:</span>
                        <span className="text-sm font-medium">{totalCurrentFamilies}</span>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="incident-details" className="mt-6">
              <div className="space-y-4">
                  <div className="flex justify-end mb-3">
                    {!isFO && (
                      <Button size="sm" onClick={() => { setActiveTab('incident-details'); setCreateNewDetail(true); }} className="mr-2">+ Add affected barangay</Button>
                    )}
                  </div>
                {incident.incident_details && incident.incident_details.length > 0 ? (
                  incident.incident_details.map((detail) => (
                    <Card key={detail.id}>
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <CardTitle className="text-lg flex items-center gap-2">
                              <MapPin className="h-4 w-4" />
                              {detail.barangay || 'Unknown Barangay'}, {detail.city_municipality || 'Unknown City'}
                            </CardTitle>
                            <div className="text-sm text-gray-600">
                              {detail.province}, {detail.region}
                            </div>
                          </div>
                          <Badge className={getStatusBadgeColor(detail.detail_status)}>
                            {detail.detail_status || 'Draft'}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                          <div className="text-center p-3 bg-blue-50 rounded-lg">
                            <div className="text-lg font-bold text-blue-600">{detail.affected_families || 0}</div>
                            <div className="text-sm text-blue-600">Affected Families</div>
                          </div>
                          <div className="text-center p-3 bg-green-50 rounded-lg">
                            <div className="text-lg font-bold text-green-600">{detail.affected_individuals || 0}</div>
                            <div className="text-sm text-green-600">Affected Individuals</div>
                          </div>
                          <div className="text-center p-3 bg-purple-50 rounded-lg">
                            <div className="text-lg font-bold text-purple-600">{detail.families_4ps || 0}</div>
                            <div className="text-sm text-purple-600">4Ps Families</div>
                          </div>
                        </div>
                        {detail.summary && (
                          <div className="text-sm text-gray-600">
                            <strong>Summary:</strong> {detail.summary}
                          </div>
                        )}
                        {detail.validation_comments && (
                          <div className="mt-2 p-3 bg-yellow-50 rounded-lg">
                            <div className="text-sm text-yellow-800">
                              <strong>Validation Comments:</strong> {detail.validation_comments}
                            </div>
                          </div>
                        )}
                        <div className="mt-3 flex justify-end">
                          <Button size="sm" variant="ghost" onClick={() => { setActiveTab('incident-details'); setViewerDetailId(prev => prev === detail.id ? null : detail.id); }} className="flex items-center gap-2">
                            <Eye className="h-4 w-4" />
                            {viewerDetailId === detail.id ? 'Hide full details' : 'View full details'}
                          </Button>
                        </div>
                      </CardContent>
                      {/* Inline viewer collapsible placed under the detail card */}
                      {viewerDetailId === detail.id && (
                        <div className="mt-3">
                          <IncidentInlineViewer
                            incidentId={incidentId}
                            focusDetailId={detail.id}
                            onClose={() => setViewerDetailId(null)}
                            onSaved={() => { fetchIncident(); setViewerDetailId(null); }}
                          />
                        </div>
                      )}
                    </Card>
                  ))
                ) : (
                  <div className="text-center text-gray-500 py-8">
                    <FileText className="h-12 w-12 mx-auto mb-2" />
                    <p>No incident details found</p>
                  </div>
                )}
                {/* Inline create new detail form placed below the details list */}
                {createNewDetail && (
                  <div className="mt-4">
                    <AddBarangayForm
                      incident={incident}
                      onCancel={() => setCreateNewDetail(false)}
                      onSaved={() => { fetchIncident(); setCreateNewDetail(false); }}
                    />
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="evacuation-center" className="mt-6">
              <div className="mt-2">
                <div className="flex items-center justify-between mb-4">
                  <div className="text-sm text-gray-600">Evacuation centers linked to incident details</div>
                  {!isFO && (
                    <Button size="sm" onClick={() => handleCreateEvacuationCenterForDetail(selectedDetailId)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Evacuation Center
                    </Button>
                  )}
                </div>

                {(!incident.incident_details || incident.incident_details.length === 0) ? (
                  <div className="text-center text-gray-500 p-6">
                    <FileText className="h-12 w-12 mx-auto mb-2" />
                    <p>No incident details found to attach evacuation centers</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Left: list of incident details */}
                    <div className="md:col-span-1 bg-white p-3 rounded-lg shadow-sm">
                      <h4 className="text-sm font-medium mb-3">Incident Details</h4>
                      <div className="space-y-2">
                        {incident.incident_details.map((d) => {
                          const count = evacuationReports.filter(r => r.incident_details?.id === d.id).length;
                          const isSelected = selectedDetailId === d.id;
                          return (
                            <button key={d.id} onClick={() => setSelectedDetailId(d.id)} className={`w-full text-left p-2 rounded ${isSelected ? 'bg-blue-50 border border-blue-100' : 'hover:bg-gray-50'}`}>
                              <div className="flex justify-between items-center">
                                <div>
                                  <div className="text-sm font-medium">{d.barangay || 'Unknown Barangay'}</div>
                                  <div className="text-xs text-gray-500">{d.city_municipality || d.province || ''}</div>
                                </div>
                                <Badge>{count}</Badge>
                              </div>
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    {/* Right: evacuation centers for selected detail */}
                    <div className="md:col-span-2 space-y-3">
                      <h4 className="text-sm font-medium">Evacuation Centers</h4>
                      {selectedDetailId ? (
                        (() => {
                          const centers = evacuationReports.filter(r => r.incident_details?.id === selectedDetailId);
                          if (centers.length === 0) {
                            return (
                              <div className="p-6 text-center text-gray-500 bg-white rounded-lg">No evacuation centers reported for this detail.</div>
                            )
                          }
                          return (
                            <div className="grid grid-cols-1 gap-3">
                                  {centers.map((c) => {
                                    const contacts = Array.isArray(c.evacuation_center_contacts) ? c.evacuation_center_contacts : (c.evacuation_center_contacts ? [c.evacuation_center_contacts] : []);
                                    const facilities = Array.isArray(c.evacuation_center_facilities) ? c.evacuation_center_facilities : (c.evacuation_center_facilities ? [c.evacuation_center_facilities] : []);
                                    const demographics = Array.isArray(c.evacuee_demographics) ? c.evacuee_demographics[0] : c.evacuee_demographics || {};
                                    const sectoral = Array.isArray(c.evacuee_sectoral_group) ? c.evacuee_sectoral_group : (c.evacuee_sectoral_group ? [c.evacuee_sectoral_group] : []);

                                    // helper to pick only non-zero facility fields for concise display
                                    const facilityPairs: [string, any][] = [];
                                    if (facilities && facilities.length > 0) {
                                      const f = facilities[0];
                                      for (const k in f) {
                                        if (['facility_id','evacuation_report_id','created_by','created_at','updated_at'].includes(k)) continue;
                                        const val = (f as any)[k];
                                        if (val !== null && val !== undefined && val !== 0 && val !== '') facilityPairs.push([k, val]);
                                      }
                                    }

                                    return (
                                      <div key={c.evacuation_report_id} className="bg-white border border-gray-200 rounded-lg shadow-sm mb-6 print:shadow-none print:border-gray-400">
                                        {/* Report Header */}
                                        <div className="bg-blue-50 px-6 py-4 border-b border-gray-200 rounded-t-lg">
                                          <div className="flex items-center justify-between">
                                            <div>
                                              <h3 className="text-xl font-bold text-blue-900 mb-1">EVACUATION CENTER REPORT</h3>
                                              <p className="text-sm text-blue-700">Report ID: {c.evacuation_report_id}</p>
                                            </div>
                                            <div className="flex items-center gap-3">
                                              <div className="text-right">
                                                <div className="text-sm text-blue-600">Date Reported</div>
                                                <div className="text-lg font-semibold text-blue-900">{formatDate(c.created_at)}</div>
                                              </div>
                                              {!isFO && (
                                                <div>
                                                  <Button size="sm" variant="ghost" onClick={() => router.push(`/dashboard/evacuation/edit/${c.evacuation_report_id}`)}>
                                                    <Pencil className="h-4 w-4 mr-2" />
                                                    Edit
                                                  </Button>
                                                </div>
                                              )}
                                            </div>
                                          </div>
                                        </div>

                                        {/* Center Information */}
                                        <div className="px-6 py-4 border-b border-gray-100">
                                          <h4 className="text-lg font-semibold text-gray-900 mb-3 uppercase tracking-wide">CENTER INFORMATION</h4>
                                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                              <div className="flex">
                                                <span className="w-32 text-sm font-medium text-gray-600">Name:</span>
                                                <span className="text-sm text-gray-900 font-medium">{c.name_of_evacuation_center || 'Unnamed Center'}</span>
                                              </div>
                                              <div className="flex">
                                                <span className="w-32 text-sm font-medium text-gray-600">Address:</span>
                                                <span className="text-sm text-gray-900">{c.address || (c.incident_details ? `${c.incident_details.barangay || ''}, ${c.incident_details.city_municipality || ''}` : 'Not specified')}</span>
                                              </div>
                                              <div className="flex">
                                                <span className="w-32 text-sm font-medium text-gray-600">Status:</span>
                                                <span className={`text-sm font-medium px-2 py-1 rounded ${c.evacuation_center_status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                                                  {c.evacuation_center_status || 'N/A'}
                                                </span>
                                              </div>
                                            </div>
                                            <div className="space-y-2">
                                              <div className="flex">
                                                <span className="w-32 text-sm font-medium text-gray-600">Capacity:</span>
                                                <span className="text-sm text-gray-900 font-medium">{c.capacity ?? 0} persons</span>
                                              </div>
                                              <div className="flex">
                                                <span className="w-32 text-sm font-medium text-gray-600">Coordinates:</span>
                                                <span className="text-sm text-gray-900">{c.latitude ?? '—'}, {c.longitude ?? '—'}</span>
                                              </div>
                                              <div className="flex">
                                                <span className="w-32 text-sm font-medium text-gray-600">Directory ID:</span>
                                                <span className="text-sm text-gray-900">{c.selected_ec_id ?? '—'}</span>
                                              </div>
                                            </div>
                                          </div>
                                        </div>

                                        {/* Population Summary */}
                                        <div className="px-6 py-4 border-b border-gray-100">
                                          <h4 className="text-lg font-semibold text-gray-900 mb-3 uppercase tracking-wide">POPULATION SUMMARY</h4>
                                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div>
                                              <h5 className="text-md font-medium text-gray-800 mb-2">Current Occupancy</h5>
                                              <table className="w-full text-sm border border-gray-200 rounded">
                                                <thead className="bg-gray-50">
                                                  <tr>
                                                    <th className="px-3 py-2 text-left border-b border-gray-200">Location</th>
                                                    <th className="px-3 py-2 text-center border-b border-gray-200">Families</th>
                                                    <th className="px-3 py-2 text-center border-b border-gray-200">Persons</th>
                                                  </tr>
                                                </thead>
                                                <tbody>
                                                  <tr className="border-b border-gray-100">
                                                    <td className="px-3 py-2 font-medium">Inside Center</td>
                                                    <td className="px-3 py-2 text-center">{c.inside_ec_families_now ?? 0}</td>
                                                    <td className="px-3 py-2 text-center">{c.inside_ec_persons_now ?? 0}</td>
                                                  </tr>
                                                  <tr className="border-b border-gray-100">
                                                    <td className="px-3 py-2 font-medium">Outside Center</td>
                                                    <td className="px-3 py-2 text-center">{c.outside_ec_families_now ?? 0}</td>
                                                    <td className="px-3 py-2 text-center">{c.outside_ec_persons_now ?? 0}</td>
                                                  </tr>
                                                  <tr className="bg-blue-50 font-medium">
                                                    <td className="px-3 py-2">Total Current</td>
                                                    <td className="px-3 py-2 text-center">{(c.inside_ec_families_now ?? 0) + (c.outside_ec_families_now ?? 0)}</td>
                                                    <td className="px-3 py-2 text-center">{(c.inside_ec_persons_now ?? 0) + (c.outside_ec_persons_now ?? 0)}</td>
                                                  </tr>
                                                </tbody>
                                              </table>
                                            </div>
                                            <div>
                                              <h5 className="text-md font-medium text-gray-800 mb-2">Cumulative Data</h5>
                                              <div className="space-y-2">
                                                <div className="flex justify-between p-2 bg-gray-50 rounded">
                                                  <span className="text-sm text-gray-600">Cumulative Families (Inside):</span>
                                                  <span className="text-sm font-medium">{c.inside_ec_families_cumulative ?? 0}</span>
                                                </div>
                                                <div className="flex justify-between p-2 bg-gray-50 rounded">
                                                  <span className="text-sm text-gray-600">Cumulative Persons (Inside):</span>
                                                  <span className="text-sm font-medium">{c.inside_ec_persons_cumulative ?? 0}</span>
                                                </div>
                                                <div className="flex justify-between p-2 bg-gray-50 rounded">
                                                  <span className="text-sm text-gray-600">Origin Barangay:</span>
                                                  <span className="text-sm font-medium">{c.origin_brgy_name || 'Not specified'}</span>
                                                </div>
                                              </div>
                                            </div>
                                          </div>
                                        </div>

                                        {/* Contact Information */}
                                        <div className="px-6 py-4 border-b border-gray-100">
                                          <h4 className="text-lg font-semibold text-gray-900 mb-3 uppercase tracking-wide">CONTACT INFORMATION</h4>
                                          {contacts.length === 0 ? (
                                            <div className="text-sm text-gray-500 italic">No contact information available</div>
                                          ) : (
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                              {contacts.map((ct: any) => (
                                                <div key={ct.contact_id || Math.random()} className="bg-gray-50 p-4 rounded">
                                                  <div className="space-y-2">
                                                    <div className="flex">
                                                      <span className="w-20 text-sm font-medium text-gray-600">Manager:</span>
                                                      <span className="text-sm text-gray-900 font-medium">{ct.manager_name || '—'}</span>
                                                    </div>
                                                    <div className="flex">
                                                      <span className="w-20 text-sm font-medium text-gray-600">Mobile:</span>
                                                      <span className="text-sm text-gray-900">{ct.manager_mobile || '—'}</span>
                                                    </div>
                                                    <div className="flex">
                                                      <span className="w-20 text-sm font-medium text-gray-600">Email:</span>
                                                      <span className="text-sm text-gray-900">{ct.manager_email || '—'}</span>
                                                    </div>
                                                    {ct.assistant_name && (
                                                      <div className="mt-3 pt-2 border-t border-gray-200">
                                                        <div className="text-xs text-gray-600 font-medium mb-1">Assistant</div>
                                                        <div className="text-sm text-gray-900">{ct.assistant_name} {ct.assistant_mobile ? `(${ct.assistant_mobile})` : ''}</div>
                                                      </div>
                                                    )}
                                                  </div>
                                                </div>
                                              ))}
                                            </div>
                                          )}
                                        </div>

                                        {/* Demographics */}
                                        <div className="px-6 py-4 border-b border-gray-100">
                                          <h4 className="text-lg font-semibold text-gray-900 mb-3 uppercase tracking-wide">DEMOGRAPHIC BREAKDOWN</h4>
                                          {(() => {
                                            const d: any = demographics || {};
                                            const buckets = [
                                              { key: 'Infant (0-11 mos)', male_now: d.infant_male_now ?? 0, male_cum: d.infant_male_cumulative ?? 0, female_now: d.infant_female_now ?? 0, female_cum: d.infant_female_cumulative ?? 0 },
                                              { key: 'Toddler (1-3 yrs)', male_now: d.toddler_male_now ?? 0, male_cum: d.toddler_male_cumulative ?? 0, female_now: d.toddler_female_now ?? 0, female_cum: d.toddler_female_cumulative ?? 0 },
                                              { key: 'Preschool (4-5 yrs)', male_now: d.preschool_male_now ?? 0, male_cum: d.preschool_male_cumulative ?? 0, female_now: d.preschool_female_now ?? 0, female_cum: d.preschool_female_cumulative ?? 0 },
                                              { key: 'School Age (6-17 yrs)', male_now: d.school_age_male_now ?? 0, male_cum: d.school_age_male_cumulative ?? 0, female_now: d.school_age_female_now ?? 0, female_cum: d.school_age_female_cumulative ?? 0 },
                                              { key: 'Teenage (13-17 yrs)', male_now: d.teenage_male_now ?? 0, male_cum: d.teenage_male_cumulative ?? 0, female_now: d.teenage_female_now ?? 0, female_cum: d.teenage_female_cumulative ?? 0 },
                                              { key: 'Adult (18-59 yrs)', male_now: d.adult_male_now ?? 0, male_cum: d.adult_male_cumulative ?? 0, female_now: d.adult_female_now ?? 0, female_cum: d.adult_female_cumulative ?? 0 },
                                              { key: 'Elderly (60+ yrs)', male_now: d.elderly_male_now ?? 0, male_cum: d.elderly_male_cumulative ?? 0, female_now: d.elderly_female_now ?? 0, female_cum: d.elderly_female_cumulative ?? 0 },
                                            ];

                                            const hasAny = buckets.some(b => b.male_now || b.female_now || b.male_cum || b.female_cum);
                                            if (!hasAny) return <div className="text-sm text-gray-500 italic">No demographic data available</div>;

                                            return (
                                              <table className="w-full text-sm border border-gray-200 rounded">
                                                <thead className="bg-gray-50">
                                                  <tr>
                                                    <th className="px-3 py-2 text-left border-b border-gray-200">Age Group</th>
                                                    <th className="px-3 py-2 text-center border-b border-gray-200">Male (Current)</th>
                                                    <th className="px-3 py-2 text-center border-b border-gray-200">Female (Current)</th>
                                                    <th className="px-3 py-2 text-center border-b border-gray-200">Male (Cumulative)</th>
                                                    <th className="px-3 py-2 text-center border-b border-gray-200">Female (Cumulative)</th>
                                                  </tr>
                                                </thead>
                                                <tbody>
                                                  {buckets.map((b, idx) => (
                                                    <tr key={b.key} className={idx % 2 === 0 ? 'bg-gray-25' : 'bg-white'}>
                                                      <td className="px-3 py-2 font-medium border-b border-gray-100">{b.key}</td>
                                                      <td className="px-3 py-2 text-center border-b border-gray-100">{b.male_now}</td>
                                                      <td className="px-3 py-2 text-center border-b border-gray-100">{b.female_now}</td>
                                                      <td className="px-3 py-2 text-center border-b border-gray-100">{b.male_cum}</td>
                                                      <td className="px-3 py-2 text-center border-b border-gray-100">{b.female_cum}</td>
                                                    </tr>
                                                  ))}
                                                </tbody>
                                              </table>
                                            );
                                          })()}
                                        </div>

                                        {/* Sectoral Groups */}
                                        <div className="px-6 py-4 border-b border-gray-100">
                                          <h4 className="text-lg font-semibold text-gray-900 mb-3 uppercase tracking-wide">SECTORAL GROUPS</h4>
                                          {sectoral.length === 0 ? (
                                            <div className="text-sm text-gray-500 italic">No sectoral group data available</div>
                                          ) : (
                                            <table className="w-full text-sm border border-gray-200 rounded">
                                              <thead className="bg-gray-50">
                                                <tr>
                                                  <th className="px-3 py-2 text-left border-b border-gray-200">Sector</th>
                                                  <th className="px-3 py-2 text-center border-b border-gray-200">Male (Current)</th>
                                                  <th className="px-3 py-2 text-center border-b border-gray-200">Female (Current)</th>
                                                  <th className="px-3 py-2 text-center border-b border-gray-200">Male (Cumulative)</th>
                                                  <th className="px-3 py-2 text-center border-b border-gray-200">Female (Cumulative)</th>
                                                </tr>
                                              </thead>
                                              <tbody>
                                                {sectoral.map((s: any, idx) => (
                                                  <tr key={s.sectoral_id || Math.random()} className={idx % 2 === 0 ? 'bg-gray-25' : 'bg-white'}>
                                                    <td className="px-3 py-2 font-medium border-b border-gray-100">{s.sectoral_type || 'Other'}</td>
                                                    <td className="px-3 py-2 text-center border-b border-gray-100">{s.male_now ?? 0}</td>
                                                    <td className="px-3 py-2 text-center border-b border-gray-100">{s.female_now ?? 0}</td>
                                                    <td className="px-3 py-2 text-center border-b border-gray-100">{s.male_cumulative ?? 0}</td>
                                                    <td className="px-3 py-2 text-center border-b border-gray-100">{s.female_cumulative ?? 0}</td>
                                                  </tr>
                                                ))}
                                              </tbody>
                                            </table>
                                          )}
                                        </div>

                                        {/* Facilities */}
                                        <div className="px-6 py-4">
                                          <h4 className="text-lg font-semibold text-gray-900 mb-3 uppercase tracking-wide">FACILITIES & INFRASTRUCTURE</h4>
                                          {facilityPairs.length === 0 ? (
                                            <div className="text-sm text-gray-500 italic">No facility data available</div>
                                          ) : (
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                              {facilityPairs.map(([k, v]) => (
                                                <div key={k} className="flex justify-between p-2 bg-gray-50 rounded">
                                                  <span className="text-sm text-gray-600 capitalize">{k.replace(/_/g, ' ')}</span>
                                                  <span className="text-sm font-medium text-gray-900">{String(v)}</span>
                                                </div>
                                              ))}
                                            </div>
                                          )}
                                        </div>
                                      </div>
                                    )
                                  })}
                            </div>
                          )
                        })()
                      ) : (
                        <div className="p-6 text-gray-500 bg-white rounded-lg">Select an incident detail to view evacuation centers.</div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
