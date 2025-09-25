

'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { placeholderImages } from "@/lib/placeholder-images";
import { UserPlus, Loader2 } from "lucide-react";
import type { User } from "@/lib/types";
import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import Link from "next/link";

export default function FriendsPage() {
    const { user: currentUser, isLoading: isAuthLoading } = useAuth();
    const [friendList, setFriendList] = useState<User[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!currentUser) {
            if (!isAuthLoading) setIsLoading(false);
            return;
        }

        setIsLoading(true);
        if (!currentUser.following || currentUser.following.length === 0) {
            setFriendList([]);
            setIsLoading(false);
            return;
        }

        const usersRef = collection(db, "users");
        
        const followingChunks: string[][] = [];
        for (let i = 0; i < currentUser.following.length; i += 10) {
            followingChunks.push(currentUser.following.slice(i, i + 10));
        }

        const unsubscribers = followingChunks.map(chunk => {
            const q = query(usersRef, where('uid', 'in', chunk));
            return onSnapshot(q, (querySnapshot) => {
                const friends = querySnapshot.docs.map(doc => ({...doc.data(), uid: doc.id } as User));
                setFriendList(prev => {
                    const existingIds = new Set(prev.map(f => f.uid));
                    const newFriends = friends.filter(f => !existingIds.has(f.uid));
                    return [...prev, ...newFriends];
                });
            }, (error) => {
                console.error("Error fetching friends:", error);
            });
        });

        setIsLoading(false);

        return () => unsubscribers.forEach(unsub => unsub());
    }, [currentUser, isAuthLoading]);

    if (isLoading || isAuthLoading) {
        return (
            <div className="flex justify-center items-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }

    if (!currentUser) {
        return <p>Please log in to see your friends.</p>;
    }

    return (
        <div className="space-y-8">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle>Your Friends</CardTitle>
                        <CardDescription>You are connected with {friendList.length} riders.</CardDescription>
                    </div>
                    <Button>
                        <UserPlus className="w-4 h-4 mr-2" />
                        Find Friends
                    </Button>
                </CardHeader>
                <CardContent className="space-y-4">
                    {friendList.length > 0 ? friendList.map(friend => {
                        const imageHint = placeholderImages.find(p => p.imageUrl === friend.photoURL)?.imageHint || 'profile person';
                        const profileUrl = `/profile/${friend.username || friend.uid}`;
                        return (
                            <div key={friend.uid} className="flex items-center justify-between p-3 border rounded-lg">
                                <Link href={profileUrl} className="flex items-center gap-3">
                                    <Avatar>
                                        <AvatarImage src={friend.photoURL} alt={friend.name} data-ai-hint={imageHint} />
                                        <AvatarFallback>{friend.name.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="font-semibold">{friend.name}</p>
                                        <p className="text-sm text-muted-foreground">{friend.ridingStyle} rider</p>
                                    </div>
                                </Link>
                                <Button variant="outline" size="sm" asChild>
                                    <Link href={profileUrl}>View Profile</Link>
                                </Button>
                            </div>
                        )
                    }) : (
                        <p className="text-center text-muted-foreground py-8">You haven't added any friends yet.</p>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
