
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
  Route,
  Wrench,
  Users,
  Loader2,
  Bike,
  Plus,
  ArrowRight,
  Check,
  BookOpen,
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import FormattedDate from '@/components/FormattedDate';
import type { User, Ride, AdventurePost, Maintenance, SavedRoute, Task } from '@/lib/types';
import { placeholderImages } from '@/lib/placeholder-images';
import { useAuth } from '@/hooks/use-auth.tsx';
import { collection, query, where, onSnapshot, orderBy, limit } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import CommunityFeed from '@/components/community/community-feed';

export default function HomePage() {
  const { user: currentUser, isLoading: isAuthLoading } = useAuth();
  const [greeting, setGreeting] = useState('Welcome back');
  
  const [primaryRide, setPrimaryRide] = useState<Ride | null>(null);
  const [upcomingMaintenance, setUpcomingMaintenance] = useState<Maintenance[]>([]);
  const [upcomingTasks, setUpcomingTasks] = useState<Task[]>([]);
  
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
    const now = new Date();

    // Fetch primary ride
    const qRides = query(collection(db, "rides"), where("ownerId", "==", currentUser.uid), limit(1));
    const unsubRides = onSnapshot(qRides, (snapshot) => {
      if (!snapshot.empty) {
        const ride = { id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as Ride;
        setPrimaryRide(ride);

        // Fetch maintenance items for this ride
        const qMaint = query(
            collection(db, "maintenanceItems"), 
            where("rideId", "==", ride.id),
            where("status", "!=", "Done")
        );
        const unsubMaint = onSnapshot(qMaint, (maintSnap) => {
            const allActiveMaint = maintSnap.docs.map(doc => doc.data() as Maintenance);
            const upcoming = allActiveMaint
                .filter(item => new Date(item.plannedDate) >= now)
                .sort((a,b) => new Date(a.plannedDate).getTime() - new Date(b.plannedDate).getTime());
            setUpcomingMaintenance(upcoming);
        });

        return () => unsubMaint();
      } else {
        setPrimaryRide(null);
        setUpcomingMaintenance([]);
      }
    });
    
    // Fetch upcoming tasks
    const qTasks = query(
        collection(db, "tasks"),
        where("ownerId", "==", currentUser.uid),
        where("isDone", "==", false)
    );
    const unsubTasks = onSnapshot(qTasks, (taskSnap) => {
        const allIncompleteTasks = taskSnap.docs.map(doc => doc.data() as Task);
        const upcoming = allIncompleteTasks
            .filter(task => task.date && new Date(task.date) >= now)
            .sort((a, b) => new Date(a.date!).getTime() - new Date(b.date!).getTime());
        setUpcomingTasks(upcoming);
    });
    
    const timer = setTimeout(() => setIsLoading(false), 300);

    return () => {
      unsubRides();
      unsubTasks();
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

  if (!currentUser) {
     return <p>Please log in to see your dashboard.</p>
  }

  const upcomingItems = [
      ...upcomingMaintenance.map(item => ({ type: 'maintenance' as const, date: item.plannedDate, data: item })),
      ...upcomingTasks.map(item => ({ type: 'task' as const, date: item.date, data: item }))
  ].sort((a, b) => new Date(a.date!).getTime() - new Date(b.date!).getTime()).slice(0, 3);


  const UpcomingItem = ({ item }: { item: typeof upcomingItems[0] }) => {
    const isMaint = item.type === 'maintenance';
    const data = item.data as Maintenance | Task;
    const title = isMaint ? (data as Maintenance).type : (data as Task).title;
    const link = isMaint ? `/garage/rides/${(data as Maintenance).rideId}/maintenance` : `/garage/corner/tasks`;

    return (
      <Link href={link}>
        <div className="flex items-center gap-4 hover:bg-muted/50 p-2 -m-2 rounded-lg">
            <div className="bg-primary/10 text-primary p-3 rounded-full">
                {isMaint ? <Wrench className="w-5 h-5" /> : <Bell className="w-5 h-5" />}
            </div>
            <div className="flex-grow">
                <p className="font-semibold">{title}</p>
                <p className="text-sm text-muted-foreground">
                    <FormattedDate dateString={item.date} format="EEEE, d MMMM" />
                </p>
            </div>
            <Badge variant={isMaint ? "secondary" : "default"}>{isMaint ? "Service" : "Task"}</Badge>
        </div>
      </Link>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">
          {greeting}, {currentUser.name.split(' ')[0]}!
        </h1>
        <p className="text-muted-foreground">
          Ready for the next adventure?
        </p>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          <Button variant="outline" asChild><Link href="/garage/corner/tasks/add"><Plus className="w-4 h-4"/>Task</Link></Button>
          <Button variant="outline" asChild><Link href="/garage/corner/inventory/add"><Plus className="w-4 h-4"/>Mod</Link></Button>
          <Button variant="outline" asChild><Link href="/spots/add"><Plus className="w-4 h-4"/>Spot</Link></Button>
          <Button variant="outline" asChild><Link href="/garage/rides/add"><Plus className="w-4 h-4"/>Ride</Link></Button>
      </div>

      {!primaryRide ? (
        <Card className="text-center p-8">
            <h3 className="text-xl font-semibold mb-2">Welcome to RouteRider!</h3>
            <p className="text-muted-foreground mb-4">Add your first ride to unlock all features and start your journey.</p>
            <Button asChild>
                <Link href="/garage/rides/add"><Plus className="w-4 h-4 mr-2" /> Add Ride</Link>
            </Button>
        </Card>
      ) : (
        <Card className="overflow-hidden">
            <div className="grid grid-cols-1 md:grid-cols-3">
                <div className="relative aspect-square md:aspect-auto">
                    <Image 
                        src={primaryRide.photoURL} 
                        alt={primaryRide.name} 
                        fill 
                        className="object-cover" 
                        data-ai-hint={placeholderImages.find(p => p.imageUrl === primaryRide.photoURL)?.imageHint || 'motorcycle custom'}
                    />
                </div>
                <div className="p-6 md:col-span-2 flex flex-col justify-between">
                    <div>
                        <Badge variant="secondary">{primaryRide.year}</Badge>
                        <h2 className="text-2xl font-bold mt-1">{primaryRide.name}</h2>
                        <p className="text-muted-foreground">{primaryRide.brand} {primaryRide.model}</p>
                         <p className="text-sm font-semibold mt-4">{primaryRide.odometer.toLocaleString()} km</p>
                    </div>
                     <div className="flex flex-col sm:flex-row gap-2 mt-4">
                        <Button asChild className="w-full sm:w-auto flex-1">
                            <Link href={`/story/${primaryRide.id}`}>
                                <BookOpen className="w-4 h-4 mr-2" /> View Ride Story
                            </Link>
                        </Button>
                        <Button asChild variant="secondary" className="w-full sm:w-auto flex-1">
                            <Link href={`/garage/rides/${primaryRide.id}`}>
                                <Wrench className="w-4 h-4 mr-2" /> Open Ride Details
                            </Link>
                        </Button>
                    </div>
                </div>
            </div>
        </Card>
      )}

       <Card>
            <CardHeader>
                <CardTitle>Upcoming & Reminders</CardTitle>
                <CardDescription>Your upcoming plans at a glance.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {upcomingItems.length > 0 ? (
                    upcomingItems.map((item, index) => <UpcomingItem key={index} item={item} />)
                ) : (
                    <div className="text-center text-muted-foreground p-4">
                        <p>Nothing on the horizon. Plan a ride or service!</p>
                    </div>
                )}
            </CardContent>
        </Card>

        <div className="space-y-4">
             <h2 className="text-2xl font-bold">Trending Feed</h2>
             <div className="border rounded-lg">
                <CommunityFeed />
             </div>
        </div>
    </div>
  );
}
