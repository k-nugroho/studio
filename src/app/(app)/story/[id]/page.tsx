
'use client';

import { notFound, useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { doc, onSnapshot, collection, query, where, updateDoc } from 'firebase/firestore';
import { db, storage } from '@/lib/firebase';
import type { Ride, Maintenance, Customization, AdventurePost } from '@/lib/types';
import { Loader2, ArrowLeft, Share2, Package, Wrench, Calendar, Plus, Edit, Map, Camera, FileText, Minus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { placeholderImages } from '@/lib/placeholder-images';
import FormattedDate from '@/components/FormattedDate';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth.tsx';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import ImageCropper from '@/components/image-cropper';
import { useToast } from '@/hooks/use-toast';
import { ref, uploadString, getDownloadURL } from 'firebase/storage';

type TimelineItem = (Maintenance | Customization | AdventurePost) & { eventType: 'maintenance' | 'customization' | 'post' | 'milestone' };

function groupAndSortTimeline(items: TimelineItem[]) {
    const grouped = items.reduce((acc, item) => {
        let date : string | undefined | { toDate: () => Date } = undefined;
        
        switch (item.eventType) {
            case 'maintenance':
                date = (item as Maintenance).completionDate;
                break;
            case 'customization':
                date = (item as Customization).purchasedAt;
                break;
            case 'post':
            case 'milestone':
                date = (item as AdventurePost).createdAt;
                break;
        }

        if (!date) return acc;

        const d = typeof date === 'object' && 'toDate' in date ? date.toDate() : new Date(date);
        
        const month = d.toLocaleString('default', { month: 'long', year: 'numeric' });
        if (!acc[month]) {
            acc[month] = [];
        }
        acc[month].push(item);
        return acc;
    }, {} as Record<string, TimelineItem[]>);

    // Sort items within each month
    for (const month in grouped) {
        grouped[month].sort((a, b) => {
            let dateA, dateB;
            
            switch (a.eventType) {
                case 'maintenance': dateA = new Date((a as Maintenance).completionDate!); break;
                case 'customization': dateA = new Date((a as Customization).purchasedAt); break;
                case 'post': case 'milestone': dateA = (a as AdventurePost).createdAt as any; break;
            }
             switch (b.eventType) {
                case 'maintenance': dateB = new Date((b as Maintenance).completionDate!); break;
                case 'customization': dateB = new Date((b as Customization).purchasedAt); break;
                case 'post': case 'milestone': dateB = (b as AdventurePost).createdAt as any; break;
            }

            const dA = typeof dateA === 'object' && 'toDate' in dateA ? dateA.toDate() : new Date(dateA);
            const dB = typeof dateB === 'object' && 'toDate' in dateB ? dateB.toDate() : new Date(dateB);

            return dB.getTime() - dA.getTime();
        });
    }

    return grouped;
}


function TimelineCard({ item }: { item: TimelineItem }) {
    let title, notes, date, Icon, photoURL;

    switch(item.eventType) {
        case 'maintenance':
            title = (item as Maintenance).type;
            notes = (item as Maintenance).experienceNotes;
            date = (item as Maintenance).completionDate;
            Icon = Wrench;
            break;
        case 'customization':
            title = (item as Customization).name;
            notes = (item as Customization).notes;
            date = (item as Customization).purchasedAt;
            Icon = Package;
            photoURL = (item as Customization).photoURL;
            break;
        case 'milestone':
        case 'post':
            title = (item as AdventurePost).caption;
            notes = (item as AdventurePost).story;
            date = (item as AdventurePost).createdAt;
            Icon = Calendar;
            photoURL = (item as AdventurePost).mediaURL;
            break;
    }


    return (
        <div className="flex items-start gap-4">
             <div className="relative flex flex-col items-center">
                <div className="bg-muted text-muted-foreground rounded-full h-10 w-10 flex items-center justify-center border-2 border-background z-10">
                    <Icon className="w-5 h-5" />
                </div>
                <div className="absolute top-10 left-1/2 w-0.5 h-full bg-border -translate-x-1/2"></div>
            </div>
            <div className="flex-1 pb-8">
                 <Card>
                    <CardHeader>
                        <div className="flex justify-between items-start">
                            <div>
                                 <Badge variant="secondary" className="capitalize mb-1">{item.type}</Badge>
                                <CardTitle className="text-xl">{title}</CardTitle>
                            </div>
                             <p className="text-xs text-muted-foreground whitespace-nowrap"><FormattedDate dateString={date} format="MMM d, yyyy" /></p>
                        </div>
                    </CardHeader>
                     {photoURL && (
                        <CardContent>
                             <div className="relative aspect-video rounded-lg overflow-hidden">
                                <Image src={photoURL} alt={title || 'Timeline image'} fill className="object-cover" />
                            </div>
                        </CardContent>
                    )}
                    {notes && <CardContent><p className="text-muted-foreground text-sm">{notes}</p></CardContent>}
                 </Card>
            </div>
        </div>
    )
}


function RideStoryPage({ params }: { params: { id: string } }) {
    const [ride, setRide] = useState<Ride | null>(null);
    const [maintenance, setMaintenance] = useState<Maintenance[]>([]);
    const [customizations, setCustomizations] = useState<Customization[]>([]);
    const [posts, setPosts] = useState<AdventurePost[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isUploading, setIsUploading] = useState(false);
    const [openCropDialog, setOpenCropDialog] = useState(false);
    const [openAddStoryDialog, setOpenAddStoryDialog] = useState(false);
    const router = useRouter();
    const { user } = useAuth();
    const { toast } = useToast();

    useEffect(() => {
        if (!params.id) return;
        
        const unsubRide = onSnapshot(doc(db, 'rides', params.id), (doc) => {
            setRide(doc.exists() ? { id: doc.id, ...doc.data() } as Ride : null);
        });

        const qMaint = query(collection(db, "maintenanceItems"), where("rideId", "==", params.id), where("status", "==", "Done"));
        const unsubMaint = onSnapshot(qMaint, snap => {
            setMaintenance(snap.docs.map(d => ({...d.data(), id: d.id}) as Maintenance));
        });

        const qCust = query(collection(db, "customizations"), where("rideId", "==", params.id));
        const unsubCust = onSnapshot(qCust, snap => {
            setCustomizations(snap.docs.map(d => ({...d.data(), id: d.id}) as Customization));
        });
        
        const qPosts = query(collection(db, "adventurePosts"), where("rideId", "==", params.id));
        const unsubPosts = onSnapshot(qPosts, snap => {
            setPosts(snap.docs.map(d => ({...d.data(), id: d.id}) as AdventurePost));
        });

        // Use a timeout to prevent flickering on fast loads
        const timer = setTimeout(() => setIsLoading(false), 300);

        return () => {
            unsubRide();
            unsubMaint();
            unsubCust();
            unsubPosts();
            clearTimeout(timer);
        };
    }, [params.id]);

    const handleCoverImageUpload = async (imageDataUrl: string) => {
        if (!user || !ride) {
            toast({ variant: "destructive", title: "Error", description: "User or ride not found." });
            return;
        }
        setIsUploading(true);
        try {
            const storageRef = ref(storage, `user-content/${user.uid}/ride-covers/${ride.id}`);
            await uploadString(storageRef, imageDataUrl, 'data_url');
            const downloadURL = await getDownloadURL(storageRef);
            
            const rideRef = doc(db, 'rides', ride.id);
            await updateDoc(rideRef, { coverPhotoURL: downloadURL });
            
            setOpenCropDialog(false);
            toast({ title: "Cover Image Updated!" });
        } catch (error) {
            console.error("Error uploading cover image:", error);
            toast({ variant: "destructive", title: "Upload Failed" });
        } finally {
            setIsUploading(false);
        }
    };
    
    const handleFeatureNotImplemented = () => {
        toast({ title: "Coming Soon!", description: "This block type is under construction." });
    }

    if (isLoading) {
        return <div className="flex h-screen items-center justify-center"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>;
    }

    if (!ride) {
        notFound();
    }
    
    const imageHint = placeholderImages.find(p => p.imageUrl === ride.photoURL)?.imageHint || 'motorcycle custom';
    const coverImage = ride.coverPhotoURL || ride.photoURL;

    const timelineItems: TimelineItem[] = [
        ...maintenance.map(m => ({ ...m, eventType: 'maintenance' as const })),
        ...customizations.map(c => ({ ...c, eventType: 'customization' as const })),
        ...posts.map(p => ({ ...p, eventType: p.type === 'milestone' ? 'milestone' : 'post' as const })),
    ];

    const groupedTimeline = groupAndSortTimeline(timelineItems);

    return (
       <div className="bg-background min-h-screen">
         {/* Hero Section */}
         <div className="relative h-96 w-full group">
            <Image src={coverImage} alt={ride.name} fill className="object-cover" data-ai-hint={imageHint} priority />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-black/20" />
            <div className="absolute top-4 left-4 z-10">
                 <Button variant="outline" size="icon" onClick={() => router.push(`/garage/rides/${ride.id}`)}>
                    <ArrowLeft />
                 </Button>
            </div>
            <div className="absolute top-4 right-4 z-10">
                <Dialog open={openCropDialog} onOpenChange={setOpenCropDialog}>
                    <DialogTrigger asChild>
                        <Button variant="secondary" className="opacity-0 group-hover:opacity-100 transition-opacity">
                            <Edit className="w-4 h-4 mr-2"/>
                            Edit Cover
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Upload New Cover Image</DialogTitle>
                        </DialogHeader>
                        <ImageCropper
                            onCrop={handleCoverImageUpload}
                            isUploading={isUploading}
                            onUploadStart={() => setIsUploading(true)}
                            onUploadComplete={() => setIsUploading(false)}
                            aspect={16 / 9}
                        />
                    </DialogContent>
                </Dialog>
            </div>
            <div className="absolute bottom-6 left-6 right-6 z-10 text-white">
                <h1 className="text-5xl font-bold tracking-tight">{ride.name}</h1>
                <p className="text-xl text-white/90">{ride.brand} {ride.model} ({ride.year})</p>
            </div>
         </div>
         
         <main className="max-w-3xl mx-auto px-4 py-8 md:py-12 space-y-12">
            
            {/* Summary Section */}
             <Card className="shadow-lg">
                <CardHeader>
                    <div className="flex justify-between items-center">
                        <CardTitle>Ride Story</CardTitle>
                        <Dialog open={openAddStoryDialog} onOpenChange={setOpenAddStoryDialog}>
                            <DialogTrigger asChild>
                                <Button><Plus className="w-4 h-4 mr-2" />Add to Story</Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Add a Story Entry</DialogTitle>
                                    <DialogDescription>What would you like to add to your ride's story?</DialogDescription>
                                </DialogHeader>
                                <div className="grid grid-cols-2 gap-4 py-4">
                                     <Button variant="outline" asChild>
                                        <Link href={`/garage/rides/${ride.id}/maintenance/add`}>
                                            <Wrench className="w-4 h-4 mr-2"/>
                                            Maintenance
                                        </Link>
                                    </Button>
                                     <Button variant="outline" asChild>
                                        <Link href={`/garage/corner/inventory/add?vehicleId=${ride.id}`}>
                                            <Package className="w-4 h-4 mr-2"/>
                                            Mod
                                        </Link>
                                    </Button>
                                     <Button variant="outline" disabled onClick={handleFeatureNotImplemented}>
                                        <Map className="w-4 h-4 mr-2"/>
                                        Trip
                                    </Button>
                                     <Button variant="outline" disabled onClick={handleFeatureNotImplemented}>
                                        <MapPin className="w-4 h-4 mr-2"/>
                                        Spot
                                    </Button>
                                     <Button variant="outline" disabled onClick={handleFeatureNotImplemented}>
                                        <Camera className="w-4 h-4 mr-2"/>
                                        Media
                                    </Button>
                                     <Button variant="outline" disabled onClick={handleFeatureNotImplemented}>
                                        <FileText className="w-4 h-4 mr-2"/>
                                        Note
                                    </Button>
                                     <Button variant="outline" disabled onClick={handleFeatureNotImplemented}>
                                        <Minus className="w-4 h-4 mr-2"/>
                                        Divider
                                    </Button>
                                </div>
                            </DialogContent>
                        </Dialog>
                    </div>
                </CardHeader>
                <CardContent className="p-6 grid grid-cols-3 divide-x text-center">
                    <div>
                        <p className="text-sm text-muted-foreground">Purchased</p>
                        <p className="font-bold text-lg"><FormattedDate dateString={ride.purchasedDate} format="d MMM yyyy" /></p>
                    </div>
                     <div>
                        <p className="text-sm text-muted-foreground">Mileage</p>
                        <p className="font-bold text-lg">{ride.odometer.toLocaleString()} km</p>
                    </div>
                     <div>
                        <p className="text-sm text-muted-foreground">History</p>
                        <p className="font-bold text-lg">{timelineItems.length} events</p>
                    </div>
                </CardContent>
            </Card>

            {/* Timeline Section */}
            <div>
                 {Object.entries(groupedTimeline).map(([month, items]) => (
                    <div key={month} className="relative">
                        <h2 className="text-lg font-bold text-muted-foreground mb-4 pl-14">{month}</h2>
                        <div className="relative">
                            {items.map(item => <TimelineCard key={`${item.eventType}-${item.id}`} item={item} />)}
                        </div>
                    </div>
                ))}
                
                {timelineItems.length === 0 && (
                    <div className="text-center py-16 border-2 border-dashed rounded-lg">
                        <Calendar className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                        <h3 className="text-xl font-semibold">The Story Begins</h3>
                        <p className="text-muted-foreground">No history recorded yet. Add maintenance logs or parts to build your ride's story.</p>
                         <Button asChild className="mt-4">
                            <Link href={`/garage/rides/${ride.id}`}>Go to Ride Details</Link>
                        </Button>
                    </div>
                )}
            </div>

            {/* Share Section */}
            <Card>
                <CardHeader>
                    <CardTitle>Share Your Story</CardTitle>
                    <CardDescription>Let others see the journey of your ride.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Button className="w-full">
                        <Share2 className="w-4 h-4 mr-2" />
                        Share Ride Story
                    </Button>
                </CardContent>
            </Card>

         </main>
       </div>
    );
}

export default RideStoryPage;
