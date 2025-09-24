
'use client'

import { useState } from "react"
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
import type { User } from "@/lib/types";
import { useAuth } from "@/hooks/use-auth"
import { users as mockUsers } from "@/lib/data"


// This is a Client Component. It handles user interaction.
export default function LoginClient({ initialUsers, initialError }: { initialUsers: User[], initialError: string | null }) {
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [error, setError] = useState(initialError)
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const router = useRouter()
  const { toast } = useToast()
  const { setUser, seedAllData } = useAuth();

  const handleLogin = async (userToLogin: User) => {
    setIsLoggingIn(true);
    try {
        // Set the user, which saves them to Firestore and local storage.
        await setUser(userToLogin);

        toast({
          title: "Login Successful",
          description: `Welcome back, ${userToLogin.name}!`,
        });
        router.push("/home");
        // We do a hard refresh to ensure all data listeners are reset correctly.
        router.refresh();
      } catch (err) {
        setError("Failed to log in. Please try again.");
        console.error(err);
      } finally {
        setIsLoggingIn(false);
      }
  }

  const handleSelectLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!selectedUserId) {
        setError("Please select a user to log in as.");
        return;
    }

    const validUser = initialUsers.find(user => user.uid === selectedUserId);

    if (validUser) {
        await handleLogin(validUser);
    } else {
      setError("The selected user could not be found.");
    }
  };

  const handleCreateAndLogin = async () => {
    setIsLoggingIn(true);
    setError(null);

    const firstUser = mockUsers[0];
    if (!firstUser) {
        setError("No mock users found to create.");
        setIsLoggingIn(false);
        return;
    }

    try {
        // 1. Seed the entire database, assigning ownership to the first user
        await seedAllData(firstUser);
        
        // 2. Log in as that first user
        await handleLogin(firstUser);

    } catch (err) {
        setError("Failed to create users and seed data. Please check console for details.");
        console.error("Error creating mock users and seeding data:", err);
        setIsLoggingIn(false);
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
                    
                    {initialUsers.length > 0 ? (
                        <>
                            <Select onValueChange={setSelectedUserId} value={selectedUserId || ""}>
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Select a user..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {initialUsers.map((user) => (
                                        <SelectItem key={user.uid} value={user.uid}>
                                            {user.name} ({user.email})
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <Button type="submit" className="w-full" disabled={!selectedUserId || isLoggingIn}>
                                {isLoggingIn && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                                Login as Selected User
                            </Button>
                        </>
                    ) : (
                        <div className="text-center text-sm text-muted-foreground p-4 border rounded-md space-y-4">
                            <p>No users found in the database. Click the button below to create all mock data and log in.</p>
                             <Button type="button" className="w-full" onClick={handleCreateAndLogin} disabled={isLoggingIn}>
                                {isLoggingIn && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                                Create Mock Data & Login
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
