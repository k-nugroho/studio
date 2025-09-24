
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Separator } from "@/components/ui/separator";

export default function VehicleCardSkeleton() {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <Skeleton className="h-6 w-3/4 rounded-md" />
        <Skeleton className="h-4 w-1/2 rounded-md" />
      </CardHeader>
      <CardContent>
        <Skeleton className="relative aspect-video rounded-lg" />
      </CardContent>
      <CardFooter className="flex-col items-start gap-4">
        <Separator />
        <div className="flex justify-around w-full">
          <Skeleton className="h-5 w-1/4 rounded-md" />
          <Skeleton className="h-5 w-1/4 rounded-md" />
          <Skeleton className="h-5 w-1/4 rounded-md" />
        </div>
      </CardFooter>
    </Card>
  )
}
