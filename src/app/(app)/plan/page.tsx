
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowRight, Bot, Construction, List } from "lucide-react"
import Link from "next/link"
import Image from "next/image"

import { placeholderImages } from "@/lib/placeholder-images"
import { savedRoutes } from "@/lib/data"

export default function PlanDashboardPage() {
    const aiImage = placeholderImages.find(p => p.id === 'adventure-post-1-media');
    const builderImage = placeholderImages.find(p => p.id === 'adventure-post-2-media');
    const listImage = savedRoutes.length > 0 ? placeholderImages.find(p => p.id === 'adventure-post-3-media') : undefined;

    const aiImageHint = aiImage?.imageHint || 'mountain landscape';
    const builderImageHint = builderImage?.imageHint || 'coastal road';
    const listImageHint = listImage?.imageHint || 'city night';

  return (
    <div className="space-y-8">
        <div className="hidden md:block">
            <h1 className="text-3xl font-bold">Plan a Ride</h1>
            <p className="text-muted-foreground">
                Generate a route with AI, build one manually, or view your saved plans.
            </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="flex flex-col">
                <CardHeader>
                    <div className="flex items-center gap-3">
                        <Bot className="w-6 h-6 text-primary" />
                        <CardTitle>AI Route Generator</CardTitle>
                    </div>
                    <CardDescription>Let AI create a personalized route for you.</CardDescription>
                </CardHeader>
                <CardContent className="flex-grow">
                     <div className="relative aspect-video rounded-lg overflow-hidden bg-muted">
                        {aiImage && <Image src={aiImage.imageUrl} alt="AI generated route" fill className="object-cover" data-ai-hint={aiImageHint} />}
                    </div>
                </CardContent>
                <CardFooter>
                    <Button asChild className="w-full">
                        <Link href="/plan/ai">
                            Generate Route <ArrowRight className="w-4 h-4 ml-2" />
                        </Link>
                    </Button>
                </CardFooter>
            </Card>
             <Card className="flex flex-col">
                <CardHeader>
                    <div className="flex items-center gap-3">
                        <Construction className="w-6 h-6 text-primary" />
                        <CardTitle>Manual Builder</CardTitle>
                    </div>
                    <CardDescription>Create a custom route by placing points on a map.</CardDescription>
                </CardHeader>
                <CardContent className="flex-grow">
                     <div className="relative aspect-video rounded-lg overflow-hidden bg-muted">
                        {builderImage && <Image src={builderImage.imageUrl} alt="Map with pins" fill className="object-cover" data-ai-hint={builderImageHint} />}
                    </div>
                </CardContent>
                <CardFooter>
                    <Button asChild className="w-full">
                        <Link href="/plan/builder">
                            Build Route <ArrowRight className="w-4 h-4 ml-2" />
                        </Link>
                    </Button>
                </CardFooter>
            </Card>
             <Card className="flex flex-col">
                <CardHeader>
                    <div className="flex items-center gap-3">
                        <List className="w-6 h-6 text-primary" />
                        <CardTitle>Your Plans</CardTitle>
                    </div>
                    <CardDescription>View and manage all your saved route plans.</CardDescription>
                </CardHeader>
                <CardContent className="flex-grow">
                    <div className="relative aspect-video rounded-lg overflow-hidden bg-muted">
                        {listImage && <Image src={listImage.imageUrl} alt="Route on a map" fill className="object-cover" data-ai-hint={listImageHint} />}
                    </div>
                </CardContent>
                <CardFooter>
                    <Button asChild className="w-full">
                        <Link href="/plan/list">
                            View Plans <ArrowRight className="w-4 h-4 ml-2" />
                        </Link>
                    </Button>
                </CardFooter>
            </Card>
        </div>
    </div>
  )
}
