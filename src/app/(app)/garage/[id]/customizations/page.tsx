
'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import type { Vehicle, Customization } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Plus, Pencil, Trash2 } from 'lucide-react';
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
import { customizations as allCustomizations } from '@/lib/data';
import { placeholderImages } from '@/lib/placeholder-images';
import { Separator } from '@/components/ui/separator';

function CustomizationsClient({ vehicle, initialCustomizations }: { vehicle: Vehicle; initialCustomizations: Customization[] }) {
  const { toast } = useToast();
  const [customizations, setCustomizations] = useState<Customization[]>(initialCustomizations);

  const handleDelete = (customizationId: string) => {
    // In a real app, you would delete this from a database
    const newCustomizations = customizations.filter(c => c.id !== customizationId);
    setCustomizations(newCustomizations);
    // This is a mock, so we filter the original array
    const globalIndex = allCustomizations.findIndex(c => c.id === customizationId);
    if (globalIndex > -1) {
        allCustomizations.splice(globalIndex, 1);
    }
    toast({
      title: "Customization Deleted",
      description: "The customization has been removed from your vehicle.",
    });
  };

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
                <h1 className="text-2xl font-bold">Manage Customizations</h1>
                <p className="text-muted-foreground">For {vehicle.brand} {vehicle.model}</p>
            </div>
        </div>
        <Button asChild className="w-full sm:w-auto">
          <Link href={`/garage/${vehicle.id}/customizations/add`}>
            <Plus className="w-4 h-4 mr-2" />
            Add Customization
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Customizations</CardTitle>
          <CardDescription>You have {customizations.length} customizations installed on this vehicle.</CardDescription>
        </CardHeader>
        <CardContent>
          {customizations.length > 0 ? (
            <div className="space-y-6">
              {customizations.map(customization => {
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
                             <div className="flex gap-2 flex-shrink-0 ml-4">
                                <Button variant="outline" size="icon" asChild>
                                  <Link href={`/garage/${vehicle.id}/customizations/${customization.id}/edit`}>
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
                                            customization from your vehicle.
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
                                <p className="text-muted-foreground">Installed</p>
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
              <p className="text-muted-foreground mb-4">No customizations added for this vehicle yet.</p>
              <Button asChild>
                <Link href={`/garage/${vehicle.id}/customizations/add`}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Your First Customization
                </Link>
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
  const vehicleId = params.id;
  const vehicle = vehicles.find(b => b.id === vehicleId);
  
  if (!vehicle) {
    notFound();
  }
  
  const initialCustomizations = allCustomizationsData.filter(c => c.vehicleId === vehicleId);

  return <CustomizationsClient vehicle={vehicle} initialCustomizations={initialCustomizations} />;
}
