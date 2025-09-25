
'use client';

import { AppLayoutClient } from '@/components/layout/app-layout-client';
import { SidebarProvider } from '@/components/ui/sidebar';
import { usePathname } from 'next/navigation';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // Story pages have their own layout
  if (pathname.startsWith('/story/')) {
    return <>{children}</>;
  }
  
  return (
    <SidebarProvider>
      <AppLayoutClient>
        <div className="flex-1 p-4 sm:p-6 lg:p-8 h-full md:h-screen pb-20 md:pb-8">
          {children}
        </div>
      </AppLayoutClient>
    </SidebarProvider>
  );
}
