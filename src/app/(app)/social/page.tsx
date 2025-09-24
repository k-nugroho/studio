
'use client';

import CommunityFeed from "@/components/community/community-feed";
import CreatePost from "@/components/community/create-post";

export default function SocialPage() {
    return (
        <div className="border rounded-lg">
            <CreatePost />
            <CommunityFeed />
        </div>
    )
}
