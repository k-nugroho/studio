
'use client';

import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { notFound, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { ArrowLeft, CalendarIcon, Plus, Trash2, GripVertical, Bike as VehicleIcon, Loader2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import type { SavedRoute, Vehicle } from '@/lib/types';
import MapView from '@/components/plan/map-view';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { DragDropContext, Droppable, Draggable, type DropResult } from 'react-beautiful-dnd';
import { Wrapper } from "@googlemaps/react-wrapper";
import AutocompleteInput from '@/components/plan/autocomplete-input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth.tsx';
import { db } from '@/lib/firebase';
import { doc, getDoc, updateDoc, collection, query, where, onSnapshot } from 'firebase/firestore';

const formSchema = z.object({
  name: z.string().min(3, 'Plan name must be at least 3 characters.'),
  description: z.string().min(10, 'Description must be at least 10 characters.'),
  waypoints: z.array(z.object({ value: z.string().min(1, "Waypoint can't be empty.") })),
  plannedDate: z.date().optional(),
  hasReminder: z.boolean().optional(),
  vehicleId: z.string().optional(),
});

function EditPlanForm({ routeId }: { routeId: string}) {
  const [route, setRoute] = useState<SavedRoute | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const { toast } = useToast();
  const { user } = useAuth();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      waypoints: [{ value: '' }, {value: ''}],
      hasReminder: false,
    },
  });

  useEffect(() => {
    if (!routeId) return;
    setIsLoading(true);
    getDoc(doc(db, "savedRoutes", routeId)).then(docSnap => {
        if (docSnap.exists()) {
            const routeData = docSnap.data() as SavedRoute;
            setRoute(routeData);
            form.reset({
                name: routeData.name,
                description: routeData.description,
                waypoints: routeData.mapPoints.split(',').map(p => ({ value: p.trim() })),
                plannedDate: routeData.plannedDate ? new Date(routeData.plannedDate) : undefined,
                hasReminder: routeData.hasReminder || false,
                vehicleId: routeData.vehicleId,
            });
        }
        setIsLoading(false);
    })
  }, [routeId, form]);

  useEffect(() => {
      if (!user) return;
      const q = query(collection(db, "vehicles"), where("ownerId", "==", user.uid));
      const unsubscribe = onSnapshot(q, (snapshot) => {
          setVehicles(snapshot.docs.map(v => ({ id: v.id, ...v.data() } as Vehicle)));
      });
      return () => unsubscribe();
  }, [user]);

  const { fields, append, remove, move } = useFieldArray({
    control: form.control,
    name: "waypoints",
  });

  const watchedWaypoints = form.watch('waypoints');
  const validWaypoints = watchedWaypoints
    .map(w => w.value)
    .filter(Boolean);

  if (isLoading) {
      return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }
  
  if (!route) {
    notFound();
  }

  async function onSubmit(values: z.infer<typeof formSchema>) {
    const routeRef = doc(db, "savedRoutes", routeId);
    try {
        const mapPoints = values.waypoints.map(w => w.value).join(', ');
        await updateDoc(routeRef, {
            name: values.name,
            description: values.description,
            mapPoints: mapPoints,
            plannedDate: values.plannedDate?.toISOString(),
            hasReminder: values.hasReminder,
            vehicleId: values.vehicleId,
        });

        toast({
            title: "Plan Updated",
            description: "Your route has been successfully saved.",
        });

        router.push(`/plan/${routeId}`);
    } catch (error) {
        console.error("Error updating route: ", error);
        toast({ variant: "destructive", title: "Error", description: "Could not update the route."});
    }
  }

  const onDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    move(result.source.index, result.destination.index);
  };

  const getWaypointLabel = (index: number) => {
    if (index === 0) return 'Start';
    if (index === fields.length - 1) return 'End';
    return `Stop ${index}`;
  };

  const handleSelect = (index: number, address: string) => {
    form.setValue(`waypoints.${index}.value`, address);
  };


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
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <Card>
              <CardHeader>
                <CardTitle>Route Map</CardTitle>
                <CardDescription>A preview of your route.</CardDescription>
              </CardHeader>
              <CardContent>
                 <div className="relative h-96 w-full rounded-lg overflow-hidden">
                    <MapView waypoints={validWaypoints} />
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                <div className="space-y-8">
                    <Card>
                        <CardHeader>
                            <CardTitle>Route Details</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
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
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle>Scheduling</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <FormField
                                control={form.control}
                                name="plannedDate"
                                render={({ field }) => (
                                    <FormItem className="flex flex-col">
                                    <FormLabel>Planned Date</FormLabel>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                        <FormControl>
                                            <Button
                                            variant={"outline"}
                                            className={cn(
                                                "w-full pl-3 text-left font-normal",
                                                !field.value && "text-muted-foreground"
                                            )}
                                            >
                                            {field.value ? (
                                                format(field.value, "PPP")
                                            ) : (
                                                <span>Pick a date</span>
                                            )}
                                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                            </Button>
                                        </FormControl>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0" align="start">
                                        <Calendar
                                            mode="single"
                                            selected={field.value}
                                            onSelect={field.onChange}
                                            disabled={(date) =>
                                            date < new Date()
                                            }
                                            initialFocus
                                        />
                                        </PopoverContent>
                                    </Popover>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="hasReminder"
                                render={({ field }) => (
                                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                                        <div className="space-y-0.5">
                                            <FormLabel>Set Reminder</FormLabel>
                                            <FormDescription>
                                                Get a notification before the ride.
                                            </FormDescription>
                                        </div>
                                        <FormControl>
                                            <Switch
                                            checked={field.value}
                                            onCheckedChange={field.onChange}
                                            />
                                        </FormControl>
                                    </FormItem>
                                )}
                                />
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <VehicleIcon className="w-5 h-5 text-primary" /> Assign to Vehicle
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                             <FormField
                                control={form.control}
                                name="vehicleId"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Select which vehicle you'll use for this route.</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select a vehicle..." />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {vehicles.map(vehicle => (
                                                    <SelectItem key={vehicle.id} value={vehicle.id}>
                                                        {vehicle.brand} {vehicle.model} ({vehicle.year})
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </CardContent>
                    </Card>
                </div>
                <Card>
                    <CardHeader>
                        <CardTitle>Waypoints</CardTitle>
                        <CardDescription>Drag to re-order the points for your route.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <DragDropContext onDragEnd={onDragEnd}>
                            <Droppable droppableId="waypoints" isDropDisabled={false}>
                                {(provided) => (
                                <div {...provided.droppableProps} ref={provided.innerRef}>
                                    {fields.map((field, index) => (
                                    <Draggable key={field.id} draggableId={field.id} index={index}>
                                        {(provided) => (
                                        <div
                                            ref={provided.innerRef}
                                            {...provided.draggableProps}
                                            {...provided.dragHandleProps}
                                            className="mb-2"
                                        >
                                            <FormField
                                            control={form.control}
                                            name={`waypoints.${index}.value`}
                                            render={({ field }) => (
                                                <FormItem>
                                                <div className="flex items-center gap-2">
                                                    <GripVertical className="h-5 w-5 text-muted-foreground" />
                                                    <FormLabel className="w-16 pt-2 text-sm text-muted-foreground">{getWaypointLabel(index)}</FormLabel>
                                                    <FormControl>
                                                        <AutocompleteInput
                                                            defaultValue={field.value}
                                                            onSelect={(address) => handleSelect(index, address)}
                                                            />
                                                    </FormControl>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => remove(index)}
                                                        disabled={fields.length <= 2}
                                                    >
                                                        <Trash2 className="h-4 w-4 text-destructive" />
                                                    </Button>
                                                </div>
                                                <FormMessage className="pl-8" />
                                                </FormItem>
                                            )}
                                            />
                                        </div>
                                        )}
                                    </Draggable>
                                    ))}
                                    {provided.placeholder}
                                </div>
                                )}
                            </Droppable>
                        </DragDropContext>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => append({ value: "" })}
                        >
                            <Plus className="mr-2 h-4 w-4" />
                            Add Waypoint
                        </Button>
                    </CardContent>
                </Card>
            </div>
            
             <div className="flex justify-end gap-2 sticky bottom-0 bg-background py-4">
                <Button type="button" variant="outline" onClick={() => router.back()}>
                    Cancel
                </Button>
                <Button type="submit">Save Changes</Button>
            </div>
        </form>
      </Form>
    </div>
  );
}

function EditPlanPageWrapper({ routeId }: { routeId: string}) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  if (!apiKey) {
    return <div>API Key for Google Maps is missing.</div>;
  }

  return (
    <Wrapper apiKey={apiKey} libraries={["places"]}>
      <EditPlanForm routeId={routeId} />
    </Wrapper>
  );
}

export default function EditPlanClient({ routeId }: { routeId: string }) {
  return <EditPlanPageWrapper routeId={routeId} />;
}
