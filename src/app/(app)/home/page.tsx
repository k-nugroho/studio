import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Bell, Play, Map, Bot, Route, ChevronRight } from "lucide-react"
import { maintenanceItems, adventurePosts } from "@/lib/data"
import AdventureCard from "@/components/community/adventure-card"
import Link from "next/link"

export default function HomePage() {
  const nextMaintenance = maintenanceItems[0];
  const lastRide = adventurePosts[0];
  const communityHighlight = adventurePosts[1];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Welcome back, Budi!</h1>
        <p className="text-muted-foreground">Here's your daily riding summary.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="bg-accent text-accent-foreground">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Upcoming Maintenance</CardTitle>
            <Bell className="h-4 w-4 text-accent-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{nextMaintenance.type}</div>
            <p className="text-xs text-accent-foreground/80">
              Due in {Number(nextMaintenance.dueAtOrKm) - 15000} km
            </p>
            <Button asChild size="sm" variant="secondary" className="mt-4">
                <Link href="/garage">
                    View Garage <ChevronRight className="w-4 h-4 ml-1" />
                </Link>
            </Button>
          </CardContent>
        </Card>
        
        <Card>
            <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-3 gap-4">
                <Button asChild variant="outline" className="flex flex-col h-20">
                    <Link href="/ride">
                        <Play className="w-6 h-6 mb-1 text-primary" />
                        <span className="text-xs">Start Ride</span>
                    </Link>
                </Button>
                <Button asChild variant="outline" className="flex flex-col h-20">
                    <Link href="/plan">
                        <Map className="w-6 h-6 mb-1" />
                        <span className="text-xs">Plan Ride</span>
                    </Link>
                </Button>
                <Button asChild variant="outline" className="flex flex-col h-20">
                    <Link href="/plan">
                        <Bot className="w-6 h-6 mb-1" />
                        <span className="text-xs">AI Route</span>
                    </Link>
                </Button>
            </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Last Ride Recap</CardTitle>
            <Route className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{lastRide.routeStats.distanceKm} km</div>
            <p className="text-xs text-muted-foreground">
              {lastRide.caption.substring(0, 30)}...
            </p>
             <Button asChild size="sm" variant="outline" className="mt-4">
                <Link href={`/logbook/${lastRide.adventureLogId}`}>
                    View Log <ChevronRight className="w-4 h-4 ml-1" />
                </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <div>
        <h2 className="text-2xl font-bold mb-4">Community Highlight</h2>
        <div className="max-w-2xl">
            <AdventureCard post={communityHighlight} />
        </div>
      </div>
    </div>
  )
}
