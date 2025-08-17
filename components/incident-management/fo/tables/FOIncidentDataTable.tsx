"use client";
import React from 'react'
import IncidentDataTable from '@/components/incident-management/lgu/tables/IncidentDataTable'

type Props = any

/**
 * FOIncidentDataTable: simply reuse the shared IncidentDataTable so FO users
 * receive the same ellipsis/action menu and functionality as LGU users.
 */
export default function FOIncidentDataTable(props: Props) {
  return <IncidentDataTable {...props} />
}
