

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft } from "lucide-react"
import { vehicles, maintenanceItems, workshops } from '@/lib/data';
import { notFound, useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { Textarea } from '@/components/ui/textarea';
import { format } from 'date-fns';

const formSchema = z.object({
  type: z.enum(['Oil Change', 'Chain', 'Tires', 'STNK', 'Insurance']),
  dueAtOrKm: z.string().min(1, "Due date or mileage is required"),
  lastDoneAtOrKm: z.string(),
  notes: z.string().optional(),
  workshopId: z.string().optional(),
});

export default function EditMaintenancePage({ params }: { params: { id: string, maintId: string } }) {
  const { id: vehicleId, maintId } = params;
  const vehicle = vehicles.find(b => b.id === vehicleId);
  const log = maintenanceItems.find(m => m.id === maintId);
  const router = useRouter();
  const { toast } = useToast();

  const isKm = log?.type !== 'STNK' && log?.type !== 'Insurance';
  let formattedDue: string | number | undefined = log?.dueAtOrKm;
  let formattedLastDone: string | number | undefined = log?.lastDoneAtOrKm;

  if (log && !isKm) {
    if (log.dueAtOrKm) formattedDue = format(new Date(log.dueAtOrKm as string), 'yyyy-MM-dd');
    if (log.lastDoneAtOrKm) formattedLastDone = format(new Date(log.lastDoneAtOrKm as string), 'yyyy-MM-dd');
  }

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      type: log?.type,
      dueAtOrKm: String(formattedDue || ''),
      lastDoneAtOrKm: String(formattedLastDone || ''),
      notes: log?.notes,
      workshopId: log?.workshopId,
    },
  });

  if (!vehicle || !log) {
    notFound();
  }
  
  const isKmBased = form.watch('type') !== 'STNK' && form.watch('type') !== 'Insurance';

  function onSubmit(values: z.infer<typeof formSchema>) {
    const isKmSubmit = values.type !== 'STNK' && values.type !== 'Insurance';
    
    const logIndex = maintenanceItems.findIndex(m => m.id === maintId);
    if (logIndex > -1) {
        maintenanceItems[logIndex] = {
            ...maintenanceItems[logIndex],
            type: values.type,
            notes: values.notes,
            dueAtOrKm: isKmSubmit ? Number(values.dueAtOrKm) : values.dueAtOrKm,
            lastDoneAtOrKm: isKmSubmit ? Number(values.lastDoneAtOrKm) : values.lastDoneAtOrKm,
            workshopId: values.workshopId,
        } as any;
    }
    
    toast({
      title: "Maintenance Log Updated",
      description: "The log has been updated.",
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
                    <FormField
                        control={form.control}
                        name="type"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Log Type</FormLabel>
                            <Select
                                onValueChange={field.onChange}
                                defaultValue={field.value}
                            >
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select log type" />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                <SelectItem value="Oil Change">Oil Change</SelectItem>
                                <SelectItem value="Chain">Chain Service</SelectItem>
                                <SelectItem value="Tires">Tire Change</SelectItem>
                                <SelectItem value="STNK">STNK (Registration)</SelectItem>
                                <SelectItem value="Insurance">Insurance</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                    
                    <div className="grid md:grid-cols-2 gap-8">
                        <FormField
                            control={form.control}
                            name="lastDoneAtOrKm"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Last Done At ({isKmBased ? 'km' : 'date'})</FormLabel>
                                <FormControl>
                                    <Input 
                                        type={isKmBased ? 'number' : 'date'}
                                        {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="dueAtOrKm"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Due At ({isKmBased ? 'km' : 'date'})</FormLabel>
                                <FormControl>
                                    <Input 
                                        type={isKmBased ? 'number' : 'date'}
                                        {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                    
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

                     <FormField
                        control={form.control}
                        name="notes"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Notes (Optional)</FormLabel>
                            <FormControl>
                                <Textarea
                                placeholder="Any additional notes about this maintenance..."
                                className="resize-none"
                                {...field}
                                />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />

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
