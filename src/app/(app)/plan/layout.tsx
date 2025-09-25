
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Notebook } from 'lucide-react';

const subNavItems = [
  { href: '/plan/ai', label: 'AI Generator' },
  { href: '/plan/builder', label: 'Route Builder' },
  { href: '/plan/list', label: 'Plan List' },
  { href: '/plan/logbook', label: 'Adventure Log' },
];

function PlanSubNav() {
  const pathname = usePathname();
  
  return (
    <>
      <div className="fixed top-16 left-0 right-0 z-30 bg-subnav border-b border-subnav md:hidden">
        <div className="flex items-center justify-around">
          {subNavItems.map((item) => {
            const isActive = pathname.startsWith(item.href);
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
      {/* Spacer for the fixed sub-nav */}
      <div className="h-[49px] md:hidden" />
    </>
  );
}

export default function PlanLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  // Don't show subnav on the detail/edit pages
  const hideSubNav = pathname.includes('/plan/') && !subNavItems.some(item => pathname.endsWith(item.href.split('/').pop()!));

  const showSubNav = pathname.startsWith('/plan') && pathname !== '/plan';

  return (
    <>
      {showSubNav && !hideSubNav && <PlanSubNav />}
      {children}
    </>
  );
}
