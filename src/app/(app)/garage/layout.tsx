
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const subNavItems = [
  { href: '/garage/vehicles', label: 'Vehicles' },
  { href: '/garage/customizations', label: 'Customizations' },
  { href: '/garage/workshops', label: 'Workshops' },
];

function GarageSubNav() {
  const pathname = usePathname();
  
  // Don't render subnav on the main dashboard
  if (pathname === '/garage') {
    return null;
  }

  return (
    <div className="sticky top-16 md:top-0 z-30 bg-subnav border-b border-subnav md:hidden">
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
  );
}

export default function GarageLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <GarageSubNav />
      {children}
    </>
  );
}
