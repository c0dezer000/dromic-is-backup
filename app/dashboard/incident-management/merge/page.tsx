'use client'

import dynamic from 'next/dynamic'
import MergePage from '@/app/incidentmanagement/merge/page'

export default function DashboardIncidentMergePage() {
  // Render the existing MergePage directly so behaviour and state remain identical
  return <MergePage />
}
