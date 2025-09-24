
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const communityNavItems = [
  { href: '/community', label: 'Feed' },
  { href: '/community/friends', label: 'Friends' },
];

export default function CommunityLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="space-y-8">
        <div className="flex items-center justify-between">
            <div>
                <h1 className="text-3xl font-bold">Community</h1>
                <p className="text-muted-foreground">
                    Connect with fellow riders and share your adventures.
                </p>
            </div>
        </div>
      <div className="flex border-b">
        {communityNavItems.map((item) => (
          <Link key={item.href} href={item.href} legacyBehavior>
            <a
              className={cn(
                'px-4 py-2 text-sm font-medium border-b-2',
                pathname === item.href
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              )}
            >
              {item.label}
            </a>
          </Link>
        ))}
      </div>
      <div>{children}</div>
    </div>
  );
}
