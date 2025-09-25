
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowRight, Loader2, Package, Hammer, Paintbrush } from "lucide-react"
import Link from "next/link"
import { collection, query, where, onSnapshot } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { useAuth } from "@/hooks/use-auth.tsx";
import { useState, useEffect } from "react";

export default function CornerDashboardClient() {
    const { user: currentUser, isLoading: isAuthLoading } = useAuth();
    const [inventoryCount, setInventoryCount] = useState(0);
    const [tasksCount, setTasksCount] = useState(0);
    const [moodboardCount, setMoodboardCount] = useState(0);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!currentUser) {
            if (!isAuthLoading) setIsLoading(false);
            return;
        }

        const qCustomizations = query(collection(db, "customizations"), where("ownerId", "==", currentUser.uid));
        const unsubCustomizations = onSnapshot(qCustomizations, (snapshot) => {
            setInventoryCount(snapshot.size);
        });

        const qTasks = query(collection(db, "tasks"), where("ownerId", "==", currentUser.uid));
        const unsubTasks = onSnapshot(qTasks, (snapshot) => {
            setTasksCount(snapshot.size);
        });

        const qMoodboard = query(collection(db, "moodboardItems"), where("ownerId", "==", currentUser.uid));
        const unsubMoodboard = onSnapshot(qMoodboard, (snapshot) => {
            setMoodboardCount(snapshot.size);
        });

        setIsLoading(false);

        return () => {
            unsubCustomizations();
            unsubTasks();
            unsubMoodboard();
        };

    }, [currentUser, isAuthLoading]);

    if (isLoading || isAuthLoading) {
        return (
            <div className="flex justify-center items-center h-full">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }
  
    if (!currentUser) {
        return (
            <div className="flex justify-center items-center h-full">
                <p>Please log in to view the corner.</p>
            </div>
        );
    }

  return (
    <div className="space-y-8">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="flex flex-col">
                <CardHeader className="flex-grow">
                     <div className="flex items-center gap-3 mb-4">
                        <div className="flex-shrink-0 bg-primary/10 text-primary p-3 rounded-full">
                            <Package className="w-8 h-8" />
                        </div>
                    </div>
                    <CardTitle>My Inventory</CardTitle>
                    <CardDescription>
                        Keep track of your {inventoryCount} owned parts and gear, whether installed or in storage.
                    </CardDescription>
                </CardHeader>
                <CardFooter>
                    <Button asChild className="w-full">
                        <Link href="/garage/corner/inventory">
                            Manage Inventory <ArrowRight className="w-4 h-4 ml-2" />
                        </Link>
                    </Button>
                </CardFooter>
            </Card>
             <Card className="flex flex-col">
                <CardHeader className="flex-grow">
                     <div className="flex items-center gap-3 mb-4">
                        <div className="flex-shrink-0 bg-primary/10 text-primary p-3 rounded-full">
                            <Hammer className="w-8 h-8" />
                        </div>
                    </div>
                    <CardTitle>My Tasks</CardTitle>
                    <CardDescription>
                        Manage your {tasksCount} general and vehicle-specific tasks.
                    </CardDescription>
                </CardHeader>
                <CardFooter>
                    <Button asChild className="w-full">
                        <Link href="/garage/corner/tasks">
                            Manage Tasks <ArrowRight className="w-4 h-4 ml-2" />
                        </Link>
                    </Button>
                </CardFooter>
            </Card>
            <Card className="flex flex-col">
                <CardHeader className="flex-grow">
                     <div className="flex items-center gap-3 mb-4">
                        <div className="flex-shrink-0 bg-primary/10 text-primary p-3 rounded-full">
                            <Paintbrush className="w-8 h-8" />
                        </div>
                    </div>
                    <CardTitle>Moodboard</CardTitle>
                    <CardDescription>
                        Collect and organize your {moodboardCount} ideas and inspirations for future projects.
                    </CardDescription>
                </CardHeader>
                <CardFooter>
                    <Button asChild className="w-full">
                        <Link href="/garage/corner/moodboard">
                            View Moodboard <ArrowRight className="w-4 h-4 ml-2" />
                        </Link>
                    </Button>
                </CardFooter>
            </Card>
        </div>
    </div>
  )
}
