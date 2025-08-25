"use client";
import React from 'react'

type Props = { data: any }

export default function EvacuationCenterPreview({ data }: Props) {
	return (
		<div className="p-4 border rounded-md bg-white">
			<h4 className="text-lg font-medium">{data.name_of_evacuation_center || 'Evacuation Center'}</h4>
			<div className="text-sm text-gray-600 mt-2">Address: {data.address || '—'}</div>
			<div className="grid grid-cols-2 gap-2 mt-3 text-sm">
				<div>Capacity: {data.capacity ?? 0}</div>
				<div>Status: {data.evacuation_center_status || '—'}</div>
			</div>
		</div>
	)
}
