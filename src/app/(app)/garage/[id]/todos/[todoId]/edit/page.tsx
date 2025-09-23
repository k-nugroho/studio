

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
import { ArrowLeft } from "lucide-react"
import { vehicles, todos } from '@/lib/data';
import { notFound, useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import React from 'react';

const formSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters long.'),
  notes: z.string().optional(),
  isUrgent: z.boolean(),
  isDone: z.boolean(),
});

function EditTodoClient({ vehicleId, todoId }: { vehicleId: string, todoId: string }) {
  const vehicle = vehicles.find(b => b.id === vehicleId);
  const todo = todos.find(t => t.id === todoId);
  
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: todo?.title,
      notes: todo?.notes,
      isUrgent: todo?.isUrgent,
      isDone: todo?.isDone,
    },
  });

  if (!vehicle || !todo) {
    notFound();
  }

  function onSubmit(values: z.infer<typeof formSchema>) {
    const todoIndex = todos.findIndex(t => t.id === todoId);
    if (todoIndex > -1) {
        todos[todoIndex] = {
            ...todos[todoIndex],
            ...values,
        };
    }

    toast({
      title: "Todo Updated",
      description: "The todo item has been updated.",
    });
    router.push(`/garage/${vehicleId}/todos`);
  }

  return (
    <div className="space-y-8">
        <div className="flex items-center gap-4">
             <Button variant="outline" size="icon" asChild>
                <Link href={`/garage/${vehicleId}/todos`}>
                    <ArrowLeft />
                </Link>
            </Button>
            <div>
                <h1 className="text-2xl font-bold">Edit Todo Item</h1>
                <p className="text-muted-foreground">For {vehicle.brand} {vehicle.model}</p>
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
                        <Button type="submit">Save Changes</Button>
                    </div>
                </form>
                </Form>
            </CardContent>
        </Card>
    </div>
  )
}

export default function EditTodoPage({ params }: { params: { id: string, todoId: string } }) {
  const resolvedParams = React.use(params);
  const { id: vehicleId, todoId } = resolvedParams;
  return <EditTodoClient vehicleId={vehicleId} todoId={todoId} />;
}
