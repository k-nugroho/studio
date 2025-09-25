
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
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from "@/hooks/use-auth.tsx";
import { Separator } from "@/components/ui/separator";

export default function LoginClient() {
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSeeding, setIsSeeding] = useState(false);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [showDemoLogin, setShowDemoLogin] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter()
  const { toast } = useToast()
  const { user, signInWithGoogle, setDemoUser, isLoading: isAuthLoading } = useAuth();
  
  useEffect(() => {
    if (user && !isAuthLoading) {
      router.push('/home');
    }
  }, [user, isAuthLoading, router]);

  const handleLogin = async () => {
    setError(null);
    setIsSubmitting(true);

    if (!selectedUserId) {
        setError("Please select a user to log in as.");
        setIsSubmitting(false);
        return;
    }
    
    try {
      await switchUser(selectedUserId);
      await setDemoUser(selectedUserId);
      // The useEffect will now catch the user change and redirect.
    } catch (error) {
      console.error("Error switching user:", error);
      setError("Failed to switch user. Please try again.");
    } finally {
        setIsSubmitting(false);
    }
  }
  
  const handleGoogleSignIn = async () => {
    setError(null);
    setIsSubmitting(true);
    try {
        await signInWithGoogle();
        // The onAuthStateChanged listener in useAuth will handle the redirect.
    } catch (error) {
        console.error("Google Sign-In failed:", error);
        setError("Google Sign-In failed. Please try again.");
    } finally {
        setIsSubmitting(false);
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
                description: "Mock data has been created. You can now log in as a demo user.",
            });
            await fetchUsers();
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
  
  const fetchUsers = async () => {
      setIsLoadingUsers(true);
      setError(null);
      if (!db) {
          setError("Could not connect to the database.");
          setIsLoadingUsers(false);
          return;
      }
      try {
          const querySnapshot = await getDocs(collection(db, 'users'));
          if (!querySnapshot.empty) {
              setUsers(querySnapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() } as User)));
          } else {
              setUsers([]);
          }
      } catch (err) {
          console.error("Failed to fetch users client-side:", err);
          setError("Could not fetch user list. You might need to seed the database first.");
          setUsers([]);
      } finally {
          setIsLoadingUsers(false);
      }
  };

  const handleShowDemoLogin = async () => {
      setShowDemoLogin(true);
      if (users.length === 0) {
          await fetchUsers();
      }
  }

  if (isAuthLoading || user) {
      return (
          <div className="flex items-center justify-center h-screen">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
      )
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
                <CardTitle>Sign In</CardTitle>
                <CardDescription>Sign in with Google or use a demo account to explore.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                {error && (
                    <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>Action Failed</AlertTitle>
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                )}
                
                <Button onClick={handleGoogleSignIn} className="w-full" disabled={isSubmitting}>
                    {isSubmitting && !showDemoLogin ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                        <Icons.logo className="mr-2 h-4 w-4" />
                    )}
                    Sign in with Google
                </Button>

                <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-background px-2 text-muted-foreground">
                        Or continue with
                        </span>
                    </div>
                </div>
                
                {showDemoLogin ? (
                     <Card className="p-4 bg-secondary">
                        <div className="space-y-4">
                             {isLoadingUsers ? (
                                <div className="flex items-center justify-center p-4">
                                    <Loader2 className="w-6 h-6 animate-spin text-primary" />
                                </div>
                            ) : users.length > 0 ? (
                                <>
                                    <h4 className="font-semibold text-center">Demo Login</h4>
                                    <Select onValueChange={setSelectedUserId} value={selectedUserId || ""}>
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="Select a demo user..." />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {users.map((user) => (
                                                <SelectItem key={user.uid} value={user.uid}>
                                                    {user.name} ({user.email})
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <Button type="button" onClick={handleLogin} className="w-full" variant="default" disabled={!selectedUserId || isSubmitting}>
                                        {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                                        Login as Demo User
                                    </Button>
                                </>
                            ) : (
                                <div className="text-center text-sm text-muted-foreground p-4 border border-dashed rounded-md space-y-4">
                                    <p>No demo users found.</p>
                                     <Button type="button" className="w-full" onClick={handleSeedDatabase} disabled={isSeeding}>
                                        {isSeeding && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                                        Seed Database
                                    </Button>
                                </div>
                            )}
                        </div>
                    </Card>
                ) : (
                    <Button onClick={handleShowDemoLogin} className="w-full" variant="secondary">
                        Login as Demo User
                    </Button>
                )}
                
                </CardContent>
            </Card>
        </div>
    </div>
  )
}
