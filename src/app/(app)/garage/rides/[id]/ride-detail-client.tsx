
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import Image from "next/image"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Plus, Pencil, Wrench, Settings, ArrowLeft, Images, MoreHorizontal, Bot, User, Hammer, MapPin, Notebook, Route, Loader2, BookOpen, Bike, CalendarDays, CheckCircle, Check, Book } from "lucide-react"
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
import { collection, query, where, onSnapshot, doc, updateDoc, orderBy } from "firebase/firestore";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";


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
      onSnapshot(query(collection(db, "maintenanceItems"), where("rideId", "==", ride.id)), snap => {
        const items = snap.docs.map(d => ({ id: d.id, ...d.data() } as Maintenance));
        items.sort((a, b) => new Date(b.plannedDate).getTime() - new Date(a.plannedDate).getTime());
        setMaintenanceItems(items);
      }),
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
    <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-3 text-sm">
        <div>
            <p className="text-xs text-muted-foreground">Odometer</p>
            <p className="font-semibold">{ride.odometer.toLocaleString()} km</p>
        </div>
        <div>
            <p className="text-xs text-muted-foreground">Plate</p>
            <p className="font-semibold">{ride.plate}</p>
        </div>
        <div>
            <p className="text-xs text-muted-foreground">Year</p>
            <p className="font-semibold">{ride.year}</p>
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
            <p className="text-xs text-muted-foreground">Purchased</p>
            <p className="font-semibold text-xs"><FormattedDate dateString={ride.purchasedDate} /></p>
        </div>
    </div>
  );

  const storyItems = [
      ...maintenanceItems.filter(m => m.status === 'Done').map(m => ({...m, eventType: 'maintenance' as const, date: m.completionDate})),
      ...customizations.map(c => ({...c, eventType: 'customization' as const, date: c.purchasedAt}))
  ].sort((a,b) => new Date(b.date!).getTime() - new Date(a.date!).getTime()).slice(0, 3);
  
  const StorySnippetCard = ({item}: {item: any}) => {
      const isMaint = item.eventType === 'maintenance';
      const title = isMaint ? item.type : `Installed: ${item.name}`;
      const Icon = isMaint ? Wrench : Settings;
      
      return (
          <div className="flex items-start gap-4">
            <Icon className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
            <div className="flex-grow">
                <p className="font-semibold leading-tight">{title}</p>
                <p className="text-xs text-muted-foreground"><FormattedDate dateString={item.date} format="MMM d, yyyy" /></p>
            </div>
          </div>
      )
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className='flex items-center gap-4'>
            <Button variant="outline" size="icon" asChild>
              <Link href="/garage/rides">
                <ArrowLeft />
              </Link>
            </Button>
            <div>
              <h1 className="text-2xl font-bold">{ride.name}</h1>
              <p className="text-muted-foreground">
                {ride.brand} {ride.model}
              </p>
            </div>
        </div>
        <div className="flex gap-2">
            <Button asChild variant="outline">
                <Link href={`/garage/rides/${ride.id}/edit`}>
                    <Pencil className="w-4 h-4" />
                </Link>
            </Button>
        </div>
      </div>
      
      {/* Ride Header Card */}
      <Card className="overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-3">
          <div className="md:col-span-1 relative aspect-square">
            <Image src={ride.photoURL} alt={`${ride.brand} ${ride.model}`} fill className="object-cover" data-ai-hint={rideImageHint} />
          </div>
          <div className="md:col-span-2 p-6 flex flex-col justify-between">
            <RideSpecs />
            <div className="flex justify-end mt-4">
                <Button asChild>
                    <Link href={`/garage/rides/${ride.id}/gallery`}>
                        <Images className="w-4 h-4 sm:mr-2" />
                        <span className="hidden sm:inline">View Gallery</span>
                    </Link>
                </Button>
            </div>
          </div>
        </div>
      </Card>
      
      {/* Story Snippet */}
      <Card>
          <CardHeader className="flex-row items-center justify-between">
              <CardTitle>Recent Milestones</CardTitle>
              <Button asChild variant="secondary">
                  <Link href={`/story/${ride.id}`}>
                    <BookOpen className="w-4 h-4 mr-2" />
                    Open Full Ride Story
                  </Link>
              </Button>
          </CardHeader>
          <CardContent className="space-y-4">
              {storyItems.length > 0 ? (
                storyItems.map((item, index) => <StorySnippetCard key={index} item={item} />)
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">No history recorded yet.</p>
              )}
          </CardContent>
      </Card>

      <Tabs defaultValue="maintenance" className="w-full">
        <TabsList className="grid w-full grid-cols-3 sm:grid-cols-5">
            <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
            <TabsTrigger value="customizations">Parts</TabsTrigger>
            <TabsTrigger value="tasks">Tasks</TabsTrigger>
            <TabsTrigger value="routes">Routes</TabsTrigger>
            <TabsTrigger value="adventures">Adventures</TabsTrigger>
        </TabsList>
        <TabsContent value="maintenance">
            <Card>
                <CardHeader>
                    <CardTitle>Maintenance Log</CardTitle>
                    <CardDescription>
                        {maintenanceItems.length} logs recorded for this ride.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Button asChild><Link href={`/garage/rides/${ride.id}/maintenance/add`}><Plus className="w-4 h-4 mr-2"/>Add Log</Link></Button>
                    {maintenanceItems.map(item => (
                        <div key={item.id} className="block border p-4 rounded-lg hover:bg-muted/50">
                           <div className="flex justify-between items-start">
                                <Link href={`/garage/rides/${ride.id}/maintenance/${item.id}/edit`} className="flex-grow">
                                    <p className="font-semibold">{item.type}</p>
                                    <p className="text-sm text-muted-foreground">
                                        <FormattedDate dateString={item.plannedDate} format="MMM d, yyyy" />
                                    </p>
                                </Link>
                                <div className="flex items-center gap-2">
                                    <Badge variant={item.status === 'Done' ? 'default' : 'secondary'}>{item.status}</Badge>
                                    {item.status === 'Done' && <Button variant="outline" size="sm"><Book className="w-3 h-3 mr-1" />Log</Button>}
                                </div>
                           </div>
                        </div>
                    ))}
                </CardContent>
            </Card>
        </TabsContent>
        <TabsContent value="customizations">
            <Card>
                <CardHeader>
                    <CardTitle>Installed Parts</CardTitle>
                    <CardDescription>{customizations.length} parts installed on this ride.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Button asChild><Link href={`/garage/rides/${ride.id}/customizations`}><Plus className="w-4 h-4 mr-2"/>Manage Parts</Link></Button>
                    {customizations.map(part => (
                        <Link key={part.id} href={`/garage/corner/inventory/${part.id}/edit`} className="block border p-4 rounded-lg hover:bg-muted/50">
                            <div className="flex items-center gap-4">
                                <div className="relative w-20 h-16 rounded-md overflow-hidden bg-muted">
                                    {part.photoURL && <Image src={part.photoURL} alt={part.name} fill className="object-cover" />}
                                </div>
                                <div>
                                    <p className="font-semibold">{part.name}</p>
                                    <Badge variant="secondary" className="capitalize">{part.type}</Badge>
                                </div>
                            </div>
                        </Link>
                    ))}
                </CardContent>
            </Card>
        </TabsContent>
        <TabsContent value="tasks">
             <Card>
                <CardHeader>
                    <CardTitle>Tasks</CardTitle>
                    <CardDescription>{tasks.length} tasks associated with this ride.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Button asChild><Link href={`/garage/corner/tasks/add?rideId=${ride.id}`}><Plus className="w-4 h-4 mr-2"/>Add Task</Link></Button>
                    {tasks.map(task => (
                        <div key={task.id} className="flex items-center gap-4 border p-4 rounded-lg">
                             <Checkbox id={`task-tab-${task.id}`} checked={task.isDone} onClick={() => handleTaskToggle(task.id, task.isDone)} />
                             <label htmlFor={`task-tab-${task.id}`} className={`flex-1 font-semibold ${task.isDone ? 'line-through text-muted-foreground' : ''}`}>{task.title}</label>
                             <div className="flex items-center gap-2">
                                {task.date && !task.isDone && <Badge variant="destructive">Reminder</Badge>}
                                {task.isDone && <Button variant="outline" size="sm"><Book className="w-3 h-3 mr-1"/>Log to Story</Button>}
                                <Button asChild variant="ghost" size="icon"><Link href={`/garage/corner/tasks/${task.id}/edit`}><Pencil className="w-4 h-4"/></Link></Button>
                             </div>
                        </div>
                    ))}
                </CardContent>
            </Card>
        </TabsContent>
        <TabsContent value="routes">
             <Card>
                <CardHeader>
                    <CardTitle>Route Plans</CardTitle>
                    <CardDescription>{relatedRoutes.length} routes planned for this ride.</CardDescription>
                </CardHeader>
                 <CardContent className="space-y-4">
                    <Button asChild><Link href="/plan"><Plus className="w-4 h-4 mr-2"/>New Plan</Link></Button>
                    {relatedRoutes.map(route => (
                        <div key={route.id} className="border p-4 rounded-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                            <div className="flex-grow">
                                <Link href={`/plan/${route.id}`} className="hover:underline"><h3 className="font-semibold">{route.name}</h3></Link>
                                <p className="text-sm text-muted-foreground sm:truncate">{route.description}</p>
                            </div>
                            <Button asChild><Link href={`/ride?routeId=${route.id}`}>Start</Link></Button>
                        </div>
                    ))}
                </CardContent>
            </Card>
        </TabsContent>
        <TabsContent value="adventures">
             <Card>
                <CardHeader>
                    <CardTitle>Logged Adventures</CardTitle>
                    <CardDescription>{relatedAdventures.length} adventures logged with this ride.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                     {relatedAdventures.map(post => {
                        const authorImageHint = placeholderImages.find(p => p.imageUrl === post.author?.photoURL)?.imageHint || 'profile person';
                        const imageHint = placeholderImages.find(p => p.imageUrl === post.mediaURL)?.imageHint || 'mountain landscape';
                        return (
                          <Link key={post.id} href={`/social/${post.id}`} className="block border rounded-lg p-4 hover:bg-muted/50">
                              <div className="flex items-start gap-4">
                                  <Avatar className="w-10 h-10 border">
                                      <AvatarImage src={post.author.photoURL} alt={post.author.name} data-ai-hint={authorImageHint}/>
                                      <AvatarFallback>{post.author.name.charAt(0)}</AvatarFallback>
                                  </Avatar>
                                  <div className="flex-1 space-y-2">
                                      <p className="text-sm leading-snug">{post.caption}</p>
                                      {post.mediaURL && 
                                        <div className="relative aspect-video rounded-lg overflow-hidden mt-2">
                                          <Image src={post.mediaURL} alt={post.caption} fill className="object-cover" data-ai-hint={imageHint} />
                                        </div>
                                      }
                                  </div>
                              </div>
                          </Link>
                      )})}
                </CardContent>
            </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
