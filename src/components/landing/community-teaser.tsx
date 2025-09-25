
'use client';

import * as React from "react"
import Autoplay from "embla-carousel-autoplay"

import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel"
import { Card, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { placeholderImages } from '@/lib/placeholder-images';

const initialCards = [
  {
    id: 'card-1',
    name: 'Citra Lestari',
    caption: 'Menikmati senja di pantai Anyer...',
    avatar: placeholderImages.find(p => p.id === 'user-2')?.imageUrl || '',
  },
  {
    id: 'card-2',
    name: 'Agus Wijaya',
    caption: 'Main lumpur di trek Hambalang...',
    avatar: placeholderImages.find(p => p.id === 'user-3')?.imageUrl || '',
  },
  {
    id: 'card-3',
    name: 'Weekend Rider',
    caption: 'Pagi yang cerah di puncak!',
    avatar: placeholderImages.find(p => p.id === 'user-1')?.imageUrl || '',
  },
];

export default function CommunityTeaser() {
  const plugin = React.useRef(
    Autoplay({ delay: 2000, stopOnInteraction: false, stopOnMouseEnter: true })
  )

  return (
    <Carousel
      plugins={[plugin.current]}
      className="w-full max-w-xs mx-auto"
      opts={{
        loop: true,
      }}
    >
      <CarouselContent>
        {initialCards.map((card) => (
          <CarouselItem key={card.id}>
            <div className="p-1">
              <Card>
                <CardHeader className="flex flex-row items-center gap-3 p-3">
                  <Avatar className="w-8 h-8">
                    <AvatarImage src={card.avatar} />
                    <AvatarFallback>{card.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold text-sm">{card.name}</p>
                    <p className="text-xs text-left text-muted-foreground">{card.caption}</p>
                  </div>
                </CardHeader>
              </Card>
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
    </Carousel>
  );
}
