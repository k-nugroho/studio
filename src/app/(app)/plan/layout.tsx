
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const subNavItems = [
  { href: '/plan', label: 'AI Generator' },
  { href: '/plan/builder', label: 'Route Builder' },
  { href: '/plan/list', label: 'Plan List' },
];

function PlanSubNav() {
  const pathname = usePathname();
  
  return (
    <div className="sticky top-16 md:top-0 z-30 bg-subnav border-b border-subnav md:hidden">
      <div className="flex items-center justify-around">
        {subNavItems.map((item) => {
          const isActive = item.href === '/plan' ? pathname === item.href : pathname.startsWith(item.href);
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

export default function PlanLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PlanSubNav />
      {children}
    </>
  );
}
