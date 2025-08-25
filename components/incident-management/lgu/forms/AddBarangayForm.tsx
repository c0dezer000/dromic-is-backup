"use client"
import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'

interface Props {
  incident: any
  onSaved?: () => void
  onCancel?: () => void
}

export default function AddBarangayForm({ incident, onSaved, onCancel }: Props) {
  const [region, setRegion] = useState('')
  const [province, setProvince] = useState('')
  const [city, setCity] = useState('')
  const [barangay, setBarangay] = useState('')
  const [affectedFamilies, setAffectedFamilies] = useState<number | ''>('')
  const [affectedIndividuals, setAffectedIndividuals] = useState<number | ''>('')
  const [families4ps, setFamilies4ps] = useState<number | ''>('')
  const [partiallyDamaged, setPartiallyDamaged] = useState<number | ''>('')
  const [totallyDamaged, setTotallyDamaged] = useState<number | ''>('')
  const [summary, setSummary] = useState('')
  const [reportedDatetime, setReportedDatetime] = useState('')
  const [loading, setLoading] = useState(false)

  // Location data states
  const [regions, setRegions] = useState<any[]>([])
  const [provinces, setProvinces] = useState<any[]>([])
  const [cities, setCities] = useState<any[]>([])
  const [barangays, setBarangays] = useState<any[]>([])
  
  // Filtered location options
  const [filteredProvinces, setFilteredProvinces] = useState<any[]>([])
  const [filteredCities, setFilteredCities] = useState<any[]>([])
  const [filteredBarangays, setFilteredBarangays] = useState<any[]>([])

  // Load location data on mount
  useEffect(() => {
    Promise.all([
      fetch('/data/psgc_regions_1q23.json').then(r => r.json()).catch(() => []),
      fetch('/data/psgc_provinces_1q23.json').then(r => r.json()).catch(() => []),
      fetch('/data/psgc_cities_1q23.json').then(r => r.json()).catch(() => []),
      fetch('/data/psgc_barangays_1q23.json').then(r => r.json()).catch(() => []),
    ])
    .then(([regionData, provinceData, cityData, barangayData]) => {
      setRegions(regionData)
      setProvinces(provinceData)
      setCities(cityData)
      setBarangays(barangayData)
    })
    .catch(e => console.error('Failed to load location data:', e))
  }, [])

  // Location change handlers
  const handleRegionChange = (code: string) => {
    setRegion(code)
    const matchedProvinces = provinces.filter((p: any) => p.region === code)
    setFilteredProvinces(matchedProvinces)
    setFilteredCities([])
    setFilteredBarangays([])
    setProvince('')
    setCity('')
    setBarangay('')
  }

  const handleProvinceChange = (code: string) => {
    setProvince(code)
    const matchedCities = cities.filter((c: any) => c.province === code)
    setFilteredCities(matchedCities)
    setFilteredBarangays([])
    setCity('')
    setBarangay('')
  }

  const handleCityChange = (code: string) => {
    setCity(code)
    const matchedBarangays = barangays.filter((b: any) => b.city === code)
    setFilteredBarangays(matchedBarangays)
    setBarangay('')
  }

  const handleSubmit = async () => {
    if (!incident) return
    if (!barangay) {
      toast.error('Please select a barangay')
      return
    }
    setLoading(true)
    try {
      // Get names for the selected location codes
      const regionName = regions.find((r: any) => r.code === region)?.name || region || ''
      const provinceName = provinces.find((p: any) => p.code === province)?.name || province || ''
      const cityName = cities.find((c: any) => c.code === city)?.name || city || ''
      const barangayName = barangays.find((b: any) => b.code === barangay)?.name || barangay || ''

      const newDetail: any = {
        id: undefined,
        region_name: regionName,
        province: province || '',
        province_name: provinceName,
        city: city || '',
        city_name: cityName,
        city_municipality: city || '',
        barangay: barangay || '',
        barangay_name: barangayName,
        affected_families: Number(affectedFamilies || 0),
        affected_individuals: Number(affectedIndividuals || 0),
        families_4ps: Number(families4ps || 0),
        partially_damaged: Number(partiallyDamaged || 0),
        totally_damaged: Number(totallyDamaged || 0),
        detail_status: '',
        summary: summary || '',
        reported_datetime: reportedDatetime || null,
        disaster_type: incident.disaster_type || '',
        sub_category: incident.sub_category || '',
      }

      const payload: any = {
        incident_name: incident.incident_name,
        disaster_type: incident.disaster_type,
        category: incident.category,
        sub_category: incident.sub_category || incident.subcategory || null,
        report_type: incident.report_type,
        validation_decision: incident.validation_decision,
        validation_comments: incident.validation_comments,
        incident_details: [ ...(incident.incident_details || []), newDetail ],
      }

      const res = await fetch(`/api/incidents/${incident.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const json = await res.json().catch(() => null)
      if (!res.ok) {
        console.error('Save failed', json)
        toast.error(json?.error || 'Failed to add barangay')
        return
      }
      toast.success('Affected barangay added')
      onSaved?.()
    } catch (e) {
      console.error(e)
      toast.error('Unexpected error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-4 bg-white border rounded-md space-y-4">
      <h4 className="font-medium">Add Affected Barangay</h4>
      
      {/* Location Information */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Location Information</label>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs text-gray-600 mb-1">Region</label>
            <select 
              className="w-full border rounded-md px-3 py-2 text-sm" 
              value={region} 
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
              className="w-full border rounded-md px-3 py-2 text-sm" 
              value={province} 
              onChange={(e) => handleProvinceChange(e.target.value)} 
              disabled={!region}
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
              className="w-full border rounded-md px-3 py-2 text-sm" 
              value={city} 
              onChange={(e) => handleCityChange(e.target.value)} 
              disabled={!province}
            >
              <option value="">Select City/Municipality</option>
              {filteredCities.map((c) => (
                <option key={c.code} value={c.code}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-600 mb-1">Barangay *</label>
            <select 
              className="w-full border rounded-md px-3 py-2 text-sm" 
              value={barangay} 
              onChange={(e) => setBarangay(e.target.value)} 
              disabled={!city}
            >
              <option value="">Select Barangay</option>
              {filteredBarangays.map((b) => (
                <option key={b.code} value={b.code}>{b.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Date of Occurrence */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Date of Occurrence</label>
        <input 
          type="date"
          className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
          value={reportedDatetime} 
          onChange={(e) => setReportedDatetime(e.target.value)} 
        />
      </div>

      {/* Affected Population */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Affected Population</label>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm text-gray-600 mb-1">Affected Families</label>
            <input 
              type="number" 
              min="0" 
              className="w-full border rounded-md px-3 py-2 text-sm" 
              value={affectedFamilies === '' ? '' : String(affectedFamilies)} 
              onChange={(e) => setAffectedFamilies(e.target.value === '' ? '' : Number(e.target.value))} 
            />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Affected Individuals</label>
            <input 
              type="number" 
              min="0" 
              className="w-full border rounded-md px-3 py-2 text-sm" 
              value={affectedIndividuals === '' ? '' : String(affectedIndividuals)} 
              onChange={(e) => setAffectedIndividuals(e.target.value === '' ? '' : Number(e.target.value))} 
            />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">4Ps Families</label>
            <input 
              type="number" 
              min="0" 
              className="w-full border rounded-md px-3 py-2 text-sm" 
              value={families4ps === '' ? '' : String(families4ps)} 
              onChange={(e) => setFamilies4ps(e.target.value === '' ? '' : Number(e.target.value))} 
            />
          </div>
        </div>
      </div>

      {/* Damaged Houses Assessment */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Damaged Houses Assessment</label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-gray-600 mb-1">Partially Damaged Houses</label>
            <input 
              type="number" 
              min="0" 
              className="w-full border rounded-md px-3 py-2 text-sm" 
              value={partiallyDamaged === '' ? '' : String(partiallyDamaged)} 
              onChange={(e) => setPartiallyDamaged(e.target.value === '' ? '' : Number(e.target.value))} 
            />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Totally Damaged Houses</label>
            <input 
              type="number" 
              min="0" 
              className="w-full border rounded-md px-3 py-2 text-sm" 
              value={totallyDamaged === '' ? '' : String(totallyDamaged)} 
              onChange={(e) => setTotallyDamaged(e.target.value === '' ? '' : Number(e.target.value))} 
            />
          </div>
        </div>
      </div>

      {/* Summary */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Summary</label>
        <textarea 
          className="w-full border rounded-md px-3 py-2 text-sm" 
          rows={3} 
          value={summary} 
          onChange={(e) => setSummary(e.target.value)}
          placeholder="Brief description of the situation..."
        />
      </div>

      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button onClick={handleSubmit} disabled={loading}>
          {loading ? 'Saving...' : 'Add Barangay'}
        </Button>
      </div>
    </div>
  )
}
