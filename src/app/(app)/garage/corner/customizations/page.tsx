

'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Plus, Pencil, Trash2, Bike, Loader2 } from 'lucide-react';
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
import { placeholderImages } from '@/lib/placeholder-images';
import { Separator } from '@/components/ui/separator';
import { useState, useEffect } from 'react';
import type { Customization, Vehicle } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import { collection, query, where, onSnapshot, deleteDoc, doc } from 'firebase/firestore';

export default function CustomizationsPage() {
  const { toast } = useToast();
  const router = useRouter();
  const { user, isLoading: isAuthLoading } = useAuth();

  const [allCustomizations, setAllCustomizations] = useState<Customization[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) {
        if (!isAuthLoading) setIsLoading(false);
        return;
    }
    
    const qCustomizations = query(collection(db, "customizations"), where("ownerId", "==", user.uid));
    const unsubCustomizations = onSnapshot(qCustomizations, (snapshot) => {
        setAllCustomizations(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Customization)));
        setIsLoading(false);
    });

    const qVehicles = query(collection(db, "vehicles"), where("ownerId", "==", user.uid));
    const unsubVehicles = onSnapshot(qVehicles, (snapshot) => {
        setVehicles(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Vehicle)));
    });

    return () => {
        unsubCustomizations();
        unsubVehicles();
    };
  }, [user, isAuthLoading]);

  const handleDelete = async (customizationId: string) => {
    try {
        await deleteDoc(doc(db, "customizations", customizationId));
        toast({
          title: "Customization Deleted",
          description: "The customization part has been removed from your inventory.",
        });
    } catch (error) {
        console.error("Error deleting customization:", error);
        toast({ variant: "destructive", title: "Error", description: "Could not delete the part." });
    }
  };

  const formatPrice = (price?: number) => {
    if (price === undefined) return 'N/A';
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(price);
  }
  
  const getVehicleName = (vehicleId?: string) => {
    if (!vehicleId) return null;
    const vehicle = vehicles.find(v => v.id === vehicleId);
    return vehicle ? `${vehicle.brand} ${vehicle.model}` : 'Unknown Vehicle';
  }
  
  if (isLoading || isAuthLoading) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className='hidden items-center gap-4 md:flex'>
            <Button variant="outline" size="icon" asChild>
                <Link href={`/garage/corner`}>
                    <ArrowLeft />
                </Link>
            </Button>
            <div>
                <h1 className="text-2xl font-bold">Customizations Inventory</h1>
                <p className="text-muted-foreground">All parts you own, installed or not.</p>
            </div>
        </div>
        <Button asChild className="w-full sm:w-auto">
          <Link href={`/garage/corner/customizations/add`}>
            <Plus className="w-4 h-4 mr-2" />
            Add Part to Inventory
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Customization Parts</CardTitle>
          <CardDescription>You have {allCustomizations.length} parts in your inventory.</CardDescription>
        </CardHeader>
        <CardContent>
          {allCustomizations.length > 0 ? (
            <div className="space-y-6">
              {allCustomizations.map(customization => {
                const imageHint = placeholderImages.find(p => p.imageUrl === customization.photoURL)?.imageHint || 'motorcycle part';
                const vehicleName = getVehicleName(customization.vehicleId);
                return (
                <div key={customization.id} className="flex flex-col sm:flex-row gap-6 p-4 border rounded-lg">
                    {customization.photoURL && (
                        <div className="relative aspect-video sm:aspect-square sm:w-32 sm:h-32 rounded-md overflow-hidden flex-shrink-0">
                            <Image src={customization.photoURL} alt={customization.name} fill className="object-cover" data-ai-hint={imageHint} />
                        </div>
                    )}
                    <div className="flex-grow">
                        <div className="flex flex-col-reverse sm:flex-row sm:justify-between sm:items-start gap-4">
                            <div>
                                <h2 className="text-xl font-bold">{customization.name}</h2>
                                <div className="flex items-center gap-2 mt-1">
                                    <Badge variant="secondary" className="capitalize">{customization.type}</Badge>
                                    <Badge variant={customization.status === 'Installed' ? 'default' : 'outline'}>
                                        {customization.status}
                                    </Badge>
                                </div>
                            </div>
                             <div className="flex gap-2 flex-shrink-0 self-end sm:self-start">
                                <Button variant="outline" size="icon" asChild>
                                  <Link href={`/garage/corner/customizations/${customization.id}/edit`}>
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
                                            This action cannot be undone. This will permanently delete the
                                            customization from your inventory.
                                        </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                        <AlertDialogAction onClick={() => handleDelete(customization.id)}>
                                            Delete
                                        </AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                            </div>
                        </div>
                        <Separator className="my-3" />
                         {customization.status === 'Installed' && vehicleName && (
                            <div className="text-sm font-semibold flex items-center gap-2 mb-3 text-primary">
                                <Bike className="w-4 h-4" />
                                <Link href={`/garage/${customization.vehicleId}`} className="hover:underline">
                                    Installed on: {vehicleName}
                                </Link>
                            </div>
                        )}
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <p className="text-muted-foreground">Price</p>
                                <p className="font-semibold">{formatPrice(customization.price)}</p>
                            </div>
                            <div>
                                <p className="text-muted-foreground">Store</p>
                                {customization.buyURL ? (
                                    <a href={customization.buyURL} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary hover:underline">
                                        {customization.storeName || 'Online Store'}
                                    </a>
                                ) : (
                                    <p className="font-semibold">{customization.storeName || 'N/A'}</p>
                                )}
                            </div>
                            <div>
                                <p className="text-muted-foreground">Purchased</p>
                                <p className="font-semibold">{format(new Date(customization.installedAt), 'MMM d, yyyy')}</p>
                            </div>
                        </div>
                         {customization.notes && <p className="text-sm text-muted-foreground mt-3">Notes: {customization.notes}</p>}
                    </div>
                </div>
              )})}
            </div>
          ) : (
            <div className="text-center py-12 border-2 border-dashed rounded-lg">
              <p className="text-muted-foreground mb-4">No customization parts in your inventory yet.</p>
              <Button asChild>
                <Link href={`/garage/corner/customizations/add`}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Your First Part
                </Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

