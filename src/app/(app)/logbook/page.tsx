import Link from "next/link";
import { adventurePosts } from "@/lib/data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import FormattedDate from "@/components/FormattedDate";
import { placeholderImages } from "@/lib/placeholder-images";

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

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {adventurePosts.map((post) => {
          const imageHint = placeholderImages.find(p => p.imageUrl === post.mediaURL)?.imageHint || 'mountain landscape';
          return (
            <Link key={post.id} href={`/logbook/${post.adventureLogId}`}>
                <Card  className="overflow-hidden h-full group">
                    <div className="relative aspect-[4/3]">
                        <Image src={post.mediaURL} alt={post.caption} fill className="object-cover group-hover:scale-105 transition-transform duration-300" data-ai-hint={imageHint} />
                         <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                         <div className="absolute bottom-4 left-4 text-white">
                            <h3 className="font-bold text-lg leading-tight">Trip to Puncak</h3>
                        </div>
                    </div>
                    <CardContent className="p-4">
                        <p className="text-sm text-muted-foreground truncate mb-2">{post.caption}</p>
                        <div className="flex justify-between text-xs text-muted-foreground">
                            <span><FormattedDate dateString={post.createdAt} format="MMM d, yyyy" /></span>
                            <span>{post.routeStats.distanceKm} km</span>
                        </div>
                    </CardContent>
                </Card>
            </Link>
        )})}
      </div>
    </div>
  );
}
