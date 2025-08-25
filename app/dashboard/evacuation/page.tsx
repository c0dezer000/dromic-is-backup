"use client";

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
// tabs removed - show only form
import { Button } from '@/components/ui/button';
import { ArrowLeft, Save } from 'lucide-react';
import EvacuationCenterForm from '@/components/evacuation/EvacuationCenterForm';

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
  const detailId = searchParams.get('detailId');
  
  const [saving, setSaving] = useState(false);
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);
  
  const [formData, setFormData] = useState<EvacuationCenterData>({
    // Basic Information
    name_of_evacuation_center: '',
    address: '',
    capacity: 0,
    evacuation_center_status: 'Active',
    latitude: '',
    longitude: '',

    // Population Data
    inside_ec_families_cumulative: 0,
    inside_ec_families_now: 0,
    inside_ec_persons_cumulative: 0,
    inside_ec_persons_now: 0,
    outside_ec_families_cumulative: 0,
    outside_ec_families_now: 0,
    outside_ec_persons_cumulative: 0,
    outside_ec_persons_now: 0,
    origin_brgy_name: '',
    origin_brgy_count: 0,

    // Contact Information
    manager_name: '',
    manager_mobile: '',
    manager_email: '',
    assistant_name: '',
    assistant_mobile: '',
    assistant_email: '',

    // Facilities
    latrines_male: 0,
    latrines_female: 0,
    latrines_common: 0,
    toilet_male: 0,
    toilet_female: 0,
    toilet_common: 0,
    bathing_area_male: 0,
    bathing_area_female: 0,
    bathing_area_common: 0,
    child_friendly_spaces: 0,
    women_friendly_spaces: 0,
    health_facility: 0,
    prayer_rooms: 0,
    community_kitchens: 0,
    handwashing_facility: 0,
    livestock_area: 0,
    help_desk_info_boards: 0,
    storage_area: 0,
    laundry_space: 0,
    compost_pit: 0,
    sealed: 0,

    // Demographics
    infant_male_cumulative: 0,
    infant_male_now: 0,
    infant_female_cumulative: 0,
    infant_female_now: 0,
    toddler_male_cumulative: 0,
    toddler_male_now: 0,
    toddler_female_cumulative: 0,
    toddler_female_now: 0,
    preschool_male_cumulative: 0,
    preschool_male_now: 0,
    preschool_female_cumulative: 0,
    preschool_female_now: 0,
    school_age_male_cumulative: 0,
    school_age_male_now: 0,
    school_age_female_cumulative: 0,
    school_age_female_now: 0,
    teenage_male_cumulative: 0,
    teenage_male_now: 0,
    teenage_female_cumulative: 0,
    teenage_female_now: 0,
    adult_male_cumulative: 0,
    adult_male_now: 0,
    adult_female_cumulative: 0,
    adult_female_now: 0,
    elderly_male_cumulative: 0,
    elderly_male_now: 0,
    elderly_female_cumulative: 0,
    elderly_female_now: 0,

    // Sectoral Groups
    sectoral_groups: [],

  // Meta
  incident_id: incidentId || undefined,
  detail_id: detailId || undefined,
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

  // Page is focused on adding an evacuation center only; dashboard/stat cards removed.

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

  {/* dashboard stat cards removed - page is focused on the add-evacuation form */}

        {/* Main Content - Form only (tabs/preview removed) */}
        <div className="bg-white rounded-xl shadow p-6">
          <div className="flex items-center justify-end mb-4">
            <Button onClick={handleSave} disabled={saving} className="bg-blue-600 hover:bg-blue-700 text-white">
              {saving ? 'Saving...' : (
                <><Save className="h-4 w-4 mr-2" /> Save Evacuation Center</>
              )}
            </Button>
          </div>

          <EvacuationCenterForm 
            data={formData} 
            onChange={setFormData}
            onSave={handleSave}
            saving={saving}
          />
        </div>
      </div>
    </div>
  );
}
