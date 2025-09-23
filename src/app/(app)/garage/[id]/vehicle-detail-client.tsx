
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { maintenanceItems as allMaintenanceItems, todos as allTodos, customizations as allCustomizations, adventurePosts, workshops } from "@/lib/data"
import Image from "next/image"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Plus, Pencil, Wrench, Settings, ArrowLeft, Images, MoreHorizontal, Bot, User, Hammer, MapPin, CheckCircle2, ListChecks, History, Notebook, ChevronRight, Route, CircleAlert } from "lucide-react"
import type { Vehicle, SavedRoute, Todo, Workshop, Maintenance } from "@/lib/types";
import { useRouter } from 'next/navigation';
import { Checkbox } from "@/components/ui/checkbox";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import FormattedDate from "@/components/FormattedDate";
import { placeholderImages } from "@/lib/placeholder-images";
import { Separator } from "@/components/ui/separator";

export default function VehicleDetailClient({ vehicle }: { vehicle: Vehicle;}) {
  const router = useRouter();
  const { toast } = useToast();
  
  const [maintenanceItems] = useState<Maintenance[]>(allMaintenanceItems.filter(m => m.vehicleId === vehicle.id));
  const [todos, setTodos] = useState<Todo[]>(allTodos.filter(t => t.vehicleId === vehicle.id));
  const [customizations] = useState(allCustomizations.filter(c => c.vehicleId === vehicle.id));
  const [relatedAdventures] = useState(adventurePosts.filter(p => p.vehicleId === vehicle.id));
  const [relatedRoutes, setRelatedRoutes] = useState<SavedRoute[]>([]);
  
  const urgentTodosCount = todos.filter(t => t.isUrgent && !t.isDone).length;
  const doneTodosCount = todos.filter(t => t.isDone).length;

  const customizationsToShow = customizations.slice(0, 3);
  const activeMaintenance = maintenanceItems.filter(item => item.status !== 'Done');
  const historyMaintenanceCount = maintenanceItems.filter(item => item.status === 'Done').length;
  
  useEffect(() => {
    if (!vehicle.id) return;
    const q = query(collection(db, "savedRoutes"), where("vehicleId", "==", vehicle.id));
    const unsub = onSnapshot(q, (snapshot) => {
      const routesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as SavedRoute));
      setRelatedRoutes(routesData);
    });
    return () => unsub();
  }, [vehicle.id]);


  const getStatusBadge = (status: 'Not Yet' | 'Ongoing' | 'Done') => {
    switch (status) {
      case 'Not Yet':
        return <Badge variant="outline">Not Yet</Badge>;
      case 'Ongoing':
        return <Badge variant="secondary">Ongoing</Badge>;
      case 'Done':
        return <Badge className="bg-green-500 text-white"><CheckCircle2 className="w-3 h-3 mr-1"/>Done</Badge>;
    }
  }

  const handleTodoToggle = (todoId: string) => {
    const updatedTodos = todos.map(t => t.id === todoId ? { ...t, isDone: !t.isDone } : t);
    setTodos(updatedTodos);

    const globalIndex = allTodos.findIndex(t => t.id === todoId);
    if (globalIndex > -1) {
        allTodos[globalIndex].isDone = !allTodos[globalIndex].isDone;
    }

    toast({
        title: "Todo Updated",
        description: `Todo status has been changed.`,
    });
  }
  
  const getWorkshop = (workshopId?: string): Workshop | undefined => {
    if (!workshopId) return undefined;
    return workshops.find(w => w.id === workshopId);
  }

  const generateGoogleMapsUrl = (address: string) => {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
  }

  const vehicleImageHint = placeholderImages.find(p => p.imageUrl === vehicle.photoURL)?.imageHint || 'motorcycle custom';
  
  const VehicleSummaryList = () => (
     <Card>
        <CardHeader>
            <CardTitle>Vehicle Story</CardTitle>
            <CardDescription>A summary of your vehicle's history and activities.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-1">
            <Link href={`/garage/${vehicle.id}/todos`} className="block p-3 -m-3 rounded-lg hover:bg-muted/50">
                <div className="flex flex-col sm:flex-row gap-4 sm:items-center">
                    <CircleAlert className={`w-6 h-6 flex-shrink-0 ${urgentTodosCount > 0 ? 'text-destructive' : 'text-green-500'}`} />
                    <div className="flex-grow">
                        <p className="font-semibold">Fixing Todos</p>
                        <p className="text-sm text-muted-foreground">{todos.length} tasks total, with {urgentTodosCount} requiring urgent attention.</p>
                    </div>
                    <p className="font-bold text-lg sm:ml-auto">{todos.length}</p>
                </div>
            </Link>
            <Separator />
             <Link href={`/garage/${vehicle.id}/maintenance`} className="block p-3 -m-3 rounded-lg hover:bg-muted/50">
                <div className="flex flex-col sm:flex-row gap-4 sm:items-center">
                    <Wrench className="w-6 h-6 flex-shrink-0 text-primary" />
                    <div className="flex-grow">
                        <p className="font-semibold">Maintenance</p>
                        <p className="text-sm text-muted-foreground">{activeMaintenance.length} upcoming plans and {historyMaintenanceCount} logs in history.</p>
                    </div>
                    <p className="font-bold text-lg sm:ml-auto">{maintenanceItems.length}</p>
                </div>
            </Link>
             <Separator />
             <Link href={`/garage/${vehicle.id}/customizations`} className="block p-3 -m-3 rounded-lg hover:bg-muted/50">
                <div className="flex flex-col sm:flex-row gap-4 sm:items-center">
                    <Settings className="w-6 h-6 flex-shrink-0 text-primary" />
                    <div className="flex-grow">
                        <p className="font-semibold">Customizations</p>
                        <p className="text-sm text-muted-foreground">Parts you've added to personalize your ride.</p>
                    </div>
                    <p className="font-bold text-lg sm:ml-auto">{customizations.length}</p>
                </div>
            </Link>
            <Separator />
            <Link href="/logbook" className="block p-3 -m-3 rounded-lg hover:bg-muted/50">
                <div className="flex flex-col sm:flex-row gap-4 sm:items-center">
                    <Route className="w-6 h-6 flex-shrink-0 text-primary" />
                    <div className="flex-grow">
                        <p className="font-semibold">Adventures</p>
                        <p className="text-sm text-muted-foreground">Journeys you've taken and memories you've made.</p>
                    </div>
                    <p className="font-bold text-lg sm:ml-auto">{relatedAdventures.length}</p>
                </div>
            </Link>
        </CardContent>
    </Card>
  )

  return (
    <div className="space-y-8">
        <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" onClick={() => router.back()}>
                <ArrowLeft className="w-5 h-5"/>
            </Button>
            <h1 className="text-2xl font-bold sm:hidden">Back to Garage</h1>
            <h1 className="text-2xl font-bold hidden sm:block">Vehicle Details</h1>
        </div>
        <Card>
            <CardHeader className="flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <CardTitle className="text-3xl">{vehicle.brand} {vehicle.model}</CardTitle>
                    <CardDescription className="text-base">
                        {vehicle.year}
                    </CardDescription>
                </div>
                 <div className="flex gap-2 w-full sm:w-auto">
                    <Button asChild variant="outline" className="w-full sm:w-auto">
                        <Link href={`/garage/${vehicle.id}/gallery`}>
                            <Images className="w-4 h-4 mr-2" />
                            Gallery
                        </Link>
                    </Button>
                    <Button asChild className="w-full sm:w-auto">
                        <Link href={`/garage/${vehicle.id}/edit`}>
                            <Pencil className="w-4 h-4 mr-2" />
                            Edit
                        </Link>
                    </Button>
                 </div>
            </CardHeader>
            <CardContent>
                <div className="grid md:grid-cols-2 gap-8">
                    <div className="relative aspect-video rounded-lg overflow-hidden">
                        <Image src={vehicle.photoURL} alt={`${vehicle.brand} ${vehicle.model}`} fill className="object-cover" data-ai-hint={vehicleImageHint} />
                    </div>
                    <div className="space-y-6">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                            <div>
                                <p className="text-muted-foreground">Odometer</p>
                                <p className="font-semibold text-lg">{vehicle.odometer.toLocaleString()} km</p>
                            </div>
                             <div>
                                <p className="text-muted-foreground">Plate Number</p>
                                <p className="font-semibold text-lg">{vehicle.plate}</p>
                            </div>
                            <div>
                                <p className="text-muted-foreground">Fuel Type</p>
                                <p className="font-semibold text-lg">{vehicle.fuelType}</p>
                            </div>
                            <div>
                                <p className="text-muted-foreground">Engine</p>
                                <p className="font-semibold">{vehicle.specs?.engine || 'N/A'}</p>
                            </div>
                            <div>
                                <p className="text-muted-foreground">VIN</p>
                                <p className="font-semibold">{vehicle.vin || 'N/A'}</p>
                            </div>
                            <div>
                                <p className="text-muted-foreground">Engine Number</p>
                                <p className="font-semibold">{vehicle.engineNumber || 'N/A'}</p>
                            </div>
                            <div>
                                <p className="text-muted-foreground">Manufactured</p>
                                <p className="font-semibold"><FormattedDate dateString={vehicle.manufacturedDate} /></p>
                            </div>
                            <div>
                                <p className="text-muted-foreground">Purchased</p>
                                <p className="font-semibold"><FormattedDate dateString={vehicle.purchasedDate} /></p>
                            </div>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
        
        <VehicleSummaryList />

        <div className="grid lg:grid-cols-2 gap-8">
            <Card>
                <CardHeader className="flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <CardTitle>Customizations</CardTitle>
                        <CardDescription>You have {customizations.length} customizations installed.</CardDescription>
                    </div>
                    <Button asChild className="w-full sm:w-auto">
                    <Link href={`/garage/${vehicle.id}/customizations`}>
                        <Settings className="w-4 h-4 mr-2" />
                        Manage
                    </Link>
                    </Button>
                </CardHeader>
                <CardContent>
                    {customizations.length > 0 ? (
                        <div className="space-y-4">
                            {customizationsToShow.map(customization => {
                                const imageHint = placeholderImages.find(p => p.imageUrl === customization.photoURL)?.imageHint || 'motorcycle part';
                                return (
                                <div key={customization.id} className="flex items-center gap-4">
                                    <div className="relative w-16 h-12 rounded-md overflow-hidden">
                                        {customization.photoURL && <Image src={customization.photoURL} alt={customization.name} fill className="object-cover" data-ai-hint={imageHint}/>}
                                    </div>
                                    <div>
                                        <p className="font-semibold">{customization.name}</p>
                                        <Badge variant="secondary" className="capitalize text-xs">{customization.type}</Badge>
                                    </div>
                                </div>
                            )})}
                            {customizations.length > customizationsToShow.length && (
                                <div className="pt-2">
                                    <Link href={`/garage/${vehicle.id}/customizations`} className="text-sm font-semibold text-primary hover:underline flex items-center">
                                        <MoreHorizontal className="w-4 h-4 mr-1" />
                                        View all {customizations.length} customizations
                                    </Link>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="text-center py-4 border-2 border-dashed rounded-lg">
                            <p className="text-muted-foreground mb-2">No customizations added yet.</p>
                            <Button asChild variant="outline" className="w-full sm:w-auto">
                                <Link href={`/garage/customizations/add`}>
                                    <Plus className="w-4 h-4 mr-2" />
                                    Add First Customization
                                </Link>
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <CardTitle>Fixing Todos</CardTitle>
                        <CardDescription>You have {todos.length} tasks, {urgentTodosCount} are urgent.</CardDescription>
                    </div>
                     <Button asChild className="w-full sm:w-auto">
                        <Link href={`/garage/${vehicle.id}/todos`}>
                            <Hammer className="w-4 h-4 mr-2" />
                            Manage Todos
                        </Link>
                    </Button>
                </CardHeader>
                <CardContent>
                    {todos.length > 0 ? (
                    <div className="space-y-4">
                        {todos.slice(0, 3).map(todo => (
                            <div key={todo.id} className="flex items-center gap-4">
                                <Checkbox id={`todo-${todo.id}`} checked={todo.isDone} onClick={() => handleTodoToggle(todo.id)} />
                                <div className="flex-1">
                                    <label htmlFor={`todo-${todo.id}`} className={`font-semibold ${todo.isDone ? 'line-through text-muted-foreground' : ''}`}>
                                        {todo.title}
                                    </label>
                                </div>
                                {todo.isUrgent && !todo.isDone && <Badge variant="destructive">Urgent</Badge>}
                            </div>
                        ))}
                         {todos.length > 3 && (
                                <div className="pt-2">
                                    <Link href={`/garage/${vehicle.id}/todos`} className="text-sm font-semibold text-primary hover:underline flex items-center">
                                        <MoreHorizontal className="w-4 h-4 mr-1" />
                                        View all {todos.length} todos
                                    </Link>
                                </div>
                            )}
                    </div>
                    ) : (
                        <div className="text-center py-4 border-2 border-dashed rounded-lg">
                            <p className="text-muted-foreground mb-2">No fixing todos for this vehicle yet.</p>
                            <Button asChild className="w-full sm:w-auto">
                                <Link href={`/garage/${vehicle.id}/todos/add`}>
                                    <Plus className="w-4 h-4 mr-2" />
                                    Add First Todo
                                </Link>
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>

        <Card>
          <CardHeader className="flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                  <CardTitle>Maintenance</CardTitle>
                  <CardDescription>{activeMaintenance.length} upcoming plans and {historyMaintenanceCount} logs in history.</CardDescription>
              </div>
              <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                <Button asChild className="flex-1 sm:flex-none">
                    <Link href={`/garage/${vehicle.id}/maintenance/add`}>
                        <Plus className="w-4 h-4 mr-2" />
                        Add Plan
                    </Link>
                </Button>
                <Button asChild variant="outline" className="flex-1 sm:flex-none">
                    <Link href={`/garage/${vehicle.id}/maintenance`}>
                        <Wrench className="w-4 h-4 mr-2" />
                        Manage Plans
                    </Link>
                </Button>
              </div>
          </CardHeader>
          <CardContent>
            {activeMaintenance.length > 0 ? (
              <div className="space-y-4">
                  {activeMaintenance.slice(0, 3).map(item => {
                      return (
                      <Link key={item.id} href={`/garage/${vehicle.id}/maintenance/${item.id}/edit`} className="block">
                        <div className="flex items-start gap-4 p-3 border rounded-lg hover:bg-muted/50">
                            <div className="flex-1 space-y-1">
                              <div className="flex justify-between items-center">
                                  <p className="font-semibold">{item.type}</p>
                                  {getStatusBadge(item.status)}
                              </div>
                              <p className="text-xs text-muted-foreground">Planned for: <FormattedDate dateString={item.plannedDate} /></p>
                              {item.planNotes && <p className="text-sm text-muted-foreground">{item.planNotes}</p>}
                            </div>
                        </div>
                      </Link>
                  )})}
                   {activeMaintenance.length > 3 && (
                        <div className="pt-2">
                             <Link href={`/garage/${vehicle.id}/maintenance`} className="text-sm font-semibold text-primary hover:underline flex items-center">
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
                        <Link href={`/garage/${vehicle.id}/maintenance/add`}>
                            <Plus className="w-4 h-4 mr-2" />
                            Create First Plan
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
                    <CardDescription>You have {relatedRoutes.length} routes planned for this vehicle.</CardDescription>
                </div>
                 <Button asChild className="w-full sm:w-auto">
                    <Link href="/plan">
                        <Plus className="w-4 h-4 mr-2" />
                        New Plan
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
                                    <p className="text-sm text-muted-foreground truncate">{route.description}</p>
                                </div>
                                <div className="flex gap-2 w-full sm:w-auto flex-shrink-0">
                                    <Button asChild variant="outline" className="flex-1">
                                        <Link href={`/plan/${route.id}`}>
                                            View
                                        </Link>
                                    </Button>
                                    <Button asChild className="flex-1">
                                         <Link href={`/ride?routeId=${route.id}`}>
                                            Start
                                        </Link>
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-muted-foreground text-center py-4 border-2 border-dashed rounded-lg">No routes planned for this vehicle yet.</p>
                )}
            </CardContent>
        </Card>

        <Card>
            <CardHeader className="flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <CardTitle>Adventures</CardTitle>
                    <CardDescription>You've taken this vehicle on {relatedAdventures.length} logged adventures.</CardDescription>
                </div>
                 <Button asChild variant="outline" className="w-full sm:w-auto">
                    <Link href="/logbook">
                        <Notebook className="w-4 h-4 mr-2" />
                        View Logbook
                    </Link>
                </Button>
            </CardHeader>
            <CardContent>
                {relatedAdventures.length > 0 ? (
                    <div className="flex flex-wrap gap-4">
                        {relatedAdventures.map(post => {
                          const imageHint = placeholderImages.find(p => p.imageUrl === post.mediaURL)?.imageHint || 'mountain landscape';
                          return (
                            <Link key={post.id} href={`/logbook/${post.adventureLogId}`} className="flex-grow basis-full sm:basis-[calc(50%-0.5rem)] lg:basis-[calc(33.33%-1rem)]">
                                <Card className="overflow-hidden h-full group">
                                    <div className="relative aspect-video">
                                        <Image src={post.mediaURL} alt={post.caption} fill className="object-cover group-hover:scale-105 transition-transform duration-300" data-ai-hint={imageHint} />
                                    </div>
                                    <CardContent className="p-3">
                                        <p className="font-semibold text-sm truncate">{post.caption}</p>
                                        <p className="text-xs text-muted-foreground"><FormattedDate dateString={post.createdAt} /></p>
                                    </CardContent>
                                </Card>
                            </Link>
                        )})}
                    </div>
                ) : (
                     <p className="text-muted-foreground text-center py-4 border-2 border-dashed rounded-lg">No adventures logged with this vehicle yet.</p>
                )}
            </CardContent>
        </Card>
    </div>
  )
}
