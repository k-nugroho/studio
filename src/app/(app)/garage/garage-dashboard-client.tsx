
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowRight, Bike, Package, HardHat, Loader2 } from "lucide-react"
import Link from "next/link"
import { collection, query, where, onSnapshot, getCountFromServer } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { useAuth } from "@/hooks/use-auth.tsx";
import { useState, useEffect } from "react";

export default function GarageDashboardClient() {
    const { user: currentUser, isLoading: isAuthLoading } = useAuth();
    const [vehicleCount, setVehicleCount] = useState(0);
    const [customizationCount, setCustomizationCount] = useState(0);
    const [workshopCount, setWorkshopCount] = useState(0);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!currentUser) {
            if (!isAuthLoading) setIsLoading(false);
            return;
        }

        const qVehicles = query(collection(db, "vehicles"), where("ownerId", "==", currentUser.uid));
        const unsubVehicles = onSnapshot(qVehicles, (snapshot) => {
            setVehicleCount(snapshot.size);
        });
        
        const qCustomizations = query(collection(db, "customizations"), where("ownerId", "==", currentUser.uid));
        const unsubCustomizations = onSnapshot(qCustomizations, (snapshot) => {
            setCustomizationCount(snapshot.size);
        });

        const qWorkshops = query(collection(db, "workshops"));
        const unsubWorkshops = onSnapshot(qWorkshops, (snapshot) => {
            setWorkshopCount(snapshot.size);
        });

        setIsLoading(false);

        return () => {
            unsubVehicles();
            unsubCustomizations();
            unsubWorkshops();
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
                <p>Please log in to view your garage.</p>
            </div>
        );
    }

  return (
    <div className="space-y-8">
        <div className="md:hidden">
            <h1 className="text-3xl font-bold">Garage Dashboard</h1>
            <p className="text-muted-foreground">
                An overview of all your vehicles, parts, and favorite workshops.
            </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="flex flex-col">
                <CardHeader className="flex-grow">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="flex-shrink-0 bg-primary/10 text-primary p-3 rounded-full">
                            <Bike className="w-8 h-8" />
                        </div>
                    </div>
                    <CardTitle>My Vehicles</CardTitle>
                    <CardDescription>
                        Manage details, maintenance, and customizations for your {vehicleCount} vehicle(s).
                    </CardDescription>
                </CardHeader>
                <CardFooter>
                    <Button asChild className="w-full">
                        <Link href="/garage/vehicles">
                            Manage Vehicles <ArrowRight className="w-4 h-4 ml-2" />
                        </Link>
                    </Button>
                </CardFooter>
            </Card>
             <Card className="flex flex-col">
                <CardHeader className="flex-grow">
                     <div className="flex items-center gap-3 mb-4">
                        <div className="flex-shrink-0 bg-primary/10 text-primary p-3 rounded-full">
                            <Package className="w-8 h-8" />
                        </div>
                    </div>
                    <CardTitle>Corner</CardTitle>
                    <CardDescription>
                        Keep track of your {customizationCount} owned parts, whether installed or in inventory.
                    </CardDescription>
                </CardHeader>
                <CardFooter>
                    <Button asChild className="w-full">
                        <Link href="/garage/corner">
                            Manage Corner <ArrowRight className="w-4 h-4 ml-2" />
                        </Link>
                    </Button>
                </CardFooter>
            </Card>
             <Card className="flex flex-col">
                <CardHeader className="flex-grow">
                     <div className="flex items-center gap-3 mb-4">
                        <div className="flex-shrink-0 bg-primary/10 text-primary p-3 rounded-full">
                            <HardHat className="w-8 h-8" />
                        </div>
                    </div>
                    <CardTitle>Workshops</CardTitle>
                    <CardDescription>
                        Access your list of {workshopCount} saved favorite workshops and service centers.
                    </CardDescription>
                </CardHeader>
                <CardFooter>
                    <Button asChild className="w-full">
                        <Link href="/garage/workshops">
                            View Workshops <ArrowRight className="w-4 h-4 ml-2" />
                        </Link>
                    </Button>
                </CardFooter>
            </Card>
        </div>
    </div>
  )
}
