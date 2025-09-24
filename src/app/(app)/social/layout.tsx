
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const socialNavItems = [
  { href: '/social', label: 'Feed' },
  { href: '/social/friends', label: 'Friends' },
];

export default function SocialLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="space-y-8">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between">
            <div>
                <h1 className="text-3xl font-bold">Social</h1>
                <p className="text-muted-foreground">
                    Connect with fellow riders and share your adventures.
                </p>
            </div>
        </div>
      </div>
      <div className="border-b">
         <div className="max-w-2xl mx-auto">
            <div className="flex">
                {socialNavItems.map((item) => {
                const isActive = (pathname === item.href) || (pathname.startsWith(item.href) && item.href !== '/social');
                return (
                <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                    'px-4 py-2 text-sm font-medium border-b-2',
                    isActive
                        ? 'border-primary text-primary'
                        : 'border-transparent text-muted-foreground hover:text-foreground'
                    )}
                >
                    {item.label}
                </Link>
                )})}
            </div>
        </div>
      </div>
      <div className="max-w-2xl mx-auto w-full">{children}</div>
    </div>
  );
}
