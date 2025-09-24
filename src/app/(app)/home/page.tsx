
'use client';

import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
  CardFooter,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Bell,
  Play,
  Map,
  Bot,
  Route,
  ChevronRight,
  Sun,
  Wrench,
  BookOpen,
  CircleAlert,
  Users,
  Loader2,
} from 'lucide-react';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import FormattedDate from '@/components/FormattedDate';
import type { User, Vehicle, AdventurePost, Maintenance, Todo } from '@/lib/types';
import { placeholderImages } from '@/lib/placeholder-images';
import { useAuth } from '@/hooks/use-auth.tsx';
import { collection, query, where, onSnapshot, orderBy, limit } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export default function HomePage() {
  const { user: currentUser, isLoading: isAuthLoading } = useAuth();
  const [greeting, setGreeting] = useState('Welcome back');
  
  const [primaryVehicle, setPrimaryVehicle] = useState<Vehicle | null>(null);
  const [upcomingMaintenance, setUpcomingMaintenance] = useState<Maintenance | undefined>(undefined);
  const [urgentTodosCount, setUrgentTodosCount] = useState(0);
  const [lastRide, setLastRide] = useState<AdventurePost | null>(null);
  
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good morning');
    else if (hour < 18) setGreeting('Good afternoon');
    else setGreeting('Good evening');
  }, []);

  useEffect(() => {
    if (isAuthLoading) return;
    if (!currentUser) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    const qVehicles = query(collection(db, "vehicles"), where("ownerId", "==", currentUser.uid), limit(1));
    const unsubVehicles = onSnapshot(qVehicles, (snapshot) => {
      if (!snapshot.empty) {
        const vehicle = { id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as Vehicle;
        setPrimaryVehicle(vehicle);

        // Fetch all maintenance items and filter/sort on the client
        const qMaint = query(collection(db, "maintenanceItems"), where("vehicleId", "==", vehicle.id));
        const unsubMaint = onSnapshot(qMaint, (maintSnap) => {
          const allMaintItems = maintSnap.docs.map(doc => doc.data() as Maintenance);
          const upcoming = allMaintItems
            .filter(item => item.status !== 'Done')
            .sort((a, b) => new Date(a.plannedDate).getTime() - new Date(b.plannedDate).getTime());
          
          setUpcomingMaintenance(upcoming[0]);
        });

        const qTodos = query(collection(db, "todos"), where("vehicleId", "==", vehicle.id), where("isUrgent", "==", true), where("isDone", "==", false));
        const unsubTodos = onSnapshot(qTodos, (todoSnap) => {
          setUrgentTodosCount(todoSnap.size);
        });

        return () => {
          unsubMaint();
          unsubTodos();
        };
      } else {
        setPrimaryVehicle(null);
      }
    });

    const qRides = query(collection(db, "adventurePosts"), where("author.uid", "==", currentUser.uid), limit(1));
    const unsubRides = onSnapshot(qRides, (rideSnap) => {
      setLastRide(rideSnap.empty ? null : { id: rideSnap.docs[0].id, ...rideSnap.docs[0].data() } as AdventurePost);
    });
    
    const timer = setTimeout(() => setIsLoading(false), 500);

    return () => {
      unsubVehicles();
      unsubRides();
      clearTimeout(timer);
    };

  }, [currentUser, isAuthLoading]);


  if (isLoading || isAuthLoading) {
    return (
      <div className="flex justify-center items-center h-full">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!currentUser || !primaryVehicle) {
    return (
       <div className="space-y-8">
         <div>
            <h1 className="text-3xl font-bold">
            {greeting}, {currentUser?.name.split(' ')[0]}!
            </h1>
            <p className="text-muted-foreground">
            You don't have any vehicles yet. Add one to get started.
            </p>
        </div>
        <Card>
            <CardHeader>
                <CardTitle>Welcome to Your Garage</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground mb-4">Add your first vehicle to track maintenance, customizations, and more.</p>
                <Button asChild>
                    <Link href="/garage/vehicles">Go to Garage</Link>
                </Button>
            </CardContent>
        </Card>
       </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">
          {greeting}, {currentUser.name.split(' ')[0]}!
        </h1>
        <p className="text-muted-foreground">
          Here's what's happening with your vehicles and community.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Vehicle Health: {primaryVehicle.brand} {primaryVehicle.model}</CardTitle>
            <CardDescription>
                A quick look at your primary vehicle's status.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6 grid-cols-1 sm:grid-cols-2">
            <Link href={`/garage/${primaryVehicle.id}/todos`}>
                <div className={`p-4 rounded-lg h-full flex flex-col justify-between ${urgentTodosCount > 0 ? 'bg-destructive/10' : 'bg-green-500/10'}`}>
                    <div>
                        <div className="flex items-center justify-between">
                            <h3 className="font-semibold flex items-center gap-2"><CircleAlert className="w-5 h-5"/>Urgent Todos</h3>
                             <ChevronRight className="w-4 h-4 text-muted-foreground" />
                        </div>
                        <p className={`text-3xl font-bold ${urgentTodosCount > 0 ? 'text-destructive' : 'text-green-500'}`}>{urgentTodosCount}</p>
                    </div>
                    <p className="text-xs text-muted-foreground">{urgentTodosCount > 0 ? "Action required" : "All clear!"}</p>
                </div>
            </Link>
            <Link href={`/garage/${primaryVehicle.id}/maintenance`}>
                <div className="p-4 rounded-lg h-full flex flex-col justify-between bg-amber-500/10">
                     <div>
                        <div className="flex items-center justify-between">
                            <h3 className="font-semibold flex items-center gap-2"><Bell className="w-5 h-5"/>Next Service</h3>
                             <ChevronRight className="w-4 h-4 text-muted-foreground" />
                        </div>
                        {upcomingMaintenance ? (
                            <>
                                <p className="text-xl font-bold">{upcomingMaintenance.type}</p>
                                <p className="text-xs text-muted-foreground">
                                    Due on <FormattedDate dateString={upcomingMaintenance.plannedDate} format="d MMM yyyy" />
                                </p>
                            </>
                        ) : (
                            <p className="text-xl font-bold">No upcoming service</p>
                        )}
                    </div>
                    {!upcomingMaintenance && <p className="text-xs text-muted-foreground">Your vehicle is up to date!</p>}
                </div>
            </Link>
          </CardContent>
           <CardFooter>
                <Button asChild variant="outline">
                    <Link href={`/garage/${primaryVehicle.id}`}>
                        <Wrench className="w-4 h-4 mr-2" />
                        Manage {primaryVehicle.model}
                    </Link>
                </Button>
           </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Weather</CardTitle>
            <CardDescription>Current conditions in your area.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center text-center">
            <Sun className="w-16 h-16 text-yellow-500 mb-2" />
            <p className="text-4xl font-bold">28°C</p>
            <p className="text-muted-foreground">Clear Skies</p>
            <p className="text-xs text-muted-foreground mt-2">Perfect day for a ride!</p>
          </CardContent>
        </Card>
      </div>

       <div className="grid gap-6 md:grid-cols-3">
         <Card className="md:col-span-1">
            <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
                <Button asChild variant="outline" className="flex flex-col h-24 text-center">
                    <Link href="/ride">
                        <Play className="w-6 h-6 mb-1 text-primary" />
                        <span>Start Ride</span>
                    </Link>
                </Button>
                <Button asChild variant="outline" className="flex flex-col h-24 text-center">
                    <Link href="/plan">
                        <Map className="w-6 h-6 mb-1" />
                        <span>Plan Route</span>
                    </Link>
                </Button>
                <Button asChild variant="outline" className="flex flex-col h-24 text-center col-span-2 bg-accent/50">
                    <Link href="/plan/ai">
                        <Bot className="w-6 h-6 mb-1" />
                        <span>AI Route Suggestion</span>
                    </Link>
                </Button>
            </CardContent>
        </Card>
        <Card className="md:col-span-2">
            <CardHeader>
                <CardTitle>For You</CardTitle>
                 <CardDescription>Your recent activity and suggestions.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {lastRide ? (
                    <Link href={`/logbook/${lastRide.adventureLogId}`}>
                        <Card className="h-full hover:bg-muted/50">
                            <CardHeader>
                                <CardTitle className="text-lg flex items-center gap-2"><Route className="w-5 h-5"/>Last Ride</CardTitle>
                            </CardHeader>
                            <CardContent>
                                {lastRide.routeStats ? (
                                    <>
                                        <div className="font-bold text-2xl">{lastRide.routeStats.distanceKm} km</div>
                                        <p className="text-xs text-muted-foreground truncate">{lastRide.caption}</p>
                                    </>
                                ) : (
                                    <p className="text-sm text-muted-foreground truncate">{lastRide.caption}</p>
                                )}
                            </CardContent>
                        </Card>
                    </Link>
                ) : (
                    <Card className="h-full bg-muted/50">
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2"><Route className="w-5 h-5"/>Last Ride</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-muted-foreground">No rides logged yet.</p>
                        </CardContent>
                    </Card>
                )}
                <Link href="/logbook">
                <Card className="h-full hover:bg-muted/50">
                     <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2"><BookOpen className="w-5 h-5"/>Log Adventure</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground">Finished a ride? Document your journey and share it.</p>
                    </CardContent>
                </Card>
                </Link>
            </CardContent>
        </Card>
       </div>
    </div>
  );
}
