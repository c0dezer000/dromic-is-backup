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

interface CreateIncidentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onIncidentCreated: (incident: any) => void
  userRole: "CO" | "FO" | "LGU"
}

export function CreateIncidentDialog({ open, onOpenChange, onIncidentCreated, userRole }: CreateIncidentDialogProps) {
  const [formData, setFormData] = useState({
    incident_name: "",
    disaster_type: "",
    category: "Natural Disaster",
    sub_category: "",
    region: "",
    summary: "",
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const newIncident = {
      id: `incident-${Date.now()}`,
      ...formData,
      overall_status: "Active",
      reported_datetime: new Date().toISOString(),
      created_by_name: userRole === "CO" ? "Central Office" : "Field Office",
      created_by_office: userRole === "CO" ? "NDRRMC" : "DSWD Field Office",
      total_affected_families: 0,
      total_affected_individuals: 0,
      total_details: 0,
      validated_details: 0,
      pending_details: 0,
    }

    onIncidentCreated(newIncident)
    setFormData({
      incident_name: "",
      disaster_type: "",
      category: "Natural Disaster",
      sub_category: "",
      region: "",
      summary: "",
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Create New Incident</DialogTitle>
          <DialogDescription>
            Create a new incident record to track disaster events and coordinate response efforts.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="incident_name">Incident Name *</Label>
              <Input
                id="incident_name"
                value={formData.incident_name}
                onChange={(e) => setFormData({ ...formData, incident_name: e.target.value })}
                placeholder="e.g., Typhoon Karding"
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
                  <SelectItem value="Flood">Flood</SelectItem>
                  <SelectItem value="Earthquake">Earthquake</SelectItem>
                  <SelectItem value="Landslide">Landslide</SelectItem>
                  <SelectItem value="Volcanic Eruption">Volcanic Eruption</SelectItem>
                  <SelectItem value="Drought">Drought</SelectItem>
                  <SelectItem value="Fire">Fire</SelectItem>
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
                  <SelectItem value="NCR">National Capital Region (NCR)</SelectItem>
                  <SelectItem value="Region I">Region I - Ilocos Region</SelectItem>
                  <SelectItem value="Region II">Region II - Cagayan Valley</SelectItem>
                  <SelectItem value="Region III">Region III - Central Luzon</SelectItem>
                  <SelectItem value="Region IV-A">Region IV-A - CALABARZON</SelectItem>
                  <SelectItem value="Region IV-B">Region IV-B - MIMAROPA</SelectItem>
                  <SelectItem value="Region V">Region V - Bicol Region</SelectItem>
                  <SelectItem value="Region VI">Region VI - Western Visayas</SelectItem>
                  <SelectItem value="Region VII">Region VII - Central Visayas</SelectItem>
                  <SelectItem value="Region VIII">Region VIII - Eastern Visayas</SelectItem>
                  <SelectItem value="Region IX">Region IX - Zamboanga Peninsula</SelectItem>
                  <SelectItem value="Region X">Region X - Northern Mindanao</SelectItem>
                  <SelectItem value="Region XI">Region XI - Davao Region</SelectItem>
                  <SelectItem value="Region XII">Region XII - SOCCSKSARGEN</SelectItem>
                  <SelectItem value="Region XIII">Region XIII - Caraga</SelectItem>
                  <SelectItem value="BARMM">BARMM - Bangsamoro Autonomous Region</SelectItem>
                  <SelectItem value="CAR">CAR - Cordillera Administrative Region</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="sub_category">Sub Category</Label>
              <Input
                id="sub_category"
                value={formData.sub_category}
                onChange={(e) => setFormData({ ...formData, sub_category: e.target.value })}
                placeholder="e.g., Tropical Cyclone, Flash Flood"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="summary">Summary</Label>
            <Textarea
              id="summary"
              value={formData.summary}
              onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
              placeholder="Brief description of the incident and initial assessment..."
              rows={3}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Incident</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
