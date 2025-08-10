import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent, CardHeader } from "@/components/ui/card"

export function NewsCardSkeleton() {
  return (
    <Card className="h-full">
      <CardHeader className="space-y-2">
        <div className="flex items-center justify-between">
          <Skeleton className="h-4 w-16" /> {/* Region badge */}
          <Skeleton className="h-4 w-20" /> {/* Status badge */}
        </div>
        <Skeleton className="h-5 w-3/4" /> {/* Title */}
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-4/6" />
        </div>
        <div className="flex items-center justify-between pt-2">
          <Skeleton className="h-3 w-24" /> {/* Timestamp */}
          <Skeleton className="h-8 w-20" /> {/* View button */}
        </div>
      </CardContent>
    </Card>
  )
}

export function NewsGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <NewsCardSkeleton key={i} />
      ))}
    </div>
  )
}