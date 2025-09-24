

'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowRight, Bike, Settings, HardHat, Loader2 } from "lucide-react"
import Link from "next/link"
import { useState, useEffect } from "react"
import type { User } from "@/lib/types"

import { vehicles, customizations, workshops, users } from "@/lib/data"

export default function GarageDashboardPage() {
    const [currentUser, setCurrentUser] = useState<User | null>(null);

    useEffect(() => {
        const userJson = localStorage.getItem('currentUser');
        if (userJson) {
            setCurrentUser(JSON.parse(userJson));
        } else {
            // Fallback to the first user if none is in localStorage.
            setCurrentUser(users[0]); 
        }
    }, []);

    if (!currentUser) {
        return (
            <div className="flex justify-center items-center h-full">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }

    const userVehicles = vehicles.filter(v => v.ownerId === currentUser.uid);
    const vehicleCount = userVehicles.length;

    const customizationCount = customizations.filter(c => {
        const isOwned = userVehicles.some(v => v.id === c.vehicleId);
        return isOwned || !c.vehicleId;
    }).length;
    

    const workshopCount = workshops.length; // Assuming workshops are global

  return (
    <div className="space-y-8">
        <div>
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
                            <Settings className="w-8 h-8" />
                        </div>
                    </div>
                    <CardTitle>Customizations</CardTitle>
                    <CardDescription>
                        Keep track of your {customizationCount} owned parts, whether installed or in inventory.
                    </CardDescription>
                </CardHeader>
                <CardFooter>
                    <Button asChild className="w-full">
                        <Link href="/garage/customizations">
                            Manage Inventory <ArrowRight className="w-4 h-4 ml-2" />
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
