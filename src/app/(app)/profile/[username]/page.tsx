
'use client';

import { useState, useEffect } from 'react';
import { notFound, useParams } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { collection, query, where, getDocs, onSnapshot, updateDoc, arrayUnion, arrayRemove, doc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { User, AdventurePost, Vehicle } from '@/lib/types';
import { Loader2, AtSign, MapPin, Bike, Heart } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { placeholderImages } from '@/lib/placeholder-images';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AdventureCard from '@/components/community/adventure-card';
import PostCard from '@/components/community/post-card';
import Image from 'next/image';
import Link from 'next/link';

function VehicleCard({ vehicle }: { vehicle: Vehicle }) {
    const imageHint = placeholderImages.find(p => p.imageUrl === vehicle.photoURL)?.imageHint || 'motorcycle custom';
    return (
        <Card className="overflow-hidden">
            <Link href={`/garage/${vehicle.id}`}>
                <div className="relative aspect-square">
                    <Image src={vehicle.photoURL} alt={vehicle.name} fill className="object-cover" data-ai-hint={imageHint} />
                </div>
                <CardContent className="p-3">
                    <p className="font-semibold truncate">{vehicle.name}</p>
                    <p className="text-xs text-muted-foreground">{vehicle.brand} {vehicle.model}</p>
                </CardContent>
            </Link>
        </Card>
    )
}

export default function UserProfilePage() {
    const params = useParams();
    const { user: currentUser, setUser: setCurrentUser, isLoading: isAuthLoading } = useAuth();
    const [profileUser, setProfileUser] = useState<User | null>(null);
    const [userPosts, setUserPosts] = useState<AdventurePost[]>([]);
    const [userVehicles, setUserVehicles] = useState<Vehicle[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isFollowing, setIsFollowing] = useState(false);
    const [isUpdatingFollow, setIsUpdatingFollow] = useState(false);

    const username = Array.isArray(params.username) ? params.username[0] : params.username;

    useEffect(() => {
        if (!username) {
            setIsLoading(false);
            return;
        }

        const usersRef = collection(db, "users");
        const q = query(usersRef, where("username", "==", username));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            if (snapshot.empty) {
                setProfileUser(null);
                setIsLoading(false);
            } else {
                const userDoc = snapshot.docs[0];
                const userData = { ...userDoc.data(), uid: userDoc.id } as User;
                setProfileUser(userData);

                // Fetch posts
                const postsQuery = query(collection(db, "adventurePosts"), where("author.uid", "==", userData.uid));
                const unsubPosts = onSnapshot(postsQuery, (postsSnap) => {
                    const posts = postsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as AdventurePost));
                    posts.sort((a, b) => {
                        const getDate = (dateValue: any): Date => {
                            if (!dateValue) return new Date(0);
                            if (typeof dateValue.toDate === 'function') return dateValue.toDate();
                            return new Date(dateValue);
                        }
                        return getDate(b.createdAt).getTime() - getDate(a.createdAt).getTime();
                    });
                    setUserPosts(posts);
                });

                // Fetch vehicles
                const vehiclesQuery = query(collection(db, "vehicles"), where("ownerId", "==", userData.uid));
                const unsubVehicles = onSnapshot(vehiclesQuery, (vehiclesSnap) => {
                    setUserVehicles(vehiclesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Vehicle)));
                });
                
                setIsLoading(false);
                
                // Return cleanup functions for nested listeners
                return () => {
                    unsubPosts();
                    unsubVehicles();
                };
            }
        }, (error) => {
            console.error("Error fetching user profile:", error);
            setIsLoading(false);
        });

        // Return the cleanup function for the main listener
        return () => unsubscribe();
    }, [username]);

    useEffect(() => {
        if (currentUser && profileUser) {
            setIsFollowing(currentUser.following?.includes(profileUser.uid));
        }
    }, [currentUser, profileUser]);

    const handleFollowToggle = async () => {
        if (!currentUser || !profileUser || isUpdatingFollow) return;
        setIsUpdatingFollow(true);

        const currentUserRef = doc(db, 'users', currentUser.uid);
        const profileUserRef = doc(db, 'users', profileUser.uid);

        try {
            if (isFollowing) {
                // Unfollow
                await updateDoc(currentUserRef, { following: arrayRemove(profileUser.uid) });
                await updateDoc(profileUserRef, { followers: arrayRemove(currentUser.uid) });
                if (currentUser.following) {
                    setCurrentUser({ ...currentUser, following: currentUser.following.filter(id => id !== profileUser.uid) });
                }
            } else {
                // Follow
                await updateDoc(currentUserRef, { following: arrayUnion(profileUser.uid) });
                await updateDoc(profileUserRef, { followers: arrayUnion(currentUser.uid) });
                 setCurrentUser({ ...currentUser, following: [...(currentUser.following || []), profileUser.uid] });
            }
            setIsFollowing(!isFollowing);
        } catch (error) {
            console.error("Failed to update follow status:", error);
        } finally {
            setIsUpdatingFollow(false);
        }
    };


    if (isLoading || isAuthLoading) {
        return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
    }

    if (!profileUser) {
        notFound();
    }

    const isOwnProfile = currentUser?.uid === profileUser.uid;
    const userImageHint = placeholderImages.find(p => p.imageUrl === profileUser.photoURL)?.imageHint || 'profile person';

    return (
        <div className="space-y-6">
            <Card>
                <CardContent className="p-6">
                    <div className="flex flex-col items-center sm:flex-row sm:items-start gap-6">
                        <Avatar className="w-24 h-24 sm:w-32 sm:h-32 border-4 border-primary/20">
                            <AvatarImage src={profileUser.photoURL} alt={profileUser.name} data-ai-hint={userImageHint} />
                            <AvatarFallback className="text-4xl">{profileUser.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="flex-grow space-y-3 text-center sm:text-left">
                            <h1 className="text-3xl font-bold">{profileUser.name}</h1>
                            <div className="flex items-center justify-center sm:justify-start gap-2 text-muted-foreground">
                                <AtSign className="w-4 h-4" />
                                <span>{profileUser.username}</span>
                            </div>
                            <div className="flex items-center justify-center sm:justify-start gap-2 text-muted-foreground">
                                <Bike className="w-4 h-4" />
                                <span>{profileUser.ridingStyle} Rider</span>
                            </div>
                            <div className="flex justify-center sm:justify-start gap-6 pt-2">
                                <div className="text-center">
                                    <p className="font-bold text-xl">{userPosts.length}</p>
                                    <p className="text-xs text-muted-foreground">Posts</p>
                                </div>
                                <div className="text-center">
                                    <p className="font-bold text-xl">{profileUser.followers?.length || 0}</p>
                                    <p className="text-xs text-muted-foreground">Followers</p>
                                </div>
                                <div className="text-center">
                                    <p className="font-bold text-xl">{profileUser.following?.length || 0}</p>
                                    <p className="text-xs text-muted-foreground">Following</p>
                                </div>
                            </div>
                            <div className="pt-2 flex justify-center sm:justify-start">
                                {isOwnProfile ? (
                                    <Button asChild variant="outline">
                                        <Link href="/profile/edit">Edit Profile</Link>
                                    </Button>
                                ) : (
                                    <Button onClick={handleFollowToggle} disabled={isUpdatingFollow || !currentUser} variant={isFollowing ? 'secondary' : 'default'}>
                                        {isUpdatingFollow ? (
                                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        ) : isFollowing ? (
                                            'Unfollow'
                                        ) : (
                                            <><Heart className="w-4 h-4 mr-2" /> Follow</>
                                        )}
                                    </Button>
                                )}
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Tabs defaultValue="posts">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="posts">Posts</TabsTrigger>
                    <TabsTrigger value="garage">Garage</TabsTrigger>
                </TabsList>
                <TabsContent value="posts">
                    <div className="flex flex-col">
                        {userPosts.length > 0 ? (
                            userPosts.map(post => {
                                const PostComponent = (post.type === 'photo' || post.type === 'video') ? AdventureCard : PostCard;
                                return <PostComponent key={post.id} post={post} />;
                            })
                        ) : (
                            <Card className="mt-4">
                                <CardContent className="p-8 text-center text-muted-foreground">
                                    This user hasn't posted anything yet.
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </TabsContent>
                <TabsContent value="garage">
                     <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                         {userVehicles.length > 0 ? (
                            userVehicles.map(vehicle => <VehicleCard key={vehicle.id} vehicle={vehicle} />)
                         ) : (
                             <div className="col-span-full">
                                <Card className="mt-4">
                                    <CardContent className="p-8 text-center text-muted-foreground">
                                        This user hasn't added any vehicles to their garage yet.
                                    </CardContent>
                                </Card>
                            </div>
                         )}
                     </div>
                </TabsContent>
            </Tabs>
        </div>
    );
}
