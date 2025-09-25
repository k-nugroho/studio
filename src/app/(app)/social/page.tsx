
'use client';

import CommunityFeed from "@/components/community/community-feed";
import CreatePost from "@/components/community/create-post";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function SocialPageContent() {
    const searchParams = useSearchParams();
    const rideId = searchParams.get('rideId');
    const imageUrl = searchParams.get('image');

    return (
        <div className="border rounded-lg">
            <CreatePost rideId={rideId} imageUrl={imageUrl} />
            <CommunityFeed />
        </div>
    )
}

export default function SocialPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <SocialPageContent />
        </Suspense>
    )
}

    