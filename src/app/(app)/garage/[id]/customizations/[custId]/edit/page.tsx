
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
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { CalendarIcon, ArrowLeft } from "lucide-react"
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import { vehicles, customizations } from '@/lib/data';
import { notFound, useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { Textarea } from '@/components/ui/textarea';

const formSchema = z.object({
  name: z.string().min(2, 'Customization name is required'),
  type: z.enum(['performance', 'cosmetic', 'accessory']),
  installedAt: z.date({
    required_error: "An installation date is required.",
  }),
  price: z.coerce.number().min(0).optional(),
  storeName: z.string().optional(),
  buyURL: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  notes: z.string().optional(),
  photoURL: z.string().url('Must be a valid URL').optional().or(z.literal('')),
});

function EditCustomizationClient({ vehicleId, custId }: { vehicleId: string, custId: string }) {
  const vehicle = vehicles.find(b => b.id === vehicleId);
  const customization = customizations.find(c => c.id === custId);
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: customization?.name || '',
      type: customization?.type || 'accessory',
      installedAt: customization ? new Date(customization.installedAt) : new Date(),
      price: customization?.price || 0,
      storeName: customization?.storeName || '',
      buyURL: customization?.buyURL || '',
      notes: customization?.notes || '',
      photoURL: customization?.photoURL || '',
    },
  });

  if (!vehicle || !customization) {
    notFound();
  }

  function onSubmit(values: z.infer<typeof formSchema>) {
    const custIndex = customizations.findIndex(c => c.id === custId);
    if (custIndex !== -1) {
        customizations[custIndex] = {
            ...customizations[custIndex],
            ...values,
            installedAt: values.installedAt.toISOString(),
        }
    }

    toast({
      title: "Customization Updated",
      description: "The customization details have been saved.",
    });
    router.push(`/garage/${vehicleId}/customizations`);
  }

  return (
    <div className="space-y-8">
        <div className="flex items-center gap-4">
             <Button variant="outline" size="icon" asChild>
                <Link href={`/garage/${vehicleId}/customizations`}>
                    <ArrowLeft />
                </Link>
            </Button>
            <div>
                <h1 className="text-2xl font-bold">Edit Customization</h1>
                <p className="text-muted-foreground">For {vehicle.brand} {vehicle.model}</p>
            </div>
        </div>
        <Card>
            <CardHeader>
                <CardTitle>Edit Customization Details</CardTitle>
                <CardDescription>
                    Update the information for your customization.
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
                            <FormLabel>Customization Name</FormLabel>
                            <FormControl>
                                <Input placeholder="e.g., Akrapovič Exhaust" {...field} />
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
                                <Select
                                    onValueChange={field.onChange}
                                    defaultValue={field.value}
                                >
                                    <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select customization type" />
                                    </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                    <SelectItem value="performance">Performance</SelectItem>
                                    <SelectItem value="cosmetic">Cosmetic</SelectItem>
                                    <SelectItem value="accessory">Accessory</SelectItem>
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="installedAt"
                            render={({ field }) => (
                                <FormItem className="flex flex-col">
                                <FormLabel>Installation Date</FormLabel>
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
                                        date > new Date() || date < new Date("1900-01-01")
                                        }
                                        initialFocus
                                    />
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
                            name="price"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Price (Rp)</FormLabel>
                                <FormControl>
                                    <Input type="number" placeholder="e.g., 1200000" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name="storeName"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Store Name</FormLabel>
                                <FormControl>
                                    <Input placeholder="e.g., Toko Racing Cemerlang" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>

                     <FormField
                        control={form.control}
                        name="buyURL"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Product URL (Optional)</FormLabel>
                            <FormControl>
                                <Input placeholder="https://www.tokopedia.com/example-product" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                    
                     <FormField
                        control={form.control}
                        name="photoURL"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Photo URL</FormLabel>
                            <FormControl>
                                <Input placeholder="https://example.com/photo.jpg" {...field} />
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
                                placeholder="Any additional notes about the customization..."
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

export default function EditCustomizationPage({ params }: { params: { id: string, custId: string } }) {
    return <EditCustomizationClient vehicleId={params.id} custId={params.custId} />;
}
