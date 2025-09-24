
'use client';

import CommunityFeed from "@/components/community/community-feed";
import CreatePost from "@/components/community/create-post";

export default function SocialPage() {
    return (
        <div className="space-y-8 max-w-2xl mx-auto">
            <CreatePost />
            <CommunityFeed />
        </div>
    )
}
