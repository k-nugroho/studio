
'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import type { Vehicle, Customization } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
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
import { customizations as allCustomizations, vehicles } from '@/lib/data';
import { notFound } from 'next/navigation';
import { placeholderImages } from '@/lib/placeholder-images';

function CustomizationsClient({ vehicle, initialCustomizations }: { vehicle: Vehicle; initialCustomizations: Customization[] }) {
  const router = useRouter();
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
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {customizations.map(customization => {
                const imageHint = placeholderImages.find(p => p.imageUrl === customization.photoURL)?.imageHint || 'motorcycle part';
                return (
                <Card key={customization.id} className="overflow-hidden flex flex-col">
                  {customization.photoURL && (
                    <div className="relative aspect-video">
                      <Image src={customization.photoURL} alt={customization.name} fill className="object-cover" data-ai-hint={imageHint} />
                    </div>
                  )}
                  <CardHeader>
                    <CardTitle className="text-xl">{customization.name}</CardTitle>
                    <CardDescription>
                        <Badge variant="secondary" className="capitalize">{customization.type}</Badge>
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex-grow">
                    {customization.notes && <p className="text-sm text-muted-foreground">{customization.notes}</p>}
                     <p className="text-xs text-muted-foreground mt-2">
                        Installed: {format(new Date(customization.installedAt), 'MMM d, yyyy')}
                    </p>
                  </CardContent>
                  <CardFooter className="flex gap-2">
                    <Button variant="outline" size="sm" disabled>
                        <Pencil className="w-4 h-4 mr-2" /> Edit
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
                  </CardFooter>
                </Card>
              )})}
            </div>
          ) : (
            <div className="text-center py-12">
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


export default function CustomizationsPage({ params }: { params: { id: string } }) {
  const vehicleId = params.id;
  const vehicle = vehicles.find(b => b.id === vehicleId);
  
  if (!vehicle) {
    notFound();
  }
  
  const initialCustomizations = allCustomizations.filter(c => c.vehicleId === vehicleId);

  return <CustomizationsClient vehicle={vehicle} initialCustomizations={initialCustomizations} />;
}
