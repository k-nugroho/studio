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
import { Input } from "@/components/ui/input"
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

const formSchema = z.object({
  distance: z.coerce.number().min(10, "Must be at least 10km").max(1000, "Must be 1000km or less"),
  terrain: z.enum(["flat", "hilly", "mountainous"]),
  difficulty: z.enum(["easy", "moderate", "hard"]),
  time: z.coerce.number().min(30, "Must be at least 30 minutes"),
  weather: z.enum(["sunny", "cloudy", "rainy"]),
})

export default function AiRouteGenerator() {
  const [isLoading, setIsLoading] = useState(false)
  const [suggestion, setSuggestion] = useState<GenerateRouteSuggestionOutput | null>(null)
  const { toast } = useToast()

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      distance: 100,
      terrain: "hilly",
      difficulty: "moderate",
      time: 180,
      weather: "sunny",
    },
  })

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true)
    setSuggestion(null)
    try {
      const result = await getAiRouteSuggestion(values)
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
    return <AiRouteSuggestion suggestion={suggestion} onReset={() => setSuggestion(null)} />
  }

  return (
    <Card>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardHeader>
            <CardTitle>AI Route Generator</CardTitle>
            <CardDescription>
              Tell us your preferences, and we'll suggest an exciting route for you.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                control={form.control}
                name="distance"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Distance (km)</FormLabel>
                    <FormControl>
                        <Input type="number" placeholder="e.g., 150" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="time"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Time (minutes)</FormLabel>
                    <FormControl>
                        <Input type="number" placeholder="e.g., 240" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <FormField
                control={form.control}
                name="terrain"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Terrain</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                        <SelectTrigger>
                            <SelectValue placeholder="Select terrain" />
                        </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                        <SelectItem value="flat">Flat</SelectItem>
                        <SelectItem value="hilly">Hilly</SelectItem>
                        <SelectItem value="mountainous">Mountainous</SelectItem>
                        </SelectContent>
                    </Select>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="difficulty"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Difficulty</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                        <SelectTrigger>
                            <SelectValue placeholder="Select difficulty" />
                        </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                        <SelectItem value="easy">Easy</SelectItem>
                        <SelectItem value="moderate">Moderate</SelectItem>
                        <SelectItem value="hard">Hard</SelectItem>
                        </SelectContent>
                    </Select>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="weather"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Weather</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                        <SelectTrigger>
                            <SelectValue placeholder="Select weather" />
                        </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                        <SelectItem value="sunny">Sunny</SelectItem>
                        <SelectItem value="cloudy">Cloudy</SelectItem>
                        <SelectItem value="rainy">Rainy</SelectItem>
                        </SelectContent>
                    </Select>
                    <FormMessage />
                    </FormItem>
                )}
                />
            </div>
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
