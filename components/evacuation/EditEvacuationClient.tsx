"use client";

import React, { useEffect, useState } from 'react';
import EvacuationCenterForm from './EvacuationCenterForm';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

export default function EditEvacuationClient({ id }: { id: string }) {
  const router = useRouter();
  const [data, setData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let mounted = true
    const fetchReport = async () => {
      try {
        const res = await fetch(`/api/evacuation-centers?id=${encodeURIComponent(id)}`)
        const json = await res.json()
        if (!mounted) return
        if (json && json.ok && json.reports && json.reports.length > 0) {
          const r = json.reports[0]
          // Helper to get first item if relation returns array
          const first = (v: any) => Array.isArray(v) ? (v[0] || null) : (v || null)
          const contacts = first(r.evacuation_center_contacts) || {}
          const facilities = first(r.evacuation_center_facilities) || {}
          const demographics = first(r.evacuee_demographics) || {}

          // Flatten included relations into the shape EvacuationCenterForm expects
          const initial = {
            evacuation_report_id: r.evacuation_report_id,
            name_of_evacuation_center: r.name_of_evacuation_center || '',
            address: r.address || '',
            capacity: r.capacity || '',
            evacuation_center_status: r.evacuation_center_status || '',
            latitude: r.latitude || '',
            longitude: r.longitude || '',
            inside_ec_families_cumulative: r.inside_ec_families_cumulative || '',
            inside_ec_families_now: r.inside_ec_families_now || '',
            inside_ec_persons_cumulative: r.inside_ec_persons_cumulative || '',
            inside_ec_persons_now: r.inside_ec_persons_now || '',
            outside_ec_families_cumulative: r.outside_ec_families_cumulative || '',
            outside_ec_families_now: r.outside_ec_families_now || '',
            outside_ec_persons_cumulative: r.outside_ec_persons_cumulative || '',
            outside_ec_persons_now: r.outside_ec_persons_now || '',
            origin_brgy_name: r.origin_brgy_name || '',
            origin_brgy_count: r.origin_brgy_count || '',
            manager_name: contacts.manager_name || '',
            manager_mobile: contacts.manager_mobile || '',
            manager_email: contacts.manager_email || '',
            assistant_name: contacts.assistant_name || '',
            assistant_mobile: contacts.assistant_mobile || '',
            assistant_email: contacts.assistant_email || '',
            latrines_male: facilities.latrines_male || '',
            latrines_female: facilities.latrines_female || '',
            latrines_common: facilities.latrines_common || '',
            toilet_male: facilities.toilet_male || '',
            toilet_female: facilities.toilet_female || '',
            toilet_common: facilities.toilet_common || '',
            bathing_area_male: facilities.bathing_area_male || '',
            bathing_area_female: facilities.bathing_area_female || '',
            bathing_area_common: facilities.bathing_area_common || '',
            child_friendly_spaces: facilities.child_friendly_spaces || '',
            women_friendly_spaces: facilities.women_friendly_spaces || '',
            health_facility: facilities.health_facility || '',
            prayer_rooms: facilities.prayer_rooms || '',
            community_kitchens: facilities.community_kitchens || '',
            handwashing_facility: facilities.handwashing_facility || '',
            livestock_area: facilities.livestock_area || '',
            help_desk_info_boards: facilities.help_desk_info_boards || '',
            storage_area: facilities.storage_area || '',
            laundry_space: facilities.laundry_space || '',
            compost_pit: facilities.compost_pit || '',
            sealed: facilities.sealed || '',
            infant_male_cumulative: demographics.infant_male_cumulative || '',
            infant_male_now: demographics.infant_male_now || '',
            infant_female_cumulative: demographics.infant_female_cumulative || '',
            infant_female_now: demographics.infant_female_now || '',
            toddler_male_cumulative: demographics.toddler_male_cumulative || '',
            toddler_male_now: demographics.toddler_male_now || '',
            toddler_female_cumulative: demographics.toddler_female_cumulative || '',
            toddler_female_now: demographics.toddler_female_now || '',
            preschool_male_cumulative: demographics.preschool_male_cumulative || '',
            preschool_male_now: demographics.preschool_male_now || '',
            preschool_female_cumulative: demographics.preschool_female_cumulative || '',
            preschool_female_now: demographics.preschool_female_now || '',
            school_age_male_cumulative: demographics.school_age_male_cumulative || '',
            school_age_male_now: demographics.school_age_male_now || '',
            school_age_female_cumulative: demographics.school_age_female_cumulative || '',
            school_age_female_now: demographics.school_age_female_now || '',
            teenage_male_cumulative: demographics.teenage_male_cumulative || '',
            teenage_male_now: demographics.teenage_male_now || '',
            teenage_female_cumulative: demographics.teenage_female_cumulative || '',
            teenage_female_now: demographics.teenage_female_now || '',
            adult_male_cumulative: demographics.adult_male_cumulative || '',
            adult_male_now: demographics.adult_male_now || '',
            adult_female_cumulative: demographics.adult_female_cumulative || '',
            adult_female_now: demographics.adult_female_now || '',
            elderly_male_cumulative: demographics.elderly_male_cumulative || '',
            elderly_male_now: demographics.elderly_male_now || '',
            elderly_female_cumulative: demographics.elderly_female_cumulative || '',
            elderly_female_now: demographics.elderly_female_now || '',
            sectoral_groups: (r.evacuee_sectoral_group || []).map((s: any) => ({
              sectoral_type: s.sectoral_type,
              male_cumulative: s.male_cumulative,
              male_now: s.male_now,
              female_cumulative: s.female_cumulative,
              female_now: s.female_now,
            })),
            incident_id: r.incident_details?.incident_id || null,
            detail_id: r.detail_id || null,
          }

          // Ensure sectoral_groups exists as array for the form
          if (!initial.sectoral_groups) initial.sectoral_groups = []

          setData(initial)
        } else {
          toast.error('Evacuation report not found')
        }
      } catch (err) {
        console.error(err)
        toast.error('Failed to load report')
      } finally {
        setLoading(false)
      }
    }

    fetchReport()

    return () => { mounted = false }
  }, [id])

  const handleSave = async () => {
    if (!data) return
    setSaving(true)
    try {
      const res = await fetch('/api/evacuation-centers', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      const json = await res.json()
      if (json && json.ok) {
        toast.success('Evacuation center updated')
        // Redirect back to Reports & Analytics -> Evacuation Center tab
        const incidentId = data.incident_id || data.incidentId || ''
        const detailId = data.detail_id || data.detailId || ''
        if (incidentId) {
          router.push(`/dashboard/incident-management?incidentId=${encodeURIComponent(incidentId)}&panel=evacuation-center${detailId ? `&detailId=${encodeURIComponent(detailId)}` : ''}`)
        }
      } else {
        toast.error(json?.error || 'Update failed')
      }
    } catch (err) {
      console.error(err)
      toast.error('Update request failed')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div>Loading...</div>
  if (!data) return <div>No data</div>

  return (
    <EvacuationCenterForm data={data} onChange={setData} onSave={handleSave} saving={saving} />
  )
}
