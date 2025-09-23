'use client';

import { notFound, useRouter } from 'next/navigation';
import { savedRoutes } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function EditPlanPage({ params }: { params: { id: string } }) {
  const routeId = params.id;
  const route = savedRoutes.find(r => r.id === routeId);
  const router = useRouter();

  if (!route) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={() => router.back()}>
          <ArrowLeft />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Edit Plan</h1>
          <p className="text-muted-foreground">{route.name}</p>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Edit Route</CardTitle>
          <CardDescription>
            Modify your saved route details below.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-48 bg-muted rounded-lg">
            <p className="text-muted-foreground">Edit form placeholder...</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
