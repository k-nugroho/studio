
'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Wrench, Settings, Route, MapPin, Camera, FileText, Minus } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface AddStoryBlockDialogProps {
  rideId: string;
  children: React.ReactNode;
}

const entryTypes = [
  { type: 'Maintenance', icon: Wrench, description: 'Log a completed service.', href: (id: string) => `/garage/rides/${id}/maintenance/add` },
  { type: 'Mod', icon: Settings, description: 'Add a new part you installed.', href: (id: string) => `/garage/corner/inventory/add?rideId=${id}` },
  { type: 'Media', icon: Camera, description: 'Share a photo or video.', href: (id: string) => `/social?rideId=${id}` },
  { type: 'Note', icon: FileText, description: 'Write a simple text update.', href: (id: string) => `/social?rideId=${id}` },
  { type: 'Trip', icon: Route, description: 'Log a completed ride or route.', href: (id: string) => `/plan/list` },
  { type: 'Spot', icon: MapPin, description: 'Save a new favorite spot.', href: (id: string) => `/spots/add` },
  { type: 'Divider', icon: Minus, description: 'Add a visual break in your story.', href: '' },
];


export default function AddStoryBlockDialog({ rideId, children }: AddStoryBlockDialogProps) {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  const handleSelect = (href: string | ((id:string) => string)) => {
    setOpen(false);
    if (typeof href === 'function') {
        router.push(href(rideId));
    } else {
        router.push(href);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add a New Story Entry</DialogTitle>
          <DialogDescription>
            What would you like to add to your ride's history?
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-4 py-4">
          {entryTypes.map(({ type, icon: Icon, description, href }) => (
            <button
              key={type}
              onClick={() => handleSelect(href)}
              className="flex flex-col items-center justify-center p-4 text-center border rounded-lg hover:bg-accent hover:text-accent-foreground transition-colors h-32"
            >
              <Icon className="w-8 h-8 mb-2" />
              <p className="font-semibold">{type}</p>
              <p className="text-xs text-muted-foreground">{description}</p>
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
