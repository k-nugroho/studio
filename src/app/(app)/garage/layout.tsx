
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { HardHat, MapPin, Package, Bike } from 'lucide-react';

const subNavItems = [
  { href: '/garage/rides', label: 'Rides', icon: Bike },
  { href: '/garage/corner', label: 'Corner', icon: Package },
  { href: '/garage/workshops', label: 'Workshops', icon: HardHat },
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
                  'flex-1 py-3 text-center text-sm font-medium border-b-2 flex items-center justify-center gap-2',
                  isActive
                    ? 'border-subnav-active text-subnav-active'
                    : 'border-transparent text-subnav hover:bg-muted/50'
                )}
              >
                <item.icon className="w-4 h-4" />
                <span className="hidden sm:inline">{item.label}</span>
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
  const isDashboard = pathname === '/garage';

  return (
    <>
      <div className="hidden md:block space-y-2 mb-8">
        <h1 className="text-3xl font-bold">Garage</h1>
        <p className="text-muted-foreground">
            Manage your rides, parts, and favorite workshops.
        </p>
      </div>
      {(showSubNav || isDashboard) && <GarageSubNav />}
      {children}
    </>
  );
}
