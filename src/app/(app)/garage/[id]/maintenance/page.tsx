


'use client';

import { useState } from 'react';
import Link from 'next/link';
import { notFound, useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { vehicles, maintenanceItems as allMaintenanceItems, workshops } from '@/lib/data';
import type { Vehicle, Maintenance, Workshop } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Plus, Pencil, Trash2, HardHat, MapPin } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';

function ManageMaintenanceClient({ vehicle, initialItems }: { vehicle: Vehicle; initialItems: Maintenance[] }) {
  const router = useRouter();
  const { toast } = useToast();
  
  const [maintenanceItems, setMaintenanceItems] = useState<Maintenance[]>(initialItems);

  const handleDelete = (maintId: string) => {
    const newItems = maintenanceItems.filter(m => m.id !== maintId);
    setMaintenanceItems(newItems);

    const globalIndex = allMaintenanceItems.findIndex(m => m.id === maintId);
    if (globalIndex > -1) {
        allMaintenanceItems.splice(globalIndex, 1);
    }
    toast({
      title: "Log Deleted",
      description: "The maintenance log has been removed.",
    });
  };

  const getStatusColor = (dueDate: string | number, type: string) => {
    if (type === 'STNK' || type === 'Insurance') {
        const due = new Date(dueDate as string);
        const now = new Date();
        const diffDays = (due.getTime() - now.getTime()) / (1000 * 3600 * 24);
        if (diffDays < 0) return 'bg-red-500';
        if (diffDays < 30) return 'bg-yellow-500';
        return 'bg-green-500';
    }
    const due = Number(dueDate);
    if (!vehicle) return 'bg-gray-400';
    const diff = due - vehicle.odometer;
    if (diff < 0) return 'bg-red-500';
    if (diff < 1000) return 'bg-yellow-500';
    return 'bg-green-500';
  }
  
  const getWorkshop = (workshopId?: string): Workshop | undefined => {
    if (!workshopId) return undefined;
    return workshops.find(w => w.id === workshopId);
  }

  const generateGoogleMapsUrl = (address: string) => {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className='flex items-center gap-4'>
            <Button variant="outline" size="icon" asChild>
                <Link href={`/garage/${vehicle.id}`}>
                    <ArrowLeft />
                </Link>
            </Button>
            <div>
                <h1 className="text-2xl font-bold">Manage Maintenance</h1>
                <p className="text-muted-foreground">For {vehicle.brand} {vehicle.model}</p>
            </div>
        </div>
        <Button asChild className="w-full sm:w-auto">
          <Link href={`/garage/${vehicle.id}/maintenance/add`}>
            <Plus className="w-4 h-4 mr-2" />
            Add Log
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Maintenance Logs</CardTitle>
          <CardDescription>You have {maintenanceItems.length} maintenance logs for this vehicle.</CardDescription>
        </CardHeader>
        <CardContent>
          {maintenanceItems.length > 0 ? (
            <div className="space-y-4">
              {maintenanceItems.map(item => {
                const workshop = getWorkshop(item.workshopId);
                return (
                <div key={item.id} className="flex flex-col sm:flex-row items-start sm:items-center gap-4 border p-4 rounded-lg">
                    <div className="flex items-center gap-4 w-full sm:w-auto flex-grow">
                        <div className={`w-3 h-16 rounded-full ${getStatusColor(item.dueAtOrKm, item.type)}`}></div>
                        <div className="flex-1 space-y-1">
                            <p className="font-semibold">{item.type}</p>
                            
                            {typeof item.dueAtOrKm === 'number' && typeof item.lastDoneAtOrKm === 'number' ? (
                                <>
                                    <Progress value={((vehicle.odometer - item.lastDoneAtOrKm) / (item.dueAtOrKm - item.lastDoneAtOrKm)) * 100} className="h-2" />
                                    <p className="text-xs text-muted-foreground text-right">Due at {item.dueAtOrKm.toLocaleString()} km (last done: {item.lastDoneAtOrKm.toLocaleString()} km)</p>
                                </>
                            ) : (
                                <p className="text-xs text-muted-foreground">Due on {format(new Date(item.dueAtOrKm as string), 'MMM d, yyyy')}</p>
                            )}
                            {item.notes && <p className="text-sm text-muted-foreground">{item.notes}</p>}
                            {workshop && (
                                <div className="flex items-center gap-2 text-xs text-muted-foreground pt-1">
                                    <HardHat className="w-3 h-3" />
                                    <span>{workshop.name}</span>
                                    <Button size="sm" variant="link" asChild className="h-auto p-0 text-xs">
                                        <a href={generateGoogleMapsUrl(workshop.address)} target="_blank" rel="noopener noreferrer">
                                            <MapPin className="w-3 h-3 mr-1" />
                                            Go Now
                                        </a>
                                    </Button>
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="flex gap-2 self-end sm:self-center flex-shrink-0">
                        <Button variant="outline" size="icon" asChild>
                            <Link href={`/garage/${vehicle.id}/maintenance/${item.id}/edit`}>
                                <Pencil className="w-4 h-4" />
                            </Link>
                        </Button>
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button variant="destructive" size="icon">
                                    <Trash2 className="w-4 h-4" />
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    This action cannot be undone. This will permanently delete this log.
                                </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDelete(item.id)}>
                                    Delete
                                </AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    </div>
                </div>
                )
              })}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">No maintenance logs added for this vehicle yet.</p>
              <Button asChild>
                <Link href={`/garage/${vehicle.id}/maintenance/add`}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Your First Log
                </Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}


export default function ManageMaintenancePage({ params }: { params: { id: string } }) {
  const vehicle = vehicles.find(b => b.id === params.id);
  
  if (!vehicle) {
    notFound();
  }

  const initialItems = allMaintenanceItems.filter(m => m.vehicleId === params.id).sort((a, b) => {
    // A simple sort to put date-based items first, you might want more complex logic
    const aIsDate = typeof a.dueAtOrKm === 'string';
    const bIsDate = typeof b.dueAtOrKm === 'string';
    if (aIsDate && !bIsDate) return -1;
    if (!aIsDate && bIsDate) return 1;
    return 0;
  });
  
  return <ManageMaintenanceClient vehicle={vehicle} initialItems={initialItems} />;
}

    
