
'use client';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Map as MapIcon } from 'lucide-react';

export default function MapView() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-muted p-4">
      <Alert className="max-w-md">
        <MapIcon className="h-4 w-4" />
        <AlertTitle>Map Disabled</AlertTitle>
        <AlertDescription>
          The interactive map viewer has been temporarily disabled to reduce costs.
        </AlertDescription>
      </Alert>
    </div>
  );
}
