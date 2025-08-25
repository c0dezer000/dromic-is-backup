
"use client";
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { signOut } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { AlertTriangle, Users, Clock, MapPin, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import IncidentDetailForm from '@/components/incident-management/lgu/forms/incident-detail-form';
import IncidentDataTable from '@/components/incident-management/lgu/tables/IncidentDataTable';
import ReportsAnalyticsPanel from '@/components/incident-management/lgu/ReportsAnalyticsPanel';

interface Incident {
  id: string;
  incident_name: string;
  disaster_type: string;
  category: string;
  overall_status: string;
  reported_datetime: string;
  region: string;
  created_by_name: string;
  created_by_office: string;
  total_affected_families: number;
  total_affected_individuals: number;
  total_details: number;
  validated_details: number;
  pending_details: number;
}

// Fetch incidents from API
export default function IncidentDashboard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const incidentId = searchParams.get('incidentId');
  
  const [activeTab, setActiveTab] = useState('my-reports');
  // Remove modal logic
  const { data: session } = useSession();
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalReports: 0,
    forValidation: 0,
    validated: 0,
    draftReports: 0,
    activeIncidents: 0
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch incidents
        const incidentsResponse = await fetch('/api/incidents');
        if (incidentsResponse.ok) {
          const incidentsData = await incidentsResponse.json();
          setIncidents(incidentsData);
        }

        // Fetch real-time stats
        const statsResponse = await fetch('/api/incidents/stats');
        if (statsResponse.ok) {
          const statsData = await statsResponse.json();
          setStats(statsData);
        }
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Handle URL changes and tab switching based on incidentId
  useEffect(() => {
    if (incidentId) {
      setActiveTab('reports-analytics');
    }
  }, [incidentId]);

  const refreshIncidents = async () => {
    setLoading(true);
    try {
      // Fetch incidents
      const incidentsResponse = await fetch('/api/incidents');
      if (incidentsResponse.ok) {
        const incidentsData = await incidentsResponse.json();
        setIncidents(incidentsData);
      }

      // Fetch updated stats
      const statsResponse = await fetch('/api/incidents/stats');
      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        setStats(statsData);
      }
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Use session user data
  const user = {
    name: session?.user?.name || 'User',
    email: session?.user?.email || '',
    userLevel: { position: session?.user?.userLevel?.position || 'LGU' }
  };

  // ...existing code...
  return (
    <div className="min-h-screen bg-gray-50 p-6 relative">
      {/* Logout Button aligned to top right */}
      <button
        onClick={() => signOut()}
        className="absolute top-0 right-0 mt-4 mr-4 px-4 py-2 bg-red-600 text-white rounded-lg shadow hover:bg-red-700 transition-colors"
      >
        Logout
      </button>
      <div className="max-w-7xl mx-auto">
        {/* User Details */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">DROMIC-IS Incident Management</h1>
          <p className="text-gray-600 mt-2">Disaster Risk Reduction and Management Information System</p>
          <div className="mt-4 p-4 rounded-lg bg-white shadow flex flex-col md:flex-row md:items-center md:gap-8">
            <div>
              <span className="font-semibold text-lg text-dromic-blue-700">{user.name}</span>
              <span className="block text-sm text-gray-500">{user.email}</span>
            </div>
            {user.userLevel && (
              <div className="mt-2 md:mt-0">
                <span className="font-medium text-gray-700">Office:</span> {user.userLevel.position}
              </div>
            )}
          </div>
        </div>

        {/* Tabs Navigation */}
        <div className="flex gap-2 mb-8">
          {['my-reports', 'submit-reports', 'validation-workflow', 'reports-analytics'].map(tab => (
            <button
              key={tab}
              className={`px-6 py-3 rounded-t-lg font-medium text-gray-700 bg-gray-100 border-b-2 ${activeTab === tab ? 'border-gray-900 bg-white' : 'border-transparent'}`}
              onClick={() => {
                setActiveTab(tab);
                // Clear incidentId from URL when switching away from reports-analytics
                if (tab !== 'reports-analytics' && incidentId) {
                  router.push('/incidentmanagement');
                }
              }}
            >
              {tab === 'my-reports' && 'My Reports'}
              {tab === 'submit-reports' && 'Submit Reports'}
              {tab === 'validation-workflow' && 'Validation Workflow'}
              {tab === 'reports-analytics' && 'Reports & Analytics'}
            </button>
          ))}
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Total Reports</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalReports}</div>
              <div className="text-sm text-gray-500">Incident detail reports</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>For Validation</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.forValidation}</div>
              <div className="text-sm text-gray-500">Awaiting field officer review</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Validated</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.validated}</div>
              <div className="text-sm text-gray-500">Approved reports</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Draft Reports</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.draftReports}</div>
              <div className="text-sm text-gray-500">Incomplete submissions</div>
            </CardContent>
          </Card>
        </div>

        {/* Tab Content */}
        {activeTab === 'my-reports' && (
          <div className="bg-white rounded-xl shadow p-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-2xl font-bold">My Incident Reports</h2>
                <p className="text-gray-500">Submit and manage incident detail reports for your jurisdiction</p>
              </div>
            </div>
            <div className="mb-6">
              <input
                type="text"
                placeholder="Search by incident name or barangay..."
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-dromic-blue-500"
              />
            </div>
            {/* Debug info - remove in production */}
            {process.env.NODE_ENV === 'development' && (
              <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <h3 className="font-semibold text-yellow-800">Debug Info:</h3>
                <p className="text-sm text-yellow-700">
                  Frontend incidents count: {incidents.length} | 
                  Database total count: {stats.totalReports}
                </p>
              </div>
            )}
            <IncidentDataTable incidents={incidents} onRefresh={refreshIncidents} />
          </div>
        )}
        {activeTab === 'submit-reports' && (
          <div className="bg-white rounded-xl shadow p-8">
            <h2 className="text-2xl font-bold mb-2">Submit Incident Report</h2>
            <p className="text-gray-500 mb-6">Fill out the form below to submit a new incident detail report for your jurisdiction.</p>
            <IncidentDetailForm
              onClose={() => {}}
              onSubmit={(detail: any) => {
                refreshIncidents();
              }}
            />
          </div>
        )}
        {activeTab === 'validation-workflow' && (
          <div className="bg-white rounded-xl shadow p-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-2xl font-bold">Validation Workflow</h2>
                <p className="text-gray-500">Manage reports returned for review by your office.</p>
              </div>
              <div className="flex items-center gap-3">
                <label className="text-sm text-gray-600">From</label>
                <select
                  className="border rounded-md px-3 py-2 text-sm"
                  value={''}
                  onChange={() => { /* intentionally left simple; filtering controlled below if needed */ }}
                >
                  <option value="">All</option>
                  <option value="lgus">Filed by LGU</option>
                  <option value="fo">Filed by FO</option>
                </select>
              </div>
            </div>
            <div className="mb-6">
              <input
                type="text"
                placeholder="Search by incident name or barangay..."
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-dromic-blue-500"
              />
            </div>
            {/* Pass only incidents that have rejected details into the Validation view */}
            <IncidentDataTable incidents={incidents.filter(i => (i as any).has_rejected_details)} onRefresh={refreshIncidents} />
          </div>
        )}
        {activeTab === 'reports-analytics' && (
          <div className="bg-white rounded-xl shadow p-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-2xl font-bold">Reports & Analytics</h2>
                <p className="text-gray-500">Detailed incident reports and analytics</p>
              </div>
              {incidentId && (
                <Button
                  variant="outline"
                  onClick={() => {
                    router.push('/incidentmanagement');
                    setActiveTab('my-reports');
                  }}
                >
                  Back to Reports
                </Button>
              )}
            </div>
            {incidentId ? (
              <ReportsAnalyticsPanel incidentId={incidentId} />
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-500">Select an incident from the "My Reports" tab to view detailed analytics.</p>
                <Button 
                  variant="outline" 
                  onClick={() => setActiveTab('my-reports')}
                  className="mt-4"
                >
                  Go to My Reports
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

