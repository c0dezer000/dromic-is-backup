"use client";
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { X, Save, Send } from "lucide-react";
import { toast } from 'sonner'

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
  // Per-barangay detail blocks (start with one)
  const [details, setDetails] = useState<Array<any>>([{
    region: '',
    province: '',
    city_municipality: '',
    barangay: '',
    affected_families: '',
    affected_individuals: '',
    families_4ps: '',
    partially_damaged: '',
    totally_damaged: '',
    summary: '',
    date_of_occurrence: '',
  }]);
  // Today's date string (YYYY-MM-DD) for max attribute and validation
  const today = new Date().toISOString().slice(0, 10);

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
  // Profile state used for auto-fill; debug UI removed for LGU
  const [profileState, setProfileState] = useState<any>(null);
  // Two-step flow state (we'll auto-create parent on submit, no explicit create button needed)
  const [createdIncidentId, setCreatedIncidentId] = useState<string | null>(null);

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

        // Load PSGC datasets from the public/psgc folder and normalize to { code, name, parent }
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
              const lvl = (it.geographic_level || it.geographicLevel || '').toString().toLowerCase()
              const c = String(code)
              if (lvl.startsWith('reg')) {
                parent = ''
              } else if (lvl.startsWith('prov')) {
                parent = c.slice(0,2) + '00000000'
              } else if (lvl.startsWith('city') || lvl.startsWith('mun') || lvl.startsWith('m')) {
                parent = c.slice(0,4) + '000000'
              } else if (lvl.startsWith('bgy') || lvl.startsWith('barangay')) {
                parent = c.slice(0,7) + '000'
              }
            }
            const cleanCode = code ? String(code).trim() : ''
            const cleanName = name ? String(name).trim() : ''
            return { code: cleanCode, name: cleanName, parent: parent ? String(parent).trim() : '' }
          }).filter((x: any) => x.code && x.name)
        }

        const [regionDataRaw, provinceDataRaw, cityDataRaw, barangayDataRaw] = await Promise.all([
          read(`${base}/psgc_regions_1q23.json`),
          read(`${base}/psgc_provinces_1q23.json`),
          // prefer psgc_cities_1q23.json (plural) and fallback to municipal-city.json in /psgc if needed
          read(`${base}/psgc_cities_1q23.json`).then(d => d.length ? d : read(`/psgc/municipal-city.json`)).catch(() => []),
          read(`${base}/psgc_barangays_1q23.json`)
        ])

        const regs = normalize(regionDataRaw, ['region_code', 'regioncode', 'code'], ['region_name', 'name', 'region']).sort((a:any,b:any)=>a.name.localeCompare(b.name))
        const provs = normalize(provinceDataRaw, ['province_code', 'provincecode', 'code'], ['province_name', 'name', 'province'])
        let cits = normalize(cityDataRaw, ['city_code', 'citycode', 'code'], ['city_name', 'name', 'city_municipality', 'city'])
        let brgys = normalize(barangayDataRaw, ['barangay_code', 'brgy_code', 'code'], ['barangay_name', 'name', 'brgy_name', 'barangay'])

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
            try { return { ...city, parent: String(city.code).slice(0,4) + '000000' } } catch(e) { return city }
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
            try { return { ...b, parent: String(b.code).slice(0,7) + '000' } } catch(e) { return b }
          })
        }

  setRegions(regs)
  setProvinces(provs)
  setCities(cits)
  setBarangays(brgys)

        return { regions: regs, provinces: provs, cities: cits, barangays: brgys }
      } catch (err) {
        setDisasterOptions([]);
        setFilteredOptions([]);
        setRegions([]);
        setProvinces([]);
        setCities([]);
        setBarangays([]);
        return { regions: [], provinces: [], cities: [], barangays: [] };
      }
    }

  // Initialize: fetch location datasets first, then profile so dependent selects can be pre-filtered.
  (async () => {
      const loadedData = await fetchAllData();

      try {
  const resp = await fetch('/api/profile');
  if (!resp.ok) return;
  const body = await resp.json();
  const profile = body?.profile || body;
  setProfileState(profile);
  if (!profile) return;

        // Use the returned datasets to match by code or name and pick the correct codes for the selects
        const rData = loadedData.regions || [];
        const pData = loadedData.provinces || [];
        const cData = loadedData.cities || [];
        const bData = loadedData.barangays || [];

    // Collector for debugging match attempts
    const debugLog: any[] = [];

        const normalize = (s: any) => {
          if (s === undefined || s === null) return '';
          try {
            return String(s)
              .toLowerCase()
              .replace(/\b(city of|municipality of|city|municipality)\b/g, '')
              .replace(/[^a-z0-9]/g, '')
              .trim();
          } catch (e) {
            return String(s);
          }
        };

        const tryMatch = (list: any[], vals: any[]) => {
          if (!list || list.length === 0) return undefined;

          debugLog.push({ type: 'tryMatch_start', listLength: list.length, sample: list[0] ? (list[0].name || list[0].code) : null, vals });

          // Prepare normalized lookup map for names -> item
          const normalizedMap = new Map<string, any>();
          for (const item of list) {
            const name = item?.name || item?.city_municipality || item?.city_name || '';
            const code = item?.code ?? item?.city_id ?? '';
            const codeCorr = item?.code_correspondence ?? '';
            const cityId = item?.city_id ?? '';
            const provId = item?.prov_id ?? item?.province ?? '';
            const oldName = item?.old_name ?? '';
            const provCode = item?.province ?? item?.province_correspondence ?? '';

            // primary name key (normalized)
            normalizedMap.set(normalize(name), item);
            // old name
            if (oldName) normalizedMap.set(normalize(oldName), item);
            // code variants
            if (code !== undefined && code !== null) {
              normalizedMap.set(String(code), item);
              // also map stripped-leading-zero numeric form
              try {
                const stripped = String(Number(String(code).replace(/[^0-9]/g, '')));
                if (stripped) normalizedMap.set(stripped, item);
              } catch (e) {}
            }
            if (codeCorr) normalizedMap.set(String(codeCorr), item);
            if (cityId !== undefined && cityId !== null) normalizedMap.set(String(cityId), item);
            if (provId !== undefined && provId !== null) normalizedMap.set(String(provId), item);
            if (provCode) normalizedMap.set(String(provCode), item);

            // Also map combined keys that include province name/code to reduce ambiguity
            try {
              // try to find province name from global provinces list if available
              const provName = (Array.isArray(provinces) && provinces.find((pp: any) => String(pp.code) === String(item.province) || String(pp.prov_id) === String(item.prov_id)))?.name || '';
              if (provName) {
                normalizedMap.set(normalize(`${name}|${provName}`), item);
                normalizedMap.set(normalize(`${name},${provName}`), item);
                normalizedMap.set(normalize(`${name}|${provCode}`), item);
              }
            } catch (e) {
              // ignore province name resolution failures
            }
          }

          for (const v of vals) {
            if (v === undefined || v === null || v === '') continue;
            const vNorm = normalize(v);
            debugLog.push({ type: 'tryMatch_attempt', raw: v, normalized: vNorm });
            // direct lookup by normalized name or exact code or numeric variants
            if (vNorm && normalizedMap.has(vNorm)) return normalizedMap.get(vNorm);
            if (normalizedMap.has(String(v))) return normalizedMap.get(String(v));
            // try numeric variant without leading zeros
            const onlyDigits = String(v).replace(/[^0-9]/g, '');
            if (onlyDigits) {
              const stripped = String(Number(onlyDigits));
              if (normalizedMap.has(stripped)) return normalizedMap.get(stripped);
            }

            // fallback: try fuzzy contains match on normalized name
            // fallback: iterate over entries as an array to avoid TS downlevelIteration issues
            const entries = Array.from(normalizedMap.entries());
            for (let i = 0; i < entries.length; i++) {
              const n = entries[i][0];
              const item = entries[i][1];
              if (!n) continue;
              if (vNorm && n.includes(vNorm)) {
                debugLog.push({ type: 'tryMatch_fuzzy', raw: v, matchedKey: n, matched: item });
                return item;
              }
              if (String(v).length > 3 && String(n).includes(normalize(String(v)))) {
                debugLog.push({ type: 'tryMatch_fuzzy2', raw: v, matchedKey: n, matched: item });
                return item;
              }
            }
          }

          debugLog.push({ type: 'tryMatch_no_match', vals });
          return undefined;
        };

        const regionCandidate = tryMatch(rData, [profile.region, profile.region_code, profile.region_name]);
        debugLog.push({ type: 'region_result', regionCandidate });
        const regionCode = regionCandidate ? regionCandidate.code : '';

        // For provinces restrict search to those in the matched region where possible
        const provincesToSearch = regionCode ? pData.filter((p: any) => String(p.region) === String(regionCode)) : pData;
        const provinceCandidate = tryMatch(provincesToSearch, [profile.province, profile.province_code, profile.province_name]);
        debugLog.push({ type: 'province_result', provinceCandidate });
        const provinceCode = provinceCandidate ? provinceCandidate.code : '';

        // For cities restrict search to those in the matched province where possible
        const citiesToSearch = provinceCode ? cData.filter((c: any) => String(c.province) === String(provinceCode)) : cData;
        // include combined city+province candidates (common profile formats like "City, Province")
        const cityCandidates = [profile.city, profile.city_code, profile.city_name, profile.city_municipality];
        if (profile.city && profile.province) {
          cityCandidates.push(`${profile.city}, ${profile.province}`);
          cityCandidates.push(`${profile.city} ${profile.province}`);
          cityCandidates.push(`${profile.city}|${profile.province}`);
        }
        const cityCandidate = tryMatch(citiesToSearch, cityCandidates);
        debugLog.push({ type: 'city_result', cityCandidates, cityCandidate });
        const cityCode = cityCandidate ? cityCandidate.code : '';

  // Save profile for autofill and diagnostics (debug UI removed)

        // Ensure the city option exists in our in-memory cities list (Select needs the option to render a selected value)
        let finalCityCode = cityCode;
        if (cityCandidate && cityCode) {
          const exists = (cData || []).some((c: any) => String(c.code) === String(cityCode));
          if (!exists) {
            // Insert a temporary city object derived from the candidate into the cities state so Select can show it
            const tempCity = {
              code: cityCode,
              name: cityCandidate.name || profile?.city || String(cityCode),
              province: provinceCode || cityCandidate.province || '',
              // preserve other PSGC-like fields where useful
              city_id: cityCandidate.city_id ?? cityCandidate.cityId ?? undefined,
              code_correspondence: cityCandidate.code_correspondence ?? cityCandidate.codeCorrespondence ?? undefined,
            };
            setCities(prev => [tempCity, ...(prev || [])]);
            // if we narrowed filteredCities earlier, include the temp in filtered list too
            if (provinceCode) setFilteredCities(prev => [tempCity, ...(prev || [])]);
          }
        } else if (!cityCandidate && profile?.city) {
          // No PSGC candidate found; try to match by normalized name in the full city dataset
          const normalize = (s: any) => (s === undefined || s === null) ? '' : String(s).toLowerCase().replace(/\b(city of|municipality of|city|municipality)\b/g, '').replace(/[^a-z0-9]/g, '').trim();
          const profileCityNorm = normalize(profile.city);
          const foundByName = (cData || []).find((c: any) => normalize(c.name) === profileCityNorm || normalize(c.city_name) === profileCityNorm || String(c.code) === String(profile.city));
          if (foundByName) {
            finalCityCode = foundByName.code || String(foundByName.code || '');
          } else {
            // As a last resort add a temporary option using the raw profile.city string as the code so Select can display it
            const tempCode = String(profile.city);
            const tempCity = { code: tempCode, name: profile.city, parent: provinceCode || '' };
            setCities(prev => [tempCity, ...(prev || [])]);
            if (provinceCode) setFilteredCities(prev => [tempCity, ...(prev || [])]);
            finalCityCode = tempCode;
          }
        }

        // Apply defaults to form data and first detail using the resolved finalCityCode
        setFormData(prev => {
          const next = { ...prev, region: regionCode, province: provinceCode, city_municipality: finalCityCode };
          console.debug('Applied form defaults', { next });
          return next;
        });
        setDetails(prev => {
          const copy = [...prev];
          if (copy.length === 0) copy.push({ region: regionCode, province: provinceCode, city_municipality: finalCityCode, barangay: '' });
          else copy[0] = { ...copy[0], region: regionCode, province: provinceCode, city_municipality: finalCityCode };
          console.debug('Applied detail defaults', { details: copy });
          return copy;
        });

        // Pre-filter dependent selects
        if (regionCode) setFilteredProvinces(pData.filter((p: any) => String(p.region) === String(regionCode)));
        if (provinceCode) setFilteredCities(cData.filter((c: any) => String(c.province) === String(provinceCode)));
        if (cityCode) setFilteredBarangays(bData.filter((b: any) => String(b.city) === String(cityCode)));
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
  // Per-detail location handlers
  const handleDetailRegionChange = (idx: number, code: string) => {
    setDetails(prev => {
      const copy = [...prev];
      copy[idx] = { ...copy[idx], region: code, province: '', city_municipality: '', barangay: '' };
      return copy;
    });
  };

  const handleDetailProvinceChange = (idx: number, code: string) => {
    setDetails(prev => {
      const copy = [...prev];
      copy[idx] = { ...copy[idx], province: code, city_municipality: '', barangay: '' };
      return copy;
    });
  };

  const handleDetailCityChange = (idx: number, code: string) => {
    setDetails(prev => {
      const copy = [...prev];
      copy[idx] = { ...copy[idx], city_municipality: code, barangay: '' };
      return copy;
    });
  };

  const handleDetailFieldChange = (idx: number, field: string, value: any) => {
    setDetails(prev => {
      const copy = [...prev];
      copy[idx] = { ...copy[idx], [field]: value };
      return copy;
    });
  };

  const addDetail = () => {
    setDetails(prev => ([...prev, {
      region: '', province: '', city_municipality: '', barangay: '', affected_families: '', affected_individuals: '', families_4ps: '', partially_damaged: '', totally_damaged: '', summary: '', date_of_occurrence: today,
    }]));
  };

  const removeDetail = (idx: number) => {
    setDetails(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent, status: "Draft" | "For Validation") => {
    e.preventDefault();
    // Client-side validation: each detail's date_of_occurrence must not be in the future
    for (let i = 0; i < details.length; i++) {
      const d = details[i];
      if (d.date_of_occurrence && d.date_of_occurrence > today) {
        alert(`Date of occurrence for barangay ${i + 1} cannot be in the future.`);
        return;
      }
    }
    
    try {
      // Resolve human-readable names for selected location codes
      const getName = (list: any[], code: string) => {
        if (!code) return '';
        const found = list.find((item: any) => item.code === code || item.code === Number(code) || String(item.code) === String(code));
        return found ? (found.name || found.region_name || found.province_name || '') : '';
      };
      const region_name = getName(regions, details[0]?.region) || undefined;
      const province_name = getName(provinces, details[0]?.province) || undefined;
      const city_name = getName(cities, details[0]?.city_municipality) || undefined;
      const barangay_name = getName(barangays, details[0]?.barangay) || undefined;


      // Build details array from UI blocks (always send as array)
      const payloadDetails = details.map(d => ({
        region: getName(regions, d.region) || d.region,
        region_name: getName(regions, d.region) || undefined,
        province: d.province,
        province_name: getName(provinces, d.province) || undefined,
        city: d.city_municipality,
        city_name: getName(cities, d.city_municipality) || undefined,
        barangay: d.barangay,
        barangay_name: getName(barangays, d.barangay) || undefined,
        affected_families: Number.parseInt(d.affected_families) || 0,
        affected_individuals: Number.parseInt(d.affected_individuals) || 0,
        partially_damaged: Number.parseInt(d.partially_damaged) || 0,
        totally_damaged: Number.parseInt(d.totally_damaged) || 0,
        families_4ps: Number.parseInt(d.families_4ps) || 0,
        summary: d.summary,
        date_of_occurrence: d.date_of_occurrence || undefined,
      }));

      // Ensure we have a parent incident. If not created yet, create it first so details attach to an incident id.
      let incidentIdToUse = createdIncidentId;
      if (!incidentIdToUse) {
        // create parent using same meta as the previous createIncidentParent helper
        const meta = {
          incident_name: formData.incident_name || `${formData.disaster_type || 'Incident'} - ${details[0]?.city_municipality || ''}`,
          disaster_type: formData.disaster_type || 'Other',
          category: formData.category || 'Other',
          subcategory: formData.subcategory || 'Other',
          region: region_name || details[0]?.region,
          // don't create detail rows here
          createDetail: false,
        };

        console.debug('Creating parent incident before submitting details', meta);
        const parentResp = await fetch('/api/incidents', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(meta),
        });
        const parentBody = await parentResp.json().catch(() => null);
        if (!parentResp.ok || !parentBody?.incident?.id) {
          console.error('Failed to create parent incident', parentBody);
          toast.error('Failed to create parent incident — aborting submit');
          return;
        }
        incidentIdToUse = parentBody.incident.id;
        setCreatedIncidentId(incidentIdToUse);
      }

      // Now attach all detail rows to the parent incident
      const detailsPayload = {
        incidentId: incidentIdToUse,
        incidentMeta: {
          detail_status: status,
        },
        details: payloadDetails,
      };

      console.debug('Attaching details to incident via /api/incidents/details', detailsPayload);
      const response = await fetch('/api/incidents/details', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(detailsPayload),
      });

      const respBody = await response.json().catch(() => null);
      console.debug('Received response', response.status, respBody);

      if (!response.ok) {
        console.error('Failed to attach details', respBody);
        toast.error('Failed to submit incident details — see console for details');
        return;
      }

      // Expecting { incidentId, incidentDetails: [...] }
      if (respBody?.incidentDetails && Array.isArray(respBody.incidentDetails) && respBody.incidentDetails.length > 0) {
        toast.success('Incident and details submitted successfully');

        // Reset to initial state, but preserve default date
        setFormData({
          incident_name: '',
          disaster_type: '',
          category: '',
          subcategory: '',
          region: '',
          province: '',
          city_municipality: '',
          barangay: '',
          affected_families: '',
          affected_individuals: '',
          families_4ps: '',
          partially_damaged: '',
          totally_damaged: '',
          summary: '',
          date_of_occurrence: today,
        });
        setDetails([{ region: '', province: '', city_municipality: '', barangay: '', affected_families: '', affected_individuals: '', families_4ps: '', partially_damaged: '', totally_damaged: '', summary: '', date_of_occurrence: today }]);

        // Clear createdIncidentId to allow a new parent for the next submission
        setCreatedIncidentId(null);

        onSubmit?.({ incidentId: respBody.incidentId || incidentIdToUse, details: respBody.incidentDetails });
        return;
      }

      // Fallback: single detail response
      if (respBody?.incidentDetail) {
        toast.success('Incident detail submitted successfully');
        setFormData(prev => ({ ...prev, date_of_occurrence: today }));
        setDetails([{ region: '', province: '', city_municipality: '', barangay: '', affected_families: '', affected_individuals: '', families_4ps: '', partially_damaged: '', totally_damaged: '', summary: '', date_of_occurrence: today }]);
        setCreatedIncidentId(null);
        onSubmit?.(respBody.incidentDetail);
        return;
      }

      console.error('Unexpected response when submitting details', respBody);
      toast.error('Unexpected server response — see console for details');
    } catch (error) {
      console.error('Error submitting incident:', error);
    }
  };

  // No explicit createIncidentParent: handleSubmit will create a parent incident when needed.

  // Set default date_of_occurrence to today (YYYY-MM-DD)
  useEffect(() => {
    setFormData(prev => ({ ...prev, date_of_occurrence: prev.date_of_occurrence || today }));
  }, [today]);

  return (
    <Card className="max-w-4xl mx-auto">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Add Incident Detail Report</CardTitle>
            <CardDescription>Submit detailed information about the incident impact in your area</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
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

          {/* Date of Occurrence has been moved into each Location & Impact (per-barangay) block below */}

          {/* Per-barangay detail blocks (each contains location + impact + summary) */}
          <div className="space-y-4">
            {details.map((d, idx) => {
              // provinces/cities/barangays now use normalized { code, name, parent }
              const regionCode = d.region || ''
              const provinceCode = d.province || ''
              const cityCode = d.city_municipality || ''

              // provinces that belong to the selected region (matching parent) or by prefix
              const filteredProvs = provinces.filter((p: any) => {
                if (!regionCode) return false
                try {
                  return String(p.parent) === String(regionCode) || String(p.code || '').startsWith(String(regionCode).slice(0,2))
                } catch (e) { return false }
              })

              // Determine if this region has no provinces (eg NCR) so city select should be enabled
              const regionHasProvinces = provinces.some((p: any) => {
                if (!regionCode) return false
                return String(p.parent) === String(regionCode) || String(p.code || '').startsWith(String(regionCode).slice(0,2))
              })

              // cities that belong to the selected province (matching parent) or by prefix
              const filteredCits = cities.filter((c: any) => {
                if (!provinceCode) return false
                try {
                  return String(c.parent) === String(provinceCode) || String(c.code || '').startsWith(String(provinceCode).slice(0,4))
                } catch (e) { return false }
              })

              // barangays that belong to the selected city (matching parent) or by prefix
              const filteredBrgys = barangays.filter((b: any) => {
                if (!cityCode) return false
                try {
                  return String(b.parent) === String(cityCode) || String(b.code || '').startsWith(String(cityCode).slice(0,7))
                } catch (e) { return false }
              })
              return (
                <div key={idx} className="p-4 border rounded space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold">Location & Impact — Barangay {idx + 1}</h3>
                    <div className="flex items-center gap-2">
                      {idx > 0 && (
                        <Button type="button" variant="destructive" size="sm" onClick={() => removeDetail(idx)}>Remove</Button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Region *</Label>
                      <Select value={d.region} onValueChange={(v) => handleDetailRegionChange(idx, v)}>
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
                      <Label>Province *</Label>
                      <Select value={d.province} onValueChange={(v) => handleDetailProvinceChange(idx, v)} disabled={!d.region || !provinces.length}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select province" />
                        </SelectTrigger>
                        <SelectContent>
                          {filteredProvs.map((p) => (
                            <SelectItem key={p.code} value={p.code}>{p.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>City/Municipality *</Label>
                      {/* City select is enabled when a province is selected OR when the region has no provinces */}
                      <Select value={d.city_municipality} onValueChange={(v) => handleDetailCityChange(idx, v)} disabled={!(d.province || (!regionHasProvinces && d.region))}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select city/municipality" />
                        </SelectTrigger>
                        <SelectContent>
                          {
                            // If the currently selected city code is not present in filteredCits, show a temporary option so the Select can display it
                            ((): any => {
                              const currentVal = d.city_municipality;
                              const inList = filteredCits.some((c: any) => String(c.code) === String(currentVal));
                              if (currentVal && !inList) {
                                // find a label from the full cities list or fallback to profile value or the raw code
                                const labelFromAll = (cities || []).find((c: any) => String(c.code) === String(currentVal))?.name;
                                const label = labelFromAll || profileState?.city || String(currentVal);
                                return [
                                  <SelectItem key={`tmp-${currentVal}`} value={currentVal}>{label}</SelectItem>,
                                  ...(filteredCits.map((c: any) => (<SelectItem key={c.code} value={c.code}>{c.name}</SelectItem>)))
                                ];
                              }
                              return filteredCits.map((c: any) => (<SelectItem key={c.code} value={c.code}>{c.name}</SelectItem>));
                            })()
                          }
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Barangay *</Label>
                      <Select value={d.barangay} onValueChange={(v) => handleDetailFieldChange(idx, 'barangay', v)} disabled={!d.city_municipality}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select barangay" />
                        </SelectTrigger>
                        <SelectContent>
                          {filteredBrgys.map((b) => (
                            <SelectItem key={b.code} value={b.code}>{b.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-md font-medium">Affected Population</h4>
                    <div className="grid grid-cols-3 gap-4 mt-2">
                      <div className="space-y-2">
                        <Label>Affected Families</Label>
                        <Input type="number" value={d.affected_families} onChange={(e) => handleDetailFieldChange(idx, 'affected_families', e.target.value)} placeholder="0" min={0} />
                      </div>
                      <div className="space-y-2">
                        <Label>Affected Individuals</Label>
                        <Input type="number" value={d.affected_individuals} onChange={(e) => handleDetailFieldChange(idx, 'affected_individuals', e.target.value)} placeholder="0" min={0} />
                      </div>
                      <div className="space-y-2">
                        <Label>4Ps Families</Label>
                        <Input type="number" value={d.families_4ps} onChange={(e) => handleDetailFieldChange(idx, 'families_4ps', e.target.value)} placeholder="0" min={0} />
                      </div>
                    </div>
                  </div>

                      <div>
                        <h4 className="text-md font-medium">Damaged Houses Assessment</h4>
                        <div className="grid grid-cols-2 gap-4 mt-2">
                          <div className="space-y-2">
                            <Label>Partially Damaged Houses</Label>
                            <Input type="number" value={d.partially_damaged} onChange={(e) => handleDetailFieldChange(idx, 'partially_damaged', e.target.value)} placeholder="0" min={0} />
                          </div>
                          <div className="space-y-2">
                            <Label>Totally Damaged Houses</Label>
                            <Input type="number" value={d.totally_damaged} onChange={(e) => handleDetailFieldChange(idx, 'totally_damaged', e.target.value)} placeholder="0" min={0} />
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label>Summary</Label>
                        <Textarea value={d.summary} onChange={(e) => handleDetailFieldChange(idx, 'summary', e.target.value)} rows={3} placeholder="Provide specific details for this barangay..." />
                      </div>

                      {/* Per-barangay Date of Occurrence - allows exact date per affected barangay */}
                      <div className="space-y-2">
                        <Label>Date of Occurrence *</Label>
                        <Input
                          type="date"
                          value={d.date_of_occurrence}
                          onChange={(e) => handleDetailFieldChange(idx, 'date_of_occurrence', e.target.value)}
                          required
                          max={today}
                        />
                      </div>
                </div>
              );
            })}

            <div>
              <Button type="button" variant="outline" onClick={addDetail}>Add another barangay</Button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            {/* Parent incident is auto-created on submit when needed */}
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

          {/* Debug panel removed for LGU submission form */}
        </form>
      </CardContent>
    </Card>
  );
}
