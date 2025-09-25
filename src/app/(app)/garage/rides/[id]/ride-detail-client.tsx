
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import Image from "next/image"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Plus, Pencil, Wrench, Settings, ArrowLeft, Images, MoreHorizontal, Bot, User, Hammer, MapPin, Notebook, Route, Loader2, ChevronDown, Package, BookOpen } from "lucide-react"
import type { Ride, Task, Maintenance, Customization, AdventurePost, SavedRoute } from "@/lib/types";
import { Checkbox } from "@/components/ui/checkbox";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import FormattedDate from "@/components/FormattedDate";
import { placeholderImages } from "@/lib/placeholder-images";
import { useRouter } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { collection, query, where, onSnapshot, doc, updateDoc } from "firebase/firestore";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

export default function RideDetailClient({ ride }: { ride: Ride;}) {
  const { toast } = useToast();
  const router = useRouter();

  const [maintenanceItems, setMaintenanceItems] = useState<Maintenance[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [customizations, setCustomizations] = useState<Customization[]>([]);
  const [relatedAdventures, setRelatedAdventures] = useState<AdventurePost[]>([]);
  const [relatedRoutes, setRelatedRoutes] = useState<SavedRoute[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!ride.id) return;
    setIsLoading(true);

    const unsubscribers = [
      onSnapshot(query(collection(db, "maintenanceItems"), where("rideId", "==", ride.id)), snap => 
        setMaintenanceItems(snap.docs.map(d => ({ id: d.id, ...d.data() } as Maintenance)))
      ),
      onSnapshot(query(collection(db, "tasks"), where("rideId", "==", ride.id)), snap => 
        setTasks(snap.docs.map(d => ({ id: d.id, ...d.data() } as Task)))
      ),
      onSnapshot(query(collection(db, "customizations"), where("rideId", "==", ride.id)), snap => 
        setCustomizations(snap.docs.map(d => ({ id: d.id, ...d.data() } as Customization)))
      ),
      onSnapshot(query(collection(db, "adventurePosts"), where("rideId", "==", ride.id)), snap => 
        setRelatedAdventures(snap.docs.map(d => ({ id: d.id, ...d.data() } as AdventurePost)))
      ),
      onSnapshot(query(collection(db, "savedRoutes"), where("rideId", "==", ride.id)), snap => 
        setRelatedRoutes(snap.docs.map(d => ({ id: d.id, ...d.data() } as SavedRoute)))
      ),
    ];
    
    // A delay to show loading state for a bit, can be removed
    const timer = setTimeout(() => setIsLoading(false), 300);

    return () => {
        unsubscribers.forEach(unsub => unsub());
        clearTimeout(timer);
    };

  }, [ride.id]);
  
  const upcomingTasksCount = tasks.filter(t => t.date && new Date(t.date) > new Date() && !t.isDone).length;

  const customizationsToShow = customizations.slice(0, 3);
  const activeMaintenance = maintenanceItems.filter(item => item.status !== 'Done');
  const historyMaintenanceCount = maintenanceItems.filter(item => item.status === 'Done').length;

  const handleTaskToggle = async (taskId: string, currentStatus: boolean) => {
    const taskRef = doc(db, 'tasks', taskId);
    try {
        await updateDoc(taskRef, { isDone: !currentStatus });
        toast({
            title: "Task Updated",
            description: `Task status has been changed.`,
        });
    } catch (error) {
        console.error("Error toggling task:", error);
        toast({ variant: "destructive", title: "Error", description: "Failed to update task."});
    }
  }

  const rideImageHint = placeholderImages.find(p => p.imageUrl === ride.photoURL)?.imageHint || 'motorcycle custom';
  
   if (isLoading) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }
  
  const RideSpecs = () => (
    <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
        <div>
            <p className="text-xs text-muted-foreground">Odometer</p>
            <p className="font-semibold">{ride.odometer.toLocaleString()} km</p>
        </div>
            <div>
            <p className="text-xs text-muted-foreground">Plate Number</p>
            <p className="font-semibold">{ride.plate}</p>
        </div>
        <div>
            <p className="text-xs text-muted-foreground">Color</p>
            <p className="font-semibold">{ride.color || 'N/A'}</p>
        </div>
        <div>
            <p className="text-xs text-muted-foreground">Fuel Brand</p>
            <p className="font-semibold">{ride.fuelBrand}</p>
        </div>
        <div>
            <p className="text-xs text-muted-foreground">Engine</p>
            <p className="font-semibold text-xs truncate">{ride.specs?.engine || 'N/A'}</p>
        </div>
        <div>
            <p className="text-xs text-muted-foreground">VIN</p>
            <p className="font-semibold text-xs truncate">{ride.vin || 'N/A'}</p>
        </div>
        <div>
            <p className="text-xs text-muted-foreground">Engine Number</p>
            <p className="font-semibold text-xs truncate">{ride.engineNumber || 'N/A'}</p>
        </div>
        <div>
            <p className="text-xs text-muted-foreground">Manufactured</p>
            <p className="font-semibold text-xs"><FormattedDate dateString={ride.manufacturedDate} /></p>
        </div>
        <div>
            <p className="text-xs text-muted-foreground">Purchased</p>
            <p className="font-semibold text-xs"><FormattedDate dateString={ride.purchasedDate} /></p>
        </div>
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="hidden md:flex items-center justify-between">
        <div className='flex items-center gap-4'>
            <Button variant="outline" size="icon" asChild>
              <Link href="/garage/rides">
                <ArrowLeft />
              </Link>
            </Button>
            <div>
              <h1 className="text-3xl font-bold">Back to Garage</h1>
              <p className="text-muted-foreground">
                Viewing details for {ride.name}
              </p>
            </div>
        </div>
        <Button asChild>
            <Link href={`/garage/rides/${ride.id}/story`}>
                <BookOpen className="w-4 h-4 mr-2" />
                View Ride Story
            </Link>
        </Button>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

        <div className="lg:col-span-1 space-y-8">
            <Card className="overflow-hidden">
                <CardHeader className="flex flex-row items-center justify-between gap-4 p-4 md:p-6">
                    <div>
                        <CardTitle className="text-2xl md:text-3xl">{ride.name}</CardTitle>
                        <CardDescription className="text-sm md:text-base">
                            {ride.brand} {ride.model} - {ride.year}
                        </CardDescription>
                    </div>
                </CardHeader>
                <div className="relative aspect-square w-full">
                    <Image src={ride.photoURL} alt={`${ride.brand} ${ride.model}`} fill className="object-cover" data-ai-hint={rideImageHint} />
                </div>
                <CardContent className="p-4 md:p-6">
                    <div className="md:hidden">
                        <Accordion type="single" collapsible className="w-full">
                            <AccordionItem value="item-1" className="border-b-0">
                                <AccordionTrigger className="bg-muted hover:bg-muted/90 px-4 py-3 rounded-lg text-base font-semibold hover:no-underline">
                                    Ride Details
                                </AccordionTrigger>
                                <AccordionContent className="pt-4">
                                    <RideSpecs />
                                </AccordionContent>
                            </AccordionItem>
                        </Accordion>
                    </div>
                    <div className="hidden md:block">
                         <RideSpecs />
                    </div>
                </CardContent>
                 <CardFooter className="p-4 md:p-6">
                    <div className="flex flex-row gap-2 w-full">
                        <Button asChild variant="outline" className="flex-1">
                            <Link href={`/garage/rides/${ride.id}/gallery`}>
                                <Images className="w-4 h-4 sm:mr-2" />
                                <span className="hidden sm:inline">Gallery</span>
                            </Link>
                        </Button>
                        <Button asChild className="flex-1">
                            <Link href={`/garage/rides/${ride.id}/edit`}>
                                <Pencil className="w-4 h-4 sm:mr-2" />
                                <span className="hidden sm:inline">Edit</span>
                            </Link>
                        </Button>
                    </div>
                </CardFooter>
            </Card>
        </div>

        <div className="lg:col-span-1 space-y-8">
            <Card>
                <CardHeader className="flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <CardTitle>Parts</CardTitle>
                        <CardDescription>You have {customizations.length} parts installed.</CardDescription>
                    </div>
                    <Button asChild size="icon">
                        <Link href={`/garage/rides/${ride.id}/customizations`}>
                            <Settings className="w-4 h-4" />
                        </Link>
                    </Button>
                </CardHeader>
                <CardContent>
                    {customizations.length > 0 ? (
                        <div className="space-y-4">
                            {customizationsToShow.map(customization => {
                                const imageHint = placeholderImages.find(p => p.imageUrl === customization.photoURL)?.imageHint || 'motorcycle part';
                                return (
                                <Link key={customization.id} href={`/garage/corner/inventory/${customization.id}/edit`} className="block p-2 -m-2 rounded-lg hover:bg-muted/50">
                                    <div className="flex items-center gap-4">
                                        <div className="relative w-16 h-12 rounded-md overflow-hidden">
                                            {customization.photoURL && <Image src={customization.photoURL} alt={customization.name} fill className="object-cover" data-ai-hint={imageHint}/>}
                                        </div>
                                        <div>
                                            <p className="font-semibold">{customization.name}</p>
                                            <Badge variant="secondary" className="capitalize text-xs">{customization.type}</Badge>
                                        </div>
                                    </div>
                                </Link>
                            )})}
                            {customizations.length > customizationsToShow.length && (
                                <div className="pt-2">
                                    <Link href={`/garage/rides/${ride.id}/customizations`} className="text-sm font-semibold text-primary hover:underline flex items-center">
                                        <MoreHorizontal className="w-4 h-4 mr-1" />
                                        View all {customizations.length} installed parts
                                    </Link>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="text-center py-4 border-2 border-dashed rounded-lg">
                            <p className="text-muted-foreground mb-2">No parts installed yet.</p>
                            <Button asChild variant="outline" className="w-full sm:w-auto">
                                <Link href={`/garage/rides/${ride.id}/customizations`}>
                                    <Plus className="w-4 h-4 mr-2" />
                                    Assign First Part
                                </Link>
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                      <CardTitle>Maintenance</CardTitle>
                      <CardDescription>{activeMaintenance.length} upcoming plans and {historyMaintenanceCount} logs in history.</CardDescription>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                    <Button asChild size="icon">
                        <Link href={`/garage/rides/${ride.id}/maintenance/add`}>
                            <Plus className="w-4 h-4" />
                        </Link>
                    </Button>
                    <Button asChild variant="outline" size="icon">
                        <Link href={`/garage/rides/${ride.id}/maintenance`}>
                            <Wrench className="w-4 h-4" />
                        </Link>
                    </Button>
                  </div>
              </CardHeader>
              <CardContent>
                {activeMaintenance.length > 0 ? (
                  <div className="space-y-4">
                      {activeMaintenance.slice(0, 3).map(item => {
                          return (
                          <Link key={item.id} href={`/garage/rides/${item.id}/maintenance/${item.id}/edit`} className="block">
                            <div className="flex items-start gap-4 p-3 border rounded-lg hover:bg-muted/50">
                                <div className="flex-1 space-y-1">
                                  <div className="flex justify-between items-center">
                                      <p className="font-semibold">{item.type}</p>
                                      <Badge variant={item.status === 'Ongoing' ? 'secondary' : 'outline'}>{item.status}</Badge>
                                  </div>
                                  <p className="text-xs text-muted-foreground">Planned for: <FormattedDate dateString={item.plannedDate} /></p>
                                  {item.planNotes && <p className="text-sm text-muted-foreground">{item.planNotes}</p>}
                                </div>
                            </div>
                          </Link>
                      )})}
                       {activeMaintenance.length > 3 && (
                            <div className="pt-2">
                                 <Link href={`/garage/rides/${ride.id}/maintenance`} className="text-sm font-semibold text-primary hover:underline flex items-center">
                                    <MoreHorizontal className="w-4 h-4 mr-1" />
                                    View all {activeMaintenance.length} active plans
                                 </Link>
                            </div>
                        )}
                  </div>
                  ) : (
                    <div className="text-center py-4 border-2 border-dashed rounded-lg">
                        <p className="text-muted-foreground mb-2">No active maintenance plans.</p>
                         <Button asChild className="w-full sm:w-auto">
                            <Link href={`/garage/rides/${ride.id}/maintenance/add`}>
                                <Plus className="w-4 h-4 mr-2" />
                                Create First Plan
                            </Link>
                        </Button>
                    </div>
                  )}
              </CardContent>
            </Card>
        </div>
      </div>
      
      <div className="space-y-8">
            <Card>
                <CardHeader className="flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <CardTitle>Tasks</CardTitle>
                        <CardDescription>You have {tasks.length} tasks, {upcomingTasksCount} are upcoming.</CardDescription>
                    </div>
                     <Button asChild className="w-full sm:w-auto">
                        <Link href={`/garage/corner/tasks?rideId=${ride.id}`}>
                            <Hammer className="w-4 h-4 sm:mr-2" />
                            <span className="hidden sm:inline">Manage Tasks</span>
                        </Link>
                    </Button>
                </CardHeader>
                <CardContent>
                    {tasks.length > 0 ? (
                    <div className="space-y-4">
                        {tasks.slice(0, 3).map(task => (
                            <div key={task.id} className="flex items-center gap-4">
                                <Checkbox id={`task-${task.id}`} checked={task.isDone} onClick={() => handleTaskToggle(task.id, task.isDone)} />
                                <div className="flex-1">
                                    <label htmlFor={`task-${task.id}`} className={`font-semibold ${task.isDone ? 'line-through text-muted-foreground' : ''}`}>
                                        {task.title}
                                    </label>
                                </div>
                                {task.date && !task.isDone && <Badge variant="destructive">Reminder</Badge>}
                            </div>
                        ))}
                         {tasks.length > 3 && (
                            <div className="pt-2">
                                <Link href={`/garage/corner/tasks?rideId=${ride.id}`} className="text-sm font-semibold text-primary hover:underline flex items-center">
                                    <MoreHorizontal className="w-4 h-4 mr-1" />
                                    View all {tasks.length} tasks
                                </Link>
                            </div>
                        )}
                    </div>
                    ) : (
                        <div className="text-center py-4 border-2 border-dashed rounded-lg">
                            <p className="text-muted-foreground mb-2">No tasks for this ride yet.</p>
                            <Button asChild className="w-full sm:w-auto">
                                <Link href={`/garage/corner/tasks/add?rideId=${ride.id}`}>
                                    <Plus className="w-4 h-4 mr-2" />
                                    Add First Task
                                </Link>
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <CardTitle>Route Plans</CardTitle>
                        <CardDescription>You have {relatedRoutes.length} routes planned for this ride.</CardDescription>
                    </div>
                     <Button asChild className="w-full sm:w-auto">
                        <Link href="/plan">
                            <Plus className="w-4 h-4 sm:mr-2" />
                            <span className="hidden sm:inline">New Plan</span>
                        </Link>
                    </Button>
                </CardHeader>
                <CardContent>
                    {relatedRoutes.length > 0 ? (
                        <div className="space-y-4">
                            {relatedRoutes.map(route => (
                                <div key={route.id} className="border p-4 rounded-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                    <div className="flex-grow">
                                        <div className="flex items-center gap-2 mb-1">
                                            <Link href={`/plan/${route.id}`} className="hover:underline">
                                                <h3 className="font-semibold">{route.name}</h3>
                                            </Link>
                                            <Badge variant={route.createdBy === 'ai' ? 'default' : 'secondary'} className="text-xs">
                                                {route.createdBy === 'ai' ? <Bot className="w-3 h-3 mr-1" /> : <User className="w-3 h-3 mr-1" />}
                                                {route.createdBy === 'ai' ? 'AI-Generated' : 'User-Created'}
                                            </Badge>
                                        </div>
                                        <p className="text-sm text-muted-foreground sm:truncate">{route.description}</p>
                                    </div>
                                    <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                                        <Button asChild variant="outline" className="w-full sm:w-auto">
                                            <Link href={`/plan/${route.id}`}>
                                                View
                                            </Link>
                                        </Button>
                                        <Button asChild className="w-full sm:w-auto">
                                             <Link href={`/ride?routeId=${route.id}`}>
                                                Start
                                            </Link>
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-muted-foreground text-center py-4 border-2 border-dashed rounded-lg">No routes planned for this ride yet.</p>
                    )}
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <CardTitle>Adventures</CardTitle>
                        <CardDescription>You've taken this ride on {relatedAdventures.length} logged adventures.</CardDescription>
                    </div>
                     <Button asChild variant="outline" className="w-full sm:w-auto">
                        <Link href="/logbook">
                            <Notebook className="w-4 h-4 sm:mr-2" />
                            <span className="hidden sm:inline">View Logbook</span>
                        </Link>
                    </Button>
                </CardHeader>
                <CardContent>
                    {relatedAdventures.length > 0 ? (
                        <div className="space-y-4">
                            {relatedAdventures.map(post => {
                              const author = post.author;
                              const authorImageHint = placeholderImages.find(p => p.imageUrl === author?.photoURL)?.imageHint || 'profile person';
                              const imageHint = placeholderImages.find(p => p.imageUrl === post.mediaURL)?.imageHint || 'mountain landscape';
                              return (
                                <Link key={post.id} href={`/logbook/${post.adventureLogId}`} className="block border rounded-lg p-4 hover:bg-muted/50">
                                    <div className="flex items-start gap-4">
                                        <Avatar className="w-10 h-10 border">
                                            <AvatarImage src={author.photoURL} alt={author.name} data-ai-hint={authorImageHint}/>
                                            <AvatarFallback>{author.name.charAt(0)}</AvatarFallback>
                                        </Avatar>
                                        <div className="flex-1 space-y-2">
                                            <div className="flex items-center gap-2">
                                                <p className="font-semibold">{author.name}</p>
                                                <p className="text-xs text-muted-foreground">· <FormattedDate dateString={post.createdAt} format="MMM d" /></p>
                                            </div>
                                            <p className="text-sm leading-snug">{post.caption}</p>
                                            <div className="relative aspect-video rounded-lg overflow-hidden mt-2">
                                                <Image src={post.mediaURL} alt={post.caption} fill className="object-cover" data-ai-hint={imageHint} />
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            )})}
                        </div>
                    ) : (
                         <p className="text-muted-foreground text-center py-4 border-2 border-dashed rounded-lg">No adventures logged with this ride yet.</p>
                    )}
                </CardContent>
            </Card>
      </div>
    </div>
  )
}
