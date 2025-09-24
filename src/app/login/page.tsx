
'use client'

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import Link from "next/link"
import { Icons } from "@/components/icons"
import { useToast } from "@/hooks/use-toast"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertCircle, Loader2 } from "lucide-react"
import { collection, getDocs, writeBatch, doc } from "firebase/firestore"
import { db } from "@/lib/firebase"
import type { User } from "@/lib/types";
import { users as mockUsers } from "@/lib/data";

export default function LoginPage() {
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [error, setError] = useState("")
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter()
  const { toast } = useToast()

  useEffect(() => {
    const fetchAndSeedUsers = async () => {
        setIsLoading(true);
        setError("");
        try {
            const usersCollectionRef = collection(db, "users");
            const querySnapshot = await getDocs(usersCollectionRef);
            
            if (querySnapshot.empty) {
                // If the collection is empty, seed it with mock data
                toast({
                    title: "Setting Up Your Account",
                    description: "Creating initial user accounts for demonstration.",
                });
                const batch = writeBatch(db);
                mockUsers.forEach(user => {
                    const userRef = doc(db, "users", user.uid);
                    batch.set(userRef, user);
                });
                await batch.commit();
                
                // After seeding, fetch the data again to ensure consistency
                const newSnapshot = await getDocs(usersCollectionRef);
                const usersData = newSnapshot.docs.map(doc => doc.data() as User);
                setUsers(usersData);

            } else {
                // If data exists, map it from the snapshot
                const usersData = querySnapshot.docs.map(doc => doc.data() as User);
                setUsers(usersData);
            }
            
        } catch (e) {
            console.error("Error fetching or seeding users: ", e);
            setError("Could not load or initialize users. Please check your Firestore setup and security rules.");
        } finally {
            setIsLoading(false);
        }
    };

    fetchAndSeedUsers();
  }, [toast]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!selectedUserId) {
        setError("Please select a user to log in as.");
        return;
    }

    const validUser = users.find(user => user.uid === selectedUserId);

    if (validUser) {
      if (typeof window !== 'undefined') {
        // Set both the UID and the full object for faster initial loads on other pages.
        localStorage.setItem('currentUserUid', validUser.uid);
        localStorage.setItem('currentUser', JSON.stringify(validUser));
      }
      toast({
        title: "Login Successful",
        description: `Welcome back, ${validUser.name}!`,
      })
      router.push("/home")
    } else {
      setError("The selected user could not be found.")
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
       <div className="w-full max-w-md">
            <div className="flex justify-center mb-6">
                <Link href="/" className="flex items-center space-x-2 text-foreground">
                    <Icons.logo className="h-8 w-8 text-primary" />
                    <span className="text-2xl font-bold">RouteRider</span>
                </Link>
            </div>
            <Card>
                <form onSubmit={handleSubmit}>
                    <CardHeader className="text-center">
                    <CardTitle>Switch User</CardTitle>
                    <CardDescription>Select a user to log in as.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                    {error && (
                        <Alert variant="destructive">
                            <AlertCircle className="h-4 w-4" />
                            <AlertTitle>Login Failed</AlertTitle>
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    )}
                    
                    {isLoading ? (
                         <div className="flex items-center justify-center h-10">
                            <Loader2 className="w-6 h-6 animate-spin text-primary" />
                         </div>
                    ) : (
                        <Select onValueChange={setSelectedUserId}>
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select a user..." />
                            </SelectTrigger>
                            <SelectContent>
                                {users.map((user) => (
                                    <SelectItem key={user.uid} value={user.uid}>
                                        {user.name} ({user.email})
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    )}
                    
                    <Button type="submit" className="w-full" disabled={!selectedUserId || isLoading}>
                        Login as Selected User
                    </Button>
                    <Button variant="outline" className="w-full" disabled>
                        Sign in with Google (Disabled)
                    </Button>
                    </CardContent>
                </form>
                <CardContent className="mt-4 text-center text-sm">
                    This is a simplified login for demonstration purposes.
                </CardContent>
            </Card>
        </div>
    </div>
  )
}
