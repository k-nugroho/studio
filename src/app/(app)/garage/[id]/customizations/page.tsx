

'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { format } from 'date-fns';
import type { Vehicle, Customization } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Plus, Wrench, Package } from 'lucide-react';

import { useToast } from '@/hooks/use-toast';
import { customizations as allCustomizations } from '@/lib/data';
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


function CustomizationsClient({ vehicle, initialCustomizations }: { vehicle: Vehicle; initialCustomizations: Customization[] }) {
  const { toast } = useToast();
  const [installedCustomizations, setInstalledCustomizations] = useState<Customization[]>(initialCustomizations);
  const [availableCustomizations, setAvailableCustomizations] = useState<Customization[]>(() => allCustomizations.filter(c => c.status === 'Available'));
  const [open, setOpen] = useState(false);

  const handleAssignCustomization = (customizationId: string) => {
    const custIndex = allCustomizations.findIndex(c => c.id === customizationId);
    if (custIndex !== -1) {
        allCustomizations[custIndex].vehicleId = vehicle.id;
        allCustomizations[custIndex].status = 'Installed';

        const updatedInstalled = [...installedCustomizations, allCustomizations[custIndex]];
        setInstalledCustomizations(updatedInstalled);
        setAvailableCustomizations(prev => prev.filter(c => c.id !== customizationId));
    }
    
    setOpen(false);
    toast({
      title: "Customization Assigned",
      description: "The part has been installed on your vehicle.",
    });
  };

  const handleUnassign = (customizationId: string) => {
    const custIndex = allCustomizations.findIndex(c => c.id === customizationId);
    if (custIndex > -1) {
      allCustomizations[custIndex].vehicleId = undefined;
      allCustomizations[custIndex].status = 'Available';
       setAvailableCustomizations(prev => [...prev, allCustomizations[custIndex]]);
    }
     setInstalledCustomizations(prev => prev.filter(c => c.id !== customizationId));
     toast({
      title: "Customization Unassigned",
      description: "The part has been returned to your inventory.",
    });
  }


  const formatPrice = (price?: number) => {
    if (price === undefined) return 'N/A';
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(price);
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
              <Link href={`/garage/customizations`}>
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
                        <Link href="/garage/customizations/add">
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
                            <Button variant="outline" size="sm" onClick={() => handleUnassign(customization.id)}>
                                <Wrench className="w-4 h-4 mr-2" />
                                Unassign
                            </Button>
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


import { notFound } from 'next/navigation';
import { customizations as allCustomizationsData, vehicles } from '@/lib/data';

export default function CustomizationsPage({ params }: { params: { id: string } }) {
  const resolvedParams = React.use(params);
  const vehicleId = resolvedParams.id;
  const vehicle = vehicles.find(b => b.id === vehicleId);
  
  if (!vehicle) {
    notFound();
  }
  
  const initialCustomizations = allCustomizationsData.filter(c => c.vehicleId === vehicleId && c.status === 'Installed');

  return <CustomizationsClient vehicle={vehicle} initialCustomizations={initialCustomizations} />;
}
