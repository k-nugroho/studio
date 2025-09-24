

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
import { ArrowLeft, Loader2 } from "lucide-react"
import { notFound, useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import React, { useEffect, useState } from 'react';
import type { Todo, Vehicle } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth.tsx';
import { db } from '@/lib/firebase';
import { doc, getDoc, updateDoc, collection, query, where, onSnapshot } from 'firebase/firestore';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const formSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters long.'),
  notes: z.string().optional(),
  isUrgent: z.boolean(),
  isDone: z.boolean(),
  vehicleId: z.string().optional(),
});

function EditTodoClient({ todoId }: { todoId: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const { user } = useAuth();
  const [todo, setTodo] = useState<Todo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
        isUrgent: false,
        isDone: false,
    },
  });

  useEffect(() => {
    if (!todoId) return;
    const docRef = doc(db, 'todos', todoId);
    getDoc(docRef).then(docSnap => {
        if (docSnap.exists()) {
            const todoData = { id: docSnap.id, ...docSnap.data() } as Todo;
            setTodo(todoData);
            form.reset({
                ...todoData,
                vehicleId: todoData.vehicleId || 'none'
            });
        }
        setIsLoading(false);
    })
  }, [todoId, form]);
  
  useEffect(() => {
    if (!user) return;
    const qVehicles = query(collection(db, "vehicles"), where("ownerId", "==", user.uid));
    const unsubVehicles = onSnapshot(qVehicles, (snapshot) => {
        setVehicles(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Vehicle)));
    });
    return () => unsubVehicles();
  }, [user]);

  if (isLoading) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin" /></div>;
  }

  if (!todo) {
    notFound();
  }

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!todo) return;
    setIsSubmitting(true);
    const todoRef = doc(db, 'todos', todo.id);
    const finalVehicleId = values.vehicleId === 'none' ? undefined : values.vehicleId;

    try {
        await updateDoc(todoRef, {
            ...values,
            vehicleId: finalVehicleId,
        });
        toast({
          title: "Todo Updated",
          description: "The todo item has been updated.",
        });
        router.push(`/garage/corner/todos`);
    } catch (error) {
        console.error("Error updating todo:", error);
        toast({ variant: 'destructive', title: 'Error', description: 'Could not update todo.' });
    } finally {
        setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
        <div className="flex items-center gap-4">
             <Button variant="outline" size="icon" asChild>
                <Link href={`/garage/corner/todos`}>
                    <ArrowLeft />
                </Link>
            </Button>
            <div>
                <h1 className="text-2xl font-bold">Edit Todo Item</h1>
                <p className="text-muted-foreground">Editing "{todo.title}"</p>
            </div>
        </div>
        <Card>
            <CardHeader>
                <CardTitle>Edit Details</CardTitle>
                <CardDescription>
                    Update the details for this todo item.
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
                     <FormField
                        control={form.control}
                        name="vehicleId"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Assign to Vehicle (Optional)</FormLabel>
                             <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a vehicle" />
                                </SelectTrigger>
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
                        name="notes"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Notes (Optional)</FormLabel>
                            <FormControl>
                                <Textarea
                                placeholder="Any additional details..."
                                className="resize-none"
                                {...field}
                                />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                    
                    <div className="flex items-center gap-8">
                        <FormField
                            control={form.control}
                            name="isUrgent"
                            render={({ field }) => (
                                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm space-x-4">
                                    <Label htmlFor="isUrgent-switch">Is this urgent?</Label>
                                    <FormControl>
                                        <Switch
                                            id="isUrgent-switch"
                                            checked={field.value}
                                            onCheckedChange={field.onChange}
                                        />
                                    </FormControl>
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
                                        <Switch
                                            id="isDone-switch"
                                            checked={field.value}
                                            onCheckedChange={field.onChange}
                                        />
                                    </FormControl>
                                </FormItem>
                            )}
                        />
                    </div>
                    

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

export default function EditTodoPage({ params }: { params: { todoId: string } }) {
  const resolvedParams = React.use(params);
  const { todoId } = resolvedParams;
  return <EditTodoClient todoId={todoId} />;
}
