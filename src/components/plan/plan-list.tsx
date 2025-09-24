
'use client';

import {
  Card,
  CardContent,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Play, Bot, User, Trash2, Pencil, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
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
} from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { useState, useEffect } from 'react';
import type { SavedRoute } from '@/lib/types';
import { db } from '@/lib/firebase';
import { collection, onSnapshot, deleteDoc, doc, query, orderBy } from 'firebase/firestore';

export default function PlanList() {
  const { toast } = useToast();
  const [savedRoutes, setSavedRoutes] = useState<SavedRoute[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, "savedRoutes"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setSavedRoutes(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as SavedRoute)));
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleDelete = async (routeId: string) => {
    try {
      await deleteDoc(doc(db, "savedRoutes", routeId));
      toast({
        title: "Route Deleted",
        description: "The route has been removed from your plans.",
      });
    } catch (error) {
      console.error("Error deleting route: ", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete the route. Please try again.",
      });
    }
  };
  
  if (isLoading) {
      return <div className="flex justify-center items-center h-48"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
  }

  return (
    <>
        {savedRoutes.length > 0 ? (
          <div className="space-y-4">
            {savedRoutes.map(route => (
              <Card key={route.id} className="p-4 flex flex-col sm:flex-row justify-between items-start gap-4">
                <div className="flex-grow">
                  <div className="flex items-center gap-2 mb-1">
                      <Link href={`/plan/${route.id}`} className="hover:underline">
                        <h3 className="font-semibold">{route.name}</h3>
                      </Link>
                      <Badge variant={route.createdBy === 'ai' ? 'default' : 'secondary'} className="text-xs">
                          {route.createdBy === 'ai' ? <Bot className="w-3 h-3 mr-1" /> : <User className="w-3 h-3 mr-1" />}
                          {route.createdBy === 'ai' ? 'AI-Generated' : 'User-Created'}
                      </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">{route.description}</p>
                  <div className="text-xs text-muted-foreground flex items-center gap-4">
                      <span>Distance: <strong>{route.distanceKm} km</strong></span>
                      <span>Est. Time: <strong>{route.estimatedTimeMin} min</strong></span>
                  </div>
                </div>
                <div className="flex-shrink-0 flex gap-2 w-full sm:w-auto">
                  <Button size="sm" asChild className="flex-1 sm:flex-none">
                    <Link href={`/ride?routeId=${route.id}`}>
                      <Play className="w-4 h-4 mr-2" />
                      Start
                    </Link>
                  </Button>
                  <Button asChild size="icon" variant="outline">
                    <Link href={`/plan/${route.id}/edit`}>
                      <Pencil className="w-4 h-4" />
                    </Link>
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button size="icon" variant="destructive">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </AlertDialogTrigger>
                     <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                          <AlertDialogDescription>
                              This action cannot be undone. This will permanently delete your route plan for "{route.name}".
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleDelete(route.id)}>
                              Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="pt-6">
                <p className="text-muted-foreground text-center py-8">
                    You don't have any saved plans yet.
                </p>
            </CardContent>
          </Card>
        )}
    </>
  );
}
