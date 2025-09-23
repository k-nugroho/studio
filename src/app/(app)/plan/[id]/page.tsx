'use client';

import { notFound, useRouter } from 'next/navigation';
import { savedRoutes } from '@/lib/data';
import type { SavedRoute } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Bot, User, Map, Clock, Milestone } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function PlanDetailPage({ params }: { params: { id: string } }) {
  const routeId = params.id;
  const route = savedRoutes.find(r => r.id === routeId);
  const router = useRouter();

  if (!route) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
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
        <Button>Start Ride</Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Route Details</CardTitle>
          <CardDescription>{route.description}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-96 bg-muted rounded-lg flex items-center justify-center mb-6">
            <p className="text-muted-foreground">Map showing: {route.mapPoints}</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 text-center">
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
             <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center justify-center gap-2">
                    <Map className="w-5 h-5 text-primary" /> Waypoints
                </CardTitle>
              </CardHeader>
              <CardContent>
                 <p className="text-sm text-muted-foreground">{route.mapPoints.split(',').length} waypoints</p>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
