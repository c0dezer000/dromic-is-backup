"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { X, Save, Send } from "lucide-react"

interface IncidentDetailFormProps {
  onClose: () => void
  onSubmit: (detail: any) => void
  userRole: "CO" | "FO" | "LGU"
}

export function IncidentDetailForm({ onClose, onSubmit, userRole }: IncidentDetailFormProps) {
  const [formData, setFormData] = useState({
    incident_id: "",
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
  })

  const handleSubmit = (e: React.FormEvent, status: "Draft" | "For Validation") => {
    e.preventDefault()

    const newDetail = {
      id: `detail-${Date.now()}`,
      ...formData,
      incident_name: "Typhoon Karding", // This would be selected from available incidents
      affected_families: Number.parseInt(formData.affected_families) || 0,
      affected_individuals: Number.parseInt(formData.affected_individuals) || 0,
      partially_damaged: Number.parseInt(formData.partially_damaged) || 0,
      totally_damaged: Number.parseInt(formData.totally_damaged) || 0,
      detail_status: status,
      created_by_name: userRole === "LGU" ? "LGU Office" : "Field Office",
      created_by_office: userRole === "LGU" ? "Local Government Unit" : "DSWD Field Office",
      reported_datetime: new Date().toISOString(),
      validation_comments_count: 0,
    }

    onSubmit(newDetail)
  }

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
          {/* Incident Selection */}
          <div className="space-y-2">
            <Label htmlFor="incident_id">Parent Incident *</Label>
            <Select
              value={formData.incident_id}
              onValueChange={(value) => setFormData({ ...formData, incident_id: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select the parent incident" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">Typhoon Karding</SelectItem>
                <SelectItem value="2">Mayon Volcano Unrest</SelectItem>
                <SelectItem value="3">Flooding in Metro Manila</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Location Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Location Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="region">Region *</Label>
                <Select value={formData.region} onValueChange={(value) => setFormData({ ...formData, region: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select region" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Region IV-A">Region IV-A - CALABARZON</SelectItem>
                    <SelectItem value="Region V">Region V - Bicol Region</SelectItem>
                    <SelectItem value="NCR">National Capital Region (NCR)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="province">Province *</Label>
                <Input
                  id="province"
                  value={formData.province}
                  onChange={(e) => setFormData({ ...formData, province: e.target.value })}
                  placeholder="e.g., Laguna"
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="city_municipality">City/Municipality *</Label>
                <Input
                  id="city_municipality"
                  value={formData.city_municipality}
                  onChange={(e) => setFormData({ ...formData, city_municipality: e.target.value })}
                  placeholder="e.g., Santa Rosa"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="barangay">Barangay *</Label>
                <Input
                  id="barangay"
                  value={formData.barangay}
                  onChange={(e) => setFormData({ ...formData, barangay: e.target.value })}
                  placeholder="e.g., Balibago"
                  required
                />
              </div>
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
  )
}
