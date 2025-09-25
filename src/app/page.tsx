
import Header from '@/components/layout/header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { placeholderImages } from '@/lib/placeholder-images';
import { Bike, Bot, Users, ArrowRight, CheckCircle, Wrench, Package, Star, MessageSquare, Plus } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import FormattedDate from '@/components/FormattedDate';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { LoginPromptDialog } from '@/components/auth/login-prompt-dialog';
import FeatureCarousel from '@/components/landing/feature-carousel';

const DemoTimelineItem = ({ icon, title, description, date, imageUrl, imageHint, children }: { icon: React.ElementType, title: string, description: string, date: string, imageUrl?: string, imageHint?: string, children?: React.ReactNode }) => {
    const Icon = icon;
    return (
        <div className="flex items-start gap-4">
            <div className="relative flex flex-col items-center">
                <div className="bg-muted text-muted-foreground rounded-full h-10 w-10 flex items-center justify-center border-2 border-background z-10">
                    <Icon className="w-5 h-5" />
                </div>
                <div className="absolute top-10 left-1/2 w-0.5 h-full bg-border -translate-x-1/2"></div>
            </div>
            <div className="flex-1 pb-12">
                <Card>
                    <CardHeader>
                        <div className="flex justify-between items-start">
                            <div>
                                <CardTitle className="text-lg">{title}</CardTitle>
                                <CardDescription>{description}</CardDescription>
                            </div>
                            <p className="text-xs text-muted-foreground whitespace-nowrap"><FormattedDate dateString={date} format="MMM d, yyyy" /></p>
                        </div>
                    </CardHeader>
                    {imageUrl && (
                        <CardContent>
                            <div className="relative aspect-video rounded-lg overflow-hidden">
                                <Image src={imageUrl} alt={title} fill className="object-cover" data-ai-hint={imageHint} />
                            </div>
                        </CardContent>
                    )}
                    {children && <CardContent>{children}</CardContent>}
                </Card>
            </div>
        </div>
    )
};

const CornerItemCard = ({ name, type, imageUrl, imageHint }: { name: string, type: string, imageUrl: string, imageHint: string }) => (
    <Card>
        <CardContent className="p-4">
            <div className="relative aspect-square rounded-md overflow-hidden mb-4">
                <Image src={imageUrl} alt={name} fill className="object-cover" data-ai-hint={imageHint} />
            </div>
            <h4 className="font-semibold truncate">{name}</h4>
            <p className="text-sm text-muted-foreground capitalize">{type}</p>
        </CardContent>
    </Card>
);

export default function Home() {
    const heroImage = placeholderImages.find(p => p.id === 'adventure-log-1-cover');
    const vehicleImage = placeholderImages.find(p => p.id === 'vehicle-1-photo');
    const exhaustImage = placeholderImages.find(p => p.id === 'customization-1-photo');
    const tireImage = { imageUrl: "https://picsum.photos/seed/tires/400/400", imageHint: "motorcycle tires" };
    const oilImage = { imageUrl: "https://picsum.photos/seed/oil/400/400", imageHint: "engine oil" };
    const shockImage = { imageUrl: "https://picsum.photos/seed/shock/400/400", imageHint: "motorcycle shock" };

    return (
        <div className="flex flex-col min-h-screen bg-background">
            <Header />
            <main className="flex-1">

                {/* Hero Section */}
                <section className="relative w-full py-20 md:py-28 lg:py-36 text-center text-white">
                    {heroImage &&
                        <Image src={heroImage.imageUrl} alt="A motorcycle on a scenic route" fill className="object-cover" data-ai-hint={heroImage.imageHint} priority />
                    }
                    <div className="absolute inset-0 bg-black/60" />
                    <div className="container relative px-4 md:px-6">
                        <div className="flex flex-col items-center space-y-4">
                            <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl/none">
                                Your Digital Garage — Track, Maintain, Care.
                            </h1>
                            <p className="mx-auto max-w-[700px] text-lg md:text-xl text-white/90">
                                See how RouteRider keeps your bike’s story and health in one place.
                            </p>
                            <div className="space-x-4 pt-4">
                                <Button size="lg" asChild>
                                    <Link href="/login">Sign in with Google</Link>
                                </Button>
                                <Button size="lg" variant="secondary" asChild>
                                     <Link href="#demo-garage">Explore Demo Garage</Link>
                                </Button>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="w-full py-16 md:py-24">
                  <div className="container px-4 md:px-6">
                      <div className="text-center mb-12">
                          <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl">One App, Every Aspect of Your Ride</h2>
                          <p className="mx-auto max-w-[700px] text-muted-foreground md:text-lg">From planning your next adventure to tracking every oil change, RouteRider has you covered.</p>
                      </div>
                      <FeatureCarousel />
                  </div>
                </section>

                {/* Demo Garage Preview */}
                <section id="demo-garage" className="w-full py-16 md:py-24 bg-muted">
                    <div className="container grid lg:grid-cols-3 gap-12 px-4 md:px-6">
                        <div className="lg:col-span-1 space-y-6 lg:sticky lg:top-24 h-min">
                            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl">Demo Garage</h2>
                             <Card>
                                <CardContent className="p-0">
                                    <div className="relative aspect-square">
                                        {vehicleImage && <Image src={vehicleImage.imageUrl} alt="Demo Bike" fill className="object-cover rounded-t-lg" />}
                                    </div>
                                    <div className="p-4">
                                        <CardTitle className="text-xl">Si Putih</CardTitle>
                                        <CardDescription>Yamaha NMAX (2022)</CardDescription>
                                        <div className="flex justify-between items-end mt-4">
                                            <div>
                                                <p className="text-xs text-muted-foreground">Odometer</p>
                                                <p className="font-bold">15,000 km</p>
                                            </div>
                                            <div>
                                                <p className="text-xs text-muted-foreground text-right">Health</p>
                                                <p className="font-bold text-green-500">Excellent</p>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                             </Card>
                             <LoginPromptDialog>
                                <Button className="w-full">
                                    <Plus className="w-4 h-4 mr-2"/>
                                    Add Your Vehicle
                                </Button>
                             </LoginPromptDialog>
                        </div>

                        <div className="lg:col-span-2">
                             <DemoTimelineItem
                                icon={MessageSquare}
                                title="Weekend Rider posted"
                                description="Thinking about upgrading my exhaust. Any recommendations?"
                                date="2024-07-21T09:00:00Z"
                             />
                             <DemoTimelineItem
                                icon={Package}
                                title="Installed a new part"
                                description="Akrapovič Exhaust"
                                date="2024-07-18T00:00:00Z"
                                imageUrl={exhaustImage?.imageUrl}
                                imageHint={exhaustImage?.imageHint}
                            >
                                <div className="flex justify-end">
                                    <LoginPromptDialog>
                                        <Button variant="outline" size="sm">Edit Details</Button>
                                    </LoginPromptDialog>
                                </div>
                            </DemoTimelineItem>
                            <DemoTimelineItem
                                icon={Wrench}
                                title="Completed a service"
                                description="Regular Oil Change"
                                date="2024-07-15T00:00:00Z"
                            >
                                <div className="border rounded-md p-3 text-sm space-y-2">
                                     <p className="font-semibold text-muted-foreground">Notes</p>
                                     <p>"Service was quick, engine feels smoother now. Total cost Rp 150.000."</p>
                                     <div className="flex justify-end">
                                         <LoginPromptDialog>
                                             <Button variant="outline" size="sm">Mark as Complete</Button>
                                         </LoginPromptDialog>
                                     </div>
                                </div>
                            </DemoTimelineItem>
                        </div>
                    </div>
                </section>

                {/* Corner Sneak Peek Section */}
                <section className="w-full py-16 md:py-24">
                    <div className="container px-4 md:px-6">
                        <div className="text-center mb-12">
                             <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl">Rider's Corner Sneak Peek</h2>
                             <p className="mx-auto max-w-[700px] text-muted-foreground md:text-lg">Manage your inventory of parts and gear.</p>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <CornerItemCard name="Performance Tires" type="Performance" imageUrl={tireImage.imageUrl} imageHint={tireImage.imageHint} />
                            <CornerItemCard name="Premium Engine Oil" type="Consumable" imageUrl={oilImage.imageUrl} imageHint={oilImage.imageHint} />
                            <CornerItemCard name="Upgraded Rear Shock" type="Performance" imageUrl={shockImage.imageUrl} imageHint={shockImage.imageHint} />
                            <Card className="flex flex-col items-center justify-center text-center p-4 border-dashed">
                                <h4 className="font-semibold">Your Next Upgrade</h4>
                                <p className="text-sm text-muted-foreground mb-4">...goes here.</p>
                                <LoginPromptDialog>
                                    <Button variant="secondary">
                                        <Plus className="w-4 h-4 mr-2"/>
                                        Add to Inventory
                                    </Button>
                                </LoginPromptDialog>
                            </Card>
                        </div>
                         <div className="text-center mt-6">
                            <TooltipProvider>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <span tabIndex={0}>
                                            <Button disabled>Install on Your Bike</Button>
                                        </span>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <p>Sign in to install on your bike.</p>
                                    </TooltipContent>
                                </Tooltip>
                            </TooltipProvider>
                         </div>
                    </div>
                </section>
                
                {/* Community Teaser */}
                <section className="w-full pb-16 md:pb-24">
                    <div className="container px-4 md:px-6">
                        <Card className="bg-muted/50 text-center p-8">
                            <h3 className="text-2xl font-bold mb-2">See other riders’ adventures</h3>
                            <p className="text-muted-foreground mb-4">Coming Soon: A full community feed to explore.</p>
                             <div className="relative max-w-sm mx-auto">
                                <Card className="transform -rotate-6 transition hover:rotate-0 hover:scale-105 z-10 relative">
                                    <CardHeader className="flex flex-row items-center gap-3 p-3">
                                        <Avatar className="w-8 h-8">
                                            <AvatarImage src={placeholderImages.find(p => p.id === 'user-2')?.imageUrl} />
                                            <AvatarFallback>C</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <p className="font-semibold text-sm">Citra Lestari</p>
                                            <p className="text-xs text-left">Menikmati senja di pantai Anyer...</p>
                                        </div>
                                    </CardHeader>
                                </Card>
                                 <Card className="absolute top-8 -right-8 transform rotate-6 transition hover:rotate-0 hover:scale-105">
                                    <CardHeader className="flex flex-row items-center gap-3 p-3">
                                        <Avatar className="w-8 h-8">
                                            <AvatarImage src={placeholderImages.find(p => p.id === 'user-3')?.imageUrl} />
                                            <AvatarFallback>A</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <p className="font-semibold text-sm">Agus Wijaya</p>
                                            <p className="text-xs text-left">Main lumpur di trek Hambalang...</p>
                                        </div>
                                    </CardHeader>
                                </Card>
                            </div>
                        </Card>
                    </div>
                </section>

            </main>
            <footer className="py-6 w-full border-t">
                <div className="container text-center text-sm text-muted-foreground">
                    © {new Date().getFullYear()} RouteRider. All rights reserved.
                </div>
            </footer>
             {/* Sticky Sign-in Callout */}
            <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 hidden md:block">
                 <Button asChild className="shadow-lg">
                    <Link href="/login">Sign in to start your own Garage</Link>
                 </Button>
            </div>
        </div>
    );

    
}
    