

'use client';

import { workshops } from "@/lib/data";
import type { Workshop } from "@/lib/types";
import { notFound, useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Pencil, Trash2, ThumbsUp, ThumbsDown, User, MapPin } from "lucide-react";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";

function WorkshopDetailClient({ workshopData }: { workshopData: Workshop }) {
    const router = useRouter();
    const { toast } = useToast();
    const [workshop, setWorkshop] = useState(workshopData);

    const handleWhatsAppClick = (number: string) => {
        if (number) {
            window.open(`https://wa.me/${number}`, '_blank');
        }
    };
    
    const handleRating = (mechanicId: string, rating: 'up' | 'down') => {
        setWorkshop(prevWorkshop => {
            if (!prevWorkshop.mechanics) return prevWorkshop;
    
            const newMechanics = prevWorkshop.mechanics.map(mechanic => {
                if (mechanic.id === mechanicId) {
                    if (rating === 'up') {
                        return { ...mechanic, thumbsUp: mechanic.thumbsUp + 1 };
                    } else {
                        return { ...mechanic, thumbsDown: mechanic.thumbsDown + 1 };
                    }
                }
                return mechanic;
            });
    
            // This is a mock update for the global data array
            const globalWorkshopIndex = workshops.findIndex(w => w.id === prevWorkshop.id);
            if (globalWorkshopIndex > -1) {
                (workshops[globalWorkshopIndex] as Workshop).mechanics = newMechanics;
            }

            toast({
                title: "Rating Submitted",
                description: `Thanks for rating ${newMechanics.find(m=>m.id === mechanicId)?.name}!`,
            })
    
            return { ...prevWorkshop, mechanics: newMechanics };
        });
    };
    
    const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(workshop.address)}`;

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
                    <Button asChild variant="outline">
                        <Link href={`/garage/workshops/${workshop.id}/edit`}>
                          <Pencil className="w-4 h-4 mr-2" /> Edit
                        </Link>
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
                             <Button asChild className="w-full">
                                <a href={googleMapsUrl} target="_blank" rel="noopener noreferrer">
                                    <MapPin className="w-4 h-4 mr-2" />
                                    Open in Map
                                </a>
                            </Button>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle>Mechanics</CardTitle>
                             <CardDescription>Rate the mechanics at this workshop.</CardDescription>
                        </CardHeader>
                        <CardContent>
                           {workshop.mechanics && workshop.mechanics.length > 0 ? (
                                <div className="space-y-4">
                                    {workshop.mechanics.map(mechanic => (
                                        <div key={mechanic.id} className="flex items-center justify-between p-3 border rounded-lg">
                                            <div className="flex items-center gap-3">
                                                <User className="w-5 h-5 text-muted-foreground" />
                                                <p className="font-semibold">{mechanic.name}</p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                {mechanic.whatsapp && (
                                                    <Button size="icon" variant="ghost" className="text-green-500 hover:text-green-600" onClick={() => handleWhatsAppClick(mechanic.whatsapp!)}>
                                                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                                                    </Button>
                                                )}
                                                <Button size="sm" variant="ghost" className="flex items-center gap-1" onClick={() => handleRating(mechanic.id, 'up')}>
                                                    <ThumbsUp className="w-4 h-4 text-green-500" />
                                                    <span className="text-sm">{mechanic.thumbsUp}</span>
                                                </Button>
                                                <Button size="sm" variant="ghost" className="flex items-center gap-1" onClick={() => handleRating(mechanic.id, 'down')}>
                                                    <ThumbsDown className="w-4 h-4 text-red-500" />
                                                    <span className="text-sm">{mechanic.thumbsDown}</span>
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                           ) : (
                             <p className="text-muted-foreground">No mechanics listed for this workshop yet.</p>
                           )}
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
                                <Button onClick={() => handleWhatsAppClick(workshop.whatsapp!)} className="w-full bg-green-500 hover:bg-green-600 text-white">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 mr-2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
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

  return <WorkshopDetailClient workshopData={workshop} />;
}
