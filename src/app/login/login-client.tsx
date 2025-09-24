
'use client'

import React, { useState, useEffect } from "react"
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
import { seedDatabase, switchUser } from "@/app/actions"
import { collection, getDocs, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';

// This is a Client Component. It handles user interaction and data fetching.
export default function LoginClient() {
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);
  const router = useRouter()
  const { toast } = useToast()

  useEffect(() => {
    if (!db) {
        setError("Could not connect to the database.");
        setIsLoadingUsers(false);
        return;
    }

    const unsubscribe = onSnapshot(collection(db, 'users'), (snapshot) => {
        if (!snapshot.empty) {
            setUsers(snapshot.docs.map(doc => ({ ...doc.data(), uid: doc.id } as User)));
        } else {
            setUsers([]);
        }
        setIsLoadingUsers(false);
    }, (err) => {
        console.error("Failed to fetch users client-side:", err);
        setError("Could not fetch user list. Please ensure Firestore is set up correctly.");
        setIsLoadingUsers(false);
    });
    
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    setError(null);

    if (!selectedUserId) {
        setError("Please select a user to log in as.");
        return;
    }
    
    const userToLogin = users.find(user => user.uid === selectedUserId);
    if (!userToLogin) {
        setError("The selected user could not be found.");
        return;
    }

    setIsLoggingIn(true);
    try {
        // The server action will now handle the redirect
        await switchUser(userToLogin.uid);
        
        // This toast may not be visible as the page will redirect immediately,
        // but it's good practice to have it.
        toast({
          title: "Login Successful",
          description: `Welcome back, ${userToLogin.name}! Redirecting...`,
        });
        
      } catch (err) {
        setError("Failed to log in. Please try again.");
        console.error(err);
      } finally {
        // In a successful case, the user will be redirected. 
        // In an error case, we want to stop the loading spinner.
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
                description: "Mock data has been created. Users will appear shortly.",
            });
            // The onSnapshot listener will automatically update the user list.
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
                <CardDescription>Select a user to log in as, or seed the database if empty.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                {error && (
                    <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>Action Failed</AlertTitle>
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                )}
                
                {isLoadingUsers ? (
                    <div className="flex items-center justify-center p-8">
                        <Loader2 className="w-6 h-6 animate-spin text-primary" />
                    </div>
                ) : users.length > 0 ? (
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
                
                </CardContent>
                <CardContent className="mt-4 text-center text-sm">
                    This is a simplified login for demonstration purposes.
                </CardContent>
            </Card>
        </div>
    </div>
  )
}
