
'use client';

import { useState, useEffect } from 'react';
import type { Workshop } from "@/lib/types";
import Link from "next/link";
import Image from "next/image";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { HardHat, Plus, Loader2, Bookmark } from "lucide-react";
import { onSnapshot, collection, query, orderBy, doc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/hooks/use-auth.tsx';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function WorkshopList() {
    const { user, setUser } = useAuth();
    const { toast } = useToast();
    const [allWorkshops, setAllWorkshops] = useState<Workshop[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const q = query(collection(db, "workshops"), orderBy("name"));
        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            const workshopsData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Workshop));
            setAllWorkshops(workshopsData);
            setIsLoading(false);
        }, (error) => {
            console.error("Error fetching workshops: ", error);
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const handleBookmarkToggle = async (workshopId: string, isBookmarked: boolean) => {
        if (!user) return;
        const workshopRef = doc(db, "workshops", workshopId);
        const userRef = doc(db, "users", user.uid);
        
        try {
            if (isBookmarked) {
                await updateDoc(workshopRef, { bookmarkedBy: arrayRemove(user.uid) });
                await updateDoc(userRef, { bookmarkedWorkshops: arrayRemove(workshopId) });
                setUser({ ...user, bookmarkedWorkshops: user.bookmarkedWorkshops?.filter(id => id !== workshopId) });
                toast({ title: "Bookmark removed." });
            } else {
                await updateDoc(workshopRef, { bookmarkedBy: arrayUnion(user.uid) });
                await updateDoc(userRef, { bookmarkedWorkshops: arrayUnion(workshopId) });
                setUser({ ...user, bookmarkedWorkshops: [...(user.bookmarkedWorkshops || []), workshopId] });
                toast({ title: "Workshop bookmarked!" });
            }
        } catch (error) {
            console.error("Error toggling bookmark:", error);
            toast({ variant: 'destructive', title: "Error", description: "Could not update bookmark."});
        }
    };
    
    const userBookmarkedWorkshops = allWorkshops.filter(ws => user?.bookmarkedWorkshops?.includes(ws.id));
    
    const WorkshopCard = ({ workshop }: { workshop: Workshop }) => {
        const isBookmarked = user?.bookmarkedWorkshops?.includes(workshop.id) ?? false;
        
        return (
            <Card key={workshop.id} className="overflow-hidden flex flex-col">
                <Link href={`/garage/workshops/${workshop.id}`} className="flex-grow block">
                    <div className="relative aspect-video">
                        <Image src={workshop.photoURL} alt={workshop.name} fill className="object-cover" />
                    </div>
                    <CardHeader>
                        <CardTitle>{workshop.name}</CardTitle>
                        <CardDescription>
                            <Badge variant="secondary" className="capitalize">{workshop.category.replace('_', ' ')}</Badge>
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground line-clamp-2">{workshop.address}</p>
                    </CardContent>
                </Link>
                <CardFooter className="flex justify-between items-center">
                    <Button asChild variant="outline" className="w-full">
                        <Link href={`/garage/workshops/${workshop.id}`}>
                            View Details
                        </Link>
                    </Button>
                    <Button
                        variant={isBookmarked ? "default" : "ghost"}
                        size="icon"
                        onClick={() => handleBookmarkToggle(workshop.id, isBookmarked)}
                    >
                        <Bookmark className={cn("w-5 h-5", isBookmarked && "fill-current")} />
                    </Button>
                </CardFooter>
            </Card>
        )
    };
    
    const EmptyState = ({ title, description }: { title: string, description: string }) => (
        <div className="text-center py-12 border-2 border-dashed rounded-lg col-span-full">
            <HardHat className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold">{title}</h3>
            <p className="text-muted-foreground mb-4">{description}</p>
            <Button asChild>
                <Link href="/garage/workshops/add">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Workshop
                </Link>
            </Button>
        </div>
    );

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }
    
    return (
        <Tabs defaultValue="all">
            <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="all">All Workshops ({allWorkshops.length})</TabsTrigger>
                <TabsTrigger value="bookmarked">My Bookmarks ({userBookmarkedWorkshops.length})</TabsTrigger>
            </TabsList>
            <TabsContent value="all" className="mt-6">
                {allWorkshops.length > 0 ? (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                       {allWorkshops.map(workshop => <WorkshopCard key={workshop.id} workshop={workshop} />)}
                    </div>
                ) : (
                    <EmptyState title="No Workshops Yet" description="Be the first to add a workshop to the community directory." />
                )}
            </TabsContent>
             <TabsContent value="bookmarked" className="mt-6">
                {userBookmarkedWorkshops.length > 0 ? (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                       {userBookmarkedWorkshops.map(workshop => <WorkshopCard key={workshop.id} workshop={workshop} />)}
                    </div>
                ) : (
                    <div className="text-center py-12 border-2 border-dashed rounded-lg col-span-full">
                        <p className="text-muted-foreground mb-2">You haven't bookmarked any workshops yet.</p>
                        <p className="text-xs text-muted-foreground">Click the bookmark icon on any workshop to save it here.</p>
                    </div>
                )}
            </TabsContent>
        </Tabs>
    )
}
