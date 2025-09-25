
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
import { notFound, useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import React, { useEffect, useState } from 'react';
import type { Task, Vehicle, SavedRoute } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth.tsx';
import { db } from '@/lib/firebase';
import { doc, getDoc, updateDoc, collection, query, where, onSnapshot } from 'firebase/firestore';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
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

function EditTaskClient({ taskId }: { taskId: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const { user } = useAuth();
  const [task, setTask] = useState<Task | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [routes, setRoutes] = useState<SavedRoute[]>([]);
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
        isDone: false,
    },
  });

  useEffect(() => {
    if (!taskId) return;
    const docRef = doc(db, 'tasks', taskId);
    getDoc(docRef).then(docSnap => {
        if (docSnap.exists()) {
            const taskData = { id: docSnap.id, ...docSnap.data() } as Task;
            setTask(taskData);
            form.reset({
                ...taskData,
                date: taskData.date ? new Date(taskData.date) : undefined,
                vehicleId: taskData.vehicleId || 'none',
                rideId: taskData.rideId || 'none',
            });
        }
        setIsLoading(false);
    })
  }, [taskId, form]);
  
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

  if (isLoading) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin" /></div>;
  }

  if (!task) {
    notFound();
  }

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!task) return;
    setIsSubmitting(true);
    const taskRef = doc(db, 'tasks', task.id);
    const finalVehicleId = values.vehicleId === 'none' ? undefined : values.vehicleId;
    const finalRideId = values.rideId === 'none' ? undefined : values.rideId;

    try {
        await updateDoc(taskRef, {
            ...values,
            date: values.date?.toISOString(),
            vehicleId: finalVehicleId,
            rideId: finalRideId,
        });
        toast({
          title: "Task Updated",
          description: "The task item has been updated.",
        });
        router.push(`/garage/corner/tasks`);
    } catch (error) {
        console.error("Error updating task:", error);
        toast({ variant: 'destructive', title: 'Error', description: 'Could not update task.' });
    } finally {
        setIsSubmitting(false);
    }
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
                <h1 className="text-2xl font-bold">Edit Task Item</h1>
                <p className="text-muted-foreground">Editing "{task.title}"</p>
            </div>
        </div>
        <Card>
            <CardHeader>
                <CardTitle>Edit Details</CardTitle>
                <CardDescription>
                    Update the details for this task item.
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
                                <Select onValueChange={field.onChange} value={field.value}>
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
                                <Select onValueChange={field.onChange} value={field.value}>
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
                                <Select onValueChange={field.onChange} value={field.value}>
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
                    
                    <FormField
                        control={form.control}
                        name="isDone"
                        render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm space-x-4">
                                <Label htmlFor="isDone-switch">Is it done?</Label>
                                <FormControl>
                                    <Switch id="isDone-switch" checked={field.value} onCheckedChange={field.onChange}/>
                                </FormControl>
                            </FormItem>
                        )}
                    />
                    

                    <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                            Save Changes
                        </Button>
                    </div>
                </form>
                </Form>
            </CardContent>
        </Card>
    </div>
  )
}

export default function EditTaskPage({ params }: { params: { taskId: string } }) {
  const resolvedParams = React.use(params);
  const { taskId } = resolvedParams;
  return <EditTaskClient taskId={taskId} />;
}

    