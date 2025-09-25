
import { AppLayoutClient } from '@/components/layout/app-layout-client';
import { SidebarProvider } from '@/components/ui/sidebar';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <AppLayoutClient>
        <div className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto h-[calc(100vh-4rem)] md:h-screen pb-20 md:pb-8">
          {children}
        </div>
      </AppLayoutClient>
    </SidebarProvider>
  );
}
