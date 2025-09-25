
'use client';

import { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable, type DropResult } from 'react-beautiful-dnd';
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
  const [cards, setCards] = useState(initialCards);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    // This ensures the component only renders on the client, preventing hydration errors with dnd.
    setIsClient(true);
  }, []);

  const onDragEnd = (result: DropResult) => {
    if (!result.destination) {
      return;
    }
    const items = Array.from(cards);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    setCards(items);
  };
  
  // Render a static version on the server and during initial client render
  if (!isClient) {
    return (
      <div className="relative max-w-sm mx-auto h-48 flex items-center justify-center">
          {initialCards.map((card, index) => {
            const zIndex = initialCards.length - index;
            const rotation = (index - 1) * 8; 
            const translation = (index - 1) * 30;

            return (
              <div key={card.id} className="absolute w-full h-full">
                <Card
                  className="absolute w-64 left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 transform transition-all duration-300 ease-in-out"
                  style={{
                      transform: `translate(-50%, -50%) translateX(${translation}px) scale(${1 - index * 0.05}) rotate(${rotation}deg)`,
                      zIndex: zIndex,
                  }}
                >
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
            );
        })}
      </div>
    );
  }

  // Render the interactive version only on the client
  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="relative max-w-sm mx-auto h-48 flex items-center justify-center">
        <Droppable droppableId="community-teaser" direction="horizontal" isDropDisabled={false}>
          {(provided) => (
            <div
              {...provided.droppableProps}
              ref={provided.innerRef}
              className="relative w-full h-full"
            >
              {cards.map((card, index) => {
                const zIndex = cards.length - index;
                const rotation = (index - 1) * 8; // -8, 0, 8
                const translation = (index - 1) * 30; // -30, 0, 30

                return (
                  <Draggable key={card.id} draggableId={card.id} index={index}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        className="absolute w-full h-full"
                        style={{
                          ...provided.draggableProps.style,
                          zIndex: snapshot.isDragging ? 99 : zIndex,
                        }}
                      >
                        <Card
                          className="absolute w-64 left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 transform transition-all duration-300 ease-in-out"
                          style={{
                             transform: snapshot.isDragging 
                                ? 'translate(-50%, -50%) scale(1.05) rotate(0deg)' 
                                : `translate(-50%, -50%) translateX(${translation}px) scale(${1 - index * 0.05}) rotate(${rotation}deg)`,
                          }}
                        >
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
                    )}
                  </Draggable>
                );
              })}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </div>
    </DragDropContext>
  );
}
