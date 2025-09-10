"use client";

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Users, Home, BarChart } from 'lucide-react';

interface Props {
  incidents: any[];
}

export default function ReportsAnalyticsPanel({ incidents }: Props) {
  // Flatten centers
  const centers = (incidents || []).flatMap((inc: any) => (inc.evacuationCenters || []).map((c: any) => ({ ...c, incidentName: inc.name })));
  const totalCenters = centers.length;
  const totalCapacity = centers.reduce((s: number, c: any) => s + (Number(c.capacity || 0) || 0), 0);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Home className="h-5 w-5 text-blue-500" /> Total Centers</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalCenters}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Users className="h-5 w-5 text-green-500" /> Total Capacity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalCapacity.toLocaleString()}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><BarChart className="h-5 w-5 text-purple-500" /> Quick Metrics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-gray-600">Centers by incident: {Array.from(new Set((centers || []).map(c => c.incidentName))).length}</div>
        </CardContent>
      </Card>
    </div>
  );
}
