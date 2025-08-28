"use client";
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { X, Save, Send } from "lucide-react";

interface IncidentDetailFormProps {
  onClose: () => void;
  onSubmit: (detail: any) => void;
}

export default function IncidentDetailForm({ onClose, onSubmit }: IncidentDetailFormProps) {
  const [formData, setFormData] = useState({
    incident_name: "",
    disaster_type: "",
    category: "",
    subcategory: "",
    region: "",
    province: "",
    city_municipality: "",
    barangay: "",
    affected_families: "",
    affected_individuals: "",
    families_4ps: "",
    partially_damaged: "",
    totally_damaged: "",
    summary: "",
    date_of_occurrence: "",
  });

  const [disasterOptions, setDisasterOptions] = useState<{ category: string; sub_cat: string; type: string; value: string }[]>([]);
  const [filteredOptions, setFilteredOptions] = useState<{ category: string; sub_cat: string; type: string; value: string }[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Location data states
  const [regions, setRegions] = useState<any[]>([]);
  const [provinces, setProvinces] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [barangays, setBarangays] = useState<any[]>([]);

  // Filtered options
  const [filteredProvinces, setFilteredProvinces] = useState<any[]>([]);
  const [filteredCities, setFilteredCities] = useState<any[]>([]);
  const [filteredBarangays, setFilteredBarangays] = useState<any[]>([]);

  useEffect(() => {
    async function fetchAllData() {
      try {
        // Disaster types
        const disasterRes = await fetch('/data/disaster.json');
        const disasterData = await disasterRes.json();
        const options: { category: string; sub_cat: string; type: string; value: string }[] = [];
        disasterData.categories.forEach((cat: any) => {
          cat.sub_cat.forEach((sub: any) => {
            sub.disaster_types.forEach((dt: any) => {
              options.push({
                category: cat.name,
                sub_cat: sub.name,
                type: dt.name,
                value: dt.name,
              });
            });
          });
        });
        setDisasterOptions(options);
        setFilteredOptions(options);

  // Regions / Provinces / Cities / Barangays (normalize to { code, name, parent })
  const regionRes = await fetch('/data/psgc_regions_1q23.json');
  const regionData = await regionRes.json();

  const provinceRes = await fetch('/data/psgc_provinces_1q23.json');
  const provinceData = await provinceRes.json();

  const cityRes = await fetch('/data/psgc_cities_1q23.json');
  const cityData = await cityRes.json();

  const barangayRes = await fetch('/data/psgc_barangays_1q23.json');
  const barangayData = await barangayRes.json();

        const normalize = (items: any[], codeKeys: string[], nameKeys: string[], parentKeys: string[] = []) => {
          return (items || []).map((it: any) => {
            const find = (cands: string[]) => { for (const k of cands) if (it[k] !== undefined) return it[k]; return undefined }
            const code = find(codeKeys) ?? find(['code', 'psgc_id', 'psgc']) ?? undefined
            const name = find(nameKeys) ?? find(['name']) ?? undefined
            let parent = ''
            if (parentKeys.length) parent = (find(parentKeys) ?? '')
            const cleanCode = code ? String(code).trim() : ''
            const cleanName = name ? String(name).trim() : ''
            return { code: cleanCode, name: cleanName, parent: parent ? String(parent).trim() : '' }
          }).filter((x: any) => x.code && x.name)
        }

        const regs = normalize(regionData, ['region_code', 'regioncode', 'code'], ['region_name', 'name', 'region']).sort((a:any,b:any)=>a.name.localeCompare(b.name))
        const provs = normalize(provinceData, ['province_code', 'provincecode', 'code'], ['province_name', 'name', 'province'])
        let cits = normalize(cityData, ['city_code', 'citycode', 'code'], ['city_name', 'name', 'city_municipality', 'city'])
        let brgys = normalize(barangayData, ['barangay_code', 'brgy_code', 'code'], ['barangay_name', 'name', 'brgy_name', 'barangay'])

        // Robust parent derivation by matching numeric PSGC prefixes (strip non-digits and trailing zeros)
        const stripDigits = (s: any) => String(s || '').replace(/\D/g, '').replace(/0+$/g, '')
        if (provs && provs.length && cits && cits.length) {
          const provStrips = provs.map(p => ({ item: p, key: stripDigits(p.code) }))
          cits = cits.map((city: any) => {
            try {
              const cityKey = stripDigits(city.code)
              const matches = provStrips.filter(ps => cityKey && ps.key && cityKey.startsWith(ps.key))
              if (matches.length) {
                matches.sort((a,b) => b.key.length - a.key.length)
                return { ...city, parent: matches[0].item.code }
              }
            } catch (e) {}
            try {
              return { ...city, parent: String(city.code).slice(0,4) + '000000' }
            } catch(e) {
              return city
            }
          })
        }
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
            try {
              return { ...b, parent: String(b.code).slice(0,7) + '000' }
            } catch(e) {
              return b
            }
          })
        }

        setRegions(regs)
        setProvinces(provs)
        setCities(cits)
        setBarangays(brgys)
      } catch (err) {
        setDisasterOptions([]);
        setFilteredOptions([]);
        setRegions([]);
        setProvinces([]);
        setCities([]);
        setBarangays([]);
      }
    }

    // Initialize: fetch location datasets first, then profile so dependent selects can be pre-filtered.
    (async () => {
      await fetchAllData();

      try {
        const resp = await fetch('/api/profile');
        if (!resp.ok) return;
        const body = await resp.json();
        const profile = body?.profile || body;
        if (!profile) return;

        const regionCode = profile.region || profile.region_name || profile.region_code || '';
        const provinceCode = profile.province || profile.province_name || profile.province_code || '';
        const cityCode = profile.city || profile.city_name || profile.city_municipality || profile.city_code || '';

        setFormData(prev => ({ ...prev, region: regionCode, province: provinceCode, city_municipality: cityCode }));
        // Pre-filter dependent selects
        if (regionCode) {
          const regionPrefix = String(regionCode).slice(0,2)
          setFilteredProvinces((await Promise.resolve(provinces)).filter(p => String(p.parent) === String(regionCode) || String(p.code || '').startsWith(regionPrefix)))
        }
        if (provinceCode) {
          const provPrefix = String(provinceCode).slice(0,4)
          setFilteredCities((await Promise.resolve(cities)).filter(c => String(c.parent) === String(provinceCode) || String(c.code || '').startsWith(provPrefix)))
        }
        if (cityCode) {
          const cityPrefix = String(cityCode).slice(0,7)
          setFilteredBarangays((await Promise.resolve(barangays)).filter(b => String(b.parent) === String(cityCode) || String(b.code || '').startsWith(cityPrefix)))
        }
      } catch (e) {
        // ignore
      }
    })();
  }, []);

  const handleDisasterTypeChange = (value: string) => {
    setFormData({ ...formData, disaster_type: value });
    const filtered = disasterOptions.filter(opt => 
      opt.type.toLowerCase().includes(value.toLowerCase())
    );
    setFilteredOptions(filtered);
    setShowSuggestions(value.length > 0 && filtered.length > 0);
    const exactMatch = disasterOptions.find(opt => 
      opt.type.toLowerCase() === value.toLowerCase()
    );
    if (exactMatch) {
      setFormData(prev => ({
        ...prev,
        disaster_type: value,
        category: exactMatch.category,
        subcategory: exactMatch.sub_cat
      }));
      setShowSuggestions(false);
    }
  };

  const selectDisasterType = (option: { category: string; sub_cat: string; type: string; value: string }) => {
    setFormData(prev => ({
      ...prev,
      disaster_type: option.type,
      category: option.category,
      subcategory: option.sub_cat
    }));
    setShowSuggestions(false);
  };

  // Location handlers
  const handleRegionChange = (code: string) => {
    setFormData({ ...formData, region: code, province: '', city_municipality: '', barangay: '' });
    const regionPrefix = String(code).slice(0,2)
    setFilteredProvinces(provinces.filter(p => String(p.parent) === String(code) || String(p.code || '').startsWith(regionPrefix)));
    setFilteredCities([]);
    setFilteredBarangays([]);
  };

  const handleProvinceChange = (code: string) => {
    setFormData({ ...formData, province: code, city_municipality: '', barangay: '' });
    const provPrefix = String(code).slice(0,4)
    setFilteredCities(cities.filter(c => String(c.parent) === String(code) || String(c.code || '').startsWith(provPrefix)));
    setFilteredBarangays([]);
  };

  const handleCityChange = (code: string) => {
    setFormData({ ...formData, city_municipality: code, barangay: '' });
    const cityPrefix = String(code).slice(0,7)
    setFilteredBarangays(barangays.filter(b => String(b.parent) === String(code) || String(b.code || '').startsWith(cityPrefix)));
  };

  const handleBarangayChange = (code: string) => {
    setFormData({ ...formData, barangay: code });
  };

  const handleSubmit = async (e: React.FormEvent, status: "Draft" | "For Validation") => {
    e.preventDefault();
    
    try {
      // Client-side validation: date_of_occurrence must not be in the future
      if (formData.date_of_occurrence && formData.date_of_occurrence > new Date().toISOString().slice(0,10)) {
        alert('Date of occurrence cannot be in the future.');
        return;
      }
      const response = await fetch('/api/incidents', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          incident_name: formData.incident_name || `${formData.disaster_type || 'Incident'} - ${formData.city_municipality}`,
          disaster_type: formData.disaster_type || 'Other',
          category: formData.category || 'Other',
          subcategory: formData.subcategory || 'Other',
          detail_status: status,
          summary: formData.summary,
          region: formData.region,
          province: formData.province,
          city: formData.city_municipality,
          barangay: formData.barangay,
            affected_families: Number.parseInt(formData.affected_families) || 0,
            affected_individuals: Number.parseInt(formData.affected_individuals) || 0,
            families_4ps: Number.parseInt(formData.families_4ps) || 0,
            partially_damaged: Number.parseInt(formData.partially_damaged) || 0,
            totally_damaged: Number.parseInt(formData.totally_damaged) || 0,
          date_of_occurrence: formData.date_of_occurrence,
        }),
      });

      if (response.ok) {
        const newIncident = await response.json();
        onSubmit(newIncident);
      } else {
        console.error('Failed to submit incident');
      }
    } catch (error) {
      console.error('Error submitting incident:', error);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto bg-white p-8 rounded-xl shadow-md">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900">Add Incident Detail Report</h2>
        <p className="text-gray-600 mt-2">Submit detailed information about the incident impact in your area</p>
      </div>
      <form className="space-y-6">
          {/* Incident Name Field */}
          <div className="space-y-2">
            <Label htmlFor="incident_name">Incident Name *</Label>
            <Input
              id="incident_name"
              value={formData.incident_name}
              onChange={(e) => setFormData({ ...formData, incident_name: e.target.value })}
              placeholder="e.g., Typhoon Egay - Santa Rosa"
              required
            />
          </div>

          {/* Date of Occurrence is captured per-location in the Location Information block below */}

          {/* Disaster Type Selection */}
          <div className="space-y-2">
            <Label htmlFor="disaster_type">Disaster Type *</Label>
            <div className="relative">
              <Input
                id="disaster_type"
                value={formData.disaster_type}
                onChange={(e) => handleDisasterTypeChange(e.target.value)}
                onFocus={() => setShowSuggestions(filteredOptions.length > 0)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                placeholder="Type to search disaster types..."
                required
              />
              {showSuggestions && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
                  {filteredOptions.map((opt, idx) => (
                    <div
                      key={idx}
                      className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                      onClick={() => selectDisasterType(opt)}
                    >
                      <div className="font-medium">{opt.type}</div>
                      <div className="text-xs text-gray-500">{opt.category} - {opt.sub_cat}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Category and Subcategory Fields */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Input
                id="category"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                placeholder="Auto-filled from disaster type"
                readOnly
                className="bg-gray-50"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="subcategory">Subcategory</Label>
              <Input
                id="subcategory"
                value={formData.subcategory}
                onChange={(e) => setFormData({ ...formData, subcategory: e.target.value })}
                placeholder="Auto-filled from disaster type"
                readOnly
                className="bg-gray-50"
              />
            </div>
          </div>

          {/* Location Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Location Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="region">Region *</Label>
                <Select value={formData.region} onValueChange={handleRegionChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select region" />
                  </SelectTrigger>
                  <SelectContent>
                    {regions.map((r) => (
                      <SelectItem key={r.code} value={r.code}>{r.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="province">Province *</Label>
                <Select value={formData.province} onValueChange={handleProvinceChange} disabled={!formData.region}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select province" />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredProvinces.map((p) => (
                      <SelectItem key={p.code} value={p.code}>{p.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="city_municipality">City/Municipality *</Label>
                <Select value={formData.city_municipality} onValueChange={handleCityChange} disabled={!formData.province}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select city/municipality" />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredCities.map((c) => (
                      <SelectItem key={c.code} value={c.code}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="barangay">Barangay *</Label>
                <Select value={formData.barangay} onValueChange={handleBarangayChange} disabled={!formData.city_municipality}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select barangay" />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredBarangays.map((b) => (
                      <SelectItem key={b.code} value={b.code}>{b.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            {/* Date of Occurrence for this location */}
            <div className="space-y-2">
              <Label>Date of Occurrence *</Label>
              <Input
                type="date"
                value={formData.date_of_occurrence}
                onChange={(e) => setFormData({ ...formData, date_of_occurrence: e.target.value })}
                required
              />
            </div>
          </div>

          {/* Affected Population */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Affected Population</h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="affected_families">Affected Families</Label>
                <Input
                  id="affected_families"
                  type="number"
                  value={formData.affected_families}
                  onChange={(e) => setFormData({ ...formData, affected_families: e.target.value })}
                  placeholder="0"
                  min="0"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="affected_individuals">Affected Individuals</Label>
                <Input
                  id="affected_individuals"
                  type="number"
                  value={formData.affected_individuals}
                  onChange={(e) => setFormData({ ...formData, affected_individuals: e.target.value })}
                  placeholder="0"
                  min="0"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="families_4ps">4Ps Families</Label>
                <Input
                  id="families_4ps"
                  type="number"
                  value={formData.families_4ps}
                  onChange={(e) => setFormData({ ...formData, families_4ps: e.target.value })}
                  placeholder="0"
                  min="0"
                />
              </div>
            </div>
          </div>

          {/* Damaged Houses Assessment */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Damaged Houses Assessment</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="partially_damaged">Partially Damaged Houses</Label>
                <Input
                  id="partially_damaged"
                  type="number"
                  value={formData.partially_damaged}
                  onChange={(e) => setFormData({ ...formData, partially_damaged: e.target.value })}
                  placeholder="0"
                  min="0"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="totally_damaged">Totally Damaged Houses</Label>
                <Input
                  id="totally_damaged"
                  type="number"
                  value={formData.totally_damaged}
                  onChange={(e) => setFormData({ ...formData, totally_damaged: e.target.value })}
                  placeholder="0"
                  min="0"
                />
              </div>
            </div>
          </div>

          {/* Summary */}
          <div className="space-y-2">
            <Label htmlFor="summary">Summary</Label>
            <Textarea
              id="summary"
              value={formData.summary}
              onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
              placeholder="Provide additional details about the incident impact, response actions taken, and current situation..."
              rows={4}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={(e) => handleSubmit(e, "Draft")}
              className="flex items-center gap-2"
            >
              <Save className="h-4 w-4" />
              Save as Draft
            </Button>
            <Button
              type="button"
              onClick={(e) => handleSubmit(e, "For Validation")}
              className="flex items-center gap-2"
            >
              <Send className="h-4 w-4" />
              Submit for Validation
            </Button>
          </div>
        </form>
      </div>
  );
}
