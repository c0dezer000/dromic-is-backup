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

        // Regions
        const regionRes = await fetch('/data/psgc_regions_1q23.json');
        const regionData = await regionRes.json();
        setRegions(regionData);

        // Provinces
        const provinceRes = await fetch('/data/psgc_provinces_1q23.json');
        const provinceData = await provinceRes.json();
        setProvinces(provinceData);

        // Cities
        const cityRes = await fetch('/data/psgc_cities_1q23.json');
        const cityData = await cityRes.json();
        setCities(cityData);

        // Barangays
        const barangayRes = await fetch('/data/psgc_barangays_1q23.json');
        const barangayData = await barangayRes.json();
        setBarangays(barangayData);
      } catch (err) {
        setDisasterOptions([]);
        setFilteredOptions([]);
        setRegions([]);
        setProvinces([]);
        setCities([]);
        setBarangays([]);
      }
    }
    fetchAllData();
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
    setFilteredProvinces(provinces.filter(p => p.region === code));
    setFilteredCities([]);
    setFilteredBarangays([]);
  };

  const handleProvinceChange = (code: string) => {
    setFormData({ ...formData, province: code, city_municipality: '', barangay: '' });
    setFilteredCities(cities.filter(c => c.province === code));
    setFilteredBarangays([]);
  };

  const handleCityChange = (code: string) => {
    setFormData({ ...formData, city_municipality: code, barangay: '' });
    setFilteredBarangays(barangays.filter(b => b.city === code));
  };

  const handleBarangayChange = (code: string) => {
    setFormData({ ...formData, barangay: code });
  };

  const handleSubmit = async (e: React.FormEvent, status: "Draft" | "For Validation") => {
    e.preventDefault();
    // Client-side validation: date_of_occurrence must not be in the future
    if (formData.date_of_occurrence && formData.date_of_occurrence > today) {
      alert('Date of occurrence cannot be in the future.');
      return;
    }
    
    try {
      // Resolve human-readable names for selected location codes
      const getName = (list: any[], code: string) => {
        if (!code) return '';
        const found = list.find((item: any) => item.code === code || item.code === Number(code) || String(item.code) === String(code));
        return found ? (found.name || found.region_name || found.province_name || '') : '';
      };
      const region_name = getName(regions, formData.region) || undefined;
      const province_name = getName(provinces, formData.province) || undefined;
      const city_name = getName(cities, formData.city_municipality) || undefined;
      const barangay_name = getName(barangays, formData.barangay) || undefined;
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
          // send human-readable region name only
          region: region_name || formData.region,
          region_name,
          province: formData.province,
          province_name,
          city: formData.city_municipality,
          city_name,
          barangay: formData.barangay,
          barangay_name,
          affected_families: Number.parseInt(formData.affected_families) || 0,
          affected_individuals: Number.parseInt(formData.affected_individuals) || 0,
          partially_damaged: Number.parseInt(formData.partially_damaged) || 0,
          totally_damaged: Number.parseInt(formData.totally_damaged) || 0,
          // Send date of occurrence (user may select a future date)
          date_of_occurrence: formData.date_of_occurrence || undefined,
        }),
      });

      if (response.ok) {
        const newIncident = await response.json();
        // Notify user and clear form
        toast.success('Incident submitted successfully');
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
        onSubmit?.(newIncident);
      } else {
        console.error('Failed to submit incident');
      }
    } catch (error) {
      console.error('Error submitting incident:', error);
    }
  };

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
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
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

          {/* Date of Occurrence moved into Location Information below (per-location) */}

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
              <Label htmlFor="date_of_occurrence">Date of Occurrence *</Label>
              <Input
                id="date_of_occurrence"
                type="date"
                value={formData.date_of_occurrence}
                onChange={(e) => setFormData({ ...formData, date_of_occurrence: e.target.value })}
                required
                max={today} // Prevent future dates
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
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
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
      </CardContent>
    </Card>
  );
}
