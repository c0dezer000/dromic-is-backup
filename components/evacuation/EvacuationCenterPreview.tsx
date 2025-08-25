"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Building, Users, Phone, Home, MapPin, Map, Mail } from 'lucide-react';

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

interface EvacuationCenterPreviewProps {
  data: EvacuationCenterData;
}

export default function EvacuationCenterPreview({ data }: EvacuationCenterPreviewProps) {
  const toNumber = (v: any) => (v === '' || v === undefined || v === null ? 0 : Number(v));
  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'Active':
        return 'bg-green-100 text-green-800';
      case 'Full':
        return 'bg-red-100 text-red-800';
      case 'Standby':
        return 'bg-yellow-100 text-yellow-800';
      case 'Closed':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getTotalCurrentPersons = () => {
    return toNumber(data.inside_ec_persons_now) + toNumber(data.outside_ec_persons_now);
  };

  const getTotalCumulativePersons = () => {
    return toNumber(data.inside_ec_persons_cumulative) + toNumber(data.outside_ec_persons_cumulative);
  };

  const getCapacityUtilization = () => {
    const capacity = toNumber(data.capacity);
    if (capacity <= 0) return 0;
    return Math.round((toNumber(data.inside_ec_persons_now) / capacity) * 100);
  };

  const formatCoordinates = () => {
    if (!data.latitude || !data.longitude) return 'Not specified';
    return `${data.latitude}, ${data.longitude}`;
  };

  const getFacilityList = () => {
    const facilities = [
      { label: 'Latrines (Male)', count: data.latrines_male },
      { label: 'Latrines (Female)', count: data.latrines_female },
      { label: 'Latrines (Common)', count: data.latrines_common },
      { label: 'Toilets (Male)', count: data.toilet_male },
      { label: 'Toilets (Female)', count: data.toilet_female },
      { label: 'Toilets (Common)', count: data.toilet_common },
      { label: 'Bathing Areas (Male)', count: data.bathing_area_male },
      { label: 'Bathing Areas (Female)', count: data.bathing_area_female },
      { label: 'Bathing Areas (Common)', count: data.bathing_area_common },
      { label: 'Child Friendly Spaces', count: data.child_friendly_spaces },
      { label: 'Women Friendly Spaces', count: data.women_friendly_spaces },
      { label: 'Health Facilities', count: data.health_facility },
      { label: 'Prayer Rooms', count: data.prayer_rooms },
      { label: 'Community Kitchens', count: data.community_kitchens },
      { label: 'Handwashing Facilities', count: data.handwashing_facility },
      { label: 'Livestock Areas', count: data.livestock_area },
      { label: 'Help Desk/Info Boards', count: data.help_desk_info_boards },
      { label: 'Storage Areas', count: data.storage_area },
      { label: 'Laundry Spaces', count: data.laundry_space },
      { label: 'Compost Pits', count: data.compost_pit },
      { label: 'Sealed Areas', count: data.sealed },
    ];

  return facilities.filter(f => toNumber(f.count) > 0);
  };

  const getDemographicsData = () => {
    return [
      {
        group: 'Infants (0-11 months)',
        maleNow: data.infant_male_now,
        femaleNow: data.infant_female_now,
        maleCumulative: data.infant_male_cumulative,
        femaleCumulative: data.infant_female_cumulative,
      },
      {
        group: 'Toddlers (1-2 years)',
        maleNow: data.toddler_male_now,
        femaleNow: data.toddler_female_now,
        maleCumulative: data.toddler_male_cumulative,
        femaleCumulative: data.toddler_female_cumulative,
      },
      {
        group: 'Preschool (3-5 years)',
        maleNow: data.preschool_male_now,
        femaleNow: data.preschool_female_now,
        maleCumulative: data.preschool_male_cumulative,
        femaleCumulative: data.preschool_female_cumulative,
      },
      {
        group: 'School Age (6-12 years)',
        maleNow: data.school_age_male_now,
        femaleNow: data.school_age_female_now,
        maleCumulative: data.school_age_male_cumulative,
        femaleCumulative: data.school_age_female_cumulative,
      },
      {
        group: 'Teenagers (13-17 years)',
        maleNow: data.teenage_male_now,
        femaleNow: data.teenage_female_now,
        maleCumulative: data.teenage_male_cumulative,
        femaleCumulative: data.teenage_female_cumulative,
      },
      {
        group: 'Adults (18-59 years)',
        maleNow: data.adult_male_now,
        femaleNow: data.adult_female_now,
        maleCumulative: data.adult_male_cumulative,
        femaleCumulative: data.adult_female_cumulative,
      },
      {
        group: 'Elderly (60+ years)',
        maleNow: data.elderly_male_now,
        femaleNow: data.elderly_female_now,
        maleCumulative: data.elderly_male_cumulative,
        femaleCumulative: data.elderly_female_cumulative,
      },
    ];
  };

  return (
    <div className="space-y-6">
      {/* Header Summary */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2">
                <Building className="h-5 w-5" />
                {data.name_of_evacuation_center || 'Unnamed Evacuation Center'}
              </CardTitle>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <MapPin className="h-4 w-4" />
                {data.address || 'No address specified'}
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Map className="h-4 w-4" />
                {formatCoordinates()}
              </div>
            </div>
            <Badge className={getStatusBadgeColor(data.evacuation_center_status)}>
              {data.evacuation_center_status || 'Unknown'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{data.capacity || 0}</div>
              <div className="text-sm text-blue-600">Total Capacity</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{getTotalCurrentPersons()}</div>
              <div className="text-sm text-green-600">Current Evacuees</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">{getTotalCumulativePersons()}</div>
              <div className="text-sm text-purple-600">Total Served</div>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">{getCapacityUtilization()}%</div>
              <div className="text-sm text-orange-600">Capacity Used</div>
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
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Manager */}
            <div className="space-y-3">
              <h4 className="font-medium text-gray-900">Manager</h4>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-gray-500" />
                  <span className="font-medium">{data.manager_name || 'Not specified'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-gray-500" />
                  <span>{data.manager_mobile || 'Not specified'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-gray-500" />
                  <span>{data.manager_email || 'Not specified'}</span>
                </div>
              </div>
            </div>

            {/* Assistant */}
            <div className="space-y-3">
              <h4 className="font-medium text-gray-900">Assistant</h4>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-gray-500" />
                  <span className="font-medium">{data.assistant_name || 'Not assigned'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-gray-500" />
                  <span>{data.assistant_mobile || 'Not specified'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-gray-500" />
                  <span>{data.assistant_email || 'Not specified'}</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Population Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Population Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Inside EC */}
            <div className="space-y-3">
              <h4 className="font-medium text-gray-900">Inside Evacuation Center</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Families (Current):</span>
                  <span className="font-medium">{data.inside_ec_families_now}</span>
                </div>
                <div className="flex justify-between">
                  <span>Families (Cumulative):</span>
                  <span className="font-medium">{data.inside_ec_families_cumulative}</span>
                </div>
                <div className="flex justify-between">
                  <span>Persons (Current):</span>
                  <span className="font-medium">{data.inside_ec_persons_now}</span>
                </div>
                <div className="flex justify-between">
                  <span>Persons (Cumulative):</span>
                  <span className="font-medium">{data.inside_ec_persons_cumulative}</span>
                </div>
              </div>
            </div>

            {/* Outside EC */}
            <div className="space-y-3">
              <h4 className="font-medium text-gray-900">Outside Evacuation Center</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Families (Current):</span>
                  <span className="font-medium">{data.outside_ec_families_now}</span>
                </div>
                <div className="flex justify-between">
                  <span>Families (Cumulative):</span>
                  <span className="font-medium">{data.outside_ec_families_cumulative}</span>
                </div>
                <div className="flex justify-between">
                  <span>Persons (Current):</span>
                  <span className="font-medium">{data.outside_ec_persons_now}</span>
                </div>
                <div className="flex justify-between">
                  <span>Persons (Cumulative):</span>
                  <span className="font-medium">{data.outside_ec_persons_cumulative}</span>
                </div>
              </div>
            </div>
          </div>

          {data.origin_brgy_name && (
            <div className="mt-6 pt-4 border-t">
              <h4 className="font-medium text-gray-900 mb-2">Origin Information</h4>
              <div className="flex justify-between">
                <span>Origin Barangay:</span>
                <span className="font-medium">{data.origin_brgy_name}</span>
              </div>
              <div className="flex justify-between">
                <span>Barangay Count:</span>
                <span className="font-medium">{data.origin_brgy_count}</span>
              </div>
            </div>
          )}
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
                  <th className="text-center py-2">Total (Current)</th>
                </tr>
              </thead>
              <tbody>
                {getDemographicsData().map((demo, index) => {
              const totalCurrent = toNumber(demo.maleNow) + toNumber(demo.femaleNow);
                  return (
                    <tr key={index} className="border-b">
                      <td className="py-2 font-medium">{demo.group}</td>
                      <td className="text-center py-2">{demo.maleNow}</td>
                      <td className="text-center py-2">{demo.femaleNow}</td>
                      <td className="text-center py-2">{demo.maleCumulative}</td>
                      <td className="text-center py-2">{demo.femaleCumulative}</td>
                      <td className="text-center py-2 font-medium">{totalCurrent}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Sectoral Groups */}
      {data.sectoral_groups && data.sectoral_groups.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Sectoral Groups
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2">Group Type</th>
                    <th className="text-center py-2">Male (Current)</th>
                    <th className="text-center py-2">Female (Current)</th>
                    <th className="text-center py-2">Male (Cumulative)</th>
                    <th className="text-center py-2">Female (Cumulative)</th>
                    <th className="text-center py-2">Total (Current)</th>
                  </tr>
                </thead>
                <tbody>
                  {data.sectoral_groups.map((group, index) => {
                    const totalCurrent = toNumber(group.male_now) + toNumber(group.female_now);
                    return (
                      <tr key={index} className="border-b">
                        <td className="py-2 font-medium">{group.sectoral_type || 'Not specified'}</td>
                        <td className="text-center py-2">{group.male_now}</td>
                        <td className="text-center py-2">{group.female_now}</td>
                        <td className="text-center py-2">{group.male_cumulative}</td>
                        <td className="text-center py-2">{group.female_cumulative}</td>
                        <td className="text-center py-2 font-medium">{totalCurrent}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Facilities */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Home className="h-5 w-5" />
            Available Facilities
          </CardTitle>
        </CardHeader>
        <CardContent>
          {getFacilityList().length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {getFacilityList().map((facility, index) => (
                <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm">{facility.label}</span>
                  <Badge variant="secondary">{facility.count}</Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-4">No facilities specified</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
