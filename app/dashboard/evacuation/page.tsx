"use client";

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Save, Eye } from 'lucide-react';
import { toast } from 'sonner';
import EvacuationCenterForm from '@/components/evacuation/EvacuationCenterForm';
import EvacuationCenterPreview from '@/components/evacuation/EvacuationCenterPreview';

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
  sectoral_groups: Array<{
    sectoral_type: string;
  male_cumulative: number | string;
  male_now: number | string;
  female_cumulative: number | string;
  female_now: number | string;
  }>;

  // Meta
  incident_id?: string;
  detail_id?: string;
}

export default function NewEvacuationCenterPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const incidentId = searchParams.get('incidentId');
  
  const [activeTab, setActiveTab] = useState('form');
  const [saving, setSaving] = useState(false);
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);
  
  const [formData, setFormData] = useState<EvacuationCenterData>({
    // Basic Information
    name_of_evacuation_center: '',
    address: '',
  capacity: '',
    evacuation_center_status: 'Active',
    latitude: '',
    longitude: '',

    // Population Data
  inside_ec_families_cumulative: '',
  inside_ec_families_now: '',
  inside_ec_persons_cumulative: '',
  inside_ec_persons_now: '',
  outside_ec_families_cumulative: '',
  outside_ec_families_now: '',
  outside_ec_persons_cumulative: '',
  outside_ec_persons_now: '',
    origin_brgy_name: '',
  origin_brgy_count: '',

    // Contact Information
    manager_name: '',
    manager_mobile: '',
    manager_email: '',
    assistant_name: '',
    assistant_mobile: '',
    assistant_email: '',

    // Facilities
  latrines_male: '',
  latrines_female: '',
  latrines_common: '',
  toilet_male: '',
  toilet_female: '',
  toilet_common: '',
  bathing_area_male: '',
  bathing_area_female: '',
  bathing_area_common: '',
  child_friendly_spaces: '',
  women_friendly_spaces: '',
  health_facility: '',
  prayer_rooms: '',
  community_kitchens: '',
  handwashing_facility: '',
  livestock_area: '',
  help_desk_info_boards: '',
  storage_area: '',
  laundry_space: '',
  compost_pit: '',
  sealed: '',

    // Demographics
  infant_male_cumulative: '',
  infant_male_now: '',
  infant_female_cumulative: '',
  infant_female_now: '',
  toddler_male_cumulative: '',
  toddler_male_now: '',
  toddler_female_cumulative: '',
  toddler_female_now: '',
  preschool_male_cumulative: '',
  preschool_male_now: '',
  preschool_female_cumulative: '',
  preschool_female_now: '',
  school_age_male_cumulative: '',
  school_age_male_now: '',
  school_age_female_cumulative: '',
  school_age_female_now: '',
  teenage_male_cumulative: '',
  teenage_male_now: '',
  teenage_female_cumulative: '',
  teenage_female_now: '',
  adult_male_cumulative: '',
  adult_male_now: '',
  adult_female_cumulative: '',
  adult_female_now: '',
  elderly_male_cumulative: '',
  elderly_male_now: '',
  elderly_female_cumulative: '',
  elderly_female_now: '',

    // Sectoral Groups
  sectoral_groups: [],

    // Meta
    incident_id: incidentId || undefined,
  });

  // Show notification helper
  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 5000);
  };

  const handleSave = async () => {
    if (!formData.name_of_evacuation_center.trim()) {
      showNotification('error', 'Please enter the evacuation center name');
      return;
    }

    if (!formData.manager_name.trim() || !formData.manager_mobile.trim()) {
      showNotification('error', 'Please enter manager name and mobile number');
      return;
    }

    setSaving(true);
    try {
      const response = await fetch('/api/evacuation-centers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const result = await response.json();
      
      if (response.ok) {
        showNotification('success', 'Evacuation center saved successfully');
        // Navigate back to dashboard after a short delay
        setTimeout(() => {
          router.push('/dashboard');
        }, 1500);
      } else {
        showNotification('error', result.error || 'Failed to save evacuation center');
      }
    } catch (error) {
      console.error('Save error:', error);
      showNotification('error', 'Failed to save evacuation center');
    } finally {
      setSaving(false);
    }
  };

  const handleBack = () => {
    router.back();
  };

  const toNumber = (v: any) => (v === '' || v === undefined || v === null ? 0 : Number(v));
  const totalCurrentEvacuees = toNumber(formData.inside_ec_persons_now) + toNumber(formData.outside_ec_persons_now);
  const totalCurrentFamilies = toNumber(formData.inside_ec_families_now) + toNumber(formData.outside_ec_families_now);
  const capacityNum = toNumber(formData.capacity);
  const utilizationRate = capacityNum > 0 ? Math.round((totalCurrentEvacuees / capacityNum) * 100) : 0;

  return (
    <div className="min-h-screen bg-gray-50 p-6 relative">
      {/* Notification */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg ${
          notification.type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
        }`}>
          <div className="flex items-center justify-between">
            <span>{notification.message}</span>
            <button onClick={() => setNotification(null)} className="ml-2 text-white">
              ✕
            </button>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <Button variant="outline" onClick={handleBack} className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">New Evacuation Center</h1>
          <p className="text-gray-600 mt-2">Create a comprehensive evacuation center report.</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Current Evacuees</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalCurrentEvacuees.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">Total persons</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Current Families</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalCurrentFamilies.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">Total families</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Capacity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formData.capacity.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">Maximum capacity</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Utilization</CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${
                utilizationRate > 90 ? 'text-red-600' : 
                utilizationRate > 70 ? 'text-yellow-600' : 'text-green-600'
              }`}>
                {utilizationRate}%
              </div>
              <p className="text-xs text-muted-foreground">Current utilization</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content with Tabs */}
        <div className="bg-white rounded-xl shadow">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="p-6 border-b">
              <div className="flex items-center justify-between">
                <TabsList className="grid w-full max-w-md grid-cols-2">
                  <TabsTrigger value="form" className="flex items-center gap-2">
                    <Save className="h-4 w-4" />
                    Form
                  </TabsTrigger>
                  <TabsTrigger value="preview" className="flex items-center gap-2">
                    <Eye className="h-4 w-4" />
                    Preview
                  </TabsTrigger>
                </TabsList>
                
                {/* Save button moved to the bottom of the form */}
              </div>
            </div>
            
            <TabsContent value="form" className="p-6 m-0">
              <EvacuationCenterForm 
                data={formData} 
                onChange={setFormData}
                onSave={handleSave}
                saving={saving}
              />
            </TabsContent>
            
            <TabsContent value="preview" className="p-6 m-0">
              <EvacuationCenterPreview data={formData} />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
