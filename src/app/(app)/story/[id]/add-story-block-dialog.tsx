
'use client';

import React, { useState, useMemo } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardTitle } from '@/components/ui/card';
import { FileText, Image as ImageIcon, MapPin, Route, Wrench, Settings } from 'lucide-react';
import type { Ride, Maintenance, Customization } from '@/lib/types';
import { StoryBlockComposer } from './story-block-composer';
import { useToast } from '@/hooks/use-toast';

const blockTypes = [
    { type: 'Note', icon: FileText, description: "Jot down a quick thought or memory." },
    { type: 'Media', icon: ImageIcon, description: "Share photos or videos from your ride." },
    { type: 'Maintenance', icon: Wrench, description: "Log a service or repair you performed." },
    { type: 'Mod', icon: Settings, description: "Show off a new part you've installed." },
    { type: 'Trip', icon: Route, description: "Record stats from a completed ride." },
    { type: 'Spot', icon: MapPin, description: "Save a point of interest you discovered." },
];

interface AddStoryBlockDialogProps {
  ride: Ride;
  maintenanceLogs: Maintenance[];
  customizations: Customization[];
  children: React.ReactNode;
}

export function AddStoryBlockDialog({ ride, maintenanceLogs, customizations, children }: AddStoryBlockDialogProps) {
  const [open, setOpen] = useState(false);
  const [composerType, setComposerType] = useState<string | null>(null);
  const { toast } = useToast();

  const resetComposer = () => {
    setComposerType(null);
  }

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (!isOpen) {
      setTimeout(resetComposer, 300);
    }
  }

  const handleBlockTypeSelect = (type: string) => {
    setComposerType(type);
  }

  const BlockPickerView = () => (
    <>
      <DialogHeader>
        <DialogTitle>Add to Your Story</DialogTitle>
        <DialogDescription>What kind of entry do you want to add for {ride.name}?</DialogDescription>
      </DialogHeader>
      <div className="grid grid-cols-2 gap-4 py-4">
        {blockTypes.map(({type, icon: Icon}) => (
          <Card 
            key={type} 
            onClick={() => handleBlockTypeSelect(type)}
            className="flex flex-col items-center justify-center text-center p-4 hover:bg-accent hover:text-accent-foreground transition-colors cursor-pointer"
          >
            <Icon className="w-8 h-8 mb-2" />
            <CardTitle className="text-base">{type}</CardTitle>
          </Card>
        ))}
      </div>
    </>
  );

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[480px]">
        {composerType ? (
          <StoryBlockComposer
            composerType={composerType}
            ride={ride}
            maintenanceLogs={maintenanceLogs}
            customizations={customizations}
            onBack={resetComposer}
            onSuccess={() => handleOpenChange(false)}
          />
        ) : (
          <BlockPickerView />
        )}
      </DialogContent>
    </Dialog>
  );
}

    