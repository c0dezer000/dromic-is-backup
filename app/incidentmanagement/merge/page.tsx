"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import IncidentListTab from '@/components/incident-management/fo/dashboard/IncidentListTab';
import MergeFormTab from '@/components/incident-management/fo/dashboard/MergeFormTab';

interface MergeFormData {
  incident_name: string;
  disaster_type: string;
  category: string;
  subcategory: string;
  summary: string;
  mergeNotes: string;
}

export default function MergePage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('list');
  const [incidents, setIncidents] = useState<any[]>([]);
  const [selectedIncidents, setSelectedIncidents] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>({});
  const [mergeForm, setMergeForm] = useState<MergeFormData>({
    incident_name: '',
    disaster_type: '',
    category: 'Natural Disaster',
    subcategory: '',
    summary: '',
    mergeNotes: ''
  });
  const [merging, setMerging] = useState(false);
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  // Show notification helper
  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 5000);
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/incidents');
      if (!res.ok) {
        setIncidents([]);
        return;
      }
      const data = await res.json();
      
      // Get session to filter by user's region/municipality
      const sessionRes = await fetch('/api/auth/session');
      let session: any = null;
      if (sessionRes.ok) {
        session = await sessionRes.json();
      }

      const userProfile = session?.user?.profile;
      let filteredIncidents = data;

      if (userProfile) {
        // Filter based on user role and region/municipality
        if (userProfile.role === 'FO') {
          const foRegion = userProfile.region || userProfile.region_name;
          if (foRegion) {
            const normalize = (s: any) => (s || '').toString().toLowerCase().replace(/[^a-z0-9]/g, '');
            const target = normalize(foRegion);
            filteredIncidents = data.filter((inc: any) => {
              const reg = inc.region;
              const regName = typeof reg === 'string' ? reg : (reg && reg.name ? reg.name : '');
              return normalize(regName).includes(target);
            });
          }
        } else if (userProfile.role === 'LGU') {
          const municipality = userProfile.municipality || userProfile.municipality_name;
          if (municipality) {
            const normalize = (s: any) => (s || '').toString().toLowerCase().replace(/[^a-z0-9]/g, '');
            const target = normalize(municipality);
            filteredIncidents = data.filter((inc: any) => {
              const mun = inc.municipality;
              const munName = typeof mun === 'string' ? mun : (mun && mun.name ? mun.name : '');
              return normalize(munName).includes(target);
            });
          }
        }
      }

      setIncidents(filteredIncidents);
      
      // Calculate stats
      const activeIncidents = filteredIncidents.filter((inc: any) => !inc.is_merged);
      const mergedIncidents = filteredIncidents.filter((inc: any) => inc.is_merged);
      setStats({
        total: filteredIncidents.length,
        active: activeIncidents.length,
        merged: mergedIncidents.length,
        totalFamilies: activeIncidents.reduce((sum: number, inc: any) => sum + (inc.total_affected_families || 0), 0),
        totalIndividuals: activeIncidents.reduce((sum: number, inc: any) => sum + (inc.total_affected_individuals || 0), 0),
      });
    } catch (e) {
      console.error(e);
      setIncidents([]);
    } finally {
      setLoading(false);
    }
  };

  const refresh = async () => {
    await fetchData();
  };

  const handleIncidentSelection = (incidentId: string, selected: boolean) => {
    if (selected) {
      setSelectedIncidents(prev => [...prev, incidentId]);
    } else {
      setSelectedIncidents(prev => prev.filter(id => id !== incidentId));
    }
  };

  const handleMergeButtonClick = () => {
    if (selectedIncidents.length < 2) {
      showNotification('error', 'Please select at least 2 incidents to merge');
      return;
    }
    setActiveTab('merge');
  };

  const handleMergeSubmit = async () => {
    if (selectedIncidents.length < 2) {
      showNotification('error', 'Please select at least 2 incidents to merge');
      return;
    }

    if (!mergeForm.incident_name.trim()) {
      showNotification('error', 'Please enter a name for the merged incident');
      return;
    }

    setMerging(true);
    try {
      const response = await fetch('/api/incidents/merge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          parentIncident: mergeForm,
          incidentIds: selectedIncidents,
          mergeNotes: mergeForm.mergeNotes
        })
      });

      const result = await response.json();
      
      if (response.ok) {
        showNotification('success', `Successfully merged ${selectedIncidents.length} incidents. ${result.detailsCount} details merged.`);
        setSelectedIncidents([]);
        setMergeForm({
          incident_name: '',
          disaster_type: '',
          category: 'Natural Disaster', 
          subcategory: '',
          summary: '',
          mergeNotes: ''
        });
        setActiveTab('list');
        await refresh();
      } else {
        showNotification('error', result.error || 'Failed to merge incidents');
      }
    } catch (error) {
      console.error('Merge error:', error);
      showNotification('error', 'Failed to merge incidents');
    } finally {
      setMerging(false);
    }
  };

  const handleBackToList = () => {
    router.push('/incidentmanagement');
  };

  // Auto-populate merge form with common data from selected incidents
  useEffect(() => {
    if (selectedIncidents.length > 0) {
      const selected = incidents.filter(inc => selectedIncidents.includes(inc.id));
      const commonDisasterType = selected.every(inc => inc.disaster_type === selected[0].disaster_type) 
        ? selected[0].disaster_type : '';
      const commonCategory = selected.every(inc => inc.category === selected[0].category)
        ? selected[0].category : 'Natural Disaster';
      
      setMergeForm(prev => ({
        ...prev,
        disaster_type: commonDisasterType,
        category: commonCategory,
        incident_name: prev.incident_name || `Merged ${commonDisasterType || 'Incident'} - ${new Date().toLocaleDateString()}`,
        summary: prev.summary || `Merged incident containing ${selected.length} related ${commonDisasterType || 'incidents'} from reports`
      }));
    }
  }, [selectedIncidents, incidents]);

  return (
    <div className="min-h-screen bg-gray-50 p-6 relative">
      {/* Notification */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg ${
          notification.type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
        }`}>
          <div className="flex items-center justify-between">
            <span>{notification.message}</span>
            <button onClick={() => setNotification(null)} className="ml-2 text-white">
              ✕
            </button>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Incident Merging</h1>
          <p className="text-gray-600 mt-2">Select and merge related incidents to consolidate reporting.</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Incidents</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total || 0}</div>
              <p className="text-xs text-muted-foreground">In your area</p>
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
              <p className="text-xs text-muted-foreground">Total in active incidents</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Affected Individuals</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalIndividuals || 0}</div>
              <p className="text-xs text-muted-foreground">Total in active incidents</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content with Tabs */}
        <div className="bg-white rounded-xl shadow">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="p-6 border-b">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="list">Incident List</TabsTrigger>
                <TabsTrigger value="merge" disabled={selectedIncidents.length < 2}>
                  Merge Form {selectedIncidents.length >= 2 && `(${selectedIncidents.length} selected)`}
                </TabsTrigger>
              </TabsList>
            </div>
            
            <TabsContent value="list" className="p-6 m-0">
              <IncidentListTab
                incidents={incidents}
                selectedIncidents={selectedIncidents}
                onIncidentSelection={handleIncidentSelection}
                onMergeClick={handleMergeButtonClick}
                onRefresh={refresh}
                loading={loading}
                onBack={handleBackToList}
              />
            </TabsContent>
            
            <TabsContent value="merge" className="p-6 m-0">
              <MergeFormTab
                incidents={incidents}
                selectedIncidents={selectedIncidents}
                mergeForm={mergeForm}
                setMergeForm={setMergeForm}
                onSubmit={handleMergeSubmit}
                onBack={handleBackToList}
                merging={merging}
              />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
