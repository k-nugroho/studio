
'use client';

import * as React from "react"
import Autoplay from "embla-carousel-autoplay"

import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel"
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Bike, Bot, Users } from "lucide-react";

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
  }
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
  const plugin = React.useRef(
    Autoplay({ delay: 3000, stopOnInteraction: true })
  )

  return (
    <Carousel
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
  )
}
