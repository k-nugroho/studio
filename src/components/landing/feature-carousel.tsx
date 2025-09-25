
'use client';

import * as React from "react"
import Autoplay from "embla-carousel-autoplay"

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel"
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Bike, Bot, Users, Play, Wrench, HardHat } from "lucide-react";
import { cn } from "@/lib/utils";

const features = [
  {
    icon: Bike,
    title: "Smart Garage",
    description: "Keep detailed records of your vehicles, track maintenance schedules, and manage your custom parts inventory."
  },
  {
    icon: Bot,
    title: "AI Route Planner",
    description: "Describe your perfect ride, and our AI will generate a custom route with waypoints, estimated time, and notable spots."
  },
  {
    icon: Users,
    title: "Thriving Community",
    description: "Share your adventures, follow other riders, and engage in conversations about everything motorcycle-related."
  },
  {
    icon: Play,
    title: "Ride Tracking",
    description: "Track your rides in real-time with an interactive map and live stats for speed, distance, and duration."
  },
  {
    icon: Wrench,
    title: "Maintenance Logs",
    description: "Log every service, from oil changes to major repairs, and get reminders for upcoming maintenance tasks."
  },
  {
    icon: HardHat,
    title: "Workshop Directory",
    description: "Save and manage a list of your favorite mechanics and service centers, complete with notes and contact info."
  },
];

const FeatureCard = ({ icon, title, description }: { icon: React.ElementType, title: string, description: string }) => {
  const Icon = icon;
  return (
    <Card className="text-center flex flex-col h-full">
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


export default function FeatureCarousel() {
  const [api, setApi] = React.useState<CarouselApi>()
  const [current, setCurrent] = React.useState(0)
 
  const plugin = React.useRef(
    Autoplay({ delay: 4000, stopOnInteraction: true })
  )

  React.useEffect(() => {
    if (!api) {
      return
    }
 
    setCurrent(api.selectedScrollSnap())
 
    api.on("select", () => {
      setCurrent(api.selectedScrollSnap())
    })
  }, [api])

  const scrollTo = (index: number) => {
    api?.scrollTo(index);
  }

  return (
    <div>
        <Carousel
        setApi={setApi}
        plugins={[plugin.current]}
        className="w-full"
        onMouseEnter={plugin.current.stop}
        onMouseLeave={plugin.current.reset}
        opts={{
            align: "start",
            loop: true,
        }}
        >
        <CarouselContent>
            {features.map((feature, index) => (
            <CarouselItem key={index} className="md:basis-1/2 lg:basis-1/3">
                <div className="p-1 h-full">
                <FeatureCard {...feature} />
                </div>
            </CarouselItem>
            ))}
        </CarouselContent>
        </Carousel>
         <div className="py-4 flex justify-center gap-2">
            {features.map((_, index) => (
                <button
                    key={index}
                    onClick={() => scrollTo(index)}
                    className={cn(
                        "h-2 w-2 rounded-full transition-all",
                        current === index ? "w-4 bg-primary" : "bg-muted-foreground/50"
                    )}
                />
            ))}
        </div>
    </div>
  )
}
