import Header from '@/components/layout/header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { placeholderImages } from '@/lib/placeholder-images';
import { Bike, Bot, Users, ArrowRight, CheckCircle } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import FormattedDate from '@/components/FormattedDate';

const FeatureCard = ({ icon, title, description }: { icon: React.ElementType, title: string, description: string }) => {
  const Icon = icon;
  return (
    <Card className="text-center flex flex-col">
      <CardHeader className="items-center">
        <div className="p-4 bg-primary/10 rounded-full mb-2 text-primary">
          <Icon className="w-8 h-8" />
        </div>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="flex-grow">
        <p className="text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
};

const StepCard = ({ number, title, description, imageUrl, imageHint }: { number: string, title: string, description: string, imageUrl: string, imageHint: string }) => (
    <div className="flex flex-col md:flex-row items-center gap-8 even:md:flex-row-reverse">
        <div className="relative w-full md:w-1/2 aspect-video rounded-lg overflow-hidden">
            <Image src={imageUrl} alt={title} fill className="object-cover" data-ai-hint={imageHint} />
             <div className="absolute top-4 left-4 h-12 w-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-2xl font-bold shadow-lg">
                {number}
            </div>
        </div>
        <div className="md:w-1/2">
            <h3 className="text-2xl font-bold mb-2">{title}</h3>
            <p className="text-muted-foreground">{description}</p>
        </div>
    </div>
);


export default function Home() {
  const heroImage = placeholderImages.find(p => p.id === 'adventure-log-1-cover');
  const step1Image = placeholderImages.find(p => p.id === 'adventure-post-1-media');
  const step2Image = placeholderImages.find(p => p.imageUrl === 'https://images.unsplash.com/photo-1504203328729-b937e8e102f2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwzfHxjb2FzdGFsJTIwcm9hZHxlbnwwfHx8fDE3NTg2MDM4ODh8MA&ixlib=rb-4.1.0&q=80&w=1080');
  const step3Image = placeholderImages.find(p => p.id === 'adventure-post-2-media');

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-1">
        
        {/* Hero Section */}
        <section className="relative w-full py-24 md:py-32 lg:py-48 text-center text-white">
          {heroImage && 
            <Image src={heroImage.imageUrl} alt="A motorcycle on a scenic route" fill className="object-cover" data-ai-hint={heroImage.imageHint}/>
          }
          <div className="absolute inset-0 bg-black/60" />
          <div className="container relative px-4 md:px-6">
            <div className="flex flex-col items-center space-y-4">
              <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl/none">
                Your Ultimate Riding Companion
              </h1>
              <p className="mx-auto max-w-[700px] text-lg md:text-xl">
                Plan your routes with AI, manage your garage, track every ride, and share your adventures with a community of fellow riders.
              </p>
              <div className="space-x-4">
                <Button size="lg" asChild>
                  <Link href="/login">Join the Ride</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
        
        {/* Features Section */}
        <section className="w-full py-16 md:py-24 bg-muted">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center space-y-4 text-center mb-12">
              <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl">Everything a Rider Needs</h2>
              <p className="mx-auto max-w-[700px] text-muted-foreground md:text-lg">
                From maintenance logs to AI-powered planning, we've got you covered.
              </p>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <FeatureCard icon={Bike} title="Smart Garage" description="Keep detailed records of your vehicles, track maintenance schedules, and manage your custom parts inventory." />
              <FeatureCard icon={Bot} title="AI Route Planner" description="Describe your perfect ride, and our AI will generate a custom route with waypoints, estimated time, and notable spots." />
              <FeatureCard icon={Users} title="Thriving Community" description="Share your adventures, follow other riders, and engage in conversations about everything motorcycle-related." />
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="w-full py-16 md:py-24">
             <div className="container px-4 md:px-6">
                <div className="flex flex-col items-center space-y-4 text-center mb-12">
                    <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl">Your Journey Starts Here</h2>
                    <p className="mx-auto max-w-[700px] text-muted-foreground md:text-lg">
                        In three simple steps, you're on your way to a better riding experience.
                    </p>
                </div>
                 <div className="space-y-16">
                    {step1Image && <StepCard number="1" title="Plan Your Perfect Ride" description="Use our AI generator to get a route tailored to your mood and bike, or build your own from scratch. Save plans for later and get reminders." imageUrl={step1Image.imageUrl} imageHint={step1Image.imageHint} />}
                    {step2Image && <StepCard number="2" title="Track Every Moment" description="Start the ride mode to track your speed, distance, and duration in real-time on an interactive map." imageUrl={step2Image.imageUrl} imageHint={step2Image.imageHint}/>}
                    {step3Image && <StepCard number="3" title="Share Your Adventure" description="Log your completed rides, add photos, and share your journey with the community. Get likes, comments, and connect with fellow enthusiasts." imageUrl={step3Image.imageUrl} imageHint={step3Image.imageHint}/>}
                 </div>
             </div>
        </section>

        {/* Community Showcase Section */}
        <section className="w-full py-16 md:py-24 bg-muted">
            <div className="container px-4 md:px-6">
                 <div className="flex flex-col items-center space-y-4 text-center mb-12">
                    <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl">Glimpse of the Community</h2>
                    <p className="mx-auto max-w-[700px] text-muted-foreground md:text-lg">
                        See what our riders are up to.
                    </p>
                </div>
                <div className="relative max-w-2xl mx-auto">
                    <div className="absolute -top-4 -left-4 w-72 h-72 bg-primary/10 rounded-full blur-3xl -z-10"></div>
                    <div className="absolute -bottom-8 -right-4 w-72 h-72 bg-accent/10 rounded-full blur-3xl -z-10"></div>
                   
                    <Card className="transform -rotate-3 transition hover:rotate-0 hover:scale-105">
                        <CardHeader className="flex flex-row items-start gap-3 p-4">
                            <Avatar>
                                <AvatarImage src={placeholderImages.find(p => p.id === 'user-2')?.imageUrl} />
                                <AvatarFallback>C</AvatarFallback>
                            </Avatar>
                            <div className="flex-grow">
                                <p className="font-semibold">Citra Lestari</p>
                                <p className="text-sm">Menikmati senja di pantai Anyer. Suasananya tenang dan damai. 🌅</p>
                            </div>
                        </CardHeader>
                    </Card>
                     <Card className="mt-4 transform rotate-2 transition hover:rotate-0 hover:scale-105 z-10 relative">
                        <CardContent className="p-0">
                            <div className="relative aspect-video rounded-t-lg overflow-hidden">
                                {step3Image && <Image src={step3Image.imageUrl} alt="Adventure post" fill className="object-cover" />}
                            </div>
                             <div className="p-4">
                                <p className="font-semibold">Weekend Rider</p>
                                <p className="text-sm">Pagi yang cerah di puncak! Perjalanan yang luar biasa. 🌄</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </section>
        
        {/* Final CTA Section */}
        <section className="w-full py-16 md:py-24">
          <div className="container flex flex-col items-center gap-4 text-center px-4 md:px-6">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl">Join The Ride Today</h2>
            <p className="mx-auto max-w-[600px] text-muted-foreground md:text-xl">
              Ready to elevate your riding experience? Sign up now and start your next adventure.
            </p>
            <Button size="lg" asChild>
              <Link href="/login">
                Get Started for Free <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
          </div>
        </section>

      </main>
      <footer className="py-6 w-full border-t">
          <div className="container text-center text-sm text-muted-foreground">
              © {new Date().getFullYear()} RouteRider. All rights reserved.
          </div>
      </footer>
    </div>
  );
}
