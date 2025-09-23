
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const subNavItems = [
  { href: '/community', label: 'Feed' },
  { href: '/community/friends', label: 'Friends' },
];

function CommunitySubNav() {
  const pathname = usePathname();
  
  return (
    <div className="sticky top-16 md:top-0 z-30 bg-subnav border-b border-subnav md:hidden">
      <div className="flex items-center justify-around">
        {subNavItems.map((item) => {
          // Exact match for the feed page, startsWith for others
          const isActive = item.href === '/community' ? pathname === item.href : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex-1 py-3 text-center text-sm font-medium border-b-2',
                isActive
                  ? 'border-subnav-active text-subnav-active'
                  : 'border-transparent text-subnav hover:bg-muted/50'
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default function CommunityLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <CommunitySubNav />
      {children}
    </>
  );
}
