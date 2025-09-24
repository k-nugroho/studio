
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
import { AlertCircle } from "lucide-react"
import type { User } from "@/lib/types";

export default function LoginClient({ users }: { users: User[] }) {
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [error, setError] = useState("")
  const router = useRouter()
  const { toast } = useToast()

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
