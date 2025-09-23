import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { bikes, maintenanceItems } from "@/lib/data"
import Image from "next/image"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"

export default function GaragePage() {
  const bike = bikes[0];

  const getStatusColor = (dueDate: string | number, type: string) => {
    if (type === 'STNK') {
        const due = new Date(dueDate as string);
        const now = new Date();
        const diffDays = (due.getTime() - now.getTime()) / (1000 * 3600 * 24);
        if (diffDays < 0) return 'bg-red-500';
        if (diffDays < 30) return 'bg-yellow-500';
        return 'bg-green-500';
    }
    const due = Number(dueDate);
    const diff = due - bike.odometer;
    if (diff < 0) return 'bg-red-500';
    if (diff < 1000) return 'bg-yellow-500';
    return 'bg-green-500';
  }


  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">My Garage</h1>
        <p className="text-muted-foreground">
          Manage your bikes and keep them in top shape.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{bike.brand} {bike.model} ({bike.year})</CardTitle>
          <CardDescription>Your primary ride.</CardDescription>
        </CardHeader>
        <CardContent className="grid md:grid-cols-2 gap-8">
          <div className="relative aspect-video rounded-lg overflow-hidden">
            <Image src={bike.photoURL} alt={`${bike.brand} ${bike.model}`} fill className="object-cover" data-ai-hint="motorcycle custom" />
          </div>
          <div className="space-y-4">
            <div className="flex justify-between items-baseline">
              <span className="text-sm text-muted-foreground">Odometer</span>
              <span className="font-bold text-lg">{bike.odometer.toLocaleString()} km</span>
            </div>
            <Separator />
            <div className="flex justify-between items-baseline">
              <span className="text-sm text-muted-foreground">Fuel Type</span>
              <Badge variant="secondary">{bike.fuelType}</Badge>
            </div>
            <Separator />
            <div className="flex justify-between items-baseline">
              <span className="text-sm text-muted-foreground">Customizations</span>
              <span className="font-bold">5 Items</span>
            </div>
            <Separator />
            <div className="flex justify-between items-baseline">
              <span className="text-sm text-muted-foreground">Fixing Todos</span>
              <span className="font-bold text-red-500">2 Urgent</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
            <div>
                <CardTitle>Maintenance Log & Schedule</CardTitle>
                <CardDescription>Keep track of all your bike's service needs.</CardDescription>
            </div>
            <Button>
                <Plus className="w-4 h-4 mr-2" />
                Add Log
            </Button>
        </CardHeader>
        <CardContent>
            <div className="space-y-6">
                {maintenanceItems.map(item => (
                    <div key={item.id} className="flex items-center gap-4">
                        <div className={`w-3 h-10 rounded-full ${getStatusColor(item.dueAtOrKm, item.type)}`}></div>
                        <div className="flex-1">
                            <p className="font-semibold">{item.type}</p>
                            <p className="text-sm text-muted-foreground">{item.notes}</p>
                            {typeof item.dueAtOrKm === 'number' ? (
                                <>
                                    <Progress value={((bike.odometer - Number(item.lastDoneAtOrKm)) / (item.dueAtOrKm - Number(item.lastDoneAtOrKm))) * 100} className="h-2 mt-2" />
                                    <p className="text-xs text-muted-foreground mt-1 text-right">Due at {item.dueAtOrKm.toLocaleString()} km</p>
                                </>
                            ) : (
                                <p className="text-xs text-muted-foreground mt-1">Due on {new Date(item.dueAtOrKm).toLocaleDateString()}</p>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </CardContent>
      </Card>
    </div>
  )
}
