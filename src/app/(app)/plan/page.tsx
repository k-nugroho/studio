import AiRouteGenerator from "@/components/plan/ai-route-generator"
import SavedRoutes from "@/components/plan/saved-routes";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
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

      <Tabs defaultValue="ai-generator">
        <TabsList className="grid w-full grid-cols-3 max-w-lg">
          <TabsTrigger value="ai-generator">
            <Bot className="w-4 h-4 mr-2" />
            AI Route Generator
          </TabsTrigger>
          <TabsTrigger value="manual-builder">
            <Map className="w-4 h-4 mr-2" />
            Route Builder
          </TabsTrigger>
          <TabsTrigger value="saved-routes">
            <List className="w-4 h-4 mr-2" />
            Saved Routes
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
                <CardContent className="h-96 bg-muted flex items-center justify-center rounded-b-lg">
                    <p className="text-muted-foreground">Map placeholder for route building</p>
                </CardContent>
            </Card>
        </TabsContent>
        <TabsContent value="saved-routes">
          <SavedRoutes />
        </TabsContent>
      </Tabs>
    </div>
  )
}
