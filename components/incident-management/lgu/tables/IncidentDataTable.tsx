"use client";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Eye, Users, Clock, CheckCircle, AlertTriangle, MapPin, Calendar, Loader2, X, Save } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import ActionMenu from '@/components/incident-management/ui/ActionMenu'
import { useSession } from 'next-auth/react'

// Small composer component used inside the inline viewer to post validation thread messages
function DetailThreadComposer({ detailId, incidentId, onPosted }: { detailId: string, incidentId: string, onPosted?: (msg: any) => void }) {
  const [text, setText] = useState('')
  const [posting, setPosting] = useState(false)
  const handlePost = async () => {
    if (!text.trim()) return toast.error('Enter a message')
    setPosting(true)
    try {
      const res = await fetch(`/api/incidents/${incidentId}/details/${detailId}/messages`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body: text })
      })
      const json = await res.json()
      if (!res.ok) {
        toast.error(json?.error || 'Failed to post message')
        return
      }
      setText('')
      toast.success('Message posted')
      // Provide full response (message, updated detail, incident summary)
      onPosted?.({ message: json.message || null, detail: json.detail || null, incident: json.incident || null })
    } catch (e) {
      console.error('Post message error', e)
      toast.error('Failed to post message')
    } finally { setPosting(false) }
  }
  return (
    <div className="mt-3">
      <textarea className="w-full border rounded-md px-3 py-2 text-sm" rows={2} value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a reply..." />
      <div className="flex justify-end mt-2">
        <Button size="sm" onClick={handlePost} disabled={posting || !text.trim()}>{posting ? 'Posting...' : 'Reply'}</Button>
      </div>
    </div>
  )
}

interface Incident {
  id: string;
  incident_name: string;
  disaster_type: string;
  category: string;
  overall_status: string;
  report_type?: string;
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

interface IncidentDataTableProps {
  incidents: Incident[];
  onRefresh?: () => void;
  // Optional callback the parent can provide to start the validation workflow for an incident
  onRequestValidate?: (incidentId: string) => void;
}

  const IncidentDataTable = ({ incidents, onRefresh, onRequestValidate }: IncidentDataTableProps) => {
  const [isGenerating, setIsGenerating] = useState(false)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<string>('ALL') // ALL | INITIAL | PROGRESS | FIRST_AND_FINAL | TERMINAL | VALIDATION
  const [localIncidents, setLocalIncidents] = useState<Incident[]>(incidents)
  // Keep localIncidents in sync when the prop updates
  useEffect(() => {
    setLocalIncidents(incidents || [])
  }, [incidents])
  const { data: session } = useSession()
  const router = useRouter()
  const isFOUser = (() => {
    if (!session || !session.user) return false
    const lvl = (session.user as any).userLevel?.position || ''
    const role = (session.user as any).role || ''
    const position = String(lvl).toLowerCase()
    const roleStr = String(role).toLowerCase()
    return position === 'fo' || position.includes('field') || position.includes('fo') || roleStr === 'fo' || roleStr.includes('field') || roleStr.includes('fo')
  })()
  const NEW_THRESHOLD_MS = 24 * 60 * 60 * 1000 // 24 hours
  const isNewIncident = (inc: any) => {
    try {
      if (!inc?.reported_datetime) return false
      const diff = Date.now() - new Date(inc.reported_datetime).getTime()
      return diff >= 0 && diff <= NEW_THRESHOLD_MS
    } catch {
      return false
    }
  }

  function toggleExpand(id: string) {
    setExpandedId((prev) => (prev === id ? null : id))
  }

  // Prevent navigation/refresh while generating and lock scroll
  useEffect(() => {
    if (!isGenerating) return
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', handler)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('beforeunload', handler)
      document.body.style.overflow = prev
    }
  }, [isGenerating])
  const handleDeleteIncident = async (incidentId: string) => {
    // show confirmation modal handled elsewhere via setToDeleteId
    setToDeleteId(incidentId)
  };

  const [toDeleteId, setToDeleteId] = useState<string | null>(null)

  const confirmDelete = async () => {
    if (!toDeleteId) return
    try {
      const response = await fetch(`/api/incidents?id=${toDeleteId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        toast.success('Incident deleted successfully')
        setToDeleteId(null)
        onRefresh?.(); // Refresh the incidents list
      } else {
        const error = await response.json();
        toast.error(`Failed to delete incident: ${error.error}`);
      }
    } catch (error) {
      console.error('Error deleting incident:', error);
      toast.error('An error occurred while deleting the incident');
    }
  }
  const filteredIncidents = (localIncidents || incidents).filter(i => {
    if (activeTab === 'ALL') return true
    if (activeTab === 'VALIDATION') return Boolean((i as any).has_rejected_details)
    return ((i.report_type||'').toUpperCase() === activeTab)
  })
    const tabs = [
    { key: 'ALL', label: `All (${(localIncidents || incidents).length})` },
    { key: 'INITIAL', label: `Initial (${(localIncidents || incidents).filter(i => (i.report_type||'').toUpperCase() === 'INITIAL').length})` },
    { key: 'PROGRESS', label: `Progress (${(localIncidents || incidents).filter(i => (i.report_type||'').toUpperCase() === 'PROGRESS').length})` },
    { key: 'FIRST_AND_FINAL', label: `First & Final (${(localIncidents || incidents).filter(i => (i.report_type||'').toUpperCase() === 'FIRST_AND_FINAL').length})` },
    { key: 'TERMINAL', label: `Terminal (${(localIncidents || incidents).filter(i => (i.report_type||'').toUpperCase() === 'TERMINAL').length})` },
    { key: 'VALIDATION', label: `Validation (${(localIncidents || incidents).filter(i => (i as any).has_rejected_details).length})` },
  ]

  return (
    <div className="space-y-4">
      {/* Tabs / quick filters for report types */}
      <div className="flex items-center gap-2 mb-2">
        {tabs.map(t => (
          <Button
            key={t.key}
            variant={activeTab === t.key ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setActiveTab(t.key)}
          >
            {t.label}
          </Button>
        ))}
      </div>

  {/* Filtered list */}
  {filteredIncidents.map((incident) => {
        // Ensure incident.incident_name is always a string
        let incidentName = 'Unknown Incident';
        if (typeof incident.incident_name === 'string') {
          incidentName = incident.incident_name;
        } else if (incident.incident_name && typeof incident.incident_name === 'object') {
          incidentName = 'name' in incident.incident_name ? (incident.incident_name as any).name : JSON.stringify(incident.incident_name);
        }
        // Ensure region is always a string
        let regionDisplay = 'Unknown Region';
        if (typeof incident.region === 'string') {
          regionDisplay = incident.region;
        } else if (incident.region && typeof incident.region === 'object') {
          regionDisplay = 'name' in incident.region ? (incident.region as any).name : JSON.stringify(incident.region);
        }
        // Placeholder for report generation
        const handleGenerateReport = async () => {
          setIsGenerating(true)
          try {
            const res = await fetch('/api/incidents/generate-report', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                incidentId: incident.id,
              }),
            });
            const result = await res.json();
            if (result.webViewLink) {
              window.open(result.webViewLink, '_blank');
            } else {
              toast.error(result.error || 'Failed to generate report');
            }
          } catch (err) {
            toast.error('Error generating report');
          } finally {
            setIsGenerating(false)
          }
        };
        return (
          <Card key={incident.id} className="border rounded-lg mb-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-xl font-semibold flex items-center gap-2">
                <div className="flex items-center gap-2">
                  <span>{incidentName}</span>
                  {isNewIncident(incident) ? <Badge variant="destructive" className="ml-1">New</Badge> : null}
                  {(incident as any).has_rejected_details ? <Badge variant="destructive" className="ml-1">Returned</Badge> : null}
                </div>
                {incident.overall_status === 'Active' ? <AlertTriangle className="h-4 w-4 text-red-500" /> : null}
                {incident.overall_status === 'Monitoring' ? <Clock className="h-4 w-4 text-yellow-500" /> : null}
                {incident.overall_status === 'Resolved' ? <CheckCircle className="h-4 w-4 text-green-500" /> : null}
              </CardTitle>
              <ActionMenu
                actions={[
                  { label: 'View Details', onClick: () => router.push(`/incidentmanagement?incidentId=${encodeURIComponent(incident.id)}`) },
                  // FO users can jump straight to the validation workflow for this incident
                  ...(isFOUser ? [{ label: 'Validate', onClick: () => { onRequestValidate?.(incident.id) } }] : []),
                  // LGU users can add evacuation centers (opens full-page one-pager)
                  ...(!isFOUser ? [{ label: 'Add evacuation center', onClick: () => { router.push(`/dashboard/evacuation?incidentId=${encodeURIComponent(incident.id)}`) } }] : []),
                  { label: isGenerating ? 'Generating...' : 'Generate Report', onClick: () => { if (!isGenerating) handleGenerateReport() } },
                  { label: 'Delete', onClick: () => handleDeleteIncident(incident.id), danger: true },
                ]}
              />
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-2">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-blue-500" />
                  <div>
                    <div className="font-medium">{typeof incident.total_affected_families === 'number' ? incident.total_affected_families.toLocaleString() : '0'}</div>
                    <div className="text-gray-500">Families</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-green-500" />
                  <div>
                    <div className="font-medium">{typeof incident.total_affected_individuals === 'number' ? incident.total_affected_individuals.toLocaleString() : '0'}</div>
                    <div className="text-gray-500">Individuals</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <div>
                    <div className="font-medium">{typeof incident.validated_details === 'number' ? incident.validated_details : 0}/{typeof incident.total_details === 'number' ? incident.total_details : 0}</div>
                    <div className="text-gray-500">Validated Reports</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-yellow-500" />
                  <div>
                    <div className="font-medium">{typeof incident.pending_details === 'number' ? incident.pending_details : 0}</div>
                    <div className="text-gray-500">Pending Validation</div>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4 text-sm text-gray-600 mb-2">
                <span className="flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  {regionDisplay}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  {incident.reported_datetime ? new Date(incident.reported_datetime).toLocaleDateString() : 'Unknown Date'}
                </span>
                <Badge variant="outline">{incident.disaster_type || 'Unknown Type'}</Badge>
                <Badge variant="outline">{incident.report_type || 'Unknown Report'}</Badge>
                <Badge variant="outline">{incident.overall_status || 'Unknown Status'}</Badge>
              </div>
              <div className="text-sm text-gray-600">
                <span className="font-medium">Created by:</span> {incident.created_by_name || 'Unknown'} ({incident.created_by_office || 'Unknown'})
              </div>
              {/* Inline viewer/editor when expanded */}
              {expandedId === incident.id && (
                <IncidentInlineViewer
                  incidentId={incident.id}
                  onClose={() => setExpandedId(null)}
                  onSaved={() => {
                    setExpandedId(null)
                    onRefresh?.()
                  }}
                  onIncidentUpdate={(summary: any) => {
                    if (!summary || !summary.id) return
                    setLocalIncidents((prev) => {
                      const copy = JSON.parse(JSON.stringify(prev || [])) as any[]
                      const idx = copy.findIndex(c => c.id === summary.id)
                      if (idx >= 0) {
                        copy[idx] = { ...copy[idx], ...summary }
                      }
                      return copy
                    })
                  }}
                />
              )}
            </CardContent>
          </Card>
        );
  })}
  {/* Evacuation center one-pager opens in a separate page under /dashboard/evacuation */}
      {incidents.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-gray-300" />
          <p>No incidents found matching your criteria.</p>
        </div>
      )}
      {isGenerating && (
        <div className="fixed inset-0 z-[1000] bg-black/40 backdrop-blur-sm flex items-center justify-center">
          <div className="bg-white rounded-lg p-6 shadow-lg flex items-center gap-3">
            <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
            <div>
              <p className="font-medium">Generating report...</p>
              <p className="text-sm text-gray-500">Please wait. Don’t close or navigate away.</p>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation modal */}
      {toDeleteId && (
        <div className="fixed inset-0 z-[1100] bg-black/50 flex items-center justify-center">
          <div className="bg-white rounded-lg p-6 w-full max-w-md shadow-lg">
            <h3 className="text-lg font-semibold mb-2">Confirm delete</h3>
            <p className="text-sm text-gray-600 mb-4">Are you sure you want to delete this incident? This action cannot be undone.</p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setToDeleteId(null)}>Cancel</Button>
              <Button className="bg-red-600 hover:bg-red-700 text-white" onClick={confirmDelete}>Delete</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Inline viewer/editor component for incident details
function IncidentInlineViewer({ 
  incidentId, 
  onClose, 
  onSaved,
  onIncidentUpdate,
}: { 
  incidentId: string
  onClose: () => void
  onSaved?: () => void 
  onIncidentUpdate?: (summary: any) => void
}) {
  const router = useRouter()
  // session used to determine user role (FO vs LGU)
  const { data: session } = useSession()
  const isFO = (() => {
    if (!session || !session.user) return false
    const lvl = (session.user as any).userLevel?.position || ''
    const role = (session.user as any).role || ''
    const position = String(lvl).toLowerCase()
    const roleStr = String(role).toLowerCase()
    return position === 'fo' || position.includes('field') || position.includes('fo') || roleStr === 'fo' || roleStr.includes('field') || roleStr.includes('fo')
  })()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [data, setData] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  const [unmergeLoadingMap, setUnmergeLoadingMap] = useState<Record<string, boolean>>({})
  
  // Location data states
  const [regions, setRegions] = useState<any[]>([])
  const [provinces, setProvinces] = useState<any[]>([])
  const [cities, setCities] = useState<any[]>([])
  const [barangays, setBarangays] = useState<any[]>([])
  
  // Filtered location options
  const [filteredProvinces, setFilteredProvinces] = useState<any[]>([])
  const [filteredCities, setFilteredCities] = useState<any[]>([])
  const [filteredBarangays, setFilteredBarangays] = useState<any[]>([])

  // Utility: determine if a detail row is effectively empty (no location, counts 0, no summary)
  const isBlank = (v: any) => v == null || String(v).trim() === ''
  const isDetailEmpty = (det: any) => {
    if (!det) return true
    // Require barangay to consider a row as filled (this is an "Affected Barangay" block)
    const missingBarangay = isBlank(det.barangay)
    const zeroNums = Number(det.affected_families || 0) === 0
      && Number(det.affected_individuals || 0) === 0
      && Number(det.families_4ps || 0) === 0
      && Number(det.partially_damaged || 0) === 0
      && Number(det.totally_damaged || 0) === 0
    const noSummary = isBlank(det.summary)
    // Consider empty if no barangay and no other meaningful content
    return missingBarangay && zeroNums && noSummary
  }
  // For rendering: show temp rows even if empty so the user can start filling them
  const isRenderableDetail = (det: any) => {
    if (!det) return false
    const hasThread = Array.isArray(det.validation_thread) && det.validation_thread.length > 0
    return !isDetailEmpty(det) || !!det._temp || hasThread
  }


  useEffect(() => {
    let mounted = true
    setLoading(true)
    setError(null)
    
    // Load location data and incident data in parallel
    Promise.all([
      fetch('/data/psgc_regions_1q23.json').then(r => r.json()).catch(() => []),
      fetch('/data/psgc_provinces_1q23.json').then(r => r.json()).catch(() => []),
      fetch('/data/psgc_cities_1q23.json').then(r => r.json()).catch(() => []),
      fetch('/data/psgc_barangays_1q23.json').then(r => r.json()).catch(() => []),
      fetch(`/api/incidents/${incidentId}`).then(async (r) => {
        const json = await r.json()
        if (!r.ok) throw new Error(json?.error || 'Failed to load')
        return json
      })
    ])
    .then(([regionData, provinceData, cityData, barangayData, incidentData]) => {
      if (!mounted) return
      setRegions(regionData)
      setProvinces(provinceData)
      setCities(cityData)
      setBarangays(barangayData)

      // Clone incident data
      const normalized: any = incidentData ? JSON.parse(JSON.stringify(incidentData)) : { incident_details: [] }

      // If there are details, enrich the first one from incident-level fields when missing
      if (Array.isArray(normalized.incident_details) && normalized.incident_details.length > 0) {
        const first = normalized.incident_details[0]
        if (first) {
          if (!first.sub_category) {
            first.sub_category = first.sub_category || first.subcategory || normalized.sub_category || normalized.subcategory || ''
          }
          // Fill missing location pieces on detail from incident-level fields and any *_name fields.
          first.region = first.region || first.region_name || normalized.region || normalized.region_name || ''
          first.province = first.province || first.province_name || normalized.province || normalized.province_name || ''
          first.city_municipality = first.city_municipality || first.city_name || normalized.city_municipality || normalized.city || normalized.city_name || ''
          first.barangay = first.barangay || first.barangay_name || normalized.barangay || normalized.barangay_name || ''
        }
      }

      // Ensure incident-level sub_category is present for the incident object used by the form
      normalized.sub_category = normalized.sub_category || normalized.subcategory || normalized.incident_details?.[0]?.sub_category || ''

      setData(normalized)

  // Helper to extract a usable string from different API shapes: code string, name string, or {code,name} object
  const extractVal = (val: any) => {
        if (val == null) return ''
        if (typeof val === 'string' || typeof val === 'number') return String(val).trim()
        if (typeof val === 'object') {
          if (val.code) return String(val.code).trim()
          if (val.name) return String(val.name).trim()
          try { return JSON.stringify(val) } catch { return '' }
        }
        return String(val).trim()
      }

      const findRegionCode = (val: any) => {
        const v = extractVal(val)
        if (!v) return ''
        const byCode = regionData.find((r: any) => r.code === v)
        if (byCode) return byCode.code
        const byName = regionData.find((r: any) => r.name.toLowerCase() === v.toLowerCase())
        if (byName) return byName.code
        return ''
      }

  const findProvinceCode = (val: any, regionCode?: string) => {
        const v = extractVal(val)
        if (!v) return ''
        const byCode = provinceData.find((p: any) => p.code === v)
        if (byCode) return byCode.code
        const byName = provinceData.find((p: any) => (regionCode ? p.region === regionCode : true) && p.name.toLowerCase() === v.toLowerCase())
        if (byName) return byName.code
        return ''
      }

  const findCityCode = (val: any, provinceCode?: string) => {
        const v = extractVal(val)
        if (!v) return ''
        const byCode = cityData.find((c: any) => c.code === v)
        if (byCode) return byCode.code
        const byName = cityData.find((c: any) => (provinceCode ? c.province === provinceCode : true) && c.name.toLowerCase() === v.toLowerCase())
        if (byName) return byName.code
        return ''
      }

      const findBarangayCode = (val: any, cityCode?: string) => {
        const v = extractVal(val)
        if (!v) return ''
        const byCode = barangayData.find((b: any) => b.code === v)
        if (byCode) return byCode.code
        const byName = barangayData.find((b: any) => (cityCode ? b.city === cityCode : true) && b.name.toString().trim().toLowerCase() === v.toLowerCase())
        if (byName) return byName.code
        return ''
      }

  // Normalize ALL details to PSGC codes so selects bind and display correctly.
  (normalized.incident_details || []).forEach((detail: any) => {
        // derive codes in correct order; also allow deriving parents from children when missing
        let regionCode = findRegionCode(detail.region || detail.region_name || normalized.region || normalized.region_name || '')
        let provinceCode = findProvinceCode(detail.province || detail.province_name || '', regionCode)
        let cityCode = findCityCode(detail.city_municipality || detail.city_name || detail.city || '', provinceCode)
        let barangayCode = findBarangayCode(detail.barangay || detail.barangay_name || '', cityCode)

        // Backfill parents from children if still missing
        if (!cityCode && barangayCode) {
          const br = barangayData.find((b: any) => b.code === barangayCode)
          if (br) cityCode = br.city
        }
        if (!provinceCode && cityCode) {
          const ct = cityData.find((c: any) => c.code === cityCode)
          if (ct) provinceCode = ct.province
        }
        if (!regionCode && provinceCode) {
          const pv = provinceData.find((p: any) => p.code === provinceCode)
          if (pv) regionCode = pv.region
        }

  // Assign resolved codes; if unresolved, clear to '' so the row counts as empty
  detail.region = regionCode || ''
  detail.province = provinceCode || ''
  detail.city_municipality = cityCode || ''
  detail.barangay = barangayCode || ''
      })

      // Seed filtered lists using the first non-empty detail, if any
      const firstNonEmpty = (normalized.incident_details || []).find((det: any) => !isDetailEmpty(det))
      if (firstNonEmpty) {
        if (firstNonEmpty.region) setFilteredProvinces(provinceData.filter((p: any) => p.region === firstNonEmpty.region))
        if (firstNonEmpty.province) setFilteredCities(cityData.filter((c: any) => c.province === firstNonEmpty.province))
        if (firstNonEmpty.city_municipality) setFilteredBarangays(barangayData.filter((b: any) => b.city === firstNonEmpty.city_municipality))
      } else {
        setFilteredProvinces([])
        setFilteredCities([])
        setFilteredBarangays([])
      }

      // commit normalized data
      setData(normalized)
    })
    .catch((e) => {
      if (!mounted) return
      setError(String(e))
    })
    .finally(() => mounted && setLoading(false))
    
    return () => { mounted = false }
  }, [incidentId])

  function updateField(path: string, value: any) {
    setData((prev: any) => {
      const copy = JSON.parse(JSON.stringify(prev || {}))
      const parts = path.split('.')
      let cur: any = copy
      for (let i = 0; i < parts.length - 1; i++) {
        if (cur[parts[i]] == null) cur[parts[i]] = {}
        cur = cur[parts[i]]
      }
      cur[parts[parts.length - 1]] = value
      return copy
    })
  }

  // Location change handlers
  const handleRegionChange = (code: string) => {
    updateField('incident_details.0.region', code)
    const matchedProvinces = provinces.filter((p: any) => p.region === code)
    setFilteredProvinces(matchedProvinces)
    setFilteredCities([])
    setFilteredBarangays([])
    updateField('incident_details.0.province', '')
    updateField('incident_details.0.city_municipality', '')
    updateField('incident_details.0.barangay', '')
  }

  const handleProvinceChange = (code: string) => {
    updateField('incident_details.0.province', code)
    const matchedCities = cities.filter((c: any) => c.province === code)
    setFilteredCities(matchedCities)
    setFilteredBarangays([])
    updateField('incident_details.0.city_municipality', '')
    updateField('incident_details.0.barangay', '')
  }

  const handleCityChange = (code: string) => {
    updateField('incident_details.0.city_municipality', code)
    const matchedBarangays = barangays.filter((b: any) => b.city === code)
    setFilteredBarangays(matchedBarangays)
    updateField('incident_details.0.barangay', '')
  }

  async function save() {
    if (!data) return
    setSaving(true)
    try {
      const d = data
      const payload: any = {
        incident_name: d.incident_name,
        disaster_type: d.disaster_type,
        category: d.category,
        sub_category: d.sub_category || d.subcategory || null,
        report_type: d.report_type,
        validation_decision: d.validation_decision,
        validation_comments: d.validation_comments,
      }

      // Map non-empty incident_details into payload.incident_details
      const details = (d.incident_details || [])
        .filter((det: any) => !isDetailEmpty(det))
        .map((det: any) => {
        const regionName = regions.find((r: any) => r.code === det.region)?.name || det.region || ''
        const provinceName = provinces.find((p: any) => p.code === det.province)?.name || det.province || ''
        const cityName = cities.find((c: any) => c.code === det.city_municipality)?.name || det.city_municipality || ''
        const barangayName = barangays.find((b: any) => b.code === det.barangay)?.name || det.barangay || ''

        return {
          id: det.id,
          region_name: regionName,
          province: det.province || '',
          province_name: provinceName,
          city: det.city_municipality || '',
          city_name: cityName,
          city_municipality: det.city_municipality || '',
          barangay: det.barangay || '',
          barangay_name: barangayName,
          affected_families: Number(det.affected_families || 0),
          affected_individuals: Number(det.affected_individuals || 0),
          families_4ps: Number(det.families_4ps || 0),
          partially_damaged: Number(det.partially_damaged || 0),
          totally_damaged: Number(det.totally_damaged || 0),
          detail_status: det.detail_status || '',
          summary: det.summary || '',
          reported_datetime: det.reported_datetime || null,
          disaster_type: det.disaster_type || d.disaster_type || '',
          sub_category: det.sub_category || d.sub_category || '',
        }
      })

      payload.incident_details = details

      const res = await fetch(`/api/incidents/${incidentId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const json = await res.json()
      if (!res.ok) {
        toast.error('Save failed: ' + (json?.error || JSON.stringify(json)))
        return
      }

      setData(json)
      toast.success('Incident details saved')
      onSaved?.()
      router.refresh()
    } catch (e) {
      console.error(e)
      toast.error('Unexpected error')
    } finally {
      setSaving(false)
    }
  }

  // Validate a single detail (FO action). Server endpoint expected: POST /api/incidents/:incidentId/details/:detailId/validate
  async function validateDetail(detailId: string | number, originalIdx: number) {
    if (!data) return
    const det = data.incident_details?.[originalIdx]
    if (!det) return
    const decision = det.validation_decision || ''
    const comment = det.validation_comments || ''
    if (!decision) {
      toast.error('Please select a decision before saving')
      return
    }
    if (decision === 'rejected' && !comment.trim()) {
      toast.error('Please provide a comment when rejecting')
      return
    }
    try {
      const res = await fetch(`/api/incidents/${incidentId}/details/${encodeURIComponent(String(detailId))}/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ decision, comment })
      })
      const json = await res.json().catch(() => null)
      if (!res.ok) {
        console.error('Validation failed', json)
        toast.error(json?.error || 'Validation failed')
        return
      }
      // Response shape: { ok: true, detail: <updatedDetail>, incident: <incidentSummary> }
      const returnedDetail = (json && json.detail) ? json.detail : (json || null)
      const incidentSummary = json?.incident || null
  // merge returned detail (and optional incident summary) into current inline viewer state
      setData((prev: any) => {
        const copy = JSON.parse(JSON.stringify(prev || {}))
        if (!copy.incident_details) copy.incident_details = []
        if (returnedDetail) {
          // find existing index for the detail id
          const idx = copy.incident_details.findIndex((x: any) => x.id === returnedDetail.id)
          if (idx >= 0) {
            copy.incident_details[idx] = returnedDetail
          } else if (typeof originalIdx === 'number') {
            copy.incident_details[originalIdx] = returnedDetail
          }
        }
        if (incidentSummary) {
          if (typeof incidentSummary.validated_details === 'number') copy.validated_details = incidentSummary.validated_details
          if (typeof incidentSummary.pending_details === 'number') copy.pending_details = incidentSummary.pending_details
          if (typeof incidentSummary.total_details === 'number') copy.total_details = incidentSummary.total_details
        }
        return copy
      })
  // inform parent card to update counts immediately
  if (incidentSummary && typeof onIncidentUpdate === 'function') onIncidentUpdate(incidentSummary)
      toast.success('Validation saved')
    } catch (e) {
      console.error('Validate error', e)
      toast.error('Validation request failed')
    }
  }

  if (loading) {
    return (
      <div className="mt-4 p-4 bg-gray-50 border-t border-gray-200 rounded-b-lg">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading details...
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="mt-4 p-4 bg-red-50 border-t border-red-200 rounded-b-lg">
        <div className="text-sm text-red-600">Error: {error}</div>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="mt-4 p-4 bg-gray-50 border-t border-gray-200 rounded-b-lg">
        <div className="text-sm text-gray-500">No details available</div>
      </div>
    )
  }

  const d = data
  const dd = d.incident_details?.[0] || {}

  // Group incident details by the original LGU incident they were filed under
  const groups: Record<string, { original_incident_name: string; items: Array<{ det: any; idx: number }> }> = {}
  ;(d.incident_details || []).forEach((det: any, idx: number) => {
    const key = det.original_incident_id || det.incident_id || det.incidentId || `__local_${idx}`
    const name = det.original_incident_name || det.original_incident || det.originalIncidentName || ''
    if (!groups[key]) groups[key] = { original_incident_name: name, items: [] }
    groups[key].items.push({ det, idx })
  })

  return (
    <div className="mt-4 p-6 bg-gray-50 border-t border-gray-200 rounded-b-lg">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h4 className="text-lg font-semibold text-gray-800">Incident Details</h4>
          <p className="text-sm text-gray-500">
            Reported: {d.reported_datetime ? new Date(d.reported_datetime).toLocaleString() : (d._computed?.fallbackSummary ? 'See details' : 'Unknown')}
          </p>
        </div>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={onClose}
          className="text-gray-500 hover:text-gray-700"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="space-y-6">
        {/* Basic incident info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Incident Name
            </label>
            <input 
              type="text"
              className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
              value={d.incident_name || ''} 
              onChange={(e) => updateField('incident_name', e.target.value)} 
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Date of Occurrence
            </label>
            <input 
              type="date"
              className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
              value={dd.reported_datetime ? new Date(dd.reported_datetime).toISOString().split('T')[0] : ''} 
              onChange={(e) => updateField('incident_details.0.reported_datetime', e.target.value)} 
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Disaster Type
            </label>
            <input 
              type="text"
              className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
              value={d.disaster_type || ''} 
              onChange={(e) => updateField('disaster_type', e.target.value)} 
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category
            </label>
            <input 
              type="text"
              className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
              value={d.category || ''} 
              onChange={(e) => updateField('category', e.target.value)} 
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Subcategory
            </label>
            <input
              type="text"
              className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={d.sub_category || ''}
              onChange={(e) => updateField('sub_category', e.target.value)}
            />
          </div>
        </div>

        {/* Multiple affected barangays - per-barangay blocks */}
        <div>
          <div className="flex items-center justify-end mb-3">
      <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setData((prev: any) => {
                  const copy = JSON.parse(JSON.stringify(prev || {}))
                  copy.incident_details = copy.incident_details || []
                  copy.incident_details.push({
                    id: undefined,
        _temp: true,
                    // ensure the new temp detail is associated with this incident
                    // so it appears in the same "Filed by LGU" group instead of
                    // creating a new group (which would show as #1)
                    incident_id: incidentId,
                    region: '',
                    province: '',
                    city_municipality: '',
                    barangay: '',
                    affected_families: 0,
                    affected_individuals: 0,
                    families_4ps: 0,
                    partially_damaged: 0,
                    totally_damaged: 0,
                    detail_status: '',
                    summary: '',
                    reported_datetime: null,
                  })
                  return copy
                })
              }}
            >
              + Add affected barangay
            </Button>
          </div>

          {Object.keys(groups).map((groupKey) => {
            const group = groups[groupKey]
            const visibleItems = group.items.filter(({ det }) => isRenderableDetail(det))
            return (
              <div key={groupKey} className="mb-4">
                <div className="mb-3 p-2 bg-gray-100 rounded">
                  <div className="text-sm font-medium">Filed by LGU: {group.original_incident_name || d.incident_name || '—'}</div>
                </div>
                {visibleItems.map(({ det: detail, idx: originalIdx }: any, idxWithinGroup: number) => {
                  const filteredProvs = provinces.filter((p: any) => p.region === detail.region)
                  const filteredCits = cities.filter((c: any) => c.province === detail.province)
                  let filteredBrgys = barangays.filter((b: any) => b.city === detail.city_municipality)
                  if ((filteredBrgys.length === 0) && detail.barangay) {
                    const found = barangays.find((b: any) => b.code === detail.barangay || b.name.toString().trim().toLowerCase() === detail.barangay.toString().trim().toLowerCase())
                    if (found) filteredBrgys = [found]
                  }

                  return (
                    <div key={originalIdx} className="mb-6 p-4 border rounded-md bg-white">
                      <div className="flex items-center justify-between mb-3">
                        <div className="font-medium">Affected Barangay #{idxWithinGroup + 1}</div>
                        <div className="flex items-center gap-2">
                          {(() => {
                            // For unmerge detection, only treat a detail as merged when it carries
                            // explicit merge markers: `merged_into` (points to parent) or
                            // `original_incident_id` (original child id). `incident_id` is
                            // the current owning incident and is present for normal rows,
                            // so it must not be used to infer a merge.
                            const parentId = detail.merged_into || detail.original_incident_id || ''
                            const isMerged = !!(detail.merged_into || detail.original_incident_id)
                            // Show the button if the item is merged (only FO users may unmerge)
                            // OR if it's not the first visible item (Remove) OR if it's a temporary row (user added)
                            const shouldShowButton = isMerged ? isFO : (idxWithinGroup > 0 || detail._temp)
                            if (!shouldShowButton) return null
                            const btnLabel = isMerged ? (unmergeLoadingMap[parentId] ? 'Unmerging...' : 'Unmerge') : 'Remove'
                            const handleClick = async () => {
                                if (isMerged) {
                                  // runtime guard: ensure only FO can trigger unmerge
                                  if (!isFO) {
                                    window.alert('You are not allowed to unmerge incidents.');
                                    return;
                                  }
                                  const ok = window.confirm('Unmerge this incident? This will attempt to restore the original incident(s).')
                                  if (!ok) return
                                  try {
                                    setUnmergeLoadingMap(s => ({ ...s, [parentId]: true }))
                                    const res = await fetch(`/api/incidents/merge?incidentId=${encodeURIComponent(parentId)}`, { method: 'DELETE' })
                                    const body = await res.json().catch(() => null)
                                    if (!res.ok) {
                                      console.error('Failed to unmerge', body)
                                      toast.error('Failed to unmerge incident')
                                      return
                                    }
                                    toast.success('Unmerge successful')
                                    try {
                                      const r = await fetch(`/api/incidents/${incidentId}`)
                                      if (r.ok) {
                                        const json = await r.json().catch(() => null)
                                        if (json) setData(json)
                                      }
                                    } catch (e) {
                                      console.error('Failed to refresh incident after unmerge', e)
                                    }
                                  } catch (e) {
                                    console.error('Unmerge error', e)
                                    toast.error('Unmerge failed')
                                  } finally {
                                    setUnmergeLoadingMap(s => ({ ...s, [parentId]: false }))
                                  }
                                } else {
                                  setData((prev: any) => {
                                    const copy = JSON.parse(JSON.stringify(prev || {}))
                                    copy.incident_details = (copy.incident_details || []).filter((_: any, i: number) => i !== originalIdx)
                                    return copy
                                  })
                                }
                              }
                            return (
                              <Button variant="destructive" size="sm" onClick={handleClick}>
                                {btnLabel}
                              </Button>
                            )
                          })()}
                        </div>
                      </div>

                      <div className="mb-2">
                        <h6 className="text-sm font-medium text-gray-700 mb-1">Location Information</h6>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        <div>
                          <label className="block text-xs text-gray-600 mb-1">Region</label>
                          <select className="w-full border rounded-md px-3 py-2 text-sm" value={detail.region || ''} onChange={(e) => updateField(`incident_details.${originalIdx}.region`, e.target.value)}>
                            <option value="">Select Region</option>
                            {regions.map((r) => (<option key={r.code} value={r.code}>{r.name}</option>))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs text-gray-600 mb-1">Province</label>
                          <select className="w-full border rounded-md px-3 py-2 text-sm" value={detail.province || ''} onChange={(e) => updateField(`incident_details.${originalIdx}.province`, e.target.value)} disabled={!detail.region}>
                            <option value="">Select Province</option>
                            {filteredProvs.map((p) => (<option key={p.code} value={p.code}>{p.name}</option>))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs text-gray-600 mb-1">City/Municipality</label>
                          <select className="w-full border rounded-md px-3 py-2 text-sm" value={detail.city_municipality || ''} onChange={(e) => updateField(`incident_details.${originalIdx}.city_municipality`, e.target.value)} disabled={!detail.province}>
                            <option value="">Select City/Municipality</option>
                            {filteredCits.map((c) => (<option key={c.code} value={c.code}>{c.name}</option>))}
                            {detail.city_municipality && !filteredCits.find((x: any) => x.code === detail.city_municipality) ? (
                              <option key={`tmp-city-${detail.city_municipality}`} value={detail.city_municipality}>{detail.city_municipality}</option>
                            ) : null}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs text-gray-600 mb-1">Barangay</label>
                          <select className="w-full border rounded-md px-3 py-2 text-sm" value={detail.barangay || ''} onChange={(e) => updateField(`incident_details.${originalIdx}.barangay`, e.target.value)} disabled={!detail.city_municipality}>
                            <option value="">Select Barangay</option>
                            {filteredBrgys.map((b) => (<option key={b.code} value={b.code}>{b.name}</option>))}
                            {detail.barangay && !filteredBrgys.find((x: any) => x.code === detail.barangay) ? (
                              <option key={`tmp-brgy-${detail.barangay}`} value={detail.barangay}>{detail.barangay}</option>
                            ) : null}
                          </select>
                        </div>
                      </div>

                      <div className="mt-4">
                        <h6 className="text-sm font-medium text-gray-700 mb-2">Affected Population</h6>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <label className="block text-sm text-gray-600 mb-1">Affected Families</label>
                            <input type="number" min="0" className="w-full border rounded-md px-3 py-2 text-sm" value={detail.affected_families ?? 0} onChange={(e) => updateField(`incident_details.${originalIdx}.affected_families`, Number(e.target.value))} />
                          </div>
                          <div>
                            <label className="block text-sm text-gray-600 mb-1">Affected Individuals</label>
                            <input type="number" min="0" className="w-full border rounded-md px-3 py-2 text-sm" value={detail.affected_individuals ?? 0} onChange={(e) => updateField(`incident_details.${originalIdx}.affected_individuals`, Number(e.target.value))} />
                          </div>
                          <div>
                            <label className="block text-sm text-gray-600 mb-1">4Ps Families</label>
                            <input type="number" min="0" className="w-full border rounded-md px-3 py-2 text-sm" value={detail.families_4ps ?? 0} onChange={(e) => updateField(`incident_details.${originalIdx}.families_4ps`, Number(e.target.value))} />
                          </div>
                        </div>
                      </div>

                      <div className="mt-4">
                        <h6 className="text-sm font-medium text-gray-700 mb-2">Damaged Houses Assessment</h6>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm text-gray-600 mb-1">Partially Damaged Houses</label>
                            <input type="number" min="0" className="w-full border rounded-md px-3 py-2 text-sm" value={detail.partially_damaged ?? 0} onChange={(e) => updateField(`incident_details.${originalIdx}.partially_damaged`, Number(e.target.value))} />
                          </div>
                          <div>
                            <label className="block text-sm text-gray-600 mb-1">Totally Damaged Houses</label>
                            <input type="number" min="0" className="w-full border rounded-md px-3 py-2 text-sm" value={detail.totally_damaged ?? 0} onChange={(e) => updateField(`incident_details.${originalIdx}.totally_damaged`, Number(e.target.value))} />
                          </div>
                        </div>
                      </div>

                      <div className="mt-3">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Summary</label>
                        <textarea className="w-full border rounded-md px-3 py-2 text-sm" rows={3} value={detail.summary || ''} onChange={(e) => updateField(`incident_details.${originalIdx}.summary`, e.target.value)} />
                      </div>

                      {/* Per-detail validation controls for FO, read-only view for LGU */}
                      {isFO ? (
                        <>
                          <div className="mt-4 p-3 border rounded bg-gray-50">
                            <h6 className="text-sm font-medium text-gray-700 mb-2">Field Office Validation</h6>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              <div>
                                <label className="block text-sm text-gray-600 mb-1">Decision</label>
                                <select
                                  className="w-full border rounded-md px-3 py-2 text-sm"
                                  value={detail.validation_decision || ''}
                                  onChange={(e) => updateField(`incident_details.${originalIdx}.validation_decision`, e.target.value)}
                                >
                                  <option value="">No action</option>
                                  <option value="accepted">Accept</option>
                                  <option value="rejected">Reject</option>
                                </select>
                              </div>
                              <div>
                                <label className="block text-sm text-gray-600 mb-1">Comments</label>
                                <textarea
                                  className="w-full border rounded-md px-3 py-2 text-sm"
                                  rows={3}
                                  value={detail.validation_comments || ''}
                                  onChange={(e) => updateField(`incident_details.${originalIdx}.validation_comments`, e.target.value)}
                                  placeholder="Comments (required when rejecting)"
                                />
                              </div>
                            </div>
                            <div className="mt-3 flex justify-end">
                              <Button size="sm" onClick={() => detail.id && validateDetail(detail.id, originalIdx)} disabled={!detail.id}>
                                Save Validation
                              </Button>
                            </div>
                          </div>

                          {/* Show validation thread to FO as well so FO can see LGU replies */}
                          {(Array.isArray(detail.validation_thread) && detail.validation_thread.length > 0) ? (
                            <div className="mt-3 space-y-2">
                              {detail.validation_thread.map((m: any) => (
                                <div key={m.id} className="p-2 border rounded bg-white">
                                  <div className="text-xs text-gray-500">{m.author_name || m.role} • {new Date(m.created_at).toLocaleString()}</div>
                                  <div className="text-sm text-gray-800">{m.body}</div>
                                </div>
                              ))}
                            </div>
                          ) : null}

                          {/* Composer for replies (FO can also reply) */}
                          <div className="mt-3">
                            <DetailThreadComposer detailId={detail.id} incidentId={incidentId} onPosted={(payload: any) => {
                              // payload: { message, detail, incident }
                              setData((prev: any) => {
                                const copy = JSON.parse(JSON.stringify(prev || {}))
                                if (payload?.detail) {
                                  const idx = (copy.incident_details || []).findIndex((x: any) => x.id === payload.detail.id)
                                  if (idx >= 0) copy.incident_details[idx] = payload.detail
                                }
                                if (payload?.incident) {
                                  if (typeof payload.incident.validated_details === 'number') copy.validated_details = payload.incident.validated_details
                                  if (typeof payload.incident.pending_details === 'number') copy.pending_details = payload.incident.pending_details
                                  if (typeof payload.incident.total_details === 'number') copy.total_details = payload.incident.total_details
                                }
                                return copy
                              })
                              if (payload?.incident && typeof onIncidentUpdate === 'function') onIncidentUpdate(payload.incident)
                            }} />
                          </div>
                        </>
                      ) : (
                        <div className="mt-4 p-3 border rounded bg-gray-50">
                          <h6 className="text-sm font-medium text-gray-700 mb-2">Validation</h6>
                          <div className="text-sm text-gray-700">Decision: <span className="font-medium">{(detail.detail_status || '').toString() || 'Pending'}</span></div>
                          {detail.validation_comments ? (
                            <div className="mt-2 text-sm text-gray-600">
                              <div className="font-medium">Comments</div>
                              <div className="mt-1 whitespace-pre-wrap">{detail.validation_comments}</div>
                            </div>
                          ) : null}
                          {(Array.isArray(detail.validation_thread) && detail.validation_thread.length > 0) ? (
                            <div className="mt-3 space-y-2">
                              {detail.validation_thread.map((m: any) => (
                                <div key={m.id} className="p-2 border rounded bg-white">
                                  <div className="text-xs text-gray-500">{m.author_name || m.role} • {new Date(m.created_at).toLocaleString()}</div>
                                  <div className="text-sm text-gray-800">{m.body}</div>
                                </div>
                              ))}
                            </div>
                          ) : null}

                          {/* Allow LGU to reply to the validation thread */}
                          <div className="mt-3">
                            <DetailThreadComposer detailId={detail.id} incidentId={incidentId} onPosted={(payload: any) => {
                              // payload: { message, detail, incident }
                              setData((prev: any) => {
                                const copy = JSON.parse(JSON.stringify(prev || {}))
                                if (payload?.detail) {
                                  const idx = (copy.incident_details || []).findIndex((x: any) => x.id === payload.detail.id)
                                  if (idx >= 0) copy.incident_details[idx] = payload.detail
                                }
                                if (payload?.incident) {
                                  if (typeof payload.incident.validated_details === 'number') copy.validated_details = payload.incident.validated_details
                                  if (typeof payload.incident.pending_details === 'number') copy.pending_details = payload.incident.pending_details
                                  if (typeof payload.incident.total_details === 'number') copy.total_details = payload.incident.total_details
                                }
                                return copy
                              })
                              if (payload?.incident && typeof onIncidentUpdate === 'function') onIncidentUpdate(payload.incident)
                            }} />
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )
          })}
        </div>

          {/* Validation / Report Type Section (placed below Summary) - visible only to FO users */}
          {isFO && (
            <div className="mt-4">
              <h5 className="text-md font-medium text-gray-700 mb-2">Validation & Report Type</h5>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Report Type</label>
                  <select
                    className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={d.report_type || dd.report_type || d.report_type || ''}
                    onChange={(e) => updateField('report_type', e.target.value)}
                  >
                    <option value="INITIAL">Initial Report</option>
                    <option value="PROGRESS">Progress Report</option>
                    <option value="FIRST_AND_FINAL">First and Final</option>
                    <option value="TERMINAL">Terminal Report</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Validation Decision</label>
                  <select
                    className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={d.validation_decision || ''}
                    onChange={(e) => updateField('validation_decision', e.target.value)}
                  >
                    <option value="">No action</option>
                    <option value="accepted">Accept</option>
                    <option value="rejected">Reject</option>
                  </select>
                </div>
              </div>

              <div className="mt-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">Validation Comments</label>
                <textarea
                  className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                  value={d.validation_comments || ''}
                  onChange={(e) => updateField('validation_comments', e.target.value)}
                  placeholder="Comments (required when rejecting)"
                />
              </div>
            </div>
          )}

        {/* Action buttons */}
        <div className="flex items-center gap-3 pt-4 border-t">
          <Button 
            onClick={save} 
            disabled={saving}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Save Changes
              </>
            )}
          </Button>
          <Button 
            variant="outline" 
            onClick={onClose}
          >
            Cancel
          </Button>
        </div>
  {/* Validation conversation intentionally removed - per-detail threads are not shown here */}
      </div>
    </div>
  )
}

export default IncidentDataTable;
