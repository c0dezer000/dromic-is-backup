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

  // Load location data from public/psgc on mount (client-side)
  useEffect(() => {
  const base = '/data'
  const read = (url: string) => fetch(url).then(r => r.json()).catch(() => [])

  const normalize = (items: any[], codeKeys: string[], nameKeys: string[], parentKeys: string[] = []) => {
      return (items || []).map((it: any) => {
        const find = (cands: string[]) => {
          for (const k of cands) if (it[k] !== undefined) return it[k]
          return undefined
        }
        const code = find(codeKeys) ?? find(['code', 'psgc_id', 'psgc']) ?? undefined
        const name = find(nameKeys) ?? find(['name']) ?? undefined
        let parent = ''
        if (parentKeys.length) {
          parent = (find(parentKeys) ?? '')
        } else if (code) {
          // derive parent based on geographic_level or code pattern
          const lvl = (it.geographic_level || it.geographicLevel || '').toString().toLowerCase()
          const c = String(code)
          if (lvl.startsWith('reg')) {
            parent = ''
          } else if (lvl.startsWith('prov')) {
            // province -> region: first 2 chars + 8 zeros
            parent = c.slice(0,2) + '00000000'
          } else if (lvl.startsWith('city') || lvl.startsWith('mun') || lvl.startsWith('m')) {
            // city -> province: first 4 chars + 6 zeros
            parent = c.slice(0,4) + '000000'
          } else if (lvl.startsWith('bgy') || lvl.startsWith('barangay')) {
            // barangay -> city: first 7 chars + 3 zeros
            parent = c.slice(0,7) + '000'
          }
        }
  const cleanCode = code ? String(code).trim() : ''
  const cleanName = name ? String(name).trim() : ''
  return { code: cleanCode, name: cleanName, parent: parent ? String(parent).trim() : '' }
      }).filter((x: any) => x.code && x.name)
    }

    Promise.all([
      read(`${base}/psgc_regions_1q23.json`),
      read(`${base}/psgc_provinces_1q23.json`),
      // prefer psgc_cities_1q23.json (plural) and fallback to older municipal-city if needed
      read(`${base}/psgc_cities_1q23.json`).then(d => d.length ? d : read(`/psgc/municipal-city.json`)).catch(() => []),
      read(`${base}/psgc_barangays_1q23.json`)
    ])
      .then(([regionData, provinceData, cityData, barangayData]) => {
        try {
          const regs = normalize(regionData, ['region_code', 'regioncode', 'code'], ['region_name', 'name', 'region']).sort((a,b) => a.name.localeCompare(b.name))
          const provs = normalize(provinceData, ['province_code', 'provincecode', 'code'], ['province_name', 'name', 'province'])
          let cits = normalize(cityData, ['city_code', 'citycode', 'code'], ['city_name', 'name', 'city_municipality', 'city'])
          let brgys = normalize(barangayData, ['barangay_code', 'brgy_code', 'code'], ['barangay_name', 'name', 'brgy_name', 'barangay'])

          // Robust parent derivation: prefer matching by trimmed numeric PSGC prefixes instead of fixed slicing rules.
          const stripDigits = (s: any) => String(s || '').replace(/\D/g, '').replace(/0+$/g, '')

          // For each city, try to find the province whose (trimmed) code is a prefix of the city's (trimmed) code.
          if (provs && provs.length && cits && cits.length) {
            const provStrips = provs.map(p => ({ item: p, key: stripDigits(p.code) }))
            cits = cits.map((city: any) => {
              try {
                const cityKey = stripDigits(city.code)
                // find all provinces where provKey is a prefix of cityKey
                const matches = provStrips.filter(ps => cityKey && ps.key && cityKey.startsWith(ps.key))
                if (matches.length) {
                  // pick the most specific (longest) match
                  matches.sort((a,b) => b.key.length - a.key.length)
                  return { ...city, parent: matches[0].item.code }
                }
              } catch (e) {
                // ignore and fallback
              }
              // fallback to previous heuristic
              try { return { ...city, parent: String(city.code).slice(0,4) + '000000' } } catch(e) { return city }
            })
          }

          // For barangays, match against cities similarly
          if (cits && cits.length && brgys && brgys.length) {
            const cityStrips = cits.map(c => ({ item: c, key: stripDigits(c.code) }))
            brgys = brgys.map((b: any) => {
              try {
                const bKey = stripDigits(b.code)
                const matches = cityStrips.filter(cs => bKey && cs.key && bKey.startsWith(cs.key))
                if (matches.length) {
                  matches.sort((a,b) => b.key.length - a.key.length)
                  return { ...b, parent: matches[0].item.code }
                }
              } catch (e) {}
              try { return { ...b, parent: String(b.code).slice(0,7) + '000' } } catch(e) { return b }
            })
          }
          console.info('PSGC loaded:', { regions: regs.length, provinces: provs.length, cities: cits.length, barangays: brgys.length })
          setRegions(regs)
          setProvinces(provs)
          setCities(cits)
          setBarangays(brgys)
        } catch (e) {
          console.error('PSGC normalize failed', e)
        }
      })
      .catch(e => console.error('Failed to load PSGC data', e))
  }, [])

  // Location change handlers
  const handleRegionChange = (code: string) => {
    setRegion(code)
    // fetch provinces for region
  setFilteredProvinces([])
    setFilteredCities([])
    setFilteredBarangays([])
    setProvince('')
    setCity('')
    setBarangay('')
    if (!code) return
  // filter client-side by constructing expected region parent code and matching
  try {
    const prefix = String(code).slice(0,2)
    console.debug('provinces sample', provinces.slice(0,6).map(p=>({code:p.code,name:p.name,parent:p.parent})))
    const opts = provinces.filter((p: any) => String(p.code || '').startsWith(prefix))
    console.debug('handleRegionChange', { region: code, prefix, provinces: provinces.length, matches: opts.length })
    setFilteredProvinces(opts)
    if ((opts || []).length === 0) {
      // Region has no provinces (e.g., NCR) — load cities directly under region
      const cityOpts = cities.filter((c: any) => String(c.code || '').startsWith(prefix))
      console.debug('region has no provinces, loading region-level cities', { region: code, prefix, cityMatches: cityOpts.length })
      setFilteredCities(cityOpts)
    } else {
      setFilteredCities([])
    }
  } catch (e) {
    console.warn('handleRegionChange fallback', e)
    const opts = provinces.filter((p: any) => p.parent === code || String(p.code || '').startsWith(String(code).slice(0,2)))
    setFilteredProvinces(opts)
  }
  }

  const handleProvinceChange = (code: string) => {
    setProvince(code)
    setFilteredCities([])
    setFilteredBarangays([])
    setCity('')
    setBarangay('')
    if (!code) return
  try {
    const prefix = String(code).slice(0,4)
    console.debug('cities sample', cities.slice(0,6).map(c=>({code:c.code,name:c.name,parent:c.parent})))
    const opts = cities.filter((c: any) => String(c.code || '').startsWith(prefix))
    console.debug('handleProvinceChange', { province: code, prefix, cities: cities.length, matches: opts.length })
    setFilteredCities(opts)
  } catch (e) {
    console.warn('handleProvinceChange fallback', e)
    const opts = cities.filter((c: any) => c.parent === code || String(c.code || '').startsWith(String(code).slice(0,4)))
    setFilteredCities(opts)
  }
  }

  const handleCityChange = (code: string) => {
    setCity(code)
    setFilteredBarangays([])
    setBarangay('')
    if (!code) return
  try {
    const prefix = String(code).slice(0,7)
    console.debug('barangays sample', barangays.slice(0,6).map(b=>({code:b.code,name:b.name,parent:b.parent})))
    const opts = barangays.filter((b: any) => String(b.code || '').startsWith(prefix))
    console.debug('handleCityChange', { city: code, prefix, barangays: barangays.length, matches: opts.length })
    setFilteredBarangays(opts)
  } catch (e) {
    console.warn('handleCityChange fallback', e)
    const opts = barangays.filter((b: any) => b.parent === code || String(b.code || '').startsWith(String(code).slice(0,7)))
    setFilteredBarangays(opts)
  }
  }

  const handleSubmit = async () => {
    if (!incident) return
    if (!barangay) {
      toast.error('Please select a barangay')
      return
    }
    setLoading(true)
    try {
    // Get names for the selected location codes (lookup from full arrays)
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
              disabled={!(filteredCities.length > 0 || filteredProvinces.length === 0)}
            >
              <option value="">Select City/Municipality</option>
              {filteredCities.length === 0 && filteredProvinces.length === 0 && (
                <option value="" disabled>Region has no provinces — showing region cities</option>
              )}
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
