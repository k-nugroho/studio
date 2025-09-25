
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import type { Ride, Maintenance, Workshop } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Plus, Pencil, Trash2, HardHat, MapPin, CheckCircle2, History, Settings, Bike, Loader2 } from 'lucide-react';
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
import { Badge } from '@/components/ui/badge';
import FormattedDate from '@/components/FormattedDate';
import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth.tsx';
import { db } from '@/lib/firebase';
import { collection, query, where, onSnapshot, doc, deleteDoc } from 'firebase/firestore';
import { notFound } from 'next/navigation';
import Image from 'next/image';

export default function ManageMaintenanceClient({ rideId }: { rideId: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const { user, isLoading: isAuthLoading } = useAuth();
  
  const [ride, setRide] = useState<Ride | null>(null);
  const [maintenanceLogs, setMaintenanceLogs] = useState<Maintenance[]>([]);
  const [workshops, setWorkshops] = useState<Workshop[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) {
        if (!isAuthLoading) setIsLoading(false);
        return;
    }
    
    const rideRef = doc(db, 'rides', rideId);
    const unsubRide = onSnapshot(rideRef, (doc) => {
        if (doc.exists() && doc.data().ownerId === user.uid) {
            setRide({ id: doc.id, ...doc.data() } as Ride);
        } else {
            setRide(null); // This will be caught by the check below
        }
    });

    const qMaint = query(collection(db, "maintenanceItems"), where("rideId", "==", rideId));
    const unsubMaint = onSnapshot(qMaint, (snapshot) => {
        const logs = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Maintenance));
        logs.sort((a, b) => new Date(b.plannedDate).getTime() - new Date(a.plannedDate).getTime());
        setMaintenanceLogs(logs);
        setIsLoading(false);
    });

    // Fetch all workshops once
    const qWorkshops = query(collection(db, "workshops"));
    const unsubWorkshops = onSnapshot(qWorkshops, (snapshot) => {
        setWorkshops(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Workshop)));
    });

    return () => {
        unsubRide();
        unsubMaint();
        unsubWorkshops();
    };
  }, [rideId, user, isAuthLoading]);
  
  if (isLoading || isAuthLoading) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  if (!ride) {
    notFound();
  }

  const activeItems = maintenanceLogs.filter(item => item.status !== 'Done');
  const historyItems = maintenanceLogs.filter(item => item.status === 'Done');

  const handleDelete = async (maintId: string) => {
    const logRef = doc(db, 'maintenanceItems', maintId);
    try {
        await deleteDoc(logRef);
        toast({
          title: "Log Deleted",
          description: "The maintenance log has been removed.",
        });
    } catch (error) {
        toast({ variant: 'destructive', title: 'Error', description: 'Could not delete the log.'});
        console.error("Error deleting log: ", error);
    }
  };

  const getStatusBadge = (status: 'Not Yet' | 'Ongoing' | 'Done') => {
    switch (status) {
      case 'Not Yet':
        return <Badge variant="outline">Not Yet</Badge>;
      case 'Ongoing':
        return <Badge variant="secondary">Ongoing</Badge>;
      case 'Done':
        return <Badge className="bg-green-600 hover:bg-green-700"><CheckCircle2 className="w-3 h-3 mr-1"/>Done</Badge>;
    }
  }
  
  const getWorkshop = (workshopId?: string): Workshop | undefined => {
    if (!workshopId) return undefined;
    return workshops.find(w => w.id === workshopId);
  }
  
  const generateGoogleMapsUrl = (address: string) => {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
  }

  const MaintenanceCard = ({ item }: { item: Maintenance }) => {
    const workshop = getWorkshop(item.workshopId);
    return (
        <Card key={item.id} className="flex flex-col">
            <div className="flex-grow">
              <Link href={`/garage/rides/${ride.id}/maintenance/${item.id}/edit`} className="block hover:bg-muted/50 rounded-t-lg">
                {item.photoURL && (
                    <div className="relative aspect-video">
                        <Image src={item.photoURL} alt={item.type} fill className="object-cover rounded-t-lg" />
                    </div>
                )}
                <CardHeader className="p-4">
                    <div className="flex justify-between items-start">
                        <div>
                            <CardTitle className="text-lg">{item.type}</CardTitle>
                            <CardDescription className="text-sm">
                                {item.status !== 'Done' 
                                    ? `Planned for: ${format(new Date(item.plannedDate), 'MMM d, yyyy')}`
                                    : `Completed on: ${item.completionDate ? format(new Date(item.completionDate), 'MMM d, yyyy') : 'N/A'}`
                                }
                            </CardDescription>
                        </div>
                        {getStatusBadge(item.status)}
                    </div>
                </CardHeader>
                <CardContent className="space-y-2 p-4 pt-0">
                    {item.status !== 'Done' ? (
                        item.planNotes && <p className="text-sm text-muted-foreground line-clamp-2">Notes: {item.planNotes}</p>
                    ) : (
                        item.experienceNotes && <p className="text-sm text-muted-foreground line-clamp-2">Feedback: {item.experienceNotes}</p>
                    )}
                </CardContent>
              </Link>
               {workshop && (
                <CardContent className="p-4 pt-0">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground border-t pt-3">
                        <HardHat className="w-4 h-4" />
                        <span>{workshop.name}</span>
                        <Button size="sm" variant="link" asChild className="h-auto p-0 text-xs ml-auto" onClick={(e) => e.stopPropagation()}>
                            <a href={generateGoogleMapsUrl(workshop.address)} target="_blank" rel="noopener noreferrer">
                                <MapPin className="w-3 h-3 mr-1" />
                                Go Now
                            </a>
                        </Button>
                    </div>
                </CardContent>
                )}
            </div>
            <CardFooter className="flex justify-end gap-2 p-4 border-t">
                 <Button variant="outline" size="sm" asChild>
                    <Link href={`/garage/rides/${ride.id}/maintenance/${item.id}/edit`}>
                        <Pencil className="w-4 h-4 mr-2" /> Edit
                    </Link>
                </Button>
                <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button variant="destructive" size="sm">
                            <Trash2 className="w-4 h-4 mr-2" /> Delete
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
            </CardFooter>
        </Card>
    );
  }

  const MaintenanceHistoryItem = ({ item }: { item: Maintenance }) => {
    return (
      <Link href={`/garage/rides/${ride?.id}/maintenance/${item.id}/edit`}>
        <div className="border p-3 rounded-lg hover:bg-muted/50">
            <div className="flex items-start gap-4">
                {item.photoURL && (
                    <div className="relative w-24 h-16 rounded-md overflow-hidden flex-shrink-0">
                        <Image src={item.photoURL} alt={item.type} fill className="object-cover" />
                    </div>
                )}
                <div className="flex-grow">
                    <div className="flex justify-between items-start">
                      <div>
                          <p className="font-semibold text-sm">{item.type}</p>
                           {ride && <p className="text-xs text-muted-foreground flex items-center gap-1"><Bike className="w-3 h-3"/> {ride.brand} {ride.model}</p>}
                      </div>
                      <Badge className="bg-green-600 hover:bg-green-700 text-xs">
                          <CheckCircle2 className="w-3 h-3 mr-1"/>Done
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mb-1">Completed on: <FormattedDate dateString={item.completionDate} /></p>
                    {item.experienceNotes && <p className="text-sm text-muted-foreground italic line-clamp-1">"{item.experienceNotes}"</p>}
                </div>
            </div>
        </div>
      </Link>
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className='flex items-center gap-4'>
            <Button variant="outline" size="icon" asChild>
                <Link href={`/garage/rides/${ride.id}`}>
                    <ArrowLeft />
                </Link>
            </Button>
            <div>
                <h1 className="text-2xl font-bold">Manage Maintenance</h1>
                <p className="text-muted-foreground">For {ride.brand} {ride.model}</p>
            </div>
        </div>
        <Button asChild className="w-full sm:w-auto">
          <Link href={`/garage/rides/${ride.id}/maintenance/add`}>
            <Plus className="w-4 h-4 mr-2" />
            Add Maintenance Plan
          </Link>
        </Button>
      </div>

      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-semibold flex items-center gap-2 mb-4"><Settings className="w-5 h-5"/>Upcoming &amp; Ongoing Plans</h2>
           {activeItems.length > 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {activeItems.map(item => <MaintenanceCard key={item.id} item={item} />)}
                </div>
           ) : (
             <div className="text-center py-12 border-2 border-dashed rounded-lg">
                <p className="text-muted-foreground mb-4">No active maintenance plans.</p>
                <Button asChild>
                    <Link href={`/garage/rides/${ride.id}/maintenance/add`}>
                        <Plus className="w-4 h-4 mr-2" />
                        Create a Plan
                    </Link>
                </Button>
            </div>
           )}
        </div>

        <div>
           <h2 className="text-xl font-semibold flex items-center gap-2 mb-4"><History className="w-5 h-5"/>Maintenance History</h2>
            {historyItems.length > 0 ? (
                <div className="space-y-2">
                    {historyItems.map(item => <MaintenanceHistoryItem key={item.id} item={item} />)}
                </div>
            ) : (
                <p className="text-sm text-muted-foreground text-center py-8">No completed maintenance logs yet.</p>
            )}
        </div>
      </div>
    </div>
  );
}
