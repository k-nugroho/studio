
'use client'

import React, { useState } from "react"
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
import { seedDatabase } from "@/app/actions"

// This is a Client Component. It handles user interaction.
export default function LoginClient({ initialUsers, initialError }: { initialUsers: User[], initialError: string | null }) {
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [error, setError] = useState(initialError)
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);
  const router = useRouter()
  const { toast } = useToast()

  const handleLogin = async () => {
    setError(null);

    if (!selectedUserId) {
        setError("Please select a user to log in as.");
        return;
    }
    
    const userToLogin = initialUsers.find(user => user.uid === selectedUserId);
    if (!userToLogin) {
        setError("The selected user could not be found.");
        return;
    }

    setIsLoggingIn(true);
    try {
        // We are no longer using the useAuth hook for login.
        // We just store the UID and reload. The AppLayout will pick up the new user.
        if (typeof window !== "undefined") {
            localStorage.setItem('currentUserUid', userToLogin.uid);
        }
        
        toast({
          title: "Login Successful",
          description: `Welcome back, ${userToLogin.name}!`,
        });
        window.location.href = "/home"; // Force reload to apply auth state
      } catch (err) {
        setError("Failed to log in. Please try again.");
        console.error(err);
      } finally {
        setIsLoggingIn(false);
      }
  }

  const handleSeedDatabase = async () => {
    setIsSeeding(true);
    setError(null);

    try {
        const result = await seedDatabase();
        if (result.success) {
            toast({
                title: "Database Seeded!",
                description: "Mock data has been created. The page will now reload.",
            });
            // Hard reload to fetch the new list of users and clear state
            window.location.reload();
        } else {
            throw new Error(result.message);
        }
    } catch (err: any) {
        setError(err.message || "Failed to seed data. Please check Firestore rules and console logs.");
        console.error("Error seeding data:", err);
    } finally {
        setIsSeeding(false);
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
                <CardHeader className="text-center">
                <CardTitle>Switch User</CardTitle>
                <CardDescription>Select a user to log in as.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                {error && (
                    <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>Action Failed</AlertTitle>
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
                        <Button type="button" onClick={handleLogin} className="w-full" disabled={!selectedUserId || isLoggingIn}>
                            {isLoggingIn && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                            Login as Selected User
                        </Button>
                    </>
                ) : (
                    <div className="text-center text-sm text-muted-foreground p-4 border rounded-md space-y-4">
                        <p>No users found in the database. Click the button below to create mock data.</p>
                         <Button type="button" className="w-full" onClick={handleSeedDatabase} disabled={isSeeding}>
                            {isSeeding && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                            Seed Database
                        </Button>
                    </div>
                )}
                
                <Button variant="outline" className="w-full" disabled>
                    Sign in with Google (Disabled)
                </Button>
                </CardContent>
                <CardContent className="mt-4 text-center text-sm">
                    This is a simplified login for demonstration purposes.
                </CardContent>
            </Card>
        </div>
    </div>
  )
}
