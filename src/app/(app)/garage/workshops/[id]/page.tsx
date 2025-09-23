
'use client';

import { workshops } from "@/lib/data";
import type { Workshop } from "@/lib/types";
import { notFound, useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import Image from "next/image";
import MapView from "@/components/plan/map-view";
import { Badge } from "@/components/ui/badge";

function WorkshopDetailClient({ workshop }: { workshop: Workshop }) {
    const router = useRouter();

    const handleWhatsAppClick = () => {
        if (workshop.whatsapp) {
            window.open(`https://wa.me/${workshop.whatsapp}`, '_blank');
        }
    };
    
    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                <Button variant="outline" size="icon" onClick={() => router.back()}>
                    <ArrowLeft />
                </Button>
                <div>
                    <h1 className="text-2xl font-bold">{workshop.name}</h1>
                    <Badge variant="secondary" className="capitalize mt-1">{workshop.category.replace('_', ' ')}</Badge>
                </div>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline">
                        <Pencil className="w-4 h-4 mr-2" /> Edit
                    </Button>
                     <Button variant="destructive">
                        <Trash2 className="w-4 h-4 mr-2" /> Delete
                    </Button>
                </div>
            </div>

            <div className="grid lg:grid-cols-5 gap-8">
                <div className="lg:col-span-3 space-y-8">
                     <Card>
                        <CardHeader>
                            <CardTitle>Location</CardTitle>
                            <CardDescription>{workshop.address}</CardDescription>
                        </CardHeader>
                        <CardContent>
                             <div className="h-80 bg-muted rounded-lg flex items-center justify-center overflow-hidden">
                                <MapView waypoints={[workshop.address]} />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle>Notes</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-muted-foreground">
                                {workshop.notes || 'No notes for this workshop.'}
                            </p>
                        </CardContent>
                    </Card>
                </div>

                <div className="lg:col-span-2">
                    <Card>
                        <CardContent className="p-0">
                           <div className="relative aspect-video">
                                <Image src={workshop.photoURL} alt={workshop.name} fill className="object-cover rounded-t-lg" data-ai-hint="garage tools" />
                            </div>
                           <div className="p-6">
                             {workshop.whatsapp && (
                                <Button onClick={handleWhatsAppClick} className="w-full bg-green-500 hover:bg-green-600 text-white">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 mr-2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path><path d="M14.05 2.9A15.9 15.9 0 0 1 21.1 10m-7.05-7.05A15.9 15.9 0 0 0 2.9 10"></path></svg>
                                    Contact on WhatsApp
                                </Button>
                            )}
                           </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}


export default function WorkshopDetailPage({ params }: { params: { id: string } }) {
  const workshop = workshops.find(w => w.id === params.id);

  if (!workshop) {
    notFound();
  }

  // A bit of a hack to add the new workshop location to our dummy map coordinates
  // In a real app this would be handled by a geocoding service.
  const dummyCoordinates: { [key: string]: { lat: number, lng: number }} = {
    [workshop.address]: workshop.geo,
  };

  return <WorkshopDetailClient workshop={workshop} />;
}
