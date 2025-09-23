

'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { maintenanceItems as allMaintenanceItems, todos as allTodos, customizations as allCustomizations, adventurePosts, workshops, vehicles as allVehicles } from "@/lib/data"
import Image from "next/image"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { Plus, Pencil, Wrench, Settings, ArrowLeft, Images, MoreHorizontal, Bot, User, Hammer, MapPin } from "lucide-react"
import type { Vehicle, SavedRoute, Todo, Workshop } from "@/lib/types";
import { notFound, useRouter } from 'next/navigation';
import { Checkbox } from "@/components/ui/checkbox";
import { format } from "date-fns";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, query, where } from "firebase/firestore";

function FormattedDate({ dateString }: { dateString: string }) {
  const [formattedDate, setFormattedDate] = useState('');

  useEffect(() => {
    // This ensures the date is only formatted on the client, avoiding hydration mismatch.
    if (dateString) {
      setFormattedDate(format(new Date(dateString), 'MMM d, yyyy'));
    }
  }, [dateString]);

  return <>{formattedDate || '...'}</>;
}


function VehicleDetailClient({ vehicle }: { vehicle: Vehicle;}) {
  const router = useRouter();
  const { toast } = useToast();
  
  const [maintenanceItems] = useState(allMaintenanceItems.filter(m => m.vehicleId === vehicle.id));
  const [todos, setTodos] = useState<Todo[]>(allTodos.filter(t => t.vehicleId === vehicle.id));
  const [customizations] = useState(allCustomizations.filter(c => c.vehicleId === vehicle.id));
  const [relatedAdventures] = useState(adventurePosts.filter(p => p.vehicleId === vehicle.id));
  const [relatedRoutes, setRelatedRoutes] = useState<SavedRoute[]>([]);
  
  const urgentTodos = todos.filter(t => t.isUrgent && !t.isDone).length;
  const customizationsToShow = customizations.slice(0, 3);
  
  useEffect(() => {
    if (!vehicle.id) return;
    const q = query(collection(db, "savedRoutes"), where("vehicleId", "==", vehicle.id));
    const unsub = onSnapshot(q, (snapshot) => {
      const routesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as SavedRoute));
      setRelatedRoutes(routesData);
    });
    return () => unsub();
  }, [vehicle.id]);


  const getStatusColor = (dueDate: string | number, type: string) => {
    if (type === 'STNK' || type === 'Insurance') {
        const due = new Date(dueDate as string);
        const now = new Date();
        const diffDays = (due.getTime() - now.getTime()) / (1000 * 3600 * 24);
        if (diffDays < 0) return 'bg-red-500';
        if (diffDays < 30) return 'bg-yellow-500';
        return 'bg-green-500';
    }
    const due = Number(dueDate);
    if (!vehicle) return 'bg-gray-400';
    const diff = due - vehicle.odometer;
    if (diff < 0) return 'bg-red-500';
    if (diff < 1000) return 'bg-yellow-500';
    return 'bg-green-500';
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

  return (
    <div className="space-y-8">
        <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" onClick={() => router.back()}>
                <ArrowLeft className="w-5 h-5"/>
            </Button>
            <h1 className="text-2xl font-bold">Back to Garage</h1>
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
                            View Gallery
                        </Link>
                    </Button>
                    <Button asChild className="w-full sm:w-auto">
                        <Link href={`/garage/${vehicle.id}/edit`}>
                            <Pencil className="w-4 h-4 mr-2" />
                            Edit Vehicle
                        </Link>
                    </Button>
                 </div>
            </CardHeader>
            <CardContent>
                <div className="grid md:grid-cols-2 gap-8">
                    <div className="relative aspect-video rounded-lg overflow-hidden">
                        <Image src={vehicle.photoURL} alt={`${vehicle.brand} ${vehicle.model}`} fill className="object-cover" data-ai-hint="motorcycle custom" />
                    </div>
                    <div className="space-y-6">
                        <div className="grid grid-cols-2 gap-4 text-sm">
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
                                <p className="text-muted-foreground">Urgent Fixes</p>
                                 {urgentTodos > 0 ? (
                                    <p className="font-semibold text-lg text-destructive">{urgentTodos} item(s)</p>
                                ) : (
                                    <p className="font-semibold text-lg text-green-500">All clear</p>
                                )}
                            </div>
                            <div>
                                <p className="text-muted-foreground">Manufactured</p>
                                <p className="font-semibold">{vehicle.manufacturedDate ? <FormattedDate dateString={vehicle.manufacturedDate} /> : 'N/A'}</p>
                            </div>
                            <div>
                                <p className="text-muted-foreground">Purchased</p>
                                <p className="font-semibold">{vehicle.purchasedDate ? <FormattedDate dateString={vehicle.purchasedDate} /> : 'N/A'}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>

        <Card>
            <CardHeader className="flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <CardTitle>Customizations</CardTitle>
                    <CardDescription>You have {customizations.length} customizations installed.</CardDescription>
                </div>
                <Button asChild>
                  <Link href={`/garage/${vehicle.id}/customizations`}>
                    <Settings className="w-4 h-4 mr-2" />
                    Manage
                  </Link>
                </Button>
            </CardHeader>
            <CardContent>
                 {customizations.length > 0 ? (
                    <div className="space-y-4">
                        {customizationsToShow.map(customization => (
                             <div key={customization.id} className="flex items-center gap-4">
                                <div className="relative w-16 h-12 rounded-md overflow-hidden">
                                    {customization.photoURL && <Image src={customization.photoURL} alt={customization.name} fill className="object-cover" data-ai-hint="motorcycle part"/>}
                                </div>
                                <div>
                                    <p className="font-semibold">{customization.name}</p>
                                    <Badge variant="secondary" className="capitalize text-xs">{customization.type}</Badge>
                                </div>
                            </div>
                        ))}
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
                        <Button asChild variant="outline">
                            <Link href={`/garage/${vehicle.id}/customizations/add`}>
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
                    <CardDescription>Track urgent and non-urgent repairs for your vehicle.</CardDescription>
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                     <Button asChild className="flex-1 sm:flex-none">
                        <Link href={`/garage/${vehicle.id}/todos/add`}>
                            <Plus className="w-4 h-4 mr-2" />
                            Add Todo
                        </Link>
                    </Button>
                    <Button asChild variant="outline" className="flex-1 sm:flex-none">
                        <Link href={`/garage/${vehicle.id}/todos`}>
                            <Hammer className="w-4 h-4 mr-2" />
                            Manage Todos
                        </Link>
                    </Button>
                </div>
            </CardHeader>
            <CardContent>
                {todos.length > 0 ? (
                <div className="space-y-4">
                    {todos.map(todo => (
                        <div key={todo.id} className="flex items-center gap-4">
                            <Checkbox id={`todo-${todo.id}`} checked={todo.isDone} onClick={() => handleTodoToggle(todo.id)} />
                            <div className="flex-1">
                                <label htmlFor={`todo-${todo.id}`} className={`font-semibold ${todo.isDone ? 'line-through text-muted-foreground' : ''}`}>
                                    {todo.title}
                                </label>
                                {todo.notes && <p className="text-sm text-muted-foreground">{todo.notes}</p>}
                            </div>
                            {todo.isUrgent && !todo.isDone && <Badge variant="destructive">Urgent</Badge>}
                        </div>
                    ))}
                </div>
                ) : (
                    <div className="text-center py-4 border-2 border-dashed rounded-lg">
                        <p className="text-muted-foreground mb-2">No fixing todos for this vehicle yet.</p>
                         <Button asChild>
                            <Link href={`/garage/${vehicle.id}/todos/add`}>
                                <Plus className="w-4 h-4 mr-2" />
                                Add First Todo
                            </Link>
                        </Button>
                    </div>
                )}
            </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                  <CardTitle>Maintenance Log & Schedule</CardTitle>
                  <CardDescription>Keep track of all your vehicle's service needs.</CardDescription>
              </div>
              <div className="flex gap-2 w-full sm:w-auto">
                <Button asChild className="flex-1 sm:flex-none">
                    <Link href={`/garage/${vehicle.id}/maintenance/add`}>
                        <Plus className="w-4 h-4 mr-2" />
                        Add Log
                    </Link>
                </Button>
                <Button asChild variant="outline" className="flex-1 sm:flex-none">
                    <Link href={`/garage/${vehicle.id}/maintenance`}>
                        <Wrench className="w-4 h-4 mr-2" />
                        Manage Logs
                    </Link>
                </Button>
              </div>
          </CardHeader>
          <CardContent>
            {maintenanceItems.length > 0 ? (
              <div className="space-y-6">
                  {maintenanceItems.map(item => {
                      const workshop = getWorkshop(item.workshopId);
                      return (
                      <div key={item.id} className="flex items-start gap-4">
                          <div className={`w-3 h-10 rounded-full flex-shrink-0 ${getStatusColor(item.dueAtOrKm, item.type)}`}></div>
                          <div className="flex-1 space-y-2">
                              <div>
                                <p className="font-semibold">{item.type}</p>
                                {item.notes && <p className="text-sm text-muted-foreground">{item.notes}</p>}
                              </div>
                              {workshop && (
                                <div className="p-3 bg-muted/50 rounded-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                                    <div>
                                        <p className="font-semibold text-sm">{workshop.name}</p>
                                        <p className="text-xs text-muted-foreground">{workshop.address}</p>
                                    </div>
                                    <Button asChild size="sm" className="w-full sm:w-auto">
                                        <a href={generateGoogleMapsUrl(workshop.address)} target="_blank" rel="noopener noreferrer">
                                            <MapPin className="w-3 h-3 mr-2" />
                                            Go Now
                                        </a>
                                    </Button>
                                </div>
                              )}
                              {typeof item.dueAtOrKm === 'number' && typeof item.lastDoneAtOrKm === 'number' ? (
                                  <>
                                      <Progress value={((vehicle.odometer - item.lastDoneAtOrKm) / (item.dueAtOrKm - item.lastDoneAtOrKm)) * 100} className="h-2 mt-2" />
                                      <p className="text-xs text-muted-foreground mt-1 text-right">Due at {item.dueAtOrKm.toLocaleString()} km</p>
                                  </>
                              ) : (
                                  <p className="text-xs text-muted-foreground mt-1">Due on <FormattedDate dateString={item.dueAtOrKm as string} /></p>
                              )}
                          </div>
                      </div>
                  )})}
              </div>
              ) : (
                <div className="text-center py-4 border-2 border-dashed rounded-lg">
                    <p className="text-muted-foreground mb-2">No maintenance logs for this vehicle yet.</p>
                     <Button asChild>
                        <Link href={`/garage/${vehicle.id}/maintenance/add`}>
                            <Plus className="w-4 h-4 mr-2" />
                            Add First Log
                        </Link>
                    </Button>
                </div>
              )}
          </CardContent>
        </Card>

        <Card>
            <CardHeader className="flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <CardTitle>Related Adventures</CardTitle>
                    <CardDescription>See all the trips you've taken with this vehicle.</CardDescription>
                </div>
            </CardHeader>
            <CardContent>
                {relatedAdventures.length > 0 ? (
                    <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
                        {relatedAdventures.map(post => (
                        <Link key={post.id} href={`/logbook/${post.adventureLogId}`}>
                            <Card className="overflow-hidden h-full group">
                                <div className="relative aspect-video">
                                    <Image src={post.mediaURL} alt={post.caption} fill className="object-cover group-hover:scale-105 transition-transform duration-300" data-ai-hint="mountain landscape" />
                                </div>
                                <CardContent className="p-3">
                                    <p className="font-semibold text-sm truncate">{post.caption}</p>
                                    <p className="text-xs text-muted-foreground"><FormattedDate dateString={post.createdAt} /></p>
                                </CardContent>
                            </Card>
                        </Link>
                        ))}
                    </div>
                ) : (
                    <p className="text-muted-foreground">No adventures logged with this vehicle yet.</p>
                )}
            </CardContent>
        </Card>

        <Card>
            <CardHeader className="flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <CardTitle>Related Route Plans</CardTitle>
                    <CardDescription>Routes you have planned for this vehicle.</CardDescription>
                </div>
                 <Button asChild>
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
                            <Link key={route.id} href={`/plan/${route.id}`}>
                                <div className="border p-4 rounded-lg hover:bg-muted/50">
                                    <div className="flex items-center gap-2 mb-1">
                                        <h3 className="font-semibold">{route.name}</h3>
                                        <Badge variant={route.createdBy === 'ai' ? 'default' : 'secondary'} className="text-xs">
                                            {route.createdBy === 'ai' ? <Bot className="w-3 h-3 mr-1" /> : <User className="w-3 h-3 mr-1" />}
                                            {route.createdBy === 'ai' ? 'AI-Generated' : 'User-Created'}
                                        </Badge>
                                    </div>
                                    <p className="text-sm text-muted-foreground truncate">{route.description}</p>
                                </div>
                            </Link>
                        ))}
                    </div>
                ) : (
                    <p className="text-muted-foreground">No routes planned for this vehicle yet.</p>
                )}
            </CardContent>
        </Card>
    </div>
  )
}


export default function VehicleDetailPage({ params }: { params: { id: string } }) {
  // In a real app with auth, you'd fetch this from a DB.
  // For now, we'll just find it in our static data.
  const vehicle = allVehicles.find(b => b.id === params.id);

  if (!vehicle) {
    notFound();
  }
  
  return <VehicleDetailClient vehicle={vehicle} />;
}
