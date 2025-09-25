
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { HardHat, MapPin, Package } from 'lucide-react';

const subNavItems = [
  { href: '/garage/rides', label: 'Rides' },
  { href: '/garage/corner', label: 'Corner' },
  { href: '/garage/workshops', label: 'Workshops' },
  { href: '/garage/spots', label: 'Spots', icon: MapPin },
];

function GarageSubNav() {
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

export default function GarageLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  // Only show subnav on deeper garage pages
  const showSubNav = pathname.startsWith('/garage/rides') || pathname.startsWith('/garage/corner') || pathname.startsWith('/garage/workshops') || pathname.startsWith('/garage/spots');

  return (
    <>
      {showSubNav && <GarageSubNav />}
      {children}
    </>
  );
}
