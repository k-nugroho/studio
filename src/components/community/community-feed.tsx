import { adventurePosts } from '@/lib/data';
import AdventureCard from './adventure-card';

export default function CommunityFeed() {
  return (
    <div className="container max-w-2xl mx-auto">
      <div className="flex flex-col gap-8">
        {adventurePosts.map((post) => (
          <AdventureCard key={post.id} post={post} />
        ))}
      </div>
    </div>
  );
}
