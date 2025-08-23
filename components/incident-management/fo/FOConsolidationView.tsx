"use client";
import React, { useEffect, useMemo, useState } from 'react';
import IncidentConsolidationDialog from './IncidentConsolidationDialog';
import { toast } from 'sonner';

export default function FOConsolidationView() {
  const [details, setDetails] = useState<any[]>([]);
  const [incidents, setIncidents] = useState<any[]>([]);
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [dialogOpen, setDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalIncidentId, setModalIncidentId] = useState<string | null>(null);
  const [modalDetails, setModalDetails] = useState<any[]>([]);
  const [modalLoading, setModalLoading] = useState(false);
  const [unmergeLoading, setUnmergeLoading] = useState<Record<string, boolean>>({});

  useEffect(() => {
    // loadIncidents is declared below and used elsewhere (refresh after unmerge)
    loadIncidents();
  }, []);

  // Exposed loader so other actions can refresh the list
  const loadIncidents = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/incidents');
      if (!res.ok) return setIncidents([]);
      const data = await res.json();
      setIncidents(data || []);
    } catch (e) {
      console.error(e);
      setIncidents([]);
    } finally {
      setLoading(false);
    }
  };

  // per-incident loading for unmerge actions

  const selectedList = useMemo(() => Object.keys(selected).filter(id => selected[id]).map(id => {
    // try to find detail object either in modalDetails or details arrays
    return (modalDetails.find((d:any) => d.id === id) || details.find((d:any) => d.id === id) || null);
  }).filter(Boolean), [details, modalDetails, selected]);

  const toggle = (id: string) => setSelected(s => ({ ...s, [id]: !s[id] }));

  const openIncidentDetails = async (incidentId: string) => {
    setModalIncidentId(incidentId);
    setModalOpen(true);
    setModalLoading(true);
    try {
      const res = await fetch(`/api/incidents/details?incidentId=${incidentId}`);
      if (!res.ok) {
        setModalDetails([]);
        return;
      }
      const data = await res.json();
      setModalDetails(data || []);
    } catch (e) {
      console.error(e);
      setModalDetails([]);
    } finally {
      setModalLoading(false);
    }
  }

  const unmergeIncident = async (targetIncidentId: string) => {
    if (!targetIncidentId) return;
    const ok = window.confirm('Unmerge this incident? This will attempt to restore the original incident(s).');
    if (!ok) return;
    try {
      setUnmergeLoading(s => ({ ...s, [targetIncidentId]: true }));
      const res = await fetch(`/api/incidents/merge?incidentId=${encodeURIComponent(targetIncidentId)}`, { method: 'DELETE' });
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        console.error('Failed to unmerge', body);
        toast.error('Failed to unmerge incident');
        return;
      }
      toast.success('Unmerge successful');

      // refresh modal details if open
      if (modalIncidentId) {
        try {
          setModalLoading(true);
          const r = await fetch(`/api/incidents/details?incidentId=${modalIncidentId}`);
          const data = await r.json().catch(() => []);
          setModalDetails(data || []);
        } catch (e) {
          console.error(e);
        } finally {
          setModalLoading(false);
        }
      }

      // refresh incidents table
      await loadIncidents();
    } catch (e) {
      console.error('Unmerge error', e);
      toast.error('Unmerge failed');
    } finally {
      setUnmergeLoading(s => ({ ...s, [targetIncidentId]: false }));
    }
  }

  const submitConsolidation = async (detailIds: string[], consolidatedName?: string, jurisdiction?: any, mergeNotes?: string) => {
    const payload: any = { detailIds, mergeNotes };
    if (consolidatedName) payload.consolidatedName = consolidatedName;
    if (jurisdiction) payload.jurisdiction = jurisdiction;

    const res = await fetch('/api/incidents/assign-parent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Failed');
    // refresh
    const refreshed = await fetch('/api/incidents/details');
    setDetails(await refreshed.json());
  }

  return (
  <div className="p-4 bg-white rounded shadow">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold">Field Office — Consolidation</h3>
        <div>
          <button className="px-3 py-1 bg-blue-600 text-white rounded" onClick={() => setDialogOpen(true)} disabled={selectedList.length === 0}>Consolidate selected ({selectedList.length})</button>
        </div>
      </div>

      {loading && <div className="text-sm text-gray-500">Loading...</div>}

      <div className="overflow-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b">
              <th className="p-2">Incident</th>
              <th className="p-2">Reported</th>
              <th className="p-2">Location</th>
              <th className="p-2">Affected families</th>
              <th className="p-2">Affected individuals</th>
              <th className="p-2">Details</th>
              <th className="p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {incidents.map(inc => {
              const regionName = (inc.region && typeof inc.region === 'object') ? (inc.region.name || '') : (inc.region || '');
              const location = inc.city_municipality || regionName || '';
              return (
                <tr key={inc.id} className="border-b">
                  <td className="p-2 font-medium">{inc.incident_name || '—'}</td>
                  <td className="p-2">{inc.reported_datetime ? new Date(inc.reported_datetime).toLocaleString() : '—'}</td>
                  <td className="p-2">{location || '—'}</td>
                  <td className="p-2">{inc.total_affected_families ?? 0}</td>
                  <td className="p-2">{inc.total_affected_individuals ?? 0}</td>
                  <td className="p-2">{inc.total_details ?? 0} reports</td>
                  <td className="p-2">
                    <button className="px-3 py-1 bg-gray-100 rounded mr-2" onClick={() => openIncidentDetails(inc.id)}>View reports</button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Modal: incident details for a single incident */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-11/12 max-w-3xl bg-white rounded shadow p-4">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-lg font-semibold">Incident reports</h3>
              <button onClick={() => { setModalOpen(false); setModalDetails([]); setModalIncidentId(null); }} className="text-sm text-gray-600">Close</button>
            </div>
            {modalLoading && <div className="text-sm text-gray-500">Loading...</div>}
            {!modalLoading && (
              <div className="overflow-auto max-h-80">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left border-b">
                      <th className="p-2"><input type="checkbox" onChange={(e) => {
                        const checked = e.target.checked;
                        const newSel = { ...selected };
                        modalDetails.forEach((d: any) => newSel[d.id] = checked);
                        setSelected(newSel);
                      }} /></th>
                      <th className="p-2">Reported</th>
                      <th className="p-2">Location</th>
                      <th className="p-2">Families</th>
                      <th className="p-2">Individuals</th>
                      <th className="p-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {modalDetails.map(d => {
                      const regionName = (d.region && typeof d.region === 'object') ? (d.region.name || '') : (d.region || '');
                      const location = [d.city_municipality, d.barangay].filter(Boolean).join(', ');
                      return (
                        <tr key={d.id} className="border-b">
                          <td className="p-2"><input type="checkbox" checked={!!selected[d.id]} onChange={() => toggle(d.id)} /></td>
                          <td className="p-2">{d.reported_datetime ? new Date(d.reported_datetime).toLocaleString() : '—'}</td>
                                <td className="p-2">
                                  {/* Show original LGU incident name (if child) above the barangay/location for clarity */}
                                  {d.original_incident_name ? (
                                    <div className="text-sm font-medium">{d.original_incident_name}</div>
                                  ) : null}
                                  <div className="text-xs text-gray-600">{location || regionName || '—'}</div>
                                </td>
                          <td className="p-2">{d.affected_families ?? 0}</td>
                          <td className="p-2">{d.affected_individuals ?? 0}</td>
                          <td className="p-2">{d.detail_status || d.status || '—'}</td>
                          <td className="p-2">
                            <div className="flex gap-2">
                              <button
                                className="px-2 py-1 text-sm rounded border text-red-600"
                                onClick={() => unmergeIncident(d.incident_id || d.incidentId || d.original_incident_id || d.parentIncidentId || '')}
                                disabled={!!unmergeLoading[d.incident_id || d.incidentId || d.original_incident_id || d.parentIncidentId || '']}
                              >
                                {unmergeLoading[d.incident_id || d.incidentId || d.original_incident_id || d.parentIncidentId || ''] ? 'Unmerging...' : 'Unmerge'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
            <div className="flex justify-end gap-2 mt-3">
              <button className="px-3 py-1 rounded border" onClick={() => { setModalOpen(false); setModalDetails([]); setModalIncidentId(null); }}>Done</button>
            </div>
          </div>
        </div>
      )}

  <IncidentConsolidationDialog open={dialogOpen} onClose={() => setDialogOpen(false)} selectedDetails={selectedList} onSubmit={submitConsolidation} />
    </div>
  )
}
