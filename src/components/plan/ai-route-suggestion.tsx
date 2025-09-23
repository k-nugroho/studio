
'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import type { GenerateRouteSuggestionOutput } from "@/ai/flows/ai-route-suggestion"
import { Map, Pin, Fuel, GlassWater, ArrowLeft, Bot } from "lucide-react"
import MapView from "./map-view";

interface AiRouteSuggestionProps {
  suggestion: GenerateRouteSuggestionOutput;
  onReset: () => void;
}

export default function AiRouteSuggestion({ suggestion, onReset }: AiRouteSuggestionProps) {
  const waypoints = suggestion.mapPoints.split(',').map(p => p.trim());

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
            <Bot className="w-6 h-6 text-primary" />
            <div>
                <CardTitle>Your AI-Generated Route</CardTitle>
                <CardDescription>Here's a route we think you'll love.</CardDescription>
            </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="font-semibold mb-2 flex items-center gap-2"><Map className="w-4 h-4"/>Route Description</h3>
          <p className="text-sm text-muted-foreground">{suggestion.routeDescription}</p>
        </div>

        <div className="h-64 bg-muted rounded-lg flex items-center justify-center overflow-hidden">
          <MapView waypoints={waypoints} />
        </div>

        <div className="grid grid-cols-2 gap-4">
            <div className="flex items-start gap-3">
                <Fuel className="w-5 h-5 mt-1 text-primary" />
                <div>
                    <h4 className="font-semibold">Est. Fuel</h4>
                    <p className="text-sm text-muted-foreground">{suggestion.estimatedFuelConsumption} liters</p>
                </div>
            </div>
            <div className="flex items-start gap-3">
                <Pin className="w-5 h-5 mt-1 text-primary"/>
                <div>
                    <h4 className="font-semibold">Notable Spots</h4>
                    <p className="text-sm text-muted-foreground">{suggestion.notableSpots}</p>
                </div>
            </div>
        </div>
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button variant="outline" onClick={onReset}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Generate Another
        </Button>
        <Button>
            <GlassWater className="w-4 h-4 mr-2" />
            Save to My Routes
        </Button>
      </CardFooter>
    </Card>
  )
}
