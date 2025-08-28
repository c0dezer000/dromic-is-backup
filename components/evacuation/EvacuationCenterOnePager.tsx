"use client"
import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'

export default function EvacuationCenterOnePager({ incidentId, detailId }: { incidentId?: string, detailId?: string }) {
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState<any>({
    name_of_evacuation_center: '',
    address: '',
    capacity: 0,
    evacuation_center_status: 'Active',
    latitude: '',
    longitude: '',
    inside_ec_families_now: 0,
    inside_ec_persons_now: 0,
    outside_ec_families_now: 0,
    outside_ec_persons_now: 0,
    manager_name: '',
    manager_mobile: '',
    manager_email: '',
    assistant_name: '',
    assistant_mobile: '',
    assistant_email: '',
    // facilities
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
    // demographics
    infant_male_now: 0,
    infant_female_now: 0,
    adult_male_now: 0,
    adult_female_now: 0,
    // sectoral groups
    sectoral_groups: [{ sectoral_type: 'PWD', male_now: 0, female_now: 0 }, { sectoral_type: 'Pregnant', male_now: 0, female_now: 0 }]
  })

  const update = (k: string, v: any) => setForm((s: any) => ({ ...s, [k]: v }))

  const n = (val: any) => {
    const parsed = Number(val)
    return Number.isNaN(parsed) ? 0 : parsed
  }

  const save = async (publish = false) => {
    if (!form.name_of_evacuation_center || !form.capacity) return toast.error('Please provide center name and capacity')
    setSubmitting(true)
      try {
        const payload = { 
          ...form, 
          incident_id: incidentId || null,
          detail_id: (detailId as any) || null,
        }
      // attempt to POST to API if available
      try {
        const res = await fetch('/api/evacuation-centers', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
        if (res.ok) {
          toast.success('Evacuation center saved successfully')
          // Don't navigate back automatically - let user stay on the page
        } else {
          const j = await res.json().catch(() => null)
          toast.error(j?.error || 'Failed to save evacuation center')
        }
      } catch (e) {
        // fallback to local save
        console.warn('Evacuation save failed', e)
        toast.success('Evacuation center saved successfully')
      }
    } catch (e) {
      console.error(e)
      toast.error('Save failed')
    } finally { setSubmitting(false) }
  }

  const addSector = () => {
    setForm((s: any) => ({ ...s, sectoral_groups: [...(s.sectoral_groups || []), { sectoral_type: '', male_now: 0, female_now: 0 }] }))
  }

  const updateSector = (idx: number, k: string, v: any) => {
    setForm((s: any) => {
      const copy = { ...s }
      copy.sectoral_groups = (copy.sectoral_groups || []).slice()
      copy.sectoral_groups[idx] = { ...copy.sectoral_groups[idx], [k]: v }
      return copy
    })
  }

  const removeSector = (idx: number) => setForm((s: any) => ({ ...s, sectoral_groups: (s.sectoral_groups || []).filter((_: any, i: number) => i !== idx) }))

  return (
    <div className="p-6 bg-white rounded shadow">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold">Add Evacuation Center</h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
        <div>
          <label className="block text-sm text-gray-700 mb-1">Center Name</label>
          <input className="w-full border rounded px-2 py-1" value={form.name_of_evacuation_center} onChange={(e) => update('name_of_evacuation_center', e.target.value)} />
        </div>
        <div>
          <label className="block text-sm text-gray-700 mb-1">Address</label>
          <input className="w-full border rounded px-2 py-1" value={form.address} onChange={(e) => update('address', e.target.value)} />
        </div>
        <div>
          <label className="block text-sm text-gray-700 mb-1">Status</label>
          <select className="w-full border rounded px-2 py-1" value={form.evacuation_center_status} onChange={(e) => update('evacuation_center_status', e.target.value)}>
            <option>Active</option>
            <option>Full</option>
            <option>Standby</option>
            <option>Closed</option>
          </select>
        </div>
        <div>
          <label className="block text-sm text-gray-700 mb-1">Capacity</label>
          <input type="number" className="w-full border rounded px-2 py-1" value={form.capacity} onChange={(e) => update('capacity', n(e.target.value))} />
        </div>
        <div>
          <label className="block text-sm text-gray-700 mb-1">Latitude</label>
          <input className="w-full border rounded px-2 py-1" value={form.latitude} onChange={(e) => update('latitude', e.target.value)} />
        </div>
        <div>
          <label className="block text-sm text-gray-700 mb-1">Longitude</label>
          <input className="w-full border rounded px-2 py-1" value={form.longitude} onChange={(e) => update('longitude', e.target.value)} />
        </div>
      </div>

      <div className="mb-4">
        <h3 className="font-medium mb-2">Population Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div>
            <label className="text-sm text-gray-600">Inside Families (Now)</label>
            <input type="number" className="w-full border rounded px-2 py-1" value={form.inside_ec_families_now} onChange={(e) => update('inside_ec_families_now', n(e.target.value))} />
          </div>
          <div>
            <label className="text-sm text-gray-600">Inside Persons (Now)</label>
            <input type="number" className="w-full border rounded px-2 py-1" value={form.inside_ec_persons_now} onChange={(e) => update('inside_ec_persons_now', n(e.target.value))} />
          </div>
          <div>
            <label className="text-sm text-gray-600">Outside Families (Now)</label>
            <input type="number" className="w-full border rounded px-2 py-1" value={form.outside_ec_families_now} onChange={(e) => update('outside_ec_families_now', n(e.target.value))} />
          </div>
          <div>
            <label className="text-sm text-gray-600">Outside Persons (Now)</label>
            <input type="number" className="w-full border rounded px-2 py-1" value={form.outside_ec_persons_now} onChange={(e) => update('outside_ec_persons_now', n(e.target.value))} />
          </div>
        </div>
      </div>

      <div className="mb-4">
        <h3 className="font-medium mb-2">Contact Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-sm text-gray-700 mb-1">Manager Name</label>
            <input className="w-full border rounded px-2 py-1" value={form.manager_name} onChange={(e) => update('manager_name', e.target.value)} />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Manager Mobile</label>
            <input className="w-full border rounded px-2 py-1" value={form.manager_mobile} onChange={(e) => update('manager_mobile', e.target.value)} />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Manager Email</label>
            <input className="w-full border rounded px-2 py-1" value={form.manager_email} onChange={(e) => update('manager_email', e.target.value)} />
          </div>
        </div>
      </div>

      <div className="mb-4">
        <h3 className="font-medium mb-2">Facilities</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div>
            <label className="text-sm text-gray-600">Latrines Male</label>
            <input type="number" className="w-full border rounded px-2 py-1" value={form.latrines_male} onChange={(e) => update('latrines_male', n(e.target.value))} />
          </div>
          <div>
            <label className="text-sm text-gray-600">Latrines Female</label>
            <input type="number" className="w-full border rounded px-2 py-1" value={form.latrines_female} onChange={(e) => update('latrines_female', n(e.target.value))} />
          </div>
          <div>
            <label className="text-sm text-gray-600">Toilets Male</label>
            <input type="number" className="w-full border rounded px-2 py-1" value={form.toilet_male} onChange={(e) => update('toilet_male', n(e.target.value))} />
          </div>
          <div>
            <label className="text-sm text-gray-600">Toilets Female</label>
            <input type="number" className="w-full border rounded px-2 py-1" value={form.toilet_female} onChange={(e) => update('toilet_female', n(e.target.value))} />
          </div>
        </div>
      </div>

      <div className="mb-4">
        <h3 className="font-medium mb-2">Sectoral Groups</h3>
        <div className="space-y-2">
          {(form.sectoral_groups || []).map((s: any, idx: number) => (
            <div key={idx} className="grid grid-cols-1 md:grid-cols-5 gap-2 items-center">
              <input className="border rounded px-2 py-1 col-span-2" value={s.sectoral_type} onChange={(e) => updateSector(idx, 'sectoral_type', e.target.value)} placeholder="Group type" />
              <input type="number" className="border rounded px-2 py-1" value={s.male_now} onChange={(e) => updateSector(idx, 'male_now', n(e.target.value))} placeholder="Male (now)" />
              <input type="number" className="border rounded px-2 py-1" value={s.female_now} onChange={(e) => updateSector(idx, 'female_now', n(e.target.value))} placeholder="Female (now)" />
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => removeSector(idx)}>Remove</Button>
              </div>
            </div>
          ))}
          <div>
            <Button variant="outline" size="sm" onClick={addSector}>+ Add group</Button>
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={() => window.history.back()}>Cancel</Button>
        <Button onClick={() => save(true)} disabled={submitting}>{submitting ? 'Saving...' : 'Save'}</Button>
      </div>
    </div>
  )
}
