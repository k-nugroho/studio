
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { users } from "@/lib/data";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { placeholderImages } from "@/lib/placeholder-images";
import { UserPlus, Loader2 } from "lucide-react";
import type { User } from "@/lib/types";
import { useState, useEffect } from "react";

export default function FriendsPage() {
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [friendList, setFriendList] = useState<User[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const userJson = localStorage.getItem('currentUser');
        const user = userJson ? JSON.parse(userJson) : users[0];
        setCurrentUser(user);

        const friends = users.filter(u => user.following.includes(u.uid));
        setFriendList(friends);
        setIsLoading(false);
    }, []);

    if (isLoading || !currentUser) {
        return (
            <div className="flex justify-center items-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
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
                    {friendList.map(friend => {
                        const imageHint = placeholderImages.find(p => p.imageUrl === friend.photoURL)?.imageHint || 'profile person';
                        return (
                            <div key={friend.uid} className="flex items-center justify-between p-3 border rounded-lg">
                                <div className="flex items-center gap-3">
                                    <Avatar>
                                        <AvatarImage src={friend.photoURL} alt={friend.name} data-ai-hint={imageHint} />
                                        <AvatarFallback>{friend.name.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="font-semibold">{friend.name}</p>
                                        <p className="text-sm text-muted-foreground">{friend.ridingStyle} rider</p>
                                    </div>
                                </div>
                                <Button variant="outline" size="sm">View Profile</Button>
                            </div>
                        )
                    })}
                </CardContent>
            </Card>
        </div>
    )
}
