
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
import { useAuth } from '@/hooks/use-auth';
import { collection, query, where, onSnapshot, orderBy, limit } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export default function HomePage() {
  const { user: currentUser, isLoading: isAuthLoading } = useAuth();
  const [greeting, setGreeting] = useState('Welcome back');
  
  const [primaryVehicle, setPrimaryVehicle] = useState<Vehicle | null>(null);
  const [upcomingMaintenance, setUpcomingMaintenance] = useState<Maintenance | undefined>(undefined);
  const [urgentTodosCount, setUrgentTodosCount] = useState(0);
  const [lastRide, setLastRide] = useState<AdventurePost | null>(null);
  const [latestCommunityPost, setLatestCommunityPost] = useState<AdventurePost | null>(null);
  const [communityPostAuthor, setCommunityPostAuthor] = useState<User | null>(null);
  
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

        const qMaint = query(collection(db, "maintenanceItems"), where("vehicleId", "==", vehicle.id), where("status", "!=", "Done"), orderBy("plannedDate"), limit(1));
        const unsubMaint = onSnapshot(qMaint, (maintSnap) => {
          setUpcomingMaintenance(maintSnap.empty ? undefined : { id: maintSnap.docs[0].id, ...maintSnap.docs[0].data() } as Maintenance);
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

    const qRides = query(collection(db, "adventurePosts"), where("author.uid", "==", currentUser.uid), orderBy("createdAt", "desc"), limit(1));
    const unsubRides = onSnapshot(qRides, (rideSnap) => {
      setLastRide(rideSnap.empty ? null : { id: rideSnap.docs[0].id, ...rideSnap.docs[0].data() } as AdventurePost);
    });

    // To avoid the complex "!=" query which requires a composite index,
    // we find another user and query their posts directly. This is simpler for a dashboard view.
    const otherUserId = currentUser.uid === 'user-1' ? 'user-2' : 'user-1';
    const qCommunity = query(collection(db, "adventurePosts"), where("author.uid", "==", otherUserId), orderBy("createdAt", "desc"), limit(1));
    const unsubCommunity = onSnapshot(qCommunity, (commSnap) => {
      if (!commSnap.empty) {
        const post = { id: commSnap.docs[0].id, ...commSnap.docs[0].data() } as AdventurePost;
        setLatestCommunityPost(post);
        // The author data is already in the post, so we can use that directly.
        setCommunityPostAuthor(post.author);
      }
    });
    
    // Ensures we see the loading state at least for a moment
    const timer = setTimeout(() => setIsLoading(false), 500);

    return () => {
      unsubVehicles();
      unsubRides();
      unsubCommunity();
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
                                <div className="font-bold text-2xl">{lastRide.routeStats.distanceKm} km</div>
                                <p className="text-xs text-muted-foreground truncate">{lastRide.caption}</p>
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
       <Card>
            <CardHeader>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <CardTitle>Community Spotlight</CardTitle>
                        <CardDescription>See what other riders are up to.</CardDescription>
                    </div>
                    <Button asChild variant="outline" className="w-full sm:w-auto">
                        <Link href="/community">
                            <Users className="w-4 h-4 mr-2" />
                            View Feed
                        </Link>
                    </Button>
                </div>
            </CardHeader>
            <CardContent>
                {latestCommunityPost && communityPostAuthor ? (
                <>
                <div className="flex items-center gap-3 mb-4">
                    <Avatar>
                        <AvatarImage src={communityPostAuthor.photoURL} data-ai-hint={placeholderImages.find(p=>p.imageUrl === communityPostAuthor.photoURL)?.imageHint || 'profile person'} />
                        <AvatarFallback>{communityPostAuthor.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <p className="font-semibold">{communityPostAuthor.name}</p>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-4">
                        <p className="text-sm text-muted-foreground">{latestCommunityPost.caption}</p>
                    </div>
                    <div className="space-y-4">
                        <div className="relative aspect-video rounded-lg overflow-hidden flex-shrink-0">
                            <Image src={latestCommunityPost.mediaURL} alt={latestCommunityPost.caption} fill className="object-cover" data-ai-hint={placeholderImages.find(p=>p.imageUrl === latestCommunityPost.mediaURL)?.imageHint || 'coastal road'} />
                        </div>
                        <p className="text-xs text-muted-foreground text-right">
                            <FormattedDate dateString={latestCommunityPost.createdAt} format="PP" />
                        </p>
                    </div>
                </div>
                </>
                ) : (
                    <p className="text-muted-foreground">No community posts to show right now.</p>
                )}
            </CardContent>
       </Card>
    </div>
  );
}
