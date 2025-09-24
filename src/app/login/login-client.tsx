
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
        // Explicitly trigger seeding *after* the first user is created.
        await seedAllData();

        toast({
          title: "Login Successful",
          description: `Welcome back, ${userToLogin.name}!`,
        });
        router.push("/home");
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

  const handleDefaultUserLogin = async () => {
    if (mockUsers.length > 0) {
        await handleLogin(mockUsers[0]);
    } else {
        setError("No default users available to create.");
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
                            <p>No users found in the database. Select a default user below to create them and seed the database.</p>
                             <Button type="button" className="w-full" onClick={handleDefaultUserLogin} disabled={isLoggingIn}>
                                {isLoggingIn && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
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
