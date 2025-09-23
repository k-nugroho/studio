
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { notFound, useRouter } from 'next/navigation';
import { vehicles, todos as allTodos } from '@/lib/data';
import type { Vehicle, Todo } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Plus, Pencil, Trash2 } from 'lucide-react';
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

function ManageTodosClient({ vehicleId }: { vehicleId: string }) {
  const router = useRouter();
  const { toast } = useToast();
  
  const [vehicle] = useState<Vehicle | undefined>(vehicles.find(b => b.id === vehicleId));
  const [todos, setTodos] = useState<Todo[]>(allTodos.filter(t => t.vehicleId === vehicleId));

  if (!vehicle) {
    notFound();
  }

  const handleDelete = (todoId: string) => {
    const newTodos = todos.filter(t => t.id !== todoId);
    setTodos(newTodos);
    
    const globalIndex = allTodos.findIndex(t => t.id === todoId);
    if (globalIndex > -1) {
        allTodos.splice(globalIndex, 1);
    }
    toast({
      title: "Todo Deleted",
      description: "The todo item has been removed.",
    });
  };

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

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className='flex items-center gap-4'>
            <Button variant="outline" size="icon" asChild>
                <Link href={`/garage/${vehicleId}`}>
                    <ArrowLeft />
                </Link>
            </Button>
            <div>
                <h1 className="text-2xl font-bold">Manage Todos</h1>
                <p className="text-muted-foreground">For {vehicle.brand} {vehicle.model}</p>
            </div>
        </div>
        <Button asChild className="w-full sm:w-auto">
          <Link href={`/garage/${vehicleId}/todos/add`}>
            <Plus className="w-4 h-4 mr-2" />
            Add Todo
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Todo Items</CardTitle>
          <CardDescription>You have {todos.length} todo items for this vehicle.</CardDescription>
        </CardHeader>
        <CardContent>
          {todos.length > 0 ? (
            <div className="space-y-4">
              {todos.map(todo => (
                <div key={todo.id} className="flex flex-col sm:flex-row items-start sm:items-center gap-4 border p-4 rounded-lg">
                    <div className="flex items-center gap-4 flex-1">
                        <Checkbox id={`todo-manage-${todo.id}`} checked={todo.isDone} onClick={() => handleTodoToggle(todo.id)} />
                        <div className="flex-1">
                            <label htmlFor={`todo-manage-${todo.id}`} className={`font-semibold ${todo.isDone ? 'line-through text-muted-foreground' : ''}`}>
                                {todo.title}
                            </label>
                            {todo.notes && <p className="text-sm text-muted-foreground">{todo.notes}</p>}
                        </div>
                    </div>
                    <div className="flex items-center gap-4 w-full sm:w-auto">
                        {todo.isUrgent && !todo.isDone && <Badge variant="destructive" className="w-full justify-center sm:w-auto">Urgent</Badge>}

                        <div className="flex gap-2 ml-auto">
                            <Button variant="outline" size="icon" asChild>
                                <Link href={`/garage/${vehicleId}/todos/${todo.id}/edit`}>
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
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">No todos added for this vehicle yet.</p>
              <Button asChild>
                <Link href={`/garage/${vehicleId}/todos/add`}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Your First Todo
                </Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function ManageTodosPage({ params }: { params: { id: string } }) {
    const vehicleId = params.id;
    return <ManageTodosClient vehicleId={vehicleId} />;
}
