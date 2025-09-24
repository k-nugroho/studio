
'use client';

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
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
import type { User } from "@/lib/types";
import { useAuth } from "@/hooks/use-auth";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { users as mockUsers } from "@/lib/data";

export default function LoginPage() {
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const router = useRouter();
  const { toast } = useToast();
  const { setUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!db) {
      setError("Database connection is not available.");
      setIsLoading(false);
      return;
    }

    const unsub = onSnapshot(collection(db, "users"), (snapshot) => {
        const fetchedUsers = snapshot.docs.map(doc => doc.data() as User);
        setUsers(fetchedUsers);
        setIsLoading(false);
    }, (err) => {
        console.error("Error fetching users:", err);
        setError("Could not load users from the database.");
        setIsLoading(false);
    });

    return () => unsub();
  }, []);

  const handleLogin = async (userToLogin: User) => {
    try {
        await setUser(userToLogin); // This will save/update the user in DB and trigger seeding if needed
        toast({
          title: "Login Successful",
          description: `Welcome back, ${userToLogin.name}!`,
        });
        router.push("/home");
      } catch (err) {
        setError("Failed to log in. Please try again.");
        console.error(err);
      }
  }

  const handleSelectLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!selectedUserId) {
        setError("Please select a user to log in as.");
        return;
    }

    const validUser = users.find(user => user.uid === selectedUserId);

    if (validUser) {
        await handleLogin(validUser);
    } else {
      setError("The selected user could not be found.");
    }
  };

  const handleDefaultUserLogin = async () => {
    if (mockUsers.length > 0) {
        await handleLogin(mockUsers[0]);
    } else {
        setError("No default users available to create.");
    }
  }
  
  if (isLoading) {
    return (
        <div className="flex min-h-screen items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
    );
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
                <form onSubmit={handleSelectLogin}>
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
                    
                    {users.length > 0 ? (
                        <>
                            <Select onValueChange={setSelectedUserId} value={selectedUserId || ""}>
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
                            <Button type="submit" className="w-full" disabled={!selectedUserId}>
                                Login as Selected User
                            </Button>
                        </>
                    ) : (
                        <div className="text-center text-sm text-muted-foreground p-4 border rounded-md space-y-4">
                            <p>No users found in the database. Select a default user below to create them.</p>
                             <Button type="button" className="w-full" onClick={handleDefaultUserLogin}>
                                Login as Default User
                            </Button>
                        </div>
                    )}
                    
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
