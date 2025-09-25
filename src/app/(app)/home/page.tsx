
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
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import FormattedDate from '@/components/FormattedDate';
import type { User, Ride, AdventurePost, Maintenance, SavedRoute } from '@/lib/types';
import { placeholderImages } from '@/lib/placeholder-images';
import { useAuth } from '@/hooks/use-auth.tsx';
import { collection, query, where, onSnapshot, orderBy, limit } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';

export default function HomePage() {
  const { user: currentUser, isLoading: isAuthLoading } = useAuth();
  const [greeting, setGreeting] = useState('Welcome back');
  
  const [primaryRide, setPrimaryRide] = useState<Ride | null>(null);
  const [upcomingMaintenance, setUpcomingMaintenance] = useState<Maintenance | null>(null);
  const [nextRide, setNextRide] = useState<SavedRoute | null>(null);
  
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

    // Fetch primary ride
    const qRides = query(collection(db, "rides"), where("ownerId", "==", currentUser.uid), limit(1));
    const unsubRides = onSnapshot(qRides, (snapshot) => {
      if (!snapshot.empty) {
        const ride = { id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as Ride;
        setPrimaryRide(ride);

        // Fetch maintenance items for this ride
        const qMaint = query(
            collection(db, "maintenanceItems"), 
            where("rideId", "==", ride.id)
        );
        const unsubMaint = onSnapshot(qMaint, (maintSnap) => {
            const allMaintItems = maintSnap.docs.map(doc => doc.data() as Maintenance);
            const activeMaint = allMaintItems
                .filter(m => m.status !== 'Done' && new Date(m.plannedDate) >= new Date())
                .sort((a,b) => new Date(a.plannedDate).getTime() - new Date(b.plannedDate).getTime());
            
            setUpcomingMaintenance(activeMaint.length > 0 ? activeMaint[0] : null);
        });

        return () => unsubMaint();
      } else {
        setPrimaryRide(null);
        setUpcomingMaintenance(null);
      }
    });
    
    // Fetch next planned ride
    const qSavedRoutes = query(
        collection(db, "savedRoutes"),
        where("plannedDate", ">=", new Date().toISOString()),
        orderBy("plannedDate", "asc"),
        limit(1)
    );
    const unsubSavedRoutes = onSnapshot(qSavedRoutes, (rideSnap) => {
      setNextRide(rideSnap.empty ? null : {id: rideSnap.docs[0].id, ...rideSnap.docs[0].data()} as SavedRoute);
    });
    
    const timer = setTimeout(() => setIsLoading(false), 300);

    return () => {
      unsubRides();
      unsubSavedRoutes();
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

  const UpcomingItem = () => {
      const item = upcomingMaintenance || nextRide;
      const isMaint = !!upcomingMaintenance;
      const date = isMaint ? upcomingMaintenance?.plannedDate : nextRide?.plannedDate;

      if (!item) {
          return (
              <div className="text-center text-muted-foreground p-4">
                  <p>Nothing on the horizon. Plan a ride or service!</p>
              </div>
          )
      }
      
      return (
        <div className="flex items-center gap-4">
            <Link href={isMaint ? `/garage/${primaryRide?.id}/maintenance` : `/plan/${nextRide?.id}`} className="flex-grow">
                <div className="flex items-center gap-4">
                    <div className="bg-primary/10 text-primary p-3 rounded-full">
                       {isMaint ? <Wrench className="w-6 h-6" /> : <Route className="w-6 h-6" />}
                    </div>
                    <div className="flex-grow">
                        <p className="font-semibold">{isMaint ? upcomingMaintenance?.type : nextRide?.name}</p>
                        <p className="text-sm text-muted-foreground">
                            <FormattedDate dateString={date} format="EEEE, d MMMM" />
                        </p>
                    </div>
                    <Badge variant={isMaint ? "secondary" : "default"}>{isMaint ? "Service" : "Ride"}</Badge>
                </div>
            </Link>
            {isMaint && (
                <Button variant="outline" size="sm">
                    <Check className="w-4 h-4 mr-2" />
                    Mark as Done
                </Button>
            )}
        </div>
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
            <div className="grid grid-cols-1 md:grid-cols-2">
                <div className="relative aspect-video md:aspect-square">
                    <Image 
                        src={primaryRide.photoURL} 
                        alt={primaryRide.name} 
                        fill 
                        className="object-cover" 
                        data-ai-hint={placeholderImages.find(p => p.imageUrl === primaryRide.photoURL)?.imageHint || 'motorcycle custom'}
                    />
                </div>
                <div className="p-6 flex flex-col justify-between">
                    <div>
                        <Badge variant="secondary">{primaryRide.year}</Badge>
                        <h2 className="text-2xl font-bold mt-1">{primaryRide.name}</h2>
                        <p className="text-muted-foreground">{primaryRide.brand} {primaryRide.model}</p>
                         <p className="text-sm font-semibold mt-4">{primaryRide.odometer.toLocaleString()} km</p>
                    </div>
                    <Button asChild className="w-full mt-4">
                        <Link href={`/garage/rides/${primaryRide.id}`}>
                            <Bike className="w-4 h-4 mr-2" /> View Details
                        </Link>
                    </Button>
                </div>
            </div>
        </Card>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="hover:bg-muted/50 transition-colors">
            <Link href="/plan">
                <CardContent className="p-6 flex flex-col items-center justify-center text-center gap-2 aspect-square">
                    <Map className="w-8 h-8 text-primary" />
                    <p className="font-semibold">Plan a Route</p>
                </CardContent>
            </Link>
          </Card>
           <Card className="hover:bg-muted/50 transition-colors">
            <Link href="/ride">
                <CardContent className="p-6 flex flex-col items-center justify-center text-center gap-2 aspect-square">
                    <Play className="w-8 h-8 text-primary" />
                    <p className="font-semibold">Start Ride</p>
                </CardContent>
            </Link>
          </Card>
           <Card className="hover:bg-muted/50 transition-colors">
            <Link href="/garage">
                <CardContent className="p-6 flex flex-col items-center justify-center text-center gap-2 aspect-square">
                    <Wrench className="w-8 h-8 text-primary" />
                    <p className="font-semibold">My Garage</p>
                </CardContent>
            </Link>
          </Card>
           <Card className="hover:bg-muted/50 transition-colors">
            <Link href="/social">
                <CardContent className="p-6 flex flex-col items-center justify-center text-center gap-2 aspect-square">
                    <Users className="w-8 h-8 text-primary" />
                    <p className="font-semibold">Community</p>
                </CardContent>
            </Link>
          </Card>
      </div>

       <Card>
            <CardHeader>
                <CardTitle>What's Next?</CardTitle>
                <CardDescription>Your upcoming plans at a glance.</CardDescription>
            </CardHeader>
            <CardContent>
                <UpcomingItem />
            </CardContent>
        </Card>
    </div>
  );
}
