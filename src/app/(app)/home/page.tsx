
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
} from 'lucide-react';
import {
  vehicles,
  maintenanceItems,
  todos,
  adventurePosts,
  users,
} from '@/lib/data';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import { format } from 'date-fns';
import { useState, useEffect } from 'react';
import FormattedDate from '@/components/FormattedDate';

export default function HomePage() {
  const [greeting, setGreeting] = useState('Welcome back');
  
  const primaryVehicle = vehicles[0];
  const upcomingMaintenance = maintenanceItems
    .filter((item) => item.vehicleId === primaryVehicle.id && item.status !== 'Done')
    .sort((a, b) => new Date(a.plannedDate).getTime() - new Date(b.plannedDate).getTime())[0];
  
  const urgentTodosCount = todos.filter(
    (t) => t.vehicleId === primaryVehicle.id && t.isUrgent && !t.isDone
  ).length;

  const lastRide = adventurePosts[0];
  const latestCommunityPost = adventurePosts[1];

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) {
      setGreeting('Good morning');
    } else if (hour < 18) {
      setGreeting('Good afternoon');
    } else {
      setGreeting('Good evening');
    }
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">
          {greeting}, {users[0].name.split(' ')[0]}!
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
                    <Link href="/plan">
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
                <div className="flex flex-col sm:flex-row items-start gap-4">
                    <div className="flex items-center gap-4 w-full">
                        <Avatar>
                            <AvatarImage src={latestCommunityPost.author.photoURL} data-ai-hint="profile person" />
                            <AvatarFallback>{latestCommunityPost.author.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                            <div className="flex items-center gap-2">
                                <p className="font-semibold">{latestCommunityPost.author.name}</p>
                            </div>
                            <p className="text-sm mt-1">{latestCommunityPost.caption}</p>
                             <p className="text-xs text-muted-foreground sm:hidden mt-2"><FormattedDate dateString={latestCommunityPost.createdAt} format="PP" /></p>
                        </div>
                    </div>
                    <div className="flex items-start justify-between w-full sm:w-auto">
                        <p className="text-xs text-muted-foreground hidden sm:block"><FormattedDate dateString={latestCommunityPost.createdAt} format="PP" /></p>
                        <div className="relative w-24 h-24 rounded-lg overflow-hidden flex-shrink-0 ml-auto sm:ml-4">
                            <Image src={latestCommunityPost.mediaURL} alt={latestCommunityPost.caption} fill className="object-cover" data-ai-hint="coastal road" />
                        </div>
                    </div>
                </div>
            </CardContent>
       </Card>
    </div>
  );
}
