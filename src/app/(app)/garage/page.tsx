

import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowRight, Bike, Settings, HardHat, Package } from "lucide-react"
import Link from "next/link"
import { collection, query, where, getDocs,getCountFromServer } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { getAuthenticatedUser } from "@/lib/auth"


export default async function GarageDashboardPage() {
    const currentUser = await getAuthenticatedUser();
    
    if (!currentUser) {
        return (
             <div className="flex justify-center items-center h-full">
                <p>Please log in to view your garage.</p>
            </div>
        )
    }

    const qVehicles = query(collection(db, "vehicles"), where("ownerId", "==", currentUser.uid));
    const vehiclesSnap = await getDocs(qVehicles);
    const vehicleCount = vehiclesSnap.size;
    
    let customizationCount = 0;
    if(vehicleCount > 0) {
        const vehicleIds = vehiclesSnap.docs.map(doc => doc.id);
        const qCustomizations = query(collection(db, "customizations"), where("vehicleId", "in", vehicleIds));
        const customizationsSnap = await getDocs(qCustomizations);
        customizationCount = customizationsSnap.size;
    }
    
    const workshopsSnap = await getCountFromServer(collection(db, "workshops"));
    const workshopCount = workshopsSnap.data().count;

  return (
    <div className="space-y-8">
        <div className="md:hidden">
            <h1 className="text-3xl font-bold">Garage Dashboard</h1>
            <p className="text-muted-foreground">
                An overview of all your vehicles, parts, and favorite workshops.
            </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="flex flex-col">
                <CardHeader className="flex-grow">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="flex-shrink-0 bg-primary/10 text-primary p-3 rounded-full">
                            <Bike className="w-8 h-8" />
                        </div>
                    </div>
                    <CardTitle>My Vehicles</CardTitle>
                    <CardDescription>
                        Manage details, maintenance, and customizations for your {vehicleCount} vehicle(s).
                    </CardDescription>
                </CardHeader>
                <CardFooter>
                    <Button asChild className="w-full">
                        <Link href="/garage/vehicles">
                            Manage Vehicles <ArrowRight className="w-4 h-4 ml-2" />
                        </Link>
                    </Button>
                </CardFooter>
            </Card>
             <Card className="flex flex-col">
                <CardHeader className="flex-grow">
                     <div className="flex items-center gap-3 mb-4">
                        <div className="flex-shrink-0 bg-primary/10 text-primary p-3 rounded-full">
                            <Package className="w-8 h-8" />
                        </div>
                    </div>
                    <CardTitle>Corner</CardTitle>
                    <CardDescription>
                        Keep track of your {customizationCount} owned parts, whether installed or in inventory.
                    </CardDescription>
                </CardHeader>
                <CardFooter>
                    <Button asChild className="w-full">
                        <Link href="/garage/corner/inventory">
                            Manage Inventory <ArrowRight className="w-4 h-4 ml-2" />
                        </Link>
                    </Button>
                </CardFooter>
            </Card>
             <Card className="flex flex-col">
                <CardHeader className="flex-grow">
                     <div className="flex items-center gap-3 mb-4">
                        <div className="flex-shrink-0 bg-primary/10 text-primary p-3 rounded-full">
                            <HardHat className="w-8 h-8" />
                        </div>
                    </div>
                    <CardTitle>Workshops</CardTitle>
                    <CardDescription>
                        Access your list of {workshopCount} saved favorite workshops and service centers.
                    </CardDescription>
                </CardHeader>
                <CardFooter>
                    <Button asChild className="w-full">
                        <Link href="/garage/workshops">
                            View Workshops <ArrowRight className="w-4 h-4 ml-2" />
                        </Link>
                    </Button>
                </CardFooter>
            </Card>
        </div>
    </div>
  )
}
