
'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import type { Vehicle, Todo } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Plus, Pencil, Trash2, Loader2, Bike } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { useToast } from '@/hooks/use-toast';
import { Checkbox } from '@/components/ui/checkbox';
import { useAuth } from '@/hooks/use-auth.tsx';
import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, query, where, onSnapshot, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from '@/components/ui/separator';

export default function ManageTodosClient() {
  const router = useRouter();
  const { toast } = useToast();
  const { user, isLoading: isAuthLoading } = useAuth();
  const searchParams = useSearchParams();

  const [todos, setTodos] = useState<Todo[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [filter, setFilter] = useState(searchParams.get('vehicleId') || 'all');

  useEffect(() => {
    if (!user) {
        if (!isAuthLoading) setIsLoading(false);
        return;
    }
    
    setIsLoading(true);
    let todosQuery;
    
    if (filter === 'all') {
        todosQuery = query(collection(db, "todos"), where("ownerId", "==", user.uid));
    } else if (filter === 'unassigned') {
        todosQuery = query(collection(db, "todos"), where("ownerId", "==", user.uid), where("vehicleId", "==", null));
    } else {
        todosQuery = query(collection(db, "todos"), where("ownerId", "==", user.uid), where("vehicleId", "==", filter));
    }

    const unsubTodos = onSnapshot(todosQuery, (snapshot) => {
        setTodos(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Todo)));
        setIsLoading(false);
    });

    const qVehicles = query(collection(db, "vehicles"), where("ownerId", "==", user.uid));
    const unsubVehicles = onSnapshot(qVehicles, (snapshot) => {
        setVehicles(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Vehicle)));
    });

    return () => {
        unsubTodos();
        unsubVehicles();
    };
  }, [user, isAuthLoading, filter]);

  const handleDelete = async (todoId: string) => {
    try {
        await deleteDoc(doc(db, "todos", todoId));
        toast({
          title: "Todo Deleted",
          description: "The todo item has been removed.",
        });
    } catch (error) {
        console.error("Error deleting todo:", error);
        toast({ variant: "destructive", title: "Error", description: "Could not delete todo." });
    }
  };

  const handleTodoToggle = async (todoId: string, currentStatus: boolean) => {
    const todoRef = doc(db, 'todos', todoId);
    try {
        await updateDoc(todoRef, { isDone: !currentStatus });
        toast({
            title: "Todo Updated",
            description: `Todo status has been changed.`,
        });
    } catch(error) {
        console.error("Error updating todo:", error);
        toast({ variant: "destructive", title: "Error", description: "Could not update todo." });
    }
  }

  const getVehicleName = (vehicleId?: string) => {
    if (!vehicleId) return "General";
    const vehicle = vehicles.find(v => v.id === vehicleId);
    return vehicle ? `${vehicle.brand} ${vehicle.model}` : "Unknown Vehicle";
  }

  if (isAuthLoading) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className='flex items-center gap-4'>
            <Button variant="outline" size="icon" asChild>
                <Link href={`/garage/corner`}>
                    <ArrowLeft />
                </Link>
            </Button>
            <div>
                <h1 className="text-2xl font-bold">Manage Todos</h1>
                <p className="text-muted-foreground">All your general and vehicle-specific tasks.</p>
            </div>
        </div>
        <Button asChild className="w-full sm:w-auto">
          <Link href={`/garage/corner/todos/add`}>
            <Plus className="w-4 h-4 mr-2" />
            Add Todo
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <CardTitle>Todo List</CardTitle>
                    <CardDescription>You have {todos.length} todo items in this view.</CardDescription>
                </div>
                <div className="w-full sm:w-64">
                    <Select value={filter} onValueChange={setFilter}>
                        <SelectTrigger>
                            <SelectValue placeholder="Filter by vehicle..." />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Vehicles</SelectItem>
                            <SelectItem value="unassigned">General (Unassigned)</SelectItem>
                            <Separator className="my-1"/>
                            {vehicles.map(v => (
                                <SelectItem key={v.id} value={v.id}>{v.brand} {v.model}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>
        </CardHeader>
        <CardContent>
            {isLoading ? (
                <div className="flex justify-center items-center h-48"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
            ) : todos.length > 0 ? (
                <div className="space-y-4">
                {todos.map(todo => (
                    <div key={todo.id} className="flex flex-col sm:flex-row items-start sm:items-center gap-4 border p-4 rounded-lg">
                        <div className="flex items-start sm:items-center gap-4 flex-1">
                            <Checkbox id={`todo-manage-${todo.id}`} checked={todo.isDone} onClick={() => handleTodoToggle(todo.id, todo.isDone)} className="mt-1 sm:mt-0"/>
                            <div className="flex-1">
                                <label htmlFor={`todo-manage-${todo.id}`} className={`font-semibold ${todo.isDone ? 'line-through text-muted-foreground' : ''}`}>
                                    {todo.title}
                                </label>
                                {todo.notes && <p className="text-sm text-muted-foreground">{todo.notes}</p>}
                                <div className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                                    <Bike className="w-3 h-3" />
                                    {getVehicleName(todo.vehicleId)}
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-4 self-end sm:self-center">
                            {todo.isUrgent && !todo.isDone && <Badge variant="destructive" className="w-full justify-center sm:w-auto">Urgent</Badge>}

                            <div className="flex gap-2 ml-auto">
                                <Button variant="outline" size="icon" asChild>
                                    <Link href={`/garage/corner/todos/${todo.id}/edit`}>
                                        <Pencil className="w-4 h-4" />
                                    </Link>
                                </Button>
                                <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <Button variant="destructive" size="icon">
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            This action cannot be undone. This will permanently delete this todo item.
                                        </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                        <AlertDialogAction onClick={() => handleDelete(todo.id)}>
                                            Delete
                                        </AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                            </div>
                        </div>
                    </div>
                ))}
                </div>
            ) : (
                <div className="text-center py-12 border-2 border-dashed rounded-lg">
                <p className="text-muted-foreground mb-4">No todos found for this filter.</p>
                <Button asChild>
                    <Link href={`/garage/corner/todos/add`}>
                        <Plus className="w-4 h-4 mr-2" />
                        Add a Todo
                    </Link>
                </Button>
                </div>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
