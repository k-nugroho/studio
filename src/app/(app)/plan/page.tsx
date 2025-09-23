
'use client';

import AiRouteGenerator from "@/components/plan/ai-route-generator"
import PlanList from "@/components/plan/plan-list";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import MapView from "@/components/plan/map-view";
import { Map, Bot, List } from "lucide-react"

export default function PlanPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Plan Your Next Adventure</h1>
        <p className="text-muted-foreground">
          Create custom routes or let our AI suggest one for you.
        </p>
      </div>

      <Tabs defaultValue="ai-generator" className="w-full">
        <TabsList className="grid w-full grid-cols-3 max-w-full sm:max-w-lg">
          <TabsTrigger value="ai-generator">
            <Bot className="w-4 h-4 mr-0 sm:mr-2" />
            <span className="hidden sm:inline">AI Generator</span>
          </TabsTrigger>
          <TabsTrigger value="manual-builder">
            <Map className="w-4 h-4 mr-0 sm:mr-2" />
            <span className="hidden sm:inline">Route Builder</span>
          </TabsTrigger>
          <TabsTrigger value="plan-list">
            <List className="w-4 h-4 mr-0 sm:mr-2" />
            <span className="hidden sm:inline">Plan List</span>
          </TabsTrigger>
        </TabsList>
        <TabsContent value="ai-generator">
          <AiRouteGenerator />
        </TabsContent>
        <TabsContent value="manual-builder">
            <Card>
                <CardHeader>
                    <CardTitle>Manual Route Builder</CardTitle>
                    <CardDescription>Click on the map to add waypoints and build your route.</CardDescription>
                </CardHeader>
                <CardContent className="h-96 bg-muted flex items-center justify-center rounded-b-lg overflow-hidden">
                    <MapView waypoints={["Jakarta", "Bogor", "Puncak Pass"]} />
                </CardContent>
            </Card>
        </TabsContent>
        <TabsContent value="plan-list">
          <PlanList />
        </TabsContent>
      </Tabs>
    </div>
  )
}
