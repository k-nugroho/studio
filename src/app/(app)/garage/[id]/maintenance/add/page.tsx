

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

const formSchema = z.object({
  type: z.enum(['Oil Change', 'Chain', 'Tires', 'STNK', 'Insurance']),
  dueAtOrKm: z.string().min(1, "Due date or mileage is required"),
  lastDoneAtOrKm: z.string(),
  notes: z.string().optional(),
  workshopId: z.string().optional(),
});

function AddMaintenanceClient({ vehicleId }: { vehicleId: string }) {
  const vehicle = vehicles.find(b => b.id === vehicleId);
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      type: 'Oil Change',
      dueAtOrKm: '',
      lastDoneAtOrKm: String(vehicle?.odometer || 0),
      notes: '',
    },
  });

  if (!vehicle) {
    notFound();
  }

  const isKmBased = form.watch('type') !== 'STNK' && form.watch('type') !== 'Insurance';

  function onSubmit(values: z.infer<typeof formSchema>) {
    const isKm = values.type !== 'STNK' && values.type !== 'Insurance';
    
    const newLog = {
      id: `maint-${Date.now()}`,
      vehicleId: vehicleId,
      type: values.type,
      notes: values.notes,
      dueAtOrKm: isKm ? Number(values.dueAtOrKm) : values.dueAtOrKm,
      lastDoneAtOrKm: isKm ? Number(values.lastDoneAtOrKm) : values.lastDoneAtOrKm,
      workshopId: values.workshopId,
    };
    
    maintenanceItems.unshift(newLog as any);

    toast({
      title: "Maintenance Log Added",
      description: "The new log has been saved.",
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
                <h1 className="text-2xl font-bold">Add Maintenance Log</h1>
                <p className="text-muted-foreground">For {vehicle.brand} {vehicle.model}</p>
            </div>
        </div>
        <Card>
            <CardHeader>
                <CardTitle>New Log Details</CardTitle>
                <CardDescription>
                    Fill out the form below to add a new maintenance log for your vehicle.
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
                        <Button type="submit">Save Log</Button>
                    </div>
                </form>
                </Form>
            </CardContent>
        </Card>
    </div>
  )
}

export default function AddMaintenancePage({ params }: { params: { id: string } }) {
  const vehicleId = params.id;
  return <AddMaintenanceClient vehicleId={vehicleId} />;
}
