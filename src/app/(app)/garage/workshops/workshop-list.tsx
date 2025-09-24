
'use client';

import { useState, useEffect } from 'react';
import type { Workshop } from "@/lib/types";
import Link from "next/link";
import Image from "next/image";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { HardHat, Plus, Loader2 } from "lucide-react";
import { placeholderImages } from "@/lib/placeholder-images";
import { onSnapshot, collection, query, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export default function WorkshopList({ initialWorkshops }: { initialWorkshops: Workshop[] }) {
    const [workshopList, setWorkshopList] = useState<Workshop[]>(initialWorkshops);
    const [isLoading, setIsLoading] = useState(initialWorkshops.length === 0);

    useEffect(() => {
        const q = query(collection(db, "workshops"), orderBy("name"));
        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            const workshopsData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Workshop));
            setWorkshopList(workshopsData);
            setIsLoading(false);
        }, (error) => {
            console.error("Error fetching workshops: ", error);
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, []);

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }
    
    if (workshopList.length === 0) {
        return (
            <div className="text-center py-12 border-2 border-dashed rounded-lg">
                <HardHat className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold">No Workshops Yet</h3>
                <p className="text-muted-foreground mb-4">Add your first workshop to get started.</p>
                <Button asChild>
                    <Link href="/garage/workshops/add">
                        <Plus className="w-4 h-4 mr-2" />
                        Add Workshop
                    </Link>
                </Button>
            </div>
        )
    }

    return (
         <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {workshopList.map(workshop => {
                const imageHint = placeholderImages.find(p => p.imageUrl === workshop.photoURL)?.imageHint || 'garage tools';
                return (
                <Card key={workshop.id} className="overflow-hidden flex flex-col">
                    <Link href={`/garage/workshops/${workshop.id}`} className="flex-grow">
                        <div className="relative aspect-video">
                        <Image src={workshop.photoURL} alt={workshop.name} fill className="object-cover" data-ai-hint={imageHint} />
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
                    <CardFooter>
                        <Button asChild className="w-full">
                            <Link href={`/garage/workshops/${workshop.id}`}>
                                View Details
                            </Link>
                        </Button>
                    </CardFooter>
                </Card>
            )})}
         </div>
    )
}
