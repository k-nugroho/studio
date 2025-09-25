
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Loader2, CalendarIcon } from "lucide-react"
import { useRouter, useSearchParams } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { Textarea } from '@/components/ui/textarea';
import React, { Suspense, useEffect, useState } from 'react';
import type { Vehicle, SavedRoute } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth.tsx';
import { db } from '@/lib/firebase';
import { collection, addDoc, query, where, onSnapshot } from 'firebase/firestore';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

const formSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters long.'),
  type: z.enum(['event', 'maintenance', 'personal', 'other']),
  notes: z.string().optional(),
  date: z.date().optional(),
  isDone: z.boolean(),
  vehicleId: z.string().optional(),
  rideId: z.string().optional(),
});

function AddTaskClient() {
  const router = useRouter();
  const { toast } = useToast();
  const { user, isLoading: isAuthLoading } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [routes, setRoutes] = useState<SavedRoute[]>([]);
  const searchParams = useSearchParams();
  const defaultVehicleId = searchParams.get('vehicleId') || 'none';

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      notes: '',
      type: 'personal',
      isDone: false,
      vehicleId: defaultVehicleId,
      rideId: 'none',
    },
  });
  
  useEffect(() => {
    if (!user) return;
    const qVehicles = query(collection(db, "vehicles"), where("ownerId", "==", user.uid));
    const unsubVehicles = onSnapshot(qVehicles, (snapshot) => {
        setVehicles(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Vehicle)));
    });

    const qRoutes = query(collection(db, "savedRoutes"), where("ownerId", "==", user.uid));
    const unsubRoutes = onSnapshot(qRoutes, (snapshot) => {
        setRoutes(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as SavedRoute)));
    });

    return () => {
        unsubVehicles();
        unsubRoutes();
    };
  }, [user]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user) return;
    setIsSubmitting(true);
    const finalVehicleId = values.vehicleId === 'none' ? undefined : values.vehicleId;
    const finalRideId = values.rideId === 'none' ? undefined : values.rideId;

    try {
        await addDoc(collection(db, 'tasks'), {
            ...values,
            date: values.date?.toISOString(),
            vehicleId: finalVehicleId,
            rideId: finalRideId,
            ownerId: user.uid
        });
        toast({
          title: "Task Added",
          description: "The new task item has been saved.",
        });
        router.push(`/garage/corner/tasks`);
    } catch (error) {
        console.error("Error adding task:", error);
        toast({ variant: 'destructive', title: 'Error', description: 'Could not add task.' });
    } finally {
        setIsSubmitting(false);
    }
  }

  if (isAuthLoading) {
      return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin" /></div>
  }

  return (
    <div className="space-y-8">
        <div className="flex items-center gap-4">
             <Button variant="outline" size="icon" asChild>
                <Link href={`/garage/corner/tasks`}>
                    <ArrowLeft />
                </Link>
            </Button>
            <div>
                <h1 className="text-2xl font-bold">Add Task Item</h1>
                <p className="text-muted-foreground">Create a new task for yourself or a vehicle.</p>
            </div>
        </div>
        <Card>
            <CardHeader>
                <CardTitle>New Task Details</CardTitle>
                <CardDescription>
                    Fill out the form below to add a new item to your task list.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                    <FormField
                        control={form.control}
                        name="title"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Title</FormLabel>
                            <FormControl>
                                <Input placeholder="e.g., Check brake pads" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                     <div className="grid md:grid-cols-2 gap-8">
                        <FormField
                            control={form.control}
                            name="type"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Type</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                    <SelectTrigger><SelectValue placeholder="Select task type" /></SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        <SelectItem value="personal">Personal</SelectItem>
                                        <SelectItem value="maintenance">Maintenance</SelectItem>
                                        <SelectItem value="event">Event</SelectItem>
                                        <SelectItem value="other">Other</SelectItem>
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="date"
                            render={({ field }) => (
                                <FormItem className="flex flex-col">
                                <FormLabel>Reminder Date (Optional)</FormLabel>
                                <Popover>
                                    <PopoverTrigger asChild>
                                    <FormControl>
                                        <Button
                                        variant={"outline"}
                                        className={cn("w-full pl-3 text-left font-normal",!field.value && "text-muted-foreground")}>
                                        {field.value ? (format(field.value, "PPP")) : (<span>Pick a date</span>)}
                                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                        </Button>
                                    </FormControl>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0" align="start">
                                    <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus/>
                                    </PopoverContent>
                                </Popover>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                    
                    <div className="grid md:grid-cols-2 gap-8">
                        <FormField
                            control={form.control}
                            name="vehicleId"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Assign to Vehicle (Optional)</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                    <SelectTrigger><SelectValue placeholder="Select a vehicle" /></SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        <SelectItem value="none">General (Unassigned)</SelectItem>
                                        {vehicles.map(v => (
                                            <SelectItem key={v.id} value={v.id}>{v.brand} {v.model}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name="rideId"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Link to Ride (Optional)</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                    <SelectTrigger><SelectValue placeholder="Select a ride" /></SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        <SelectItem value="none">None</SelectItem>
                                        {routes.map(r => (
                                            <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>

                     <FormField
                        control={form.control}
                        name="notes"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Notes (Optional)</FormLabel>
                            <FormControl>
                                <Textarea placeholder="Any additional details..." className="resize-none" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />

                    <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting && <Loader2 className="w-4 h-4 animate-spin mr-2"/>}
                            Save Task
                        </Button>
                    </div>
                </form>
                </Form>
            </CardContent>
        </Card>
    </div>
  )
}

export default function AddTaskPage() {
    return (
        <Suspense fallback={<div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin"/></div>}>
            <AddTaskClient />
        </Suspense>
    );
}

    