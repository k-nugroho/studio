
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, CalendarIcon, Copy } from "lucide-react"
import { vehicles, maintenanceItems, workshops } from '@/lib/data';
import { notFound, useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { Textarea } from '@/components/ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

const formSchema = z.object({
  type: z.enum(['Checking', 'Regular Oil changes', 'Fixing', 'Customization', 'Other']),
  status: z.enum(['Not Yet', 'Ongoing', 'Done']),
  plannedDate: z.date({ required_error: "A planned date is required." }),
  planNotes: z.string().optional(),
  workshopId: z.string().optional(),
  completionDate: z.date().optional(),
  experienceNotes: z.string().optional(),
});

export default function EditMaintenanceClient({ vehicleId, maintId }: { vehicleId: string, maintId: string }) {
  const vehicle = vehicles.find(b => b.id === vehicleId);
  const log = maintenanceItems.find(m => m.id === maintId);
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      type: log?.type,
      status: log?.status,
      plannedDate: log ? new Date(log.plannedDate) : new Date(),
      planNotes: log?.planNotes,
      workshopId: log?.workshopId,
      completionDate: log?.completionDate ? new Date(log.completionDate) : undefined,
      experienceNotes: log?.experienceNotes,
    },
  });

  if (!vehicle || !log) {
    notFound();
  }
  
  const status = form.watch('status');

  function onSubmit(values: z.infer<typeof formSchema>) {
    const logIndex = maintenanceItems.findIndex(m => m.id === maintId);
    if (logIndex > -1) {
        maintenanceItems[logIndex] = {
            ...maintenanceItems[logIndex],
            type: values.type,
            status: values.status,
            plannedDate: values.plannedDate.toISOString(),
            planNotes: values.planNotes,
            workshopId: values.workshopId,
            completionDate: values.completionDate?.toISOString(),
            experienceNotes: values.experienceNotes,
        };
    }
    
    toast({
      title: "Maintenance Log Updated",
      description: "The log has been updated.",
    });
    router.push(`/garage/${vehicleId}/maintenance`);
  }

  function handleDuplicate() {
    const newLog = {
      id: `maint-${Date.now()}`,
      vehicleId: vehicleId,
      type: log!.type,
      status: 'Not Yet' as const,
      plannedDate: new Date().toISOString(),
      planNotes: log!.planNotes,
      workshopId: log!.workshopId,
      completionDate: undefined,
      experienceNotes: undefined,
    };
    
    maintenanceItems.unshift(newLog);

    toast({
      title: "Maintenance Plan Duplicated",
      description: `A new plan for "${log!.type}" has been created.`,
    });
    router.push(`/garage/${vehicleId}/maintenance`);
  }

  return (
    <div className="space-y-8">
        <div className="flex items-center gap-4">
             <Button variant="outline" size="icon" asChild>
                <Link href={`/garage/${vehicleId}/maintenance`}>
                    <ArrowLeft />
                </Link>
            </Button>
            <div>
                <h1 className="text-2xl font-bold">Edit Maintenance Log</h1>
                <p className="text-muted-foreground">For {vehicle.brand} {vehicle.model}</p>
            </div>
        </div>
        <Card>
            <CardHeader>
                <CardTitle>Edit Log Details</CardTitle>
                <CardDescription>
                    Update the details for this maintenance log.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                    <Card>
                        <CardHeader>
                            <CardTitle>Plan Details</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <FormField
                                control={form.control}
                                name="type"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Plan Type</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                        <SelectTrigger><SelectValue placeholder="Select plan type" /></SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            <SelectItem value="Checking">Checking</SelectItem>
                                            <SelectItem value="Regular Oil changes">Regular Oil changes</SelectItem>
                                            <SelectItem value="Fixing">Fixing</SelectItem>
                                            <SelectItem value="Customization">Customization</SelectItem>
                                            <SelectItem value="Other">Other</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <div className="grid md:grid-cols-2 gap-8">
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
                                                className={cn("w-full pl-3 text-left font-normal", !field.value && "text-muted-foreground")}
                                                >
                                                {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                                </Button>
                                            </FormControl>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-auto p-0" align="start">
                                            <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                                            </PopoverContent>
                                        </Popover>
                                        <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="status"
                                    render={({ field }) => (
                                        <FormItem>
                                        <FormLabel>Status</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl>
                                            <SelectTrigger><SelectValue placeholder="Set the status" /></SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                <SelectItem value="Not Yet">Not Yet</SelectItem>
                                                <SelectItem value="Ongoing">Ongoing</SelectItem>
                                                <SelectItem value="Done">Done</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                            <FormField
                                control={form.control}
                                name="planNotes"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Plan Description (Optional)</FormLabel>
                                    <FormControl>
                                        <Textarea placeholder="Describe what you plan to do..." className="resize-none" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </CardContent>
                    </Card>

                   {status === 'Done' && (
                     <Card>
                        <CardHeader>
                            <CardTitle>Completion Details</CardTitle>
                            <CardDescription>Fill this out once the maintenance is complete.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <FormField
                                control={form.control}
                                name="completionDate"
                                render={({ field }) => (
                                    <FormItem className="flex flex-col">
                                    <FormLabel>Completion Date</FormLabel>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                        <FormControl>
                                            <Button
                                            variant={"outline"}
                                            className={cn("w-full pl-3 text-left font-normal", !field.value && "text-muted-foreground")}
                                            >
                                            {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                            </Button>
                                        </FormControl>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0" align="start">
                                        <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                                        </PopoverContent>
                                    </Popover>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                             <FormField
                                control={form.control}
                                name="experienceNotes"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Experience & Results (Optional)</FormLabel>
                                    <FormControl>
                                        <Textarea placeholder="Describe how it went, costs, results, etc..." className="resize-none" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </CardContent>
                    </Card>
                   )}

                    <FormField
                        control={form.control}
                        name="workshopId"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Workshop (Optional)</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a workshop" />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                {workshops.map(ws => (
                                    <SelectItem key={ws.id} value={ws.id}>{ws.name}</SelectItem>
                                ))}
                                </SelectContent>
                            </Select>
                            <FormMessage />
                            </FormItem>
                        )}
                    />

                    <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
                         {log.status === 'Done' && (
                            <Button type="button" variant="secondary" onClick={handleDuplicate}>
                                <Copy className="w-4 h-4 mr-2" />
                                Duplicate
                            </Button>
                        )}
                        <Button type="submit">Save Changes</Button>
                    </div>
                </form>
                </Form>
            </CardContent>
        </Card>
    </div>
  )
}
