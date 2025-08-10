import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent } from "@/components/ui/card"

export function StatsCardSkeleton() {
  return (
    <Card className="p-6">
      <CardContent className="p-0 space-y-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-8 rounded-full" /> {/* Icon */}
          <Skeleton className="h-4 w-12" /> {/* Trend indicator */}
        </div>
        <div className="space-y-2">
          <Skeleton className="h-8 w-20" /> {/* Value */}
          <Skeleton className="h-4 w-24" /> {/* Title */}
        </div>
      </CardContent>
    </Card>
  )
}

export function StatsDashboardSkeleton() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <StatsCardSkeleton key={i} />
      ))}
    </div>
  )
}