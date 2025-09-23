'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { notFound, useRouter } from 'next/navigation';
import { savedRoutes } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import type { SavedRoute } from '@/lib/types';

const formSchema = z.object({
  name: z.string().min(3, 'Plan name must be at least 3 characters.'),
  description: z.string().min(10, 'Description must be at least 10 characters.'),
  mapPoints: z.string().min(3, 'Please enter at least one waypoint.'),
});

export default function EditPlanPage({ params }: { params: { id: string } }) {
  const routeId = params.id;
  const route = savedRoutes.find(r => r.id === routeId);
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: route?.name,
      description: route?.description,
      mapPoints: route?.mapPoints,
    },
  });

  if (!route) {
    notFound();
  }

  function onSubmit(values: z.infer<typeof formSchema>) {
    const routeIndex = savedRoutes.findIndex(r => r.id === routeId);
    if (routeIndex !== -1) {
        // This is a mock update. In a real app, this would be a database call.
        const updatedRoute: SavedRoute = {
            ...savedRoutes[routeIndex],
            ...values,
            // Mock recalculation
            distanceKm: Math.floor(Math.random() * 50) + 100,
            estimatedTimeMin: Math.floor(Math.random() * 60) + 120,
        };
        savedRoutes[routeIndex] = updatedRoute;
    }

    toast({
        title: "Plan Updated",
        description: "Your route has been successfully saved.",
    });

    router.push(`/plan/${routeId}`);
    router.refresh(); // Refresh to show updated data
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
          <CardTitle>Edit Route Details</CardTitle>
          <CardDescription>
            Modify your saved route details below.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Plan Name</FormLabel>
                            <FormControl>
                                <Input placeholder="e.g., Weekend Mountain Loop" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Description</FormLabel>
                            <FormControl>
                                <Textarea placeholder="A short description of the route..." {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="mapPoints"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Waypoints</FormLabel>
                            <FormControl>
                                <Textarea placeholder="Enter waypoints separated by commas, e.g., Jakarta, Bogor, Puncak" {...field} />
                            </FormControl>
                             <p className="text-xs text-muted-foreground">
                                A comma-separated list of points for the map.
                            </p>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={() => router.back()}>
                        Cancel
                    </Button>
                    <Button type="submit">Save Changes</Button>
                </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
