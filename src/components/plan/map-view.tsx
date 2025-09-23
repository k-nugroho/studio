'use client';

import { APIProvider, Map, AdvancedMarker } from '@vis.gl/react-google-maps';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal } from 'lucide-react';
import { workshops } from '@/lib/data';

interface MapViewProps {
  waypoints: string[];
}

// Dummy coordinates for demonstration.
// In a real app, you would geocode the waypoints to get lat/lng.
const dummyCoordinates: {[key: string]: { lat: number; lng: number }} = {
  "Bogor": { lat: -6.5950, lng: 106.8167 },
  "Cisarua": { lat: -6.6889, lng: 106.9383 },
  "Puncak Pass": { lat: -6.7118, lng: 106.9936 },
  "Cianjur": { lat: -6.8203, lng: 107.1403 },
  "Jakarta": { lat: -6.2088, lng: 106.8456 },
  "Serang": { lat: -6.1185, lng: 106.1557 },
  "Anyer": { lat: -6.0653, lng: 105.9222 },
  "Central Jakarta": { lat: -6.1751, lng: 106.8650 },
  "SCBD": { lat: -6.2246, lng: 106.8074 },
  "Monas": { lat: -6.1754, lng: 106.8272 },
  "Old Town": { lat: -6.1352, lng: 106.8133 },
  // Add workshops to coordinates
  ...workshops.reduce((acc, workshop) => {
    acc[workshop.address] = workshop.geo;
    return acc;
  }, {} as {[key: string]: { lat: number; lng: number }})
};


export default function MapView({ waypoints }: MapViewProps) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  if (!apiKey) {
    return (
        <div className="flex items-center justify-center h-full bg-muted">
            <Alert>
                <Terminal className="h-4 w-4" />
                <AlertTitle>Google Maps API Key Missing</AlertTitle>
                <AlertDescription>
                   Please add your Google Maps API key to the .env file to display the map.
                </AlertDescription>
            </Alert>
        </div>
    );
  }

  const firstWaypoint = waypoints[0] as keyof typeof dummyCoordinates;
  const center = dummyCoordinates[firstWaypoint] || { lat: -6.200000, lng: 106.816666 };

  return (
    <APIProvider apiKey={apiKey}>
      <Map
        defaultCenter={center}
        defaultZoom={10}
        mapId="b3c8f3b2a2e55d9"
        gestureHandling={'greedy'}
        disableDefaultUI={true}
      >
        {waypoints.map((point, index) => {
            const position = dummyCoordinates[point as keyof typeof dummyCoordinates];
            if (!position) return null;
            return <AdvancedMarker key={index} position={position} title={point} />
        })}
      </Map>
    </APIProvider>
  );
}
