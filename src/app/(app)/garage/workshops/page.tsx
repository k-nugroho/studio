
import { collection, onSnapshot, query, orderBy, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Workshop } from "@/lib/types";
import Link from "next/link";
import Image from "next/image";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, HardHat, Plus } from "lucide-react";
import { placeholderImages } from "@/lib/placeholder-images";
import WorkshopList from "./workshop-list";


export default async function WorkshopsPage() {
    const q = query(collection(db, "workshops"), orderBy("name"));
    const querySnapshot = await getDocs(q);
    const workshopList = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Workshop));

    return (
        <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                 <div className="hidden md:flex items-center gap-4">
                    <h1 className="text-2xl font-bold">Favorite Workshops</h1>
                    <p className="text-muted-foreground">Your list of trusted service centers.</p>
                </div>
                <Button className="w-full sm:w-auto" asChild>
                    <Link href="/garage/workshops/add">
                        <Plus className="w-4 h-4 mr-2" />
                        Add Workshop
                    </Link>
                </Button>
            </div>
            
            <WorkshopList initialWorkshops={workshopList} />

        </div>
    )
}
