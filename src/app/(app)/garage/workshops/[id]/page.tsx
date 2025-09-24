

'use client';

import type { Workshop, Maintenance, Vehicle } from "@/lib/types";
import { notFound, useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Pencil, Trash2, User, MapPin, ThumbsUp, ThumbsDown, History, CheckCircle2, Bike, Loader2 } from "lucide-react";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import FormattedDate from "@/components/FormattedDate";
import { placeholderImages } from "@/lib/placeholder-images";
import { db } from "@/lib/firebase";
import { doc, onSnapshot, deleteDoc, collection, query, where } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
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
} from "@/components/ui/alert-dialog";

function WorkshopDetailClient({ workshopId }: { workshopId: string }) {
    const router = useRouter();
    const { toast } = useToast();
    const [workshop, setWorkshop] = useState<Workshop | null>(null);
    const [maintenanceItems, setMaintenanceItems] = useState<Maintenance[]>([]);
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!db) {
            setIsLoading(false);
            return;
        }
        const docRef = doc(db, "workshops", workshopId);
        const unsubscribeWorkshop = onSnapshot(docRef, (docSnap) => {
            if (docSnap.exists()) {
                setWorkshop({ id: docSnap.id, ...docSnap.data() } as Workshop);
            } else {
                setWorkshop(null);
            }
            setIsLoading(false);
        }, (error) => {
            console.error("Error fetching workshop:", error);
            setIsLoading(false);
        });

        const qMaint = query(collection(db, "maintenanceItems"), where("workshopId", "==", workshopId), where("status", "==", "Done"));
        const unsubscribeMaint = onSnapshot(qMaint, (snapshot) => {
            const items = snapshot.docs.map(doc => doc.data() as Maintenance);
            items.sort((a,b) => (b.completionDate ? new Date(b.completionDate) : new Date(0)).getTime() - (a.completionDate ? new Date(a.completionDate) : new Date(0)).getTime());
            setMaintenanceItems(items);
        });
        
        // This could be optimized if we store ownerId on workshops too
        const qVehicles = query(collection(db, "vehicles"));
        const unsubscribeVehicles = onSnapshot(qVehicles, (snapshot) => {
            setVehicles(snapshot.docs.map(doc => doc.data() as Vehicle));
        });

        return () => {
            unsubscribeWorkshop();
            unsubscribeMaint();
            unsubscribeVehicles();
        };
    }, [workshopId]);

    const handleWhatsAppClick = (number: string) => {
        if (number) {
            window.open(`https://wa.me/${number}`, '_blank');
        }
    };

    const handleDelete = async () => {
        if (!db || !workshop) return;
        try {
            await deleteDoc(doc(db, "workshops", workshop.id));
            toast({
                title: "Workshop Deleted",
                description: `${workshop.name} has been removed from your list.`,
            });
            router.push("/garage/workshops");
        } catch (error) {
            console.error("Error deleting workshop:", error);
            toast({
                variant: "destructive",
                title: "Error",
                description: "Could not delete the workshop. Please try again.",
            });
        }
    };
    
    const getVehicleById = (vehicleId: string): Vehicle | undefined => {
        return vehicles.find(v => v.id === vehicleId);
    }
    
    if (isLoading) {
        return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
    }

    if (!workshop) {
        notFound();
    }
    
    const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(workshop.address)}`;
    const imageHint = placeholderImages.find(p => p.imageUrl === workshop.photoURL)?.imageHint || 'garage tools';

    return (
        <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center gap-4">
                <Button variant="outline" size="icon" onClick={() => router.back()}>
                    <ArrowLeft />
                </Button>
                <div>
                    <h1 className="text-2xl font-bold">{workshop.name}</h1>
                    <Badge variant="secondary" className="capitalize mt-1">{workshop.category.replace('_', ' ')}</Badge>
                </div>
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                    <Button asChild variant="outline" className="flex-1">
                        <Link href={`/garage/workshops/${workshop.id}/edit`}>
                          <Pencil className="w-4 h-4 mr-2" /> Edit
                        </Link>
                    </Button>
                    <AlertDialog>
                        <AlertDialogTrigger asChild>
                           <Button variant="destructive" className="flex-1">
                                <Trash2 className="w-4 h-4 mr-2" /> Delete
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                                This will permanently delete {workshop.name}. This action cannot be undone.
                            </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={handleDelete}>
                                Delete
                            </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </div>
            </div>

            <div className="grid lg:grid-cols-5 gap-8">
                <div className="lg:col-span-3 space-y-8">
                     <Card>
                        <CardHeader>
                            <CardTitle>Location & Contact</CardTitle>
                            <CardDescription>{workshop.address}</CardDescription>
                        </CardHeader>
                        <CardContent className="flex flex-col sm:flex-row gap-2">
                             <Button asChild className="w-full">
                                <a href={googleMapsUrl} target="_blank" rel="noopener noreferrer">
                                    <MapPin className="w-4 h-4 mr-2" />
                                    Open in Map
                                </a>
                            </Button>
                             {workshop.whatsapp && (
                                <Button onClick={() => handleWhatsAppClick(workshop.whatsapp!)} variant="outline" className="w-full bg-green-50 hover:bg-green-100 text-green-700 border-green-200">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 mr-2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                                    WhatsApp
                                </Button>
                            )}
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle>Mechanics</CardTitle>
                             <CardDescription>Your trusted mechanics at this workshop.</CardDescription>
                        </CardHeader>
                        <CardContent>
                           {workshop.mechanics && workshop.mechanics.length > 0 ? (
                                <div className="space-y-4">
                                    {workshop.mechanics.map(mechanic => (
                                        <div key={mechanic.id} className="flex items-center justify-between p-3 border rounded-lg">
                                            <div className="flex items-center gap-3">
                                                {mechanic.rating === 'good' && <ThumbsUp className="w-5 h-5 text-green-500" />}
                                                {mechanic.rating === 'bad' && <ThumbsDown className="w-5 h-5 text-destructive" />}
                                                {!mechanic.rating && <User className="w-5 h-5 text-muted-foreground" />}
                                                <div>
                                                    <p className="font-semibold">{mechanic.name}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                {mechanic.whatsapp && (
                                                    <Button size="icon" variant="ghost" className="text-green-500 hover:text-green-600" onClick={() => handleWhatsAppClick(mechanic.whatsapp!)}>
                                                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                           ) : (
                             <p className="text-muted-foreground">No mechanics listed for this workshop yet.</p>
                           )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <History className="w-5 h-5" /> Service History
                            </CardTitle>
                            <CardDescription>You've had {maintenanceItems.length} services completed here.</CardDescription>
                        </CardHeader>
                        <CardContent>
                             {maintenanceItems.length > 0 ? (
                                <div className="space-y-4">
                                    {maintenanceItems.map(item => {
                                        const vehicle = getVehicleById(item.vehicleId);
                                        return (
                                        <div key={item.id} className="p-3 border rounded-lg">
                                            <div className="flex justify-between items-start mb-1">
                                                <div>
                                                    <p className="font-semibold">{item.type}</p>
                                                    {vehicle && <p className="text-xs text-muted-foreground flex items-center gap-1"><Bike className="w-3 h-3"/> {vehicle.brand} {vehicle.model}</p>}
                                                </div>
                                                <Badge className="bg-green-600 hover:bg-green-700">
                                                    <CheckCircle2 className="w-3 h-3 mr-1"/>Done
                                                </Badge>
                                            </div>
                                            <p className="text-xs text-muted-foreground mb-2">Completed on: <FormattedDate dateString={item.completionDate} /></p>
                                            {item.experienceNotes && <p className="text-sm text-muted-foreground">"{item.experienceNotes}"</p>}
                                        </div>
                                    )})}
                                </div>
                            ) : (
                                <p className="text-muted-foreground">No completed maintenance history at this workshop yet.</p>
                            )}
                        </CardContent>
                    </Card>
                    
                    <Card>
                        <CardHeader>
                            <CardTitle>Notes</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-muted-foreground">
                                {workshop.notes || 'No notes for this workshop.'}
                            </p>
                        </CardContent>
                    </Card>
                </div>

                <div className="lg:col-span-2">
                    <Card>
                        <CardContent className="p-0">
                           <div className="relative aspect-video">
                                <Image src={workshop.photoURL} alt={workshop.name} fill className="object-cover rounded-t-lg" data-ai-hint={imageHint} />
                            </div>
                           <div className="p-6">
                           </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}

export default function WorkshopDetailPage({ params }: { params: { id: string } }) {
  const resolvedParams = React.use(params);
  return <WorkshopDetailClient workshopId={resolvedParams.id} />;
}
