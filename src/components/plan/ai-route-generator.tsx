'use client'

import { useState } from "react"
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
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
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
import { bikes, users } from "@/lib/data"
import { Textarea } from "../ui/textarea"
import type { Bike } from "@/lib/types"

const formSchema = z.object({
  prompt: z.string().min(10, "Please describe the ride you're looking for."),
  bikeId: z.string({ required_error: "Please select a bike."}),
})

export default function AiRouteGenerator() {
  const [isLoading, setIsLoading] = useState(false)
  const [suggestion, setSuggestion] = useState<GenerateRouteSuggestionOutput | null>(null)
  const { toast } = useToast()
  const [userBikes] = useState<Bike[]>(bikes);
  const [currentUser] = useState(users[0]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      prompt: "",
      bikeId: userBikes.length > 0 ? userBikes[0].id : undefined,
    },
  })

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true)
    setSuggestion(null)
    
    const selectedBike = userBikes.find(b => b.id === values.bikeId);
    if (!selectedBike) {
        toast({
            variant: "destructive",
            title: "Error",
            description: "Selected bike not found.",
        });
        setIsLoading(false);
        return;
    }

    const bikeDetails = `
        Brand: ${selectedBike.brand} ${selectedBike.model} (${selectedBike.year})
        Odometer: ${selectedBike.odometer} km
        Fuel Type: ${selectedBike.fuelType}
        Engine: ${selectedBike.specs?.engine || 'N/A'}
        Average Speed: ${selectedBike.specs?.avgSpeed || 'N/A'} km/h
        Fuel Consumption: ${selectedBike.specs?.fuelConsumption || 'N/A'} km/L
    `;

    const riderProfile = `
        Name: ${currentUser.name}
        Riding Style: ${currentUser.ridingStyle || 'N/A'}
    `;

    try {
      const result = await getAiRouteSuggestion({
          prompt: values.prompt,
          bikeDetails: bikeDetails,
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

  return (
    <Card>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardHeader>
            <CardTitle>AI Route Generator</CardTitle>
            <CardDescription>
              Describe your ideal ride, and our AI will create a personalized route for you.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <FormField
              control={form.control}
              name="bikeId"
              render={({ field }) => (
                  <FormItem>
                  <FormLabel>Select Your Bike</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                      <SelectTrigger>
                          <SelectValue placeholder="Which bike are you riding?" />
                      </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {userBikes.map(bike => (
                            <SelectItem key={bike.id} value={bike.id}>
                                {bike.brand} {bike.model} ({bike.year})
                            </SelectItem>
                        ))}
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
