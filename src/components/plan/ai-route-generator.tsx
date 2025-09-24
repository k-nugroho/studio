
'use client'

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import {
  Card,
  CardContent,
  CardFooter,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Loader2 } from "lucide-react"
import { getAiRouteSuggestion } from "@/app/actions"
import type { GenerateRouteSuggestionOutput } from "@/ai/flows/ai-route-suggestion"
import AiRouteSuggestion from "./ai-route-suggestion"
import { useToast } from "@/hooks/use-toast"
import { Textarea } from "../ui/textarea"
import type { Vehicle, User } from "@/lib/types"
import { useAuth } from '@/hooks/use-auth.tsx';
import { collection, query, where, onSnapshot } from "firebase/firestore"
import { db } from "@/lib/firebase"

const formSchema = z.object({
  prompt: z.string().min(10, "Please describe the ride you're looking for."),
  vehicleId: z.string({ required_error: "Please select a vehicle."}),
})

export default function AiRouteGenerator() {
  const [isLoading, setIsLoading] = useState(false)
  const [suggestion, setSuggestion] = useState<GenerateRouteSuggestionOutput | null>(null)
  const { toast } = useToast()
  const { user: currentUser, isLoading: isAuthLoading } = useAuth();
  const [userVehicles, setUserVehicles] = useState<Vehicle[]>([]);

  useEffect(() => {
    if (!currentUser) return;
    const q = query(collection(db, "vehicles"), where("ownerId", "==", currentUser.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setUserVehicles(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Vehicle)));
    });
    return () => unsubscribe();
  }, [currentUser]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      prompt: "",
      vehicleId: userVehicles.length > 0 ? userVehicles[0].id : undefined,
    },
  });
  
  // Update default vehicleId when vehicles load
  useEffect(() => {
      if (userVehicles.length > 0 && !form.getValues('vehicleId')) {
          form.setValue('vehicleId', userVehicles[0].id);
      }
  }, [userVehicles, form]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true)
    setSuggestion(null)
    
    const selectedVehicle = userVehicles.find(b => b.id === values.vehicleId);
    if (!selectedVehicle || !currentUser) {
        toast({
            variant: "destructive",
            title: "Error",
            description: "Selected vehicle or user not found.",
        });
        setIsLoading(false);
        return;
    }

    const vehicleDetails = `
        Brand: ${selectedVehicle.brand} ${selectedVehicle.model} (${selectedVehicle.year})
        Odometer: ${selectedVehicle.odometer} km
        Fuel Brand: ${selectedVehicle.fuelBrand}
        Engine: ${selectedVehicle.specs?.engine || 'N/A'}
        Average Speed: ${selectedVehicle.specs?.avgSpeed || 'N/A'} km/h
        Fuel Consumption: ${selectedVehicle.specs?.fuelConsumption || 'N/A'} km/L
    `;

    const riderProfile = `
        Name: ${currentUser.name}
        Riding Style: ${currentUser.ridingStyle || 'N/A'}
    `;

    try {
      const result = await getAiRouteSuggestion({
          prompt: values.prompt,
          bikeDetails: vehicleDetails,
          riderProfile: riderProfile,
      })
      setSuggestion(result)
    } catch (error) {
      console.error("Failed to get AI route suggestion:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to generate route suggestion. Please try again.",
      })
    } finally {
      setIsLoading(false)
    }
  }

  if (suggestion) {
    return <AiRouteSuggestion suggestion={suggestion} onReset={() => { setSuggestion(null); form.reset(); }} />
  }

  if (isAuthLoading) {
      return <div className="flex justify-center items-center h-48"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
  }

  return (
    <Card>
      <Form {...form}>
        <form onSubmit={form. handleSubmit(onSubmit)}>
          <CardContent className="space-y-6 pt-6">
            <FormField
              control={form.control}
              name="vehicleId"
              render={({ field }) => (
                  <FormItem>
                  <FormLabel>Select Your Vehicle</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                      <SelectTrigger>
                          <SelectValue placeholder="Which vehicle are you taking?" />
                      </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {userVehicles.length > 0 ? userVehicles.map(vehicle => (
                            <SelectItem key={vehicle.id} value={vehicle.id}>
                                {vehicle.brand} {vehicle.model} ({vehicle.year})
                            </SelectItem>
                        )) : <SelectItem value="none" disabled>No vehicles available</SelectItem>}
                      </SelectContent>
                  </Select>
                  <FormMessage />
                  </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="prompt"
              render={({ field }) => (
                  <FormItem>
                  <FormLabel>What kind of ride are you looking for?</FormLabel>
                  <FormControl>
                      <Textarea 
                        placeholder="e.g., 'A short, scenic ride for this afternoon with some nice coffee spots.' or 'A challenging full-day trip through mountain roads.'" 
                        className="resize-none"
                        rows={4}
                        {...field} />
                  </FormControl>
                  <FormMessage />
                  </FormItem>
              )}
            />
          </CardContent>
          <CardFooter>
            <Button type="submit" disabled={isLoading} className="bg-accent hover:bg-accent/90 text-accent-foreground">
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Generate Route
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  )
}
