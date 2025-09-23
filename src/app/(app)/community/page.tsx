import CommunityFeed from "@/components/community/community-feed";

export default function CommunityPage() {
    return (
        <div className="space-y-8">
             <div>
                <h1 className="text-3xl font-bold">Community Feed</h1>
                <p className="text-muted-foreground">
                See what other riders are up to.
                </p>
            </div>
            <CommunityFeed />
        </div>
    )
}
