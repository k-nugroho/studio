
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowRight, Settings, Loader2, Package, Hammer } from "lucide-react"
import Link from "next/link"
import { getAuthenticatedUser } from "@/lib/auth"
import { collection, query, where, getCountFromServer } from "firebase/firestore"
import { db } from "@/lib/firebase"


export default async function CornerDashboardPage() {
    const currentUser = await getAuthenticatedUser();

    if (!currentUser) {
        return (
            <div className="flex justify-center items-center h-full">
                <p>Please log in to view the corner.</p>
            </div>
        );
    }
  
    const qCustomizations = query(collection(db, "customizations"), where("ownerId", "==", currentUser.uid));
    const customizationsSnap = await getCountFromServer(qCustomizations);
    const inventoryCount = customizationsSnap.data().count;

    const qTodos = query(collection(db, "todos"), where("ownerId", "==", currentUser.uid));
    const todosSnap = await getCountFromServer(qTodos);
    const todosCount = todosSnap.data().count;

  return (
    <div className="space-y-8">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="flex flex-col">
                <CardHeader className="flex-grow">
                     <div className="flex items-center gap-3 mb-4">
                        <div className="flex-shrink-0 bg-primary/10 text-primary p-3 rounded-full">
                            <Package className="w-8 h-8" />
                        </div>
                    </div>
                    <CardTitle>My Inventory</CardTitle>
                    <CardDescription>
                        Keep track of your {inventoryCount} owned parts and gear, whether installed or in storage.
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
                            <Hammer className="w-8 h-8" />
                        </div>
                    </div>
                    <CardTitle>My Todos</CardTitle>
                    <CardDescription>
                        Manage your {todosCount} general and vehicle-specific tasks.
                    </CardDescription>
                </CardHeader>
                <CardFooter>
                    <Button asChild className="w-full">
                        <Link href="/garage/corner/todos">
                            Manage Todos <ArrowRight className="w-4 h-4 ml-2" />
                        </Link>
                    </Button>
                </CardFooter>
            </Card>
        </div>
    </div>
  )
}
