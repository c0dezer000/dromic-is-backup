"use client";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Eye, Users, Clock, CheckCircle, AlertTriangle, MapPin, Calendar, Loader2, X, Save } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import ActionMenu from '@/components/incident-management/ui/ActionMenu'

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
}

const IncidentDataTable = ({ incidents, onRefresh }: IncidentDataTableProps) => {
  const [isGenerating, setIsGenerating] = useState(false)
  const [expandedId, setExpandedId] = useState<string | null>(null)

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
  return (
    <div className="space-y-4">
      {incidents.map((incident) => {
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
                {incidentName}
                {incident.overall_status === 'Active' ? <AlertTriangle className="h-4 w-4 text-red-500" /> : null}
                {incident.overall_status === 'Monitoring' ? <Clock className="h-4 w-4 text-yellow-500" /> : null}
                {incident.overall_status === 'Resolved' ? <CheckCircle className="h-4 w-4 text-green-500" /> : null}
              </CardTitle>
              <ActionMenu
                actions={[
                  { label: 'View Details', onClick: () => toggleExpand(incident.id) },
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
                />
              )}
            </CardContent>
          </Card>
        );
      })}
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
  onSaved 
}: { 
  incidentId: string
  onClose: () => void
  onSaved?: () => void 
}) {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [data, setData] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  
  // Location data states
  const [regions, setRegions] = useState<any[]>([])
  const [provinces, setProvinces] = useState<any[]>([])
  const [cities, setCities] = useState<any[]>([])
  const [barangays, setBarangays] = useState<any[]>([])
  
  // Filtered location options
  const [filteredProvinces, setFilteredProvinces] = useState<any[]>([])
  const [filteredCities, setFilteredCities] = useState<any[]>([])
  const [filteredBarangays, setFilteredBarangays] = useState<any[]>([])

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
      fetch(`/api/incidents`).then(async (r) => {
        const json = await r.json()
        if (!r.ok) throw new Error(json?.error || 'Failed to load')
        // Find the incident in the array response
        if (Array.isArray(json)) {
          const found = json.find((it: any) => it.id === incidentId)
          return found || null
        }
        return json
      })
    ])
    .then(([regionData, provinceData, cityData, barangayData, incidentData]) => {
      if (!mounted) return
      setRegions(regionData)
      setProvinces(provinceData)
      setCities(cityData)
      setBarangays(barangayData)

      // Normalize incoming incident data so the viewer always has an incident_details[0]
      const normalized: any = incidentData ? JSON.parse(JSON.stringify(incidentData)) : { incident_details: [] }

      // If there are no detail rows, create a synthetic one from incident-level fields
      if (!Array.isArray(normalized.incident_details) || normalized.incident_details.length === 0) {
        normalized.incident_details = [
          {
            id: undefined,
            region: normalized.region || (normalized.region_name || '') || '',
            province: normalized.province || (normalized.province_name || '') || '',
            city_municipality: normalized.city_municipality || (normalized.city_name || normalized.city) || '',
            barangay: normalized.barangay || (normalized.barangay_name || '') || '',
            affected_families: 0,
            affected_individuals: 0,
            families_4ps: 0,
            partially_damaged: 0,
            totally_damaged: 0,
            detail_status: normalized.detail_status || '',
            summary: normalized.summary || '',
            reported_datetime: normalized.reported_datetime || null,
            disaster_type: normalized.disaster_type || '',
            category: normalized.category || '',
            sub_category: normalized.sub_category || normalized.subcategory || '',
          }
        ]
      } else {
        // Ensure existing detail has sub_category populated from incident-level if missing
        const first = normalized.incident_details[0]
        if (!first.sub_category) {
          first.sub_category = first.sub_category || first.subcategory || normalized.sub_category || normalized.subcategory || ''
        }
        // Fill missing location pieces on detail from incident-level fields
        first.region = first.region || normalized.region || ''
        first.province = first.province || normalized.province || ''
        first.city_municipality = first.city_municipality || normalized.city_municipality || normalized.city || ''
        first.barangay = first.barangay || normalized.barangay || ''
      }

      // Ensure incident-level sub_category is present for the incident object used by the form
      normalized.sub_category = normalized.sub_category || normalized.subcategory || normalized.incident_details?.[0]?.sub_category || ''

      setData(normalized)

      // Normalize location fields to PSGC codes where possible so selects bind correctly.
      const detail = normalized.incident_details[0]

      // Helper: find region code by name or code
      const findRegionCode = (val: string) => {
        if (!val) return ''
        const byCode = regionData.find((r: any) => r.code === val)
        if (byCode) return byCode.code
        const byName = regionData.find((r: any) => r.name.toLowerCase() === val.toString().toLowerCase())
        if (byName) return byName.code
        return ''
      }

      const findProvinceCode = (val: string, regionCode?: string) => {
        if (!val) return ''
        const byCode = provinceData.find((p: any) => p.code === val)
        if (byCode) return byCode.code
        // try by name; if regionCode provided, prefer provinces in that region
        const byName = provinceData.find((p: any) => (regionCode ? p.region === regionCode : true) && p.name.toLowerCase() === val.toString().toLowerCase())
        if (byName) return byName.code
        return ''
      }

      const findCityCode = (val: string, provinceCode?: string) => {
        if (!val) return ''
        const byCode = cityData.find((c: any) => c.code === val)
        if (byCode) return byCode.code
        const byName = cityData.find((c: any) => (provinceCode ? c.province === provinceCode : true) && c.name.toLowerCase() === val.toString().toLowerCase())
        if (byName) return byName.code
        return ''
      }

      const findBarangayCode = (val: string, cityCode?: string) => {
        if (!val) return ''
        const byCode = barangayData.find((b: any) => b.code === val)
        if (byCode) return byCode.code
        const byName = barangayData.find((b: any) => (cityCode ? b.city === cityCode : true) && b.name.toLowerCase() === val.toString().toLowerCase())
        if (byName) return byName.code
        return ''
      }

      // Normalize detail.region -> code
      const regionCode = findRegionCode(detail.region || '')
      if (regionCode) {
        detail.region = regionCode
      }

      // Normalize province
      const provinceCode = findProvinceCode(detail.province || '', regionCode)
      if (provinceCode) {
        detail.province = provinceCode
      }

      // Normalize city
      const cityCode = findCityCode(detail.city_municipality || '', provinceCode)
      if (cityCode) {
        detail.city_municipality = cityCode
      }

      // Normalize barangay
      const barangayCode = findBarangayCode(detail.barangay || '', cityCode)
      if (barangayCode) {
        detail.barangay = barangayCode
      }

      // Now set filtered lists using normalized codes
      if (detail?.region) {
        const matchedProvinces = provinceData.filter((p: any) => p.region === detail.region)
        setFilteredProvinces(matchedProvinces)
      }
      if (detail?.province) {
        const matchedCities = cityData.filter((c: any) => c.province === detail.province)
        setFilteredCities(matchedCities)
      }
      if (detail?.city_municipality) {
        const matchedBarangays = barangayData.filter((b: any) => b.city === detail.city_municipality)
        setFilteredBarangays(matchedBarangays)
      }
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
      const firstDetail = data.incident_details?.[0] || {}
      
      // Get human-readable names from location data
      const regionName = regions.find(r => r.code === firstDetail.region)?.name || firstDetail.region || ''
      const provinceName = provinces.find(p => p.code === firstDetail.province)?.name || firstDetail.province || ''
      const cityName = cities.find(c => c.code === firstDetail.city_municipality)?.name || firstDetail.city_municipality || ''
      const barangayName = barangays.find(b => b.code === firstDetail.barangay)?.name || firstDetail.barangay || ''

      const payload: any = {
        incident_name: data.incident_name,
        disaster_type: data.disaster_type,
  category: data.category,
  sub_category: data.sub_category || data.subcategory || null,
      }

      if (firstDetail.id) payload.detailId = firstDetail.id

  // Location fields - send human-readable names for region to avoid persisting codes
  // Do NOT send `region` (code) at incident-level — sending `region` causes
  // the backend to prefer the code when building the stored region object.
  // Instead send `region_name` which the API uses to set the readable name.
  payload.region_name = regionName || (typeof data.region === 'string' ? data.region : '')
  payload.province = firstDetail.province || (data.province && (data.province.code || data.province)) || ''
  payload.province_name = provinceName || (typeof data.province === 'string' ? data.province : '')
  payload.city = firstDetail.city_municipality || (data.city_municipality || data.city) || ''
  payload.city_name = cityName || (typeof data.city_municipality === 'string' ? data.city_municipality : '')
  payload.city_municipality = cityName || payload.city
  payload.barangay = firstDetail.barangay || (data.barangay || '')
  payload.barangay_name = barangayName || (typeof data.barangay === 'string' ? data.barangay : '')

      // Affected population
      payload.affected_families = Number(firstDetail.affected_families || 0)
      payload.affected_individuals = Number(firstDetail.affected_individuals || 0)
      payload.families_4ps = Number(firstDetail.families_4ps || 0)

      // Damaged houses
      payload.partially_damaged = Number(firstDetail.partially_damaged || 0)
      payload.totally_damaged = Number(firstDetail.totally_damaged || 0)

      payload.detail_status = firstDetail.detail_status || ''
      payload.summary = firstDetail.summary || ''

  // Validation and report type fields
  // report_type stored at incident-level; allow UI to change it here
  if (d.report_type) payload.report_type = d.report_type
  if (d.validation_decision) payload.validation_decision = d.validation_decision
  if (d.validation_comments) payload.validation_comments = d.validation_comments

      // Date of occurrence
      if (firstDetail.reported_datetime) {
        payload.date_of_occurrence = firstDetail.reported_datetime
      }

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

  return (
    <div className="mt-4 p-6 bg-gray-50 border-t border-gray-200 rounded-b-lg">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h4 className="text-lg font-semibold text-gray-800">Incident Details</h4>
          <p className="text-sm text-gray-500">
            Reported: {d.reported_datetime ? new Date(d.reported_datetime).toLocaleString() : 'Unknown'}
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

        {/* Location details */}
        <div>
          <h5 className="text-md font-medium text-gray-700 mb-3">Location Information</h5>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs text-gray-600 mb-1">Region</label>
              <select 
                className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={dd.region || ''} 
                onChange={(e) => handleRegionChange(e.target.value)}
              >
                <option value="">Select Region</option>
                {regions.map((r) => (
                  <option key={r.code} value={r.code}>{r.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">Province</label>
              <select 
                className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={dd.province || ''} 
                onChange={(e) => handleProvinceChange(e.target.value)}
                disabled={!dd.region}
              >
                <option value="">Select Province</option>
                {filteredProvinces.map((p) => (
                  <option key={p.code} value={p.code}>{p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">City/Municipality</label>
              <select 
                className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={dd.city_municipality || ''} 
                onChange={(e) => handleCityChange(e.target.value)}
                disabled={!dd.province}
              >
                <option value="">Select City/Municipality</option>
                {filteredCities.map((c) => (
                  <option key={c.code} value={c.code}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">Barangay</label>
              <select 
                className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={dd.barangay || ''} 
                onChange={(e) => updateField('incident_details.0.barangay', e.target.value)}
                disabled={!dd.city_municipality}
              >
                <option value="">Select Barangay</option>
                {filteredBarangays.map((b) => (
                  <option key={b.code} value={b.code}>{b.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Affected Population */}
        <div>
          <h5 className="text-md font-medium text-gray-700 mb-3">Affected Population</h5>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Affected Families</label>
              <input 
                type="number" 
                min="0"
                className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
                value={dd.affected_families ?? 0} 
                onChange={(e) => updateField('incident_details.0.affected_families', Number(e.target.value))} 
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Affected Individuals</label>
              <input 
                type="number" 
                min="0"
                className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
                value={dd.affected_individuals ?? 0} 
                onChange={(e) => updateField('incident_details.0.affected_individuals', Number(e.target.value))} 
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">4Ps Families</label>
              <input 
                type="number" 
                min="0"
                className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
                value={dd.families_4ps ?? 0} 
                onChange={(e) => updateField('incident_details.0.families_4ps', Number(e.target.value))} 
              />
            </div>
          </div>
        </div>

        {/* Damaged Houses Assessment */}
        <div>
          <h5 className="text-md font-medium text-gray-700 mb-3">Damaged Houses Assessment</h5>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Partially Damaged Houses</label>
              <input 
                type="number" 
                min="0"
                className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
                value={dd.partially_damaged ?? 0} 
                onChange={(e) => updateField('incident_details.0.partially_damaged', Number(e.target.value))} 
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Totally Damaged Houses</label>
              <input 
                type="number" 
                min="0"
                className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
                value={dd.totally_damaged ?? 0} 
                onChange={(e) => updateField('incident_details.0.totally_damaged', Number(e.target.value))} 
              />
            </div>
          </div>
        </div>

        {/* Status and Summary */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Detail Status
            </label>
            <input 
              type="text"
              className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
              value={dd.detail_status || ''} 
              onChange={(e) => updateField('incident_details.0.detail_status', e.target.value)} 
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Summary
          </label>
          <textarea 
            className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
            rows={4}
            value={dd.summary || ''} 
            onChange={(e) => updateField('incident_details.0.summary', e.target.value)} 
          />
        </div>

          {/* Validation / Report Type Section (placed below Summary) */}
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
      </div>
    </div>
  )
}

export default IncidentDataTable;
