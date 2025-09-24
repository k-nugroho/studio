
'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowRight, Bike, Settings, HardHat } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { useState, useEffect } from "react"
import type { User } from "@/lib/types"

import { vehicles, customizations, workshops, users } from "@/lib/data"
import { placeholderImages } from "@/lib/placeholder-images"

export default function GarageDashboardPage() {
    const [currentUser, setCurrentUser] = useState<User | null>(null);

    useEffect(() => {
        const userJson = localStorage.getItem('currentUser');
        if (userJson) {
            setCurrentUser(JSON.parse(userJson));
        } else {
            setCurrentUser(users[0]);
        }
    }, []);

    if (!currentUser) {
        return <div>Loading...</div>;
    }

    const userVehicles = vehicles.filter(v => v.ownerId === currentUser.uid);
    const vehicleCount = userVehicles.length;

    const customizationCount = customizations.filter(c => {
        const vehicle = vehicles.find(v => v.id === c.vehicleId);
        return !c.vehicleId || vehicle?.ownerId === currentUser.uid;
    }).length;

    const workshopCount = workshops.length; // Assuming workshops are global

    const firstVehicleImage = userVehicles.length > 0 ? userVehicles[0].photoURL : placeholderImages.find(p => p.id === 'vehicle-1-photo')?.imageUrl;
    const firstCustomizationImage = customizations.length > 0 ? customizations[0].photoURL : placeholderImages.find(p => p.id === 'customization-1-photo')?.imageUrl;
    const firstWorkshopImage = workshops.length > 0 ? workshops[0].photoURL : placeholderImages.find(p => p.id === 'workshop-1-photo')?.imageUrl;

    const firstVehicleImageHint = placeholderImages.find(p => p.imageUrl === firstVehicleImage)?.imageHint || 'motorcycle custom';
    const firstCustomizationImageHint = placeholderImages.find(p => p.imageUrl === firstCustomizationImage)?.imageHint || 'motorcycle part';
    const firstWorkshopImageHint = placeholderImages.find(p => p.imageUrl === firstWorkshopImage)?.imageHint || 'garage tools';

  return (
    <div className="space-y-8">
        <div className="hidden md:block">
            <h1 className="text-3xl font-bold">Garage Dashboard</h1>
            <p className="text-muted-foreground">
            An overview of all your vehicles, parts, and favorite workshops.
            </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="flex flex-col">
                <CardHeader>
                    <div className="flex items-center gap-3">
                        <Bike className="w-6 h-6 text-primary" />
                        <CardTitle>My Vehicles</CardTitle>
                    </div>
                    <CardDescription>You have {vehicleCount} vehicles in your garage.</CardDescription>
                </CardHeader>
                <CardContent className="flex-grow">
                     <div className="relative aspect-video rounded-lg overflow-hidden bg-muted">
                        {firstVehicleImage && <Image src={firstVehicleImage} alt="Featured Vehicle" fill className="object-cover" data-ai-hint={firstVehicleImageHint} />}
                    </div>
                </CardContent>
                <CardFooter>
                    <Button asChild className="w-full">
                        <Link href="/garage/vehicles">
                            Manage Vehicles <ArrowRight className="w-4 h-4 ml-2" />
                        </Link>
                    </Button>
                </CardFooter>
            </Card>
             <Card className="flex flex-col">
                <CardHeader>
                    <div className="flex items-center gap-3">
                        <Settings className="w-6 h-6 text-primary" />
                        <CardTitle>Customizations</CardTitle>
                    </div>
                    <CardDescription>You own {customizationCount} parts in your inventory.</CardDescription>
                </CardHeader>
                <CardContent className="flex-grow">
                     <div className="relative aspect-video rounded-lg overflow-hidden bg-muted">
                        {firstCustomizationImage && <Image src={firstCustomizationImage} alt="Featured Part" fill className="object-cover" data-ai-hint={firstCustomizationImageHint} />}
                    </div>
                </CardContent>
                <CardFooter>
                    <Button asChild className="w-full">
                        <Link href="/garage/customizations">
                            Manage Inventory <ArrowRight className="w-4 h-4 ml-2" />
                        </Link>
                    </Button>
                </CardFooter>
            </Card>
             <Card className="flex flex-col">
                <CardHeader>
                    <div className="flex items-center gap-3">
                        <HardHat className="w-6 h-6 text-primary" />
                        <CardTitle>Workshops</CardTitle>
                    </div>
                    <CardDescription>You have {workshopCount} favorite workshops saved.</CardDescription>
                </CardHeader>
                <CardContent className="flex-grow">
                    <div className="relative aspect-video rounded-lg overflow-hidden bg-muted">
                        {firstWorkshopImage && <Image src={firstWorkshopImage} alt="Featured Workshop" fill className="object-cover" data-ai-hint={firstWorkshopImageHint} />}
                    </div>
                </CardContent>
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
