import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { users } from "@/lib/data";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { placeholderImages } from "@/lib/placeholder-images";
import { UserPlus } from "lucide-react";

export default function FriendsPage() {
    const friendList = users.slice(1); // Exclude the main user

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Friends</h1>
                    <p className="text-muted-foreground">
                        Connect with other riders.
                    </p>
                </div>
                <Button>
                    <UserPlus className="w-4 h-4 mr-2" />
                    Find Friends
                </Button>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>Your Friends</CardTitle>
                    <CardDescription>You are connected with {friendList.length} riders.</CardDescription>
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
