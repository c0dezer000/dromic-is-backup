"use client";

import React, { useEffect, useState } from 'react';
// Tabs removed per design request
import EvacuationDataTable from './EvacuationDataTable';
import ReportsAnalyticsPanel from './ReportsAnalyticsPanel';

export default function EvacuationDashboard({ session }: { session: any }) {
  const [incidents, setIncidents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  useEffect(() => {
    async function fetchIncidents() {
      setLoading(true);
      try {
        const res = await fetch('/api/evacuation-centers?withIncidents=1');
        const json = await res.json();
        setIncidents(json.incidents || []);
      } catch {
        setIncidents([]);
      }
      setLoading(false);
    }
    fetchIncidents();
  }, []);

  // Header and containerization to match incident-management layout
  return (
    <div className="space-y-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Evacuation Center Management</h1>
          <p className="text-gray-600 mt-2">Manage evacuation centers, view summaries, and edit reports.</p>
          {session?.user && (
            <div className="mt-4 p-4 rounded-lg bg-white shadow flex items-center justify-between">
              <div>
                <span className="font-semibold text-lg text-dromic-blue-700">{session.user.name || 'User'}</span>
                <span className="block text-sm text-gray-500">{session.user.email || ''}</span>
              </div>
              <div className="text-sm text-gray-700">{session.user.userLevel?.position || ''}</div>
            </div>
          )}
        </div>

        <ReportsAnalyticsPanel incidents={incidents} />

        <div className="bg-white rounded-xl shadow p-4">
          <div className="mb-4">
            <input placeholder="Search centers or incidents..." value={query} onChange={(e) => setQuery(e.target.value)} className="w-full border rounded px-3 py-2" />
          </div>

          <EvacuationDataTable incidents={incidents.filter((inc: any) => {
            if (!query) return true;
            const q = query.toLowerCase();
            return (inc.name || '').toLowerCase().includes(q) || (inc.evacuationCenters || []).some((c: any) => (c.name || '').toLowerCase().includes(q));
          })} loading={loading} />
        </div>
      </div>
    </div>
  );
}
