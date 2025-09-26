
'use client';

import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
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
import { ArrowLeft, CalendarIcon, Copy, Loader2, Upload } from "lucide-react"
import { notFound, useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { Textarea } from '@/components/ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useAuth } from '@/hooks/use-auth.tsx';
import type { Maintenance, Ride, Workshop } from '@/lib/types';
import { useState, useEffect } from 'react';
import { onSnapshot, doc, updateDoc, collection, serverTimestamp, addDoc } from 'firebase/firestore';
import { db, storage } from '@/lib/firebase';
import { Switch } from '@/components/ui/switch';
import Image from 'next/image';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import dynamic from 'next/dynamic';
import { ref, uploadString, getDownloadURL } from 'firebase/storage';
import { Input } from '@/components/ui/input';

const ImageCropper = dynamic(() => import('@/components/image-cropper'), {
  ssr: false,
  loading: () => <div className="flex justify-center items-center h-48"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
});


const formSchema = z.object({
  type: z.enum(['Checking', 'Regular Oil changes', 'Fixing', 'Customization', 'Other']),
  status: z.enum(['Not Yet', 'Ongoing', 'Done']),
  plannedDate: z.date({ required_error: "A planned date is required." }),
  planNotes: z.string().optional(),
  workshopId: z.string().optional(),
  completionDate: z.date().optional(),
  experienceNotes: z.string().optional(),
  cost: z.coerce.number().min(0).optional(),
  photoURL: z.string().optional(),
  autoPostToFeed: z.boolean(),
  postCaption: z.string().optional(),
});

export default function EditMaintenanceClient({ rideId, maintId }: { rideId: string, maintId: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const { user } = useAuth();
  
  const [log, setLog] = useState<Maintenance | null>(null);
  const [ride, setRide] = useState<Ride | null>(null);
  const [workshops, setWorkshops] = useState<Workshop[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [croppedImage, setCroppedImage] = useState<string | null>(null);
  const [openCropDialog, setOpenCropDialog] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
        autoPostToFeed: false,
        postCaption: '',
        cost: 0,
    },
  });
  
  const status = useWatch({ control: form.control, name: 'status' });
  const autoPostToFeed = useWatch({ control: form.control, name: 'autoPostToFeed' });

  useEffect(() => {
    const unsubLog = onSnapshot(doc(db, 'maintenanceItems', maintId), (doc) => {
        const data = doc.data() as Maintenance;
        setLog({ ...data, id: doc.id });
        form.reset({
            ...data,
            cost: data.cost || 0,
            plannedDate: new Date(data.plannedDate),
            completionDate: data.completionDate ? new Date(data.completionDate) : undefined,
            photoURL: data.photoURL || '',
            autoPostToFeed: false, // Reset on load
            postCaption: '',
        });
        if (data.photoURL) {
            setImagePreview(data.photoURL);
        }
        setIsLoading(false);
    });

    const unsubRide = onSnapshot(doc(db, 'rides', rideId), (doc) => {
        setRide({id: doc.id, ...doc.data()} as Ride);
    });

    const unsubWorkshops = onSnapshot(collection(db, 'workshops'), (snap) => {
        setWorkshops(snap.docs.map(d => ({id: d.id, ...d.data()} as Workshop)));
    });

    return () => {
        unsubLog();
        unsubRide();
        unsubWorkshops();
    };
  }, [maintId, rideId, form]);

  const handleCrop = (imageDataUrl: string) => {
    setCroppedImage(imageDataUrl);
    setImagePreview(imageDataUrl);
    setOpenCropDialog(false);
  };

  if (isLoading || !ride || !log) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user || !ride || !log) return;
    setIsSubmitting(true);
    
    let imageUrl = imagePreview;

    try {
        if (croppedImage) {
             const storageRef = ref(storage, `user-content/${user.uid}/maintenance-photos/${log.id}`);
            await uploadString(storageRef, croppedImage, 'data_url');
            imageUrl = await getDownloadURL(storageRef);
        }

        const logRef = doc(db, 'maintenanceItems', log.id);
        await updateDoc(logRef, {
            ...values,
            photoURL: imageUrl,
            plannedDate: values.plannedDate.toISOString(),
            completionDate: values.completionDate?.toISOString(),
        });
        
        toast({
          title: "Maintenance Log Updated",
          description: "The log has been updated.",
        });

        if (values.autoPostToFeed) {
            let autoPostText = '';
            if (values.status === 'Done') {
                autoPostText = `Just completed a ${values.type} on my ${ride.name}!`;
            } else {
                autoPostText = `Just updated the maintenance plan for my ${ride.name}.`;
            }

            const workshopName = workshops.find(w => w.id === values.workshopId)?.name;
            if (workshopName) {
                autoPostText += ` at ${workshopName}.`;
            }
             if (values.experienceNotes) {
                autoPostText += `\n\nMy thoughts: ${values.experienceNotes}`;
            }

            const finalCaption = [autoPostText, values.postCaption].filter(Boolean).join('\n\n');
            const time = serverTimestamp();

            await addDoc(collection(db, 'adventurePosts'), {
                author: { uid: user.uid, name: user.name, username: user.username, photoURL: user.photoURL },
                caption: finalCaption,
                mediaURL: imageUrl || undefined,
                type: 'text',
                rideId: rideId,
                createdAt: time,
                lastActivityAt: time,
                likeCount: 0,
                commentCount: 0,
            });
            toast({
                title: "Posted to Feed!",
                description: "Your maintenance update has been shared."
            });
        }

        router.push(`/garage/rides/${rideId}/maintenance`);

    } catch (error) {
        console.error("Error updating log:", error);
        toast({ variant: 'destructive', title: 'Error', description: 'Could not update the log.' });
    } finally {
        setIsSubmitting(false);
    }
  }

  async function handleDuplicate() {
    if (!user || !log || !ride) return;
    setIsSubmitting(true);

    const { type, planNotes, workshopId } = form.getValues();

    try {
        await addDoc(collection(db, 'maintenanceItems'), {
            rideId: rideId,
            ownerId: user.uid,
            type: type,
            planNotes: planNotes,
            workshopId: workshopId,
            status: 'Not Yet',
            plannedDate: new Date().toISOString(),
            createdAt: serverTimestamp(),
        });
        toast({
            title: "Plan Duplicated",
            description: "A new maintenance plan has been created from this log.",
        });
        router.push(`/garage/rides/${rideId}/maintenance`);
    } catch(error) {
        console.error("Error duplicating log:", error);
        toast({ variant: 'destructive', title: 'Error', description: 'Could not duplicate the plan.' });
    } finally {
        setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
        <div className="flex items-center gap-4">
             <Button variant="outline" size="icon" asChild>
                <Link href={`/garage/rides/${rideId}/maintenance`}>
                    <ArrowLeft />
                </Link>
            </Button>
            <div>
                <h1 className="text-2xl font-bold">Edit Maintenance Log</h1>
                <p className="text-muted-foreground">For {ride.brand} {ride.model}</p>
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
                                    <Select onValueChange={field.onChange} value={field.value}>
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
                                        <Select onValueChange={field.onChange} value={field.value}>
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
                            <div className="grid md:grid-cols-2 gap-8">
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
                                    name="cost"
                                    render={({ field }) => (
                                        <FormItem>
                                        <FormLabel>Cost (Rp)</FormLabel>
                                        <FormControl>
                                            <Input type="number" placeholder="e.g., 250000" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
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
                            <Select onValueChange={field.onChange} value={field.value}>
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

                    <FormItem>
                        <FormLabel>Photo (Optional)</FormLabel>
                        <div className="flex flex-col items-center gap-4">
                            <div className="relative w-full aspect-video max-w-sm rounded-md bg-muted flex items-center justify-center overflow-hidden">
                                {imagePreview ? (
                                    <Image src={imagePreview} alt="Maintenance preview" fill className="object-cover" />
                                ) : (
                                    <span className="text-sm text-muted-foreground">Service Photo</span>
                                )}
                            </div>
                            <Dialog open={openCropDialog} onOpenChange={setOpenCropDialog}>
                                <DialogTrigger asChild>
                                    <Button type="button" variant="outline"><Upload className="w-4 h-4 mr-2" /> Upload Image</Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader><DialogTitle>Crop Image</DialogTitle></DialogHeader>
                                    <ImageCropper onCrop={handleCrop} aspect={16/9} />
                                </DialogContent>
                            </Dialog>
                        </div>
                    </FormItem>
                    
                    <div className="space-y-4 rounded-lg border p-4">
                        <FormField
                            control={form.control}
                            name="autoPostToFeed"
                            render={({ field }) => (
                                <FormItem className="flex flex-row items-center justify-between">
                                    <div className="space-y-0.5">
                                        <FormLabel className="text-base">Post to feed</FormLabel>
                                        <FormDescription>
                                            Share this maintenance update with the community.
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
                        {autoPostToFeed && (
                             <FormField
                                control={form.control}
                                name="postCaption"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Add a caption</FormLabel>
                                    <FormControl>
                                        <Textarea
                                        placeholder="Add a personal touch to your post... (optional)"
                                        className="resize-none"
                                        {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                        )}
                    </div>

                    <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
                         {log.status === 'Done' && (
                            <Button type="button" variant="secondary" onClick={handleDuplicate} disabled={isSubmitting}>
                                <Copy className="w-4 h-4 mr-2" />
                                Duplicate
                            </Button>
                        )}
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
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

    