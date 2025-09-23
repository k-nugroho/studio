
import { AppLayoutClient } from '@/components/layout/app-layout-client';
import { Toaster } from '@/components/ui/toaster';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppLayoutClient>
      <div className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto bg-background h-screen">
        {children}
      </div>
      <Toaster />
    </AppLayoutClient>
  );
}

    