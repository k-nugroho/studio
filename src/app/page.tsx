import Header from '@/components/layout/header';
import CommunityFeed from '@/components/community/community-feed';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1 py-6">
        <CommunityFeed />
      </main>
    </div>
  );
}
