
"use client";
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { AlertTriangle, Users, Clock, MapPin, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import IncidentDetailForm from '@/components/forms/incident-detail-form';
import IncidentDataTable from './IncidentDataTable';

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
  const [activeTab, setActiveTab] = useState('my-reports');
  const [showIncidentForm, setShowIncidentForm] = useState(false);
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

  // Prevent parent scroll when modal is open
  if (typeof window !== "undefined") {
    if (showIncidentForm) {
      document.body.classList.add("overflow-hidden");
    } else {
      document.body.classList.remove("overflow-hidden");
    }
  }
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Incident Detail Form Modal */}
        {showIncidentForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
            <div className="bg-white rounded-xl shadow-xl p-0 max-w-4xl w-full relative overflow-hidden">
              <div className="max-h-[95vh] overflow-y-auto p-6">
                <IncidentDetailForm
                  onClose={() => setShowIncidentForm(false)}
                  onSubmit={(detail: any) => {
                    // Refresh incidents list after submission
                    refreshIncidents();
                    setShowIncidentForm(false);
                  }}
                />
              </div>
            </div>
          </div>
        )}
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
              onClick={() => setActiveTab(tab)}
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

        {/* My Incident Reports Section */}
        <div className="bg-white rounded-xl shadow p-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold">My Incident Reports</h2>
              <p className="text-gray-500">Submit and manage incident detail reports for your jurisdiction</p>
            </div>
            <Button
              className="bg-black text-white px-5 py-2 rounded-lg font-semibold flex items-center gap-2"
              onClick={() => setShowIncidentForm(true)}
            >
              + New Report
            </Button>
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
          
          {/* Render dynamic incident cards */}
          <IncidentDataTable incidents={incidents} onRefresh={refreshIncidents} />
        </div>
      </div>
    </div>
  );
}

