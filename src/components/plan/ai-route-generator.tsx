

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
import type { Ride, User } from "@/lib/types"
import { useAuth } from '@/hooks/use-auth.tsx';
import { collection, query, where, onSnapshot } from "firebase/firestore"
import { db } from "@/lib/firebase"

const formSchema = z.object({
  prompt: z.string().min(10, "Please describe the ride you're looking for."),
  rideId: z.string({ required_error: "Please select a ride."}),
})

export default function AiRouteGenerator() {
  const [isLoading, setIsLoading] = useState(false)
  const [suggestion, setSuggestion] = useState<GenerateRouteSuggestionOutput | null>(null)
  const { toast } = useToast()
  const { user: currentUser, isLoading: isAuthLoading } = useAuth();
  const [userRides, setUserRides] = useState<Ride[]>([]);

  useEffect(() => {
    if (!currentUser) return;
    const q = query(collection(db, "rides"), where("ownerId", "==", currentUser.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setUserRides(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Ride)));
    });
    return () => unsubscribe();
  }, [currentUser]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      prompt: "",
      rideId: userRides.length > 0 ? userRides[0].id : undefined,
    },
  });
  
  // Update default rideId when rides load
  useEffect(() => {
      if (userRides.length > 0 && !form.getValues('rideId')) {
          form.setValue('rideId', userRides[0].id);
      }
  }, [userRides, form]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true)
    setSuggestion(null)
    
    const selectedRide = userRides.find(b => b.id === values.rideId);
    if (!selectedRide || !currentUser) {
        toast({
            variant: "destructive",
            title: "Error",
            description: "Selected ride or user not found.",
        });
        setIsLoading(false);
        return;
    }

    const rideDetails = `
        Brand: ${selectedRide.brand} ${selectedRide.model} (${selectedRide.year})
        Odometer: ${selectedRide.odometer} km
        Fuel Brand: ${selectedRide.fuelBrand}
        Engine: ${selectedRide.specs?.engine || 'N/A'}
        Average Speed: ${selectedRide.specs?.avgSpeed || 'N/A'} km/h
        Fuel Consumption: ${selectedRide.specs?.fuelConsumption || 'N/A'} km/L
    `;

    const riderProfile = `
        Name: ${currentUser.name}
        Riding Style: ${currentUser.ridingStyle || 'N/A'}
    `;

    try {
      const result = await getAiRouteSuggestion({
          prompt: values.prompt,
          bikeDetails: rideDetails,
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
              name="rideId"
              render={({ field }) => (
                  <FormItem>
                  <FormLabel>Select Your Ride</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                      <SelectTrigger>
                          <SelectValue placeholder="Which ride are you taking?" />
                      </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {userRides.length > 0 ? userRides.map(ride => (
                            <SelectItem key={ride.id} value={ride.id}>
                                {ride.brand} {ride.model} ({ride.year})
                            </SelectItem>
                        )) : <SelectItem value="none" disabled>No rides available</SelectItem>}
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
                  <FormLabel>What kind of route are you looking for?</FormLabel>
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
