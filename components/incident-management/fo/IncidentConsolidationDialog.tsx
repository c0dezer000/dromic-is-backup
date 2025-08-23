"use client"

import React from 'react'
import { IncidentConsolidationDialog as DocsDialog } from '../../../documents/incident-grouping-system (2)/components/incident-consolidation-dialog'

interface Props {
	open: boolean
	onClose: () => void
	selectedDetails: any[]
	onSubmit: (detailIds: string[], consolidatedName?: string, jurisdiction?: any, mergeNotes?: string) => Promise<void> | void
}

// Adapter: the docs dialog expects an incidents array and an onConsolidate handler.
export default function IncidentConsolidationDialog({ open, onClose, selectedDetails, onSubmit }: Props) {
	// Map selectedDetails to the shape expected by the docs component.
	const incidents = (selectedDetails || []).map((d: any) => ({
		id: d.id,
		incident_name: d.incident_name || d.original_incident_name || `Report ${d.id}`,
		disaster_type: d.disaster_type || d.disaster || 'N/A',
		category: d.category || 'N/A',
		overall_status: d.detail_status || d.status || 'Active',
		reported_datetime: d.reported_datetime || new Date().toISOString(),
		region: (d.region && d.region.name) || d.region || '',
		created_by_name: d.created_by_name || '',
		created_by_office: d.created_by_office || '',
		total_affected_families: d.affected_families ?? 0,
		total_affected_individuals: d.affected_individuals ?? 0,
		total_details: 1,
		validated_details: d.validated ? 1 : 0,
		pending_details: d.validated ? 0 : 1,
	}))

	const handleConsolidate = (consolidatedIncident: any) => {
		// The docs component produces a consolidated incident object — we'll call onSubmit with the selected detail ids
		const detailIds = (selectedDetails || []).map((d: any) => d.id)
		onSubmit(detailIds, consolidatedIncident.incident_name, null, '')
		onClose()
	}

	return <DocsDialog open={open} onClose={onClose} incidents={incidents} onConsolidate={handleConsolidate} />
}
