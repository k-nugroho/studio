

'use client';

import { notFound, useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { doc, onSnapshot, collection, query, where, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Ride, AdventurePost } from '@/lib/types';
import { Loader2, ArrowLeft, Share2, Package, Wrench, Calendar, Plus, MapPin, Settings, Camera, FileText, Minus, Bike } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import FormattedDate from '@/components/FormattedDate';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/use-auth.tsx';
import AddStoryBlockDialog from '@/app/story/[id]/add-story-block-dialog';
import Header from '@/components/layout/header';

type TimelineItem = AdventurePost;

function groupAndSortTimeline(items: TimelineItem[]) {
    const grouped = items.reduce((acc, item) => {
        const date = item.createdAt;
        if (!date) return acc;

        const d = typeof date === 'object' && 'toDate' in date ? date.toDate() : new Date(date as string);
        if (isNaN(d.getTime())) return acc;

        const month = d.toLocaleString('default', { month: 'long', year: 'numeric' });
        if (!acc[month]) {
            acc[month] = [];
        }
        acc[month].push(item);
        return acc;
    }, {} as Record<string, TimelineItem[]>);

    for (const month in grouped) {
        grouped[month].sort((a, b) => {
            const dateA = a.createdAt;
            const dateB = b.createdAt;
            const dA = dateA ? (typeof dateA === 'object' && 'toDate' in dateA ? dateA.toDate() : new Date(dateA as string)) : new Date(0);
            const dB = dateB ? (typeof dateB === 'object' && 'toDate' in dateB ? dateB.toDate() : new Date(dateB as string)) : new Date(0);
            if (isNaN(dA.getTime())) return 1;
            if (isNaN(dB.getTime())) return -1;
            return dB.getTime() - dA.getTime();
        });
    }

    const sortedMonths = Object.keys(grouped).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
    const sortedGroupedTimeline: Record<string, TimelineItem[]> = {};
    for (const month of sortedMonths) {
        sortedGroupedTimeline[month] = grouped[month];
    }
    return sortedGroupedTimeline;
}

const iconMap: Record<string, React.ElementType> = {
    maintenance: Wrench,
    customization: Package,
    trip: MapPin,
    spot: MapPin,
    photo: Camera,
    video: Camera,
    text: FileText,
    milestone: Bike,
    mod: Settings,
    note: FileText,
    divider: Minus
};

function TimelineCard({ item }: { item: TimelineItem }) {
    const Icon = iconMap[item.type] || Camera;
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
                                <CardTitle className="text-xl">{item.title || item.caption}</CardTitle>
                            </div>
                             <p className="text-xs text-muted-foreground whitespace-nowrap"><FormattedDate dateString={item.createdAt as string} format="MMM d, yyyy" /></p>
                        </div>
                    </CardHeader>
                     {item.mediaURL && (
                        <CardContent>
                             <div className="relative aspect-video rounded-lg overflow-hidden">
                                <Image src={item.mediaURL} alt={item.title || 'Timeline image'} fill className="object-cover" />
                            </div>
                        </CardContent>
                    )}
                    {item.story && <CardContent><p className="text-muted-foreground text-sm">{item.story}</p></CardContent>}
                 </Card>
            </div>
        </div>
    )
}

function RideStoryPage({ params }: { params: { id: string } }) {
    const resolvedParams = React.use(params);
    const rideId = resolvedParams.id;
    const [ride, setRide] = useState<Ride | null>(null);
    const [timelineItems, setTimelineItems] = useState<TimelineItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    
    const router = useRouter();
    const { user } = useAuth();

    useEffect(() => {
        if (!rideId) return;
        
        const unsubRide = onSnapshot(doc(db, 'rides', rideId), (doc) => {
            setRide(doc.exists() ? { id: doc.id, ...doc.data() } as Ride : null);
        });

        const qPosts = query(collection(db, "adventurePosts"), where("rideId", "==", rideId), orderBy("createdAt", "desc"));
        const unsubPosts = onSnapshot(qPosts, snap => {
            setTimelineItems(snap.docs.map(d => ({...d.data(), id: d.id, eventType: d.data().type }) as TimelineItem));
            setIsLoading(false);
        });

        return () => {
            unsubRide();
            unsubPosts();
        };
    }, [rideId]);

    if (isLoading) {
        return <div className="flex h-screen items-center justify-center"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>;
    }

    if (!ride) {
        notFound();
    }
    
    const coverImage = ride.coverPhotoURL || ride.photoURL;
    const isOwner = user?.uid === ride.ownerId;

    const groupedTimeline = groupAndSortTimeline(timelineItems);
    const totalEvents = timelineItems.length;

    return (
       <div className="bg-background min-h-screen">
         {!user && <Header />}
         <div className="relative h-96 w-full group">
            <Image src={coverImage} alt={ride.name} fill className="object-cover" priority />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-black/20" />
            
            {user && (
                <div className="absolute top-4 left-4 z-10">
                     <Button variant="outline" size="icon" onClick={() => router.push(`/garage/rides/${ride.id}`)}>
                        <ArrowLeft />
                     </Button>
                </div>
            )}
            
            <div className="absolute bottom-6 left-6 right-6 z-10 text-white">
                <h1 className="text-5xl font-bold tracking-tight">{ride.name}</h1>
                <p className="text-xl text-white/90">{ride.brand} {ride.model} ({ride.year})</p>
            </div>
         </div>
         
         <main className="max-w-3xl mx-auto px-4 py-8 md:py-12 space-y-12">
             <Card className="shadow-lg">
                <CardHeader>
                    <div className="flex justify-between items-center">
                        <CardTitle>Ride Story</CardTitle>
                        {isOwner && (
                            <AddStoryBlockDialog rideId={rideId}>
                                <Button>
                                    <Plus className="w-4 h-4 mr-2" />Add Entry
                                </Button>
                            </AddStoryBlockDialog>
                        )}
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
                        <p className="font-bold text-lg">{totalEvents} events</p>
                    </div>
                </CardContent>
            </Card>

            <div>
                 {Object.entries(groupedTimeline).map(([month, items]) => (
                    <div key={month} className="relative">
                        <h2 className="text-lg font-bold text-muted-foreground mb-4 pl-14">{month}</h2>
                        <div className="relative">
                            {items.map(item => <TimelineCard key={item.id} item={item} />)}
                        </div>
                    </div>
                ))}
                
                {totalEvents === 0 && (
                    <div className="text-center py-16 border-2 border-dashed rounded-lg">
                        <Calendar className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                        <h3 className="text-xl font-semibold">The Story Begins</h3>
                        <p className="text-muted-foreground">No history recorded yet. Click "Add Entry" to build your ride's story.</p>
                         {isOwner && (
                            <AddStoryBlockDialog rideId={rideId}>
                                <Button className="mt-4">
                                    <Plus className="w-4 h-4 mr-2" />Add First Entry
                                </Button>
                            </AddStoryBlockDialog>
                        )}
                    </div>
                )}
            </div>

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
