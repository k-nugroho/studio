
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '@/hooks/use-auth.tsx';
import { db } from '@/lib/firebase';
import { collection, query, where, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import type { MoodboardItem } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Plus, Trash2, Pencil, Paintbrush } from 'lucide-react';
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
import { useToast } from '@/hooks/use-toast';

export default function MoodboardPage() {
    const { user, isLoading: isAuthLoading } = useAuth();
    const [items, setItems] = useState<MoodboardItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { toast } = useToast();

    useEffect(() => {
        if (!user) {
            if (!isAuthLoading) setIsLoading(false);
            return;
        }

        const q = query(collection(db, "moodboardItems"), where("ownerId", "==", user.uid));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            setItems(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MoodboardItem)));
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, [user, isAuthLoading]);

    const handleDelete = async (itemId: string) => {
        try {
            await deleteDoc(doc(db, "moodboardItems", itemId));
            toast({
                title: "Pin Deleted",
                description: "The item has been removed from your moodboard.",
            });
        } catch (error) {
            console.error("Error deleting moodboard item:", error);
            toast({ variant: "destructive", title: "Error", description: "Could not delete the item." });
        }
    };
    
    if (isLoading || isAuthLoading) {
        return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
    }

    return (
        <div className="space-y-8">
             <div className="flex items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold">Moodboard</h1>
                    <p className="text-muted-foreground">Your collection of ideas and inspirations.</p>
                </div>
                <Button asChild>
                  <Link href="/garage/corner/moodboard/add">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Pin
                  </Link>
                </Button>
            </div>
            
            {items.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {items.map(item => (
                        <Card key={item.id} className="group overflow-hidden">
                            <div className="relative aspect-square">
                                <Image src={item.imageUrl} alt={item.description} fill className="object-cover" />
                                <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Button asChild size="icon" variant="secondary" className="h-8 w-8">
                                        <Link href={`/garage/corner/moodboard/${item.id}/edit`}><Pencil className="w-4 h-4" /></Link>
                                    </Button>
                                    <AlertDialog>
                                        <AlertDialogTrigger asChild>
                                            <Button size="icon" variant="destructive" className="h-8 w-8"><Trash2 className="w-4 h-4" /></Button>
                                        </AlertDialogTrigger>
                                        <AlertDialogContent>
                                            <AlertDialogHeader>
                                                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                                <AlertDialogDescription>This will permanently delete this pin.</AlertDialogDescription>
                                            </AlertDialogHeader>
                                            <AlertDialogFooter>
                                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                <AlertDialogAction onClick={() => handleDelete(item.id)}>Delete</AlertDialogAction>
                                            </AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>
                                </div>
                            </div>
                            <CardContent className="p-4">
                                <p className="text-sm text-muted-foreground">{item.description}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : (
                 <div className="text-center py-16 border-2 border-dashed rounded-lg">
                    <Paintbrush className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-semibold">Your Moodboard is Empty</h3>
                    <p className="text-muted-foreground mb-4">Start by adding your first inspiration.</p>
                    <Button asChild>
                      <Link href="/garage/corner/moodboard/add">
                        <Plus className="w-4 h-4 mr-2" />
                        Add a Pin
                      </Link>
                    </Button>
                </div>
            )}
        </div>
    );
}
