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
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { IncidentInlineViewer } from '@/components/incident-management/lgu/tables/IncidentDataTable';
import AddBarangayForm from '@/components/incident-management/lgu/forms/AddBarangayForm';
import EvacuationCenterPreview from '@/components/evacuation/EvacuationCenterPreview';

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
}

export default function ReportsAnalyticsPanel({ incidentId, detailId }: ReportsAnalyticsPanelProps) {
  const [incident, setIncident] = useState<Incident | null>(null);
  const [evacuationReports, setEvacuationReports] = useState<EvacuationCenterReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [createNewDetail, setCreateNewDetail] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedEvacReport, setSelectedEvacReport] = useState<EvacuationCenterReport | null>(null);
  const [viewerDetailId, setViewerDetailId] = useState<string | null>(null);
  const router = useRouter();
  const { data: session } = useSession();

  const isFO = (() => {
    if (!session || !session.user) return false
    const lvl = (session.user as any).userLevel?.position || ''
    const role = (session.user as any).role || ''
    const position = String(lvl).toLowerCase()
    const roleStr = String(role).toLowerCase()
    return position === 'fo' || position.includes('field') || position.includes('fo') || roleStr === 'fo' || roleStr.includes('field') || roleStr.includes('fo')
  })()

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
              <div className="p-6 text-sm text-gray-600">
                {/* Evacuation center tab intentionally left empty */}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
