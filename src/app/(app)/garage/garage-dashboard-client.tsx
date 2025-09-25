
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowRight, Bike, Package, HardHat, Loader2, Wrench, CircleAlert, CheckCircle2, MapPin } from "lucide-react"
import Link from "next/link"
import { collection, query, where, onSnapshot, orderBy, limit } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { useAuth } from "@/hooks/use-auth.tsx";
import { useState, useEffect } from "react";
import type { Ride, Maintenance, Task, Customization, Workshop, FavoriteSpot } from "@/lib/types";
import Image from "next/image"
import { Badge } from "@/components/ui/badge"
import FormattedDate from "@/components/FormattedDate"

function RideHealthCard({ ride, tasks, maintenance }: { ride: Ride, tasks: Task[], maintenance: Maintenance[] }) {
    const upcomingTasks = tasks.filter(t => t.rideId === ride.id && t.date && new Date(t.date) > new Date() && !t.isDone).length;
    const upcomingMaint = maintenance.filter(m => m.rideId === ride.id && m.status !== 'Done').length;
    const attentionItems = upcomingTasks + upcomingMaint;

    let healthStatus: "Excellent" | "Good" | "Needs Attention" = "Excellent";
    let healthColor = "text-green-600";
    if (attentionItems > 2) {
        healthStatus = "Needs Attention";
        healthColor = "text-destructive";
    } else if (attentionItems > 0) {
        healthStatus = "Good";
        healthColor = "text-amber-600";
    }

    return (
        <Card className="overflow-hidden">
            <Link href={`/garage/rides/${ride.id}`}>
                <div className="relative aspect-video">
                    <Image src={ride.photoURL} alt={ride.name} fill className="object-cover" />
                </div>
                <CardContent className="p-4">
                    <p className="font-semibold truncate">{ride.brand} {ride.model}</p>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>{ride.year}</span>
                        <span>{ride.odometer.toLocaleString()} km</span>
                    </div>
                     <div className={`mt-2 text-sm font-semibold flex items-center gap-1 ${healthColor}`}>
                        <CheckCircle2 className="w-4 h-4" /> {healthStatus}
                    </div>
                </CardContent>
            </Link>
        </Card>
    )
}

function UpcomingTask({ item, ride }: { item: Task | Maintenance, ride?: Ride }) {
    const isTask = 'title' in item;
    const link = isTask ? `/garage/corner/tasks/${item.id}/edit` : `/garage/rides/${item.rideId}/maintenance/${item.id}/edit`;
    const title = isTask ? (item as Task).title : (item as Maintenance).type;
    const date = isTask ? (item as Task).date : (item as Maintenance).plannedDate;

    return (
        <Link href={link} className="block p-3 rounded-md hover:bg-muted/50">
            <div className="flex items-start gap-3">
                 <div className="flex-shrink-0 pt-1">
                    {isTask ? <CircleAlert className="w-4 h-4 text-destructive" /> : <Wrench className="w-4 h-4 text-primary" />}
                 </div>
                 <div>
                    <p className="font-semibold text-sm leading-tight">{title}</p>
                    {ride && <p className="text-xs text-muted-foreground">{ride.name}</p>}
                    {date && <p className="text-xs text-muted-foreground"><FormattedDate dateString={date} format="MMM d, yyyy" /></p>}
                 </div>
            </div>
        </Link>
    )
}

function RecentLog({ item, ride }: { item: Customization | Maintenance, ride?: Ride }) {
    const isCustomization = 'purchasedAt' in item;
    const title = isCustomization ? `Added ${(item as Customization).name}` : `Completed ${(item as Maintenance).type}`;
    const date = isCustomization ? (item as Customization).purchasedAt : (item as Maintenance).completionDate;
    const link = isCustomization ? `/garage/corner/inventory/${item.id}/edit` : `/garage/rides/${item.rideId}/maintenance/${item.id}/edit`;

    return (
         <Link href={link} className="block p-3 rounded-md hover:bg-muted/50">
            <div className="flex items-start gap-3">
                <div className="flex-shrink-0 pt-1">
                    {isCustomization ? <Package className="w-4 h-4 text-primary" /> : <CheckCircle2 className="w-4 h-4 text-green-600" />}
                </div>
                <div>
                    <p className="font-semibold text-sm leading-tight">{title}</p>
                    {ride && <p className="text-xs text-muted-foreground">{ride.name}</p>}
                    {date && <p className="text-xs text-muted-foreground"><FormattedDate dateString={date} format="MMM d, yyyy" /></p>}
                 </div>
            </div>
        </Link>
    )
}


export default function GarageDashboardClient() {
    const { user: currentUser, isLoading: isAuthLoading } = useAuth();
    const [rides, setRides] = useState<Ride[]>([]);
    const [maintenance, setMaintenance] = useState<Maintenance[]>([]);
    const [tasks, setTasks] = useState<Task[]>([]);
    const [customizations, setCustomizations] = useState<Customization[]>([]);
    const [workshops, setWorkshops] = useState<Workshop[]>([]);
    const [spots, setSpots] = useState<FavoriteSpot[]>([]);

    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!currentUser) {
            if (!isAuthLoading) setIsLoading(false);
            return;
        }

        const unsubscribers = [
            onSnapshot(query(collection(db, "rides"), where("ownerId", "==", currentUser.uid)), snap => {
                setRides(snap.docs.map(d => ({id: d.id, ...d.data()}) as Ride));
            }),
            onSnapshot(query(collection(db, "maintenanceItems"), where("ownerId", "==", currentUser.uid)), snap => {
                setMaintenance(snap.docs.map(d => ({id: d.id, ...d.data()}) as Maintenance));
            }),
            onSnapshot(query(collection(db, "tasks"), where("ownerId", "==", currentUser.uid)), snap => {
                setTasks(snap.docs.map(d => ({id: d.id, ...d.data()}) as Task));
            }),
            onSnapshot(query(collection(db, "customizations"), where("ownerId", "==", currentUser.uid)), snap => {
                setCustomizations(snap.docs.map(d => ({id: d.id, ...d.data()}) as Customization));
            }),
            onSnapshot(query(collection(db, "workshops"), where("addedBy", "==", currentUser.uid)), snap => {
                setWorkshops(snap.docs.map(d => ({id: d.id, ...d.data()}) as Workshop));
            }),
            onSnapshot(query(collection(db, "favoriteSpots"), where("addedBy", "==", currentUser.uid)), snap => {
                setSpots(snap.docs.map(d => ({id: d.id, ...d.data()}) as FavoriteSpot));
            }),
        ];
        
        // This is a simple way to wait for the initial data load.
        // A more robust solution might use Promise.all with getDocs for initial load.
        const timer = setTimeout(() => setIsLoading(false), 500);

        return () => {
            unsubscribers.forEach(unsub => unsub());
            clearTimeout(timer);
        }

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

    const upcomingTasks = tasks.filter(t => t.date && new Date(t.date) > new Date() && !t.isDone);
    const upcomingMaintenance = maintenance.filter(m => m.status !== 'Done' && new Date(m.plannedDate) >= new Date()).sort((a,b) => new Date(a.plannedDate).getTime() - new Date(b.plannedDate).getTime());
    const combinedUpcoming = [...upcomingTasks.map(t => ({...t, itemDate: t.date})), ...upcomingMaintenance.map(m => ({...m, itemDate: m.plannedDate}))]
        .sort((a, b) => new Date(a.itemDate!).getTime() - new Date(b.itemDate!).getTime())
        .slice(0, 5);

    const completedMaintenance = maintenance.filter(m => m.status === 'Done' && m.completionDate).sort((a, b) => new Date(b.completionDate!).getTime() - new Date(a.completionDate!).getTime());
    const recentParts = customizations.sort((a,b) => new Date(b.purchasedAt).getTime() - new Date(a.purchasedAt).getTime());
    const recentLogs = [...completedMaintenance, ...recentParts].sort((a,b) => {
        const dateA = 'completionDate' in a ? new Date(a.completionDate!) : new Date(a.purchasedAt);
        const dateB = 'completionDate' in b ? new Date(b.completionDate!) : new Date(b.purchasedAt);
        return dateB.getTime() - dateA.getTime();
    }).slice(0, 5);
    
    const getRideForLog = (log: Customization | Maintenance) => rides.find(r => r.id === log.rideId);

  return (
    <div className="space-y-8">
        <div className="md:hidden">
            <h1 className="text-3xl font-bold">Garage Dashboard</h1>
            <p className="text-muted-foreground">
                An overview of all your rides, parts, and favorite workshops.
            </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="flex flex-col">
                <CardHeader className="flex-grow">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="flex-shrink-0 bg-primary/10 text-primary p-2 sm:p-3 rounded-full">
                            <Bike className="w-6 h-6 sm:w-8 sm:h-8" />
                        </div>
                    </div>
                    <CardTitle>My Rides</CardTitle>
                    <CardDescription>
                        Manage details for your {rides.length} ride(s).
                    </CardDescription>
                </CardHeader>
                <CardFooter>
                    <Button asChild className="w-full">
                        <Link href="/garage/rides">
                            Manage Rides <ArrowRight className="w-4 h-4 ml-2" />
                        </Link>
                    </Button>
                </CardFooter>
            </Card>
             <Card className="flex flex-col">
                <CardHeader className="flex-grow">
                     <div className="flex items-center gap-3 mb-4">
                        <div className="flex-shrink-0 bg-primary/10 text-primary p-2 sm:p-3 rounded-full">
                            <Package className="w-6 h-6 sm:w-8 sm:h-8" />
                        </div>
                    </div>
                    <CardTitle>Corner</CardTitle>
                    <CardDescription>
                        Manage your {customizations.length} owned parts and {tasks.length} tasks.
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
                        <div className="flex-shrink-0 bg-primary/10 text-primary p-2 sm:p-3 rounded-full">
                            <HardHat className="w-6 h-6 sm:w-8 sm:h-8" />
                        </div>
                    </div>
                    <CardTitle>Workshops</CardTitle>
                    <CardDescription>
                        Access your {workshops.length} saved workshops.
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
            <Card className="flex flex-col">
                <CardHeader className="flex-grow">
                     <div className="flex items-center gap-3 mb-4">
                        <div className="flex-shrink-0 bg-primary/10 text-primary p-2 sm:p-3 rounded-full">
                            <MapPin className="w-6 h-6 sm:w-8 sm:h-8" />
                        </div>
                    </div>
                    <CardTitle>Favorite Spots</CardTitle>
                    <CardDescription>
                        View your collection of {spots.length} saved spots.
                    </CardDescription>
                </CardHeader>
                <CardFooter>
                    <Button asChild className="w-full">
                        <Link href="/garage/spots">
                            View Spots <ArrowRight className="w-4 h-4 ml-2" />
                        </Link>
                    </Button>
                </CardFooter>
            </Card>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
            <Card>
                <CardHeader>
                    <CardTitle>Ride Fleet</CardTitle>
                    <CardDescription>At-a-glance summary of your rides' health.</CardDescription>
                </CardHeader>
                <CardContent>
                    {rides.length > 0 ? (
                        <div className="grid sm:grid-cols-2 gap-4">
                            {rides.map(v => <RideHealthCard key={v.id} ride={v} tasks={tasks} maintenance={maintenance} />)}
                        </div>
                    ) : (
                        <p className="text-sm text-muted-foreground text-center py-8">No rides in your garage yet.</p>
                    )}
                </CardContent>
            </Card>

             <div className="space-y-8">
                 <Card>
                    <CardHeader>
                        <CardTitle>What's Next?</CardTitle>
                        <CardDescription>Upcoming maintenance and reminders.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {combinedUpcoming.length > 0 ? (
                            <div className="divide-y divide-border -mx-6">
                                {combinedUpcoming.map(item => <UpcomingTask key={item.id} item={item as Task | Maintenance} ride={getRideForLog(item as Maintenance)} />)}
                            </div>
                        ) : (
                            <p className="text-sm text-muted-foreground text-center py-4">No upcoming tasks. You're all clear!</p>
                        )}
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle>Garage Log</CardTitle>
                        <CardDescription>Recently added parts and completed services.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {recentLogs.length > 0 ? (
                            <div className="divide-y divide-border -mx-6">
                                {recentLogs.map(item => <RecentLog key={item.id} item={item} ride={getRideForLog(item)} />)}
                            </div>
                        ) : (
                             <p className="text-sm text-muted-foreground text-center py-4">No recent activity to show.</p>
                        )}
                    </CardContent>
                </Card>
             </div>
        </div>
    </div>
  )
}
