
import Link from "next/link";
import { adventurePosts } from "@/lib/data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import FormattedDate from "@/components/FormattedDate";
import { placeholderImages } from "@/lib/placeholder-images";
import { Separator } from "@/components/ui/separator";

export default function LogbookPage() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">My Adventure Logs</h1>
          <p className="text-muted-foreground">
            A collection of all your recorded journeys.
          </p>
        </div>
        <Button>
            <Plus className="w-4 h-4 mr-2" />
            New Adventure
        </Button>
      </div>

      <div className="max-w-2xl mx-auto space-y-8">
        {adventurePosts.map((post) => {
          const imageHint = post.mediaURL ? placeholderImages.find(p => p.imageUrl === post.mediaURL)?.imageHint || 'mountain landscape' : '';
          return (
            <Card key={post.id} className="overflow-hidden">
                {post.adventureLogId && post.mediaURL && (
                  <Link href={`/logbook/${post.adventureLogId}`}>
                      <div className="relative aspect-video">
                          <Image src={post.mediaURL} alt={post.caption} fill className="object-cover" data-ai-hint={imageHint} />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                          <div className="absolute bottom-4 left-4 text-white">
                              <h3 className="font-bold text-2xl leading-tight">Trip to Puncak</h3>
                              <p className="text-sm"><FormattedDate dateString={post.createdAt} format="PPP" /></p>
                          </div>
                      </div>
                  </Link>
                )}
                <CardContent className="p-4 space-y-4">
                    <p className="text-sm text-muted-foreground">{post.caption}</p>
                    {post.routeStats && (
                        <>
                            <Separator />
                            <div className="flex items-center justify-between text-sm text-muted-foreground">
                                <div className="flex flex-col items-center">
                                    <span className="font-bold text-lg text-foreground">{post.routeStats.distanceKm}</span>
                                    <span className="text-xs">km</span>
                                </div>
                                <div className="flex flex-col items-center">
                                    <span className="font-bold text-lg text-foreground">{post.routeStats.durationMin}</span>
                                    <span className="text-xs">min</span>
                                </div>
                                <div className="flex flex-col items-center">
                                    <span className="font-bold text-lg text-foreground">{post.routeStats.avgKph}</span>
                                    <span className="text-xs">km/h avg</span>
                                </div>
                            </div>
                        </>
                    )}
                </CardContent>
            </Card>
        )})}
      </div>
    </div>
  );
}
