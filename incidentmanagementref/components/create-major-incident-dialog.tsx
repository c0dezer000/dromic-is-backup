"use client"

import type React from "react"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"

interface CreateMajorIncidentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onIncidentCreated: (incident: any) => void
}

export function CreateMajorIncidentDialog({ open, onOpenChange, onIncidentCreated }: CreateMajorIncidentDialogProps) {
  const [formData, setFormData] = useState({
    incident_name: "",
    disaster_type: "",
    category: "Natural Disaster",
    sub_category: "",
    region: "",
    province: "",
    summary: "",
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const newIncident = {
      id: `major-${Date.now()}`,
      ...formData,
      incident_type: "Major" as const,
      reported_datetime: new Date().toISOString(),
      overall_status: "Active",
      city_municipality: "Multiple",
      barangay: "Multiple",
      affected_families: 0,
      affected_individuals: 0,
      created_by_name: "Field Officer - Current User",
    }

    onIncidentCreated(newIncident)
    setFormData({
      incident_name: "",
      disaster_type: "",
      category: "Natural Disaster",
      sub_category: "",
      region: "",
      province: "",
      summary: "",
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Create Major Incident</DialogTitle>
          <DialogDescription>Create a new major incident to group related minor incidents under it.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="incident_name">Incident Name *</Label>
              <Input
                id="incident_name"
                value={formData.incident_name}
                onChange={(e) => setFormData({ ...formData, incident_name: e.target.value })}
                placeholder="e.g., Typhoon Falcon"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="disaster_type">Disaster Type *</Label>
              <Select
                value={formData.disaster_type}
                onValueChange={(value) => setFormData({ ...formData, disaster_type: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select disaster type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Typhoon">Typhoon</SelectItem>
                  <SelectItem value="Earthquake">Earthquake</SelectItem>
                  <SelectItem value="Volcanic Eruption">Volcanic Eruption</SelectItem>
                  <SelectItem value="Drought">Drought</SelectItem>
                  <SelectItem value="El Niño">El Niño</SelectItem>
                  <SelectItem value="La Niña">La Niña</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="region">Region *</Label>
              <Select value={formData.region} onValueChange={(value) => setFormData({ ...formData, region: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select region" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Region I">Region I</SelectItem>
                  <SelectItem value="Region II">Region II</SelectItem>
                  <SelectItem value="Region III">Region III</SelectItem>
                  <SelectItem value="Region IV-A">Region IV-A</SelectItem>
                  <SelectItem value="Region IV-B">Region IV-B</SelectItem>
                  <SelectItem value="Region V">Region V</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="province">Province</Label>
              <Input
                id="province"
                value={formData.province}
                onChange={(e) => setFormData({ ...formData, province: e.target.value })}
                placeholder="Multiple or specific province"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="sub_category">Sub Category</Label>
            <Input
              id="sub_category"
              value={formData.sub_category}
              onChange={(e) => setFormData({ ...formData, sub_category: e.target.value })}
              placeholder="e.g., Tropical Cyclone, Tectonic Earthquake"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="summary">Summary</Label>
            <Textarea
              id="summary"
              value={formData.summary}
              onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
              placeholder="Brief description of the major incident..."
              rows={3}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Major Incident</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
