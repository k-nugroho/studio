
'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowRight, Settings, Loader2, ShoppingBasket } from "lucide-react"
import Link from "next/link"
import { useState, useEffect } from "react"
import type { User } from "@/lib/types"
import { useAuth } from "@/hooks/use-auth"
import { collection, query, where, onSnapshot } from "firebase/firestore"
import { db } from "@/lib/firebase"


export default function CornerDashboardPage() {
    const { user: currentUser, isLoading: isAuthLoading } = useAuth();
    const [customizationCount, setCustomizationCount] = useState(0);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (isAuthLoading || !currentUser) return;

        const qCustomizations = query(collection(db, "customizations"), where("ownerId", "==", currentUser.uid));
        const unsubCustomizations = onSnapshot(qCustomizations, (snapshot) => {
            setCustomizationCount(snapshot.size);
            setIsLoading(false);
        });

        return () => {
            unsubCustomizations();
        };

    }, [currentUser, isAuthLoading]);

    if (isLoading || isAuthLoading) {
        return (
            <div className="flex justify-center items-center h-full">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }
  
  if (!currentUser) return null; // Or a login prompt

  return (
    <div className="space-y-8">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="flex flex-col">
                <CardHeader className="flex-grow">
                     <div className="flex items-center gap-3 mb-4">
                        <div className="flex-shrink-0 bg-primary/10 text-primary p-3 rounded-full">
                            <Settings className="w-8 h-8" />
                        </div>
                    </div>
                    <CardTitle>Customizations</CardTitle>
                    <CardDescription>
                        Keep track of your {customizationCount} owned parts, whether installed or in inventory.
                    </CardDescription>
                </CardHeader>
                <CardFooter>
                    <Button asChild className="w-full">
                        <Link href="/garage/corner/customizations">
                            Manage Inventory <ArrowRight className="w-4 h-4 ml-2" />
                        </Link>
                    </Button>
                </CardFooter>
            </Card>
        </div>
    </div>
  )
}
