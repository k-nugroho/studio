

'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { Vehicle, Customization } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Plus, Wrench, Package, Loader2, Pencil } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { placeholderImages } from '@/lib/placeholder-images';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import React from 'react';
import FormattedDate from '@/components/FormattedDate';
import { notFound, useRouter } from 'next/navigation';
import { db } from '@/lib/firebase';
import { collection, query, where, onSnapshot, doc, updateDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { useAuth } from '@/hooks/use-auth.tsx';

function CustomizationsClient({ vehicle }: { vehicle: Vehicle }) {
  const { toast } = useToast();
  const { user } = useAuth();
  const router = useRouter();

  const [installedCustomizations, setInstalledCustomizations] = useState<Customization[]>([]);
  const [availableCustomizations, setAvailableCustomizations] = useState<Customization[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!user) return;
    setIsLoading(true);
    const q = query(collection(db, "customizations"), where("ownerId", "==", user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
        const allParts = snapshot.docs.map(d => ({id: d.id, ...d.data()}) as Customization);
        setInstalledCustomizations(allParts.filter(p => p.vehicleId === vehicle.id));
        setAvailableCustomizations(allParts.filter(p => p.status === 'Available'));
        setIsLoading(false);
    });
    return () => unsubscribe();
  }, [user, vehicle.id]);


  const handleAssignCustomization = async (customizationId: string) => {
    const partToAssign = availableCustomizations.find(p => p.id === customizationId);
    if (!partToAssign) return;

    const partRef = doc(db, 'customizations', customizationId);
    try {
        await updateDoc(partRef, {
            vehicleId: vehicle.id,
            status: 'Installed',
            installedAt: serverTimestamp(),
        });
        setOpen(false);
        toast({
          title: "Part Assigned",
          description: "The part has been installed on your vehicle.",
        });
    } catch (error) {
        console.error("Error assigning part: ", error);
        toast({ variant: 'destructive', title: 'Error', description: 'Could not assign part.' });
    }
  };

  const handleUnassign = async (customizationId: string) => {
    const partRef = doc(db, 'customizations', customizationId);
    try {
        await updateDoc(partRef, {
            vehicleId: null,
            status: 'Available'
        });
        toast({
          title: "Part Unassigned",
          description: "The part has been returned to your inventory.",
        });
    } catch (error) {
        console.error("Error unassigning part: ", error);
        toast({ variant: 'destructive', title: 'Error', description: 'Could not unassign part.' });
    }
  }


  const formatPrice = (price?: number) => {
    if (price === undefined) return 'N/A';
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(price);
  }
  
  if (isLoading) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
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
                <h1 className="text-2xl font-bold">Manage Installed Parts</h1>
                <p className="text-muted-foreground">For {vehicle.brand} {vehicle.model}</p>
            </div>
        </div>
         <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <Button asChild variant="outline" className="w-full sm:w-auto">
              <Link href={`/garage/corner/inventory`}>
                  <Package className="w-4 h-4 mr-2" />
                  View Inventory
              </Link>
          </Button>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="w-full sm:w-auto">
                    <Plus className="w-4 h-4 mr-2" />
                    Assign Part
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Assign Part from Inventory</DialogTitle>
                    <DialogDescription>Select an available part to install on this vehicle.</DialogDescription>
                </DialogHeader>
                <Select onValueChange={handleAssignCustomization}>
                    <SelectTrigger>
                        <SelectValue placeholder="Select an available part..." />
                    </SelectTrigger>
                    <SelectContent>
                        {availableCustomizations.length > 0 ? availableCustomizations.map(c => (
                            <SelectItem key={c.id} value={c.id}>
                                {c.name} ({c.type})
                            </SelectItem>
                        )) : <SelectItem value="none" disabled>No available parts in inventory.</SelectItem>}
                    </SelectContent>
                </Select>
                <DialogFooter>
                    <Button asChild variant="secondary">
                        <Link href="/garage/corner/inventory/add">
                            <Plus className="w-4 h-4 mr-2" />
                            Add New Part to Inventory
                        </Link>
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Installed Customizations</CardTitle>
          <CardDescription>You have {installedCustomizations.length} customizations installed on this vehicle.</CardDescription>
        </CardHeader>
        <CardContent>
          {installedCustomizations.length > 0 ? (
            <div className="space-y-6">
              {installedCustomizations.map(customization => {
                const imageHint = placeholderImages.find(p => p.imageUrl === customization.photoURL)?.imageHint || 'motorcycle part';
                return (
                <div key={customization.id} className="flex flex-col sm:flex-row gap-6 p-4 border rounded-lg">
                    {customization.photoURL && (
                        <div className="relative aspect-video sm:aspect-square sm:w-32 sm:h-32 rounded-md overflow-hidden flex-shrink-0">
                            <Image src={customization.photoURL} alt={customization.name} fill className="object-cover" data-ai-hint={imageHint} />
                        </div>
                    )}
                    <div className="flex-grow">
                        <div className="flex justify-between items-start">
                            <div>
                                <h2 className="text-xl font-bold">{customization.name}</h2>
                                <Badge variant="secondary" className="capitalize mt-1">{customization.type}</Badge>
                            </div>
                            <div className="flex gap-2">
                                <Button asChild variant="outline" size="sm">
                                    <Link href={`/garage/corner/inventory/${customization.id}/edit`}>
                                        <Pencil className="w-4 h-4 mr-2" />
                                        Edit
                                    </Link>
                                </Button>
                                <Button variant="destructive" size="sm" onClick={() => handleUnassign(customization.id)}>
                                    <Wrench className="w-4 h-4 mr-2" />
                                    Unassign
                                </Button>
                            </div>
                        </div>
                        <Separator className="my-3" />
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
                                <p className="font-semibold"><FormattedDate dateString={customization.purchasedAt} format="MMM d, yyyy" /></p>
                            </div>
                        </div>
                         {customization.notes && <p className="text-sm text-muted-foreground mt-3">Notes: {customization.notes}</p>}
                    </div>
                </div>
              )})}
            </div>
          ) : (
            <div className="text-center py-12 border-2 border-dashed rounded-lg">
              <p className="text-muted-foreground mb-4">No customizations installed on this vehicle yet.</p>
               <Button onClick={() => setOpen(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Assign a Part
                </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}


export default function CustomizationsPage({ params }: { params: { id: string } }) {
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const resolvedParams = React.use(params);
  const vehicleId = resolvedParams.id;
  
  useEffect(() => {
    if (!vehicleId) {
        setIsLoading(false);
        return;
    }
    const docRef = doc(db, 'vehicles', vehicleId);
    getDoc(docRef).then(docSnap => {
        if (docSnap.exists()) {
            setVehicle({ id: docSnap.id, ...docSnap.data() } as Vehicle);
        }
        setIsLoading(false);
    })
  }, [vehicleId]);
  
  if (isLoading) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }
  
  if (!vehicle) {
    notFound();
  }

  return <CustomizationsClient vehicle={vehicle} />;
}
