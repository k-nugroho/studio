'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Hammer, Package } from 'lucide-react';

const subNavItems = [
  { href: '/garage/corner/inventory', label: 'Inventory', icon: Package },
  { href: '/garage/corner/todos', label: 'Todos', icon: Hammer },
];

function CornerSubNav() {
  const pathname = usePathname();
  
  return (
    <>
      <div className="md:hidden border-b -mt-8 mb-8">
        <div className="flex items-center justify-around">
          {subNavItems.map((item) => {
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex-1 py-3 text-center text-sm font-medium border-b-2 flex items-center justify-center gap-2',
                  isActive
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:bg-muted/50'
                )}
              >
                <item.icon className="w-4 h-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
      {/* Spacer for the fixed sub-nav */}
      {/* <div className="h-[49px] md:hidden" /> */}
    </>
  );
}

export default function CornerLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  // Only show subnav on deeper pages
  const showSubNav = pathname !== '/garage/corner';

  return (
    <>
      <div className="hidden md:block space-y-2 mb-8">
        <h1 className="text-3xl font-bold">Rider's Corner</h1>
        <p className="text-muted-foreground">
            Manage your parts inventory, todos, and more.
        </p>
      </div>
      {showSubNav && <CornerSubNav />}
      {children}
    </>
  );
}
