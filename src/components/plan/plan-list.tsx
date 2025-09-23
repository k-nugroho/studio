
'use client';

import { savedRoutes } from "@/lib/data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play, Bot, User, Trash2, Pencil } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";

export default function PlanList() {

  return (
    <Card>
      <CardHeader>
        <CardTitle>Your Plan List</CardTitle>
        <CardDescription>
          Here are the plans you've created or saved from AI suggestions.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {savedRoutes.length > 0 ? (
          savedRoutes.map(route => (
            <Card key={route.id} className="p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div className="flex-grow">
                <div className="flex items-center gap-2 mb-1">
                    <Link href={`/plan/${route.id}`} className="hover:underline">
                      <h3 className="font-semibold">{route.name}</h3>
                    </Link>
                    <Badge variant={route.createdBy === 'ai' ? 'default' : 'secondary'} className="text-xs">
                        {route.createdBy === 'ai' ? <Bot className="w-3 h-3 mr-1" /> : <User className="w-3 h-3 mr-1" />}
                        {route.createdBy === 'ai' ? 'AI-Generated' : 'User-Created'}
                    </Badge>
                </div>
                <p className="text-sm text-muted-foreground mb-2">{route.description}</p>
                <div className="text-xs text-muted-foreground flex items-center gap-4">
                    <span>Distance: <strong>{route.distanceKm} km</strong></span>
                    <span>Est. Time: <strong>{route.estimatedTimeMin} min</strong></span>
                </div>
              </div>
              <div className="flex-shrink-0 flex gap-2">
                <Button size="sm" asChild>
                  <Link href={`/ride?routeId=${route.id}`}>
                    <Play className="w-4 h-4 mr-2" />
                    Start Ride
                  </Link>
                </Button>
                <Button asChild size="sm" variant="outline">
                  <Link href={`/plan/${route.id}/edit`}>
                    <Pencil className="w-4 h-4" />
                  </Link>
                </Button>
                <Button size="sm" variant="destructive">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </Card>
          ))
        ) : (
          <p className="text-muted-foreground text-center py-8">
            You don't have any saved plans yet.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
