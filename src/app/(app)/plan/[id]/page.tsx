

'use client';

import { notFound, useRouter } from 'next/navigation';
import { savedRoutes, vehicles } from '@/lib/data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Bot, User, Clock, Milestone, Pencil, MapPin, Share, Bike as VehicleIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import MapView from '@/components/plan/map-view';
import type { SavedRoute } from '@/lib/types';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import React, { useState } from 'react';

function PlanDetailClient({ route: initialRoute }: { route: SavedRoute }) {
  const router = useRouter();
  const { toast } = useToast();
  const [route, setRoute] = useState(initialRoute);

  const waypoints = route.mapPoints ? route.mapPoints.split(',').map(p => p.trim()) : [];

  const generateGoogleMapsUrl = (waypoints: string[]) => {
    if (waypoints.length < 2) return '#';

    const origin = encodeURIComponent(waypoints[0]);
    const destination = encodeURIComponent(waypoints[waypoints.length - 1]);
    
    const intermediateWaypoints = waypoints
        .slice(1, -1)
        .map(wp => encodeURIComponent(wp))
        .join('|');

    let url = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}&travelmode=two_wheeler`;

    if (intermediateWaypoints) {
        url += `&waypoints=${intermediateWaypoints}`;
    }

    return url;
  }

  const handleVehicleSelection = (selectedVehicleId: string) => {
    const routeIndex = savedRoutes.findIndex(r => r.id === route.id);
    if (routeIndex !== -1) {
      savedRoutes[routeIndex].vehicleId = selectedVehicleId;
      setRoute({ ...route, vehicleId: selectedVehicleId });

      const selectedVehicle = vehicles.find(b => b.id === selectedVehicleId);
      toast({
        title: "Vehicle Assigned",
        description: `This route has been assigned to your ${selectedVehicle?.brand} ${selectedVehicle?.model}.`,
      });
    }
  };

  const googleMapsUrl = generateGoogleMapsUrl(waypoints);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => router.back()}>
            <ArrowLeft />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">{route.name}</h1>
            <div className="flex items-center gap-2 mt-1">
                <Badge variant={route.createdBy === 'ai' ? 'default' : 'secondary'} className="text-xs">
                    {route.createdBy === 'ai' ? <Bot className="w-3 h-3 mr-1" /> : <User className="w-3 h-3 mr-1" />}
                    {route.createdBy === 'ai' ? 'AI-Generated' : 'User-Created'}
                </Badge>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
            <Button asChild variant="outline" className="flex-1">
              <a href={googleMapsUrl} target="_blank" rel="noopener noreferrer">
                <Share className="w-4 h-4 mr-2" />
                Share
              </a>
            </Button>
          <Button asChild variant="outline" className="flex-1">
            <Link href={`/plan/${route.id}/edit`}>
              <Pencil className="w-4 h-4 mr-2" />
              Edit
            </Link>
          </Button>
          <Button asChild className="flex-1">
            <Link href={`/ride?routeId=${route.id}`}>
              Start Ride
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
            <Card>
                <CardHeader>
                <CardTitle>Route Details</CardTitle>
                <CardDescription>{route.description}</CardDescription>
                </CardHeader>
                <CardContent>
                <div className="relative h-64 sm:h-96 rounded-lg overflow-hidden mb-6">
                    <MapView waypoints={waypoints} />
                </div>
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-center">
                    <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-lg flex items-center justify-center gap-2">
                            <Milestone className="w-5 h-5 text-primary" /> Distance
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold">{route.distanceKm} km</p>
                    </CardContent>
                    </Card>
                    <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-lg flex items-center justify-center gap-2">
                            <Clock className="w-5 h-5 text-primary" /> Est. Time
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold">{route.estimatedTimeMin} min</p>
                    </CardContent>
                    </Card>
                </div>
                </CardContent>
            </Card>
        </div>
        <div className="lg:col-span-1 space-y-8">
             <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                       <MapPin className="w-5 h-5 text-primary" /> Waypoints
                    </CardTitle>
                    <CardDescription>{waypoints.length} points of interest along the route.</CardDescription>
                </CardHeader>
                <CardContent>
                   <div className="space-y-4">
                        {waypoints.map((point, index) => (
                            <div key={index} className="flex items-center gap-3">
                                <div className="flex-shrink-0 bg-primary/20 text-primary h-8 w-8 rounded-full flex items-center justify-center font-bold text-sm">
                                    {index + 1}
                                </div>
                                <p className="font-medium text-sm">{point}</p>
                            </div>
                        ))}
                   </div>
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <VehicleIcon className="w-5 h-5 text-primary" /> Assign to Vehicle
                    </CardTitle>
                    <CardDescription>Select which vehicle you'll use for this route.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Select onValueChange={handleVehicleSelection} value={route.vehicleId}>
                        <SelectTrigger>
                            <SelectValue placeholder="Select a vehicle..." />
                        </SelectTrigger>
                        <SelectContent>
                            {vehicles.map(vehicle => (
                                <SelectItem key={vehicle.id} value={vehicle.id}>
                                    {vehicle.brand} {vehicle.model} ({vehicle.year})
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}


export default function PlanDetailPage({ params }: { params: { id: string } }) {
  const resolvedParams = React.use(params);
  const route = savedRoutes.find(r => r.id === resolvedParams.id);

  if (!route) {
    notFound();
  }

  return <PlanDetailClient route={route} />;
}
