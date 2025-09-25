
'use client';

import { notFound, useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { doc, onSnapshot, collection, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Ride, Maintenance, Customization } from '@/lib/types';
import { Loader2, ArrowLeft, Share2, Package, Wrench, Calendar, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { placeholderImages } from '@/lib/placeholder-images';
import FormattedDate from '@/components/FormattedDate';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

type TimelineItem = (Maintenance | Customization) & { eventType: 'maintenance' | 'customization' };

function groupAndSortTimeline(items: TimelineItem[]) {
    const grouped = items.reduce((acc, item) => {
        const date = item.eventType === 'maintenance' ? item.completionDate : item.purchasedAt;
        if (!date) return acc;
        
        const month = new Date(date).toLocaleString('default', { month: 'long', year: 'numeric' });
        if (!acc[month]) {
            acc[month] = [];
        }
        acc[month].push(item);
        return acc;
    }, {} as Record<string, TimelineItem[]>);

    // Sort items within each month
    for (const month in grouped) {
        grouped[month].sort((a, b) => {
            const dateA = new Date(a.eventType === 'maintenance' ? a.completionDate! : a.purchasedAt);
            const dateB = new Date(b.eventType === 'maintenance' ? b.completionDate! : b.purchasedAt);
            return dateB.getTime() - dateA.getTime();
        });
    }

    return grouped;
}


function TimelineCard({ item }: { item: TimelineItem }) {
    const isMaintenance = item.eventType === 'maintenance';
    const title = isMaintenance ? item.type : item.name;
    const notes = isMaintenance ? item.experienceNotes : item.notes;
    const date = isMaintenance ? item.completionDate : item.purchasedAt;

    return (
        <div className="flex items-start gap-4">
             <div className="relative flex flex-col items-center">
                <div className="bg-muted text-muted-foreground rounded-full h-10 w-10 flex items-center justify-center border-2 border-background z-10">
                    {isMaintenance ? <Wrench className="w-5 h-5" /> : <Package className="w-5 h-5" />}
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
                     {item.photoURL && (
                        <CardContent>
                             <div className="relative aspect-video rounded-lg overflow-hidden">
                                <Image src={item.photoURL} alt={title} fill className="object-cover" />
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
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();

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

        // Use a timeout to prevent flickering on fast loads
        const timer = setTimeout(() => setIsLoading(false), 300);

        return () => {
            unsubRide();
            unsubMaint();
            unsubCust();
            clearTimeout(timer);
        };
    }, [params.id]);

    if (isLoading) {
        return <div className="flex h-screen items-center justify-center"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>;
    }

    if (!ride) {
        notFound();
    }
    
    const imageHint = placeholderImages.find(p => p.imageUrl === ride.photoURL)?.imageHint || 'motorcycle custom';

    const timelineItems: TimelineItem[] = [
        ...maintenance.map(m => ({ ...m, eventType: 'maintenance' as const })),
        ...customizations.map(c => ({ ...c, eventType: 'customization' as const }))
    ];

    const groupedTimeline = groupAndSortTimeline(timelineItems);

    return (
       <div className="bg-background min-h-screen">
         {/* Hero Section */}
         <div className="relative h-96 w-full">
            <Image src={ride.photoURL} alt={ride.name} fill className="object-cover" data-ai-hint={imageHint} priority />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-black/20" />
            <div className="absolute top-4 left-4 z-10">
                 <Button variant="outline" size="icon" onClick={() => router.back()}>
                    <ArrowLeft />
                 </Button>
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
                        <Button><Plus className="w-4 h-4 mr-2" />Add to Story</Button>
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
                            {items.map(item => <TimelineCard key={item.id} item={item} />)}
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
