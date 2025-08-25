"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Minus, Building, Users, Phone, Home, MapPin } from 'lucide-react';

interface SectoralGroup {
  sectoral_type: string;
  male_cumulative: number | string;
  male_now: number | string;
  female_cumulative: number | string;
  female_now: number | string;
}

interface EvacuationCenterData {
  // Basic Information
  name_of_evacuation_center: string;
  address: string;
  capacity: number | string;
  evacuation_center_status: string;
  latitude: string;
  longitude: string;

  // Population Data
  inside_ec_families_cumulative: number | string;
  inside_ec_families_now: number | string;
  inside_ec_persons_cumulative: number | string;
  inside_ec_persons_now: number | string;
  outside_ec_families_cumulative: number | string;
  outside_ec_families_now: number | string;
  outside_ec_persons_cumulative: number | string;
  outside_ec_persons_now: number | string;
  origin_brgy_name: string;
  origin_brgy_count: number | string;

  // Contact Information
  manager_name: string;
  manager_mobile: string;
  manager_email: string;
  assistant_name: string;
  assistant_mobile: string;
  assistant_email: string;

  // Facilities
  latrines_male: number | string;
  latrines_female: number | string;
  latrines_common: number | string;
  toilet_male: number | string;
  toilet_female: number | string;
  toilet_common: number | string;
  bathing_area_male: number | string;
  bathing_area_female: number | string;
  bathing_area_common: number | string;
  child_friendly_spaces: number | string;
  women_friendly_spaces: number | string;
  health_facility: number | string;
  prayer_rooms: number | string;
  community_kitchens: number | string;
  handwashing_facility: number | string;
  livestock_area: number | string;
  help_desk_info_boards: number | string;
  storage_area: number | string;
  laundry_space: number | string;
  compost_pit: number | string;
  sealed: number | string;

  // Demographics
  infant_male_cumulative: number | string;
  infant_male_now: number | string;
  infant_female_cumulative: number | string;
  infant_female_now: number | string;
  toddler_male_cumulative: number | string;
  toddler_male_now: number | string;
  toddler_female_cumulative: number | string;
  toddler_female_now: number | string;
  preschool_male_cumulative: number | string;
  preschool_male_now: number | string;
  preschool_female_cumulative: number | string;
  preschool_female_now: number | string;
  school_age_male_cumulative: number | string;
  school_age_male_now: number | string;
  school_age_female_cumulative: number | string;
  school_age_female_now: number | string;
  teenage_male_cumulative: number | string;
  teenage_male_now: number | string;
  teenage_female_cumulative: number | string;
  teenage_female_now: number | string;
  adult_male_cumulative: number | string;
  adult_male_now: number | string;
  adult_female_cumulative: number | string;
  adult_female_now: number | string;
  elderly_male_cumulative: number | string;
  elderly_male_now: number | string;
  elderly_female_cumulative: number | string;
  elderly_female_now: number | string;

  // Sectoral Groups
  sectoral_groups: SectoralGroup[];

  // Meta
  incident_id?: string;
  detail_id?: string;
}

interface EvacuationCenterFormProps {
  data: EvacuationCenterData;
  onChange: (data: EvacuationCenterData) => void;
  onSave: () => void;
  saving: boolean;
}

export default function EvacuationCenterForm({ data, onChange, onSave, saving }: EvacuationCenterFormProps) {
  const updateField = (field: string, value: any) => {
    onChange({ ...data, [field]: value });
  };

  const updateNestedField = (path: string, value: any) => {
    const keys = path.split('.');
    const newData = { ...data };
    let current: any = newData;
    
    for (let i = 0; i < keys.length - 1; i++) {
      current = current[keys[i]];
    }
    current[keys[keys.length - 1]] = value;
    
    onChange(newData);
  };

  const addSectoralGroup = () => {
    const newGroup: SectoralGroup = {
      sectoral_type: '',
  male_cumulative: '',
  male_now: '',
  female_cumulative: '',
  female_now: '',
    };
    onChange({
      ...data,
      sectoral_groups: [...data.sectoral_groups, newGroup]
    });
  };

  const removeSectoralGroup = (index: number) => {
    const newGroups = data.sectoral_groups.filter((_, i) => i !== index);
    onChange({
      ...data,
      sectoral_groups: newGroups
    });
  };

  const updateSectoralGroup = (index: number, field: string, value: any) => {
    const newGroups = [...data.sectoral_groups];
    newGroups[index] = { ...newGroups[index], [field]: value };
    onChange({
      ...data,
      sectoral_groups: newGroups
    });
  };

  return (
    <div className="space-y-8">
      {/* Basic Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building className="h-5 w-5" />
            Basic Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Evacuation Center Name *</Label>
              <Input
                id="name"
                value={data.name_of_evacuation_center}
                onChange={(e) => updateField('name_of_evacuation_center', e.target.value)}
                placeholder="Enter evacuation center name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select value={data.evacuation_center_status} onValueChange={(value) => updateField('evacuation_center_status', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Full">Full</SelectItem>
                  <SelectItem value="Standby">Standby</SelectItem>
                  <SelectItem value="Closed">Closed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="address">Address</Label>
            <Textarea
              id="address"
              value={data.address}
              onChange={(e) => updateField('address', e.target.value)}
              placeholder="Enter full address"
              rows={2}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="capacity">Capacity</Label>
              <Input
                id="capacity"
                type="number"
                min="0"
                    value={data.capacity}
                    onChange={(e) => updateField('capacity', e.target.value === '' ? '' : parseInt(e.target.value))}
                    placeholder="0"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="latitude">Latitude</Label>
              <Input
                id="latitude"
                value={data.latitude}
                onChange={(e) => updateField('latitude', e.target.value)}
                placeholder="e.g., 14.5995"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="longitude">Longitude</Label>
              <Input
                id="longitude"
                value={data.longitude}
                onChange={(e) => updateField('longitude', e.target.value)}
                placeholder="e.g., 120.9842"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Contact Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Phone className="h-5 w-5" />
            Contact Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h4 className="font-medium text-gray-700">Manager</h4>
              <div className="space-y-2">
                <Label htmlFor="manager_name">Name *</Label>
                <Input
                  id="manager_name"
                  value={data.manager_name}
                  onChange={(e) => updateField('manager_name', e.target.value)}
                  placeholder="Manager full name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="manager_mobile">Mobile *</Label>
                <Input
                  id="manager_mobile"
                  value={data.manager_mobile}
                  onChange={(e) => updateField('manager_mobile', e.target.value)}
                  placeholder="Manager mobile number"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="manager_email">Email</Label>
                <Input
                  id="manager_email"
                  type="email"
                  value={data.manager_email}
                  onChange={(e) => updateField('manager_email', e.target.value)}
                  placeholder="Manager email address"
                />
              </div>
            </div>
            
            <div className="space-y-4">
              <h4 className="font-medium text-gray-700">Assistant (Optional)</h4>
              <div className="space-y-2">
                <Label htmlFor="assistant_name">Name</Label>
                <Input
                  id="assistant_name"
                  value={data.assistant_name}
                  onChange={(e) => updateField('assistant_name', e.target.value)}
                  placeholder="Assistant full name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="assistant_mobile">Mobile</Label>
                <Input
                  id="assistant_mobile"
                  value={data.assistant_mobile}
                  onChange={(e) => updateField('assistant_mobile', e.target.value)}
                  placeholder="Assistant mobile number"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="assistant_email">Email</Label>
                <Input
                  id="assistant_email"
                  type="email"
                  value={data.assistant_email}
                  onChange={(e) => updateField('assistant_email', e.target.value)}
                  placeholder="Assistant email address"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Population Data */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Population Data
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h4 className="font-medium text-gray-700">Inside Evacuation Center</h4>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="inside_families_now">Families (Current)</Label>
                  <Input
                    id="inside_families_now"
                    type="number"
                    min="0"
                    value={data.inside_ec_families_now}
                    onChange={(e) => updateField('inside_ec_families_now', e.target.value === '' ? '' : parseInt(e.target.value))}
                    placeholder="0"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="inside_families_cumulative">Families (Cumulative)</Label>
                  <Input
                    id="inside_families_cumulative"
                    type="number"
                    min="0"
                    value={data.inside_ec_families_cumulative}
                    onChange={(e) => updateField('inside_ec_families_cumulative', e.target.value === '' ? '' : parseInt(e.target.value))}
                    placeholder="0"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="inside_persons_now">Persons (Current)</Label>
                  <Input
                    id="inside_persons_now"
                    type="number"
                    min="0"
                    value={data.inside_ec_persons_now}
                    onChange={(e) => updateField('inside_ec_persons_now', e.target.value === '' ? '' : parseInt(e.target.value))}
                    placeholder="0"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="inside_persons_cumulative">Persons (Cumulative)</Label>
                  <Input
                    id="inside_persons_cumulative"
                    type="number"
                    min="0"
                    value={data.inside_ec_persons_cumulative}
                    onChange={(e) => updateField('inside_ec_persons_cumulative', e.target.value === '' ? '' : parseInt(e.target.value))}
                    placeholder="0"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="font-medium text-gray-700">Outside Evacuation Center</h4>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="outside_families_now">Families (Current)</Label>
                  <Input
                    id="outside_families_now"
                    type="number"
                    min="0"
                    value={data.outside_ec_families_now}
                    onChange={(e) => updateField('outside_ec_families_now', e.target.value === '' ? '' : parseInt(e.target.value))}
                    placeholder="0"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="outside_families_cumulative">Families (Cumulative)</Label>
                  <Input
                    id="outside_families_cumulative"
                    type="number"
                    min="0"
                    value={data.outside_ec_families_cumulative}
                    onChange={(e) => updateField('outside_ec_families_cumulative', e.target.value === '' ? '' : parseInt(e.target.value))}
                    placeholder="0"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="outside_persons_now">Persons (Current)</Label>
                  <Input
                    id="outside_persons_now"
                    type="number"
                    min="0"
                    value={data.outside_ec_persons_now}
                    onChange={(e) => updateField('outside_ec_persons_now', e.target.value === '' ? '' : parseInt(e.target.value))}
                    placeholder="0"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="outside_persons_cumulative">Persons (Cumulative)</Label>
                  <Input
                    id="outside_persons_cumulative"
                    type="number"
                    min="0"
                    value={data.outside_ec_persons_cumulative}
                    onChange={(e) => updateField('outside_ec_persons_cumulative', e.target.value === '' ? '' : parseInt(e.target.value))}
                    placeholder="0"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="origin_brgy_name">Origin Barangay</Label>
              <Input
                id="origin_brgy_name"
                value={data.origin_brgy_name}
                onChange={(e) => updateField('origin_brgy_name', e.target.value)}
                placeholder="Barangay name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="origin_brgy_count">Origin Barangay Count</Label>
              <Input
                id="origin_brgy_count"
                type="number"
                min="0"
                    value={data.origin_brgy_count}
                    onChange={(e) => updateField('origin_brgy_count', e.target.value === '' ? '' : parseInt(e.target.value))}
                    placeholder="0"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Demographics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Demographics by Age Group
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2">Age Group</th>
                  <th className="text-center py-2">Male (Current)</th>
                  <th className="text-center py-2">Female (Current)</th>
                  <th className="text-center py-2">Male (Cumulative)</th>
                  <th className="text-center py-2">Female (Cumulative)</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { key: 'infant', label: 'Infants (0-11 months)' },
                  { key: 'toddler', label: 'Toddlers (1-2 years)' },
                  { key: 'preschool', label: 'Preschool (3-5 years)' },
                  { key: 'school_age', label: 'School Age (6-12 years)' },
                  { key: 'teenage', label: 'Teenagers (13-17 years)' },
                  { key: 'adult', label: 'Adults (18-59 years)' },
                  { key: 'elderly', label: 'Elderly (60+ years)' },
                ].map((ageGroup) => (
                  <tr key={ageGroup.key} className="border-b">
                    <td className="py-2 font-medium">{ageGroup.label}</td>
                    <td className="text-center py-2">
                      <Input
                        type="number"
                        min="0"
                        className="w-20 mx-auto"
                        value={data[`${ageGroup.key}_male_now` as keyof EvacuationCenterData] as number | string}
                        onChange={(e) => updateField(`${ageGroup.key}_male_now`, e.target.value === '' ? '' : parseInt(e.target.value))}
                        placeholder="0"
                      />
                    </td>
                    <td className="text-center py-2">
                      <Input
                        type="number"
                        min="0"
                        className="w-20 mx-auto"
                        value={data[`${ageGroup.key}_female_now` as keyof EvacuationCenterData] as number | string}
                        onChange={(e) => updateField(`${ageGroup.key}_female_now`, e.target.value === '' ? '' : parseInt(e.target.value))}
                        placeholder="0"
                      />
                    </td>
                    <td className="text-center py-2">
                      <Input
                        type="number"
                        min="0"
                        className="w-20 mx-auto"
                        value={data[`${ageGroup.key}_male_cumulative` as keyof EvacuationCenterData] as number | string}
                        onChange={(e) => updateField(`${ageGroup.key}_male_cumulative`, e.target.value === '' ? '' : parseInt(e.target.value))}
                        placeholder="0"
                      />
                    </td>
                    <td className="text-center py-2">
                      <Input
                        type="number"
                        min="0"
                        className="w-20 mx-auto"
                        value={data[`${ageGroup.key}_female_cumulative` as keyof EvacuationCenterData] as number | string}
                        onChange={(e) => updateField(`${ageGroup.key}_female_cumulative`, e.target.value === '' ? '' : parseInt(e.target.value))}
                        placeholder="0"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Sectoral Groups */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 justify-between">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Sectoral Groups
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addSectoralGroup}
              className="flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              Add Group
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {data.sectoral_groups.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No sectoral groups added yet. Click "Add Group" to start.</p>
          ) : (
            <div className="space-y-4">
              {data.sectoral_groups.map((group, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium">Sectoral Group #{index + 1}</h4>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => removeSectoralGroup(index)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    <div className="space-y-2">
                      <Label>Sectoral Type</Label>
                      <Select 
                        value={group.sectoral_type} 
                        onValueChange={(value) => updateSectoralGroup(index, 'sectoral_type', value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="PWD">PWD</SelectItem>
                          <SelectItem value="Senior Citizens">Senior Citizens</SelectItem>
                          <SelectItem value="Pregnant Women">Pregnant Women</SelectItem>
                          <SelectItem value="Solo Parents">Solo Parents</SelectItem>
                          <SelectItem value="Indigenous Peoples">Indigenous Peoples</SelectItem>
                          <SelectItem value="LGBTQI+">LGBTQI+</SelectItem>
                          <SelectItem value="Others">Others</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Male (Current)</Label>
                      <Input
                        type="number"
                        min="0"
                        value={group.male_now}
                        onChange={(e) => updateSectoralGroup(index, 'male_now', e.target.value === '' ? '' : parseInt(e.target.value))}
                        placeholder="0"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Female (Current)</Label>
                      <Input
                        type="number"
                        min="0"
                        value={group.female_now}
                        onChange={(e) => updateSectoralGroup(index, 'female_now', e.target.value === '' ? '' : parseInt(e.target.value))}
                        placeholder="0"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Male (Cumulative)</Label>
                      <Input
                        type="number"
                        min="0"
                        value={group.male_cumulative}
                        onChange={(e) => updateSectoralGroup(index, 'male_cumulative', e.target.value === '' ? '' : parseInt(e.target.value))}
                        placeholder="0"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Female (Cumulative)</Label>
                      <Input
                        type="number"
                        min="0"
                        value={group.female_cumulative}
                        onChange={(e) => updateSectoralGroup(index, 'female_cumulative', e.target.value === '' ? '' : parseInt(e.target.value))}
                        placeholder="0"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Facilities */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Home className="h-5 w-5" />
            Facilities
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {[
              { key: 'latrines_male', label: 'Latrines (Male)' },
              { key: 'latrines_female', label: 'Latrines (Female)' },
              { key: 'latrines_common', label: 'Latrines (Common)' },
              { key: 'toilet_male', label: 'Toilets (Male)' },
              { key: 'toilet_female', label: 'Toilets (Female)' },
              { key: 'toilet_common', label: 'Toilets (Common)' },
              { key: 'bathing_area_male', label: 'Bathing (Male)' },
              { key: 'bathing_area_female', label: 'Bathing (Female)' },
              { key: 'bathing_area_common', label: 'Bathing (Common)' },
              { key: 'child_friendly_spaces', label: 'Child Friendly Spaces' },
              { key: 'women_friendly_spaces', label: 'Women Friendly Spaces' },
              { key: 'health_facility', label: 'Health Facilities' },
              { key: 'prayer_rooms', label: 'Prayer Rooms' },
              { key: 'community_kitchens', label: 'Community Kitchens' },
              { key: 'handwashing_facility', label: 'Handwashing Facilities' },
              { key: 'livestock_area', label: 'Livestock Areas' },
              { key: 'help_desk_info_boards', label: 'Help Desk/Info Boards' },
              { key: 'storage_area', label: 'Storage Areas' },
              { key: 'laundry_space', label: 'Laundry Spaces' },
              { key: 'compost_pit', label: 'Compost Pits' },
              { key: 'sealed', label: 'Sealed Areas' },
            ].map((facility) => (
              <div key={facility.key} className="space-y-2">
                <Label htmlFor={facility.key}>{facility.label}</Label>
                <Input
                  id={facility.key}
                  type="number"
                  min="0"
                  value={data[facility.key as keyof EvacuationCenterData] as number | string}
                  onChange={(e) => updateField(facility.key, e.target.value === '' ? '' : parseInt(e.target.value))}
                  placeholder="0"
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
      
      {/* Save Button placed below the form */}
      <div className="flex justify-end">
        <Button onClick={onSave} disabled={saving} className="bg-blue-600 hover:bg-blue-700 text-white">
          {saving ? 'Saving...' : 'Save Evacuation Center'}
        </Button>
      </div>
    </div>
  );
}
