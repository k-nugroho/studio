
import { AppLayoutClient } from '@/components/layout/app-layout-client';
import { Toaster } from '@/components/ui/toaster';
import { getAuthenticatedUser } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { AuthProvider } from '@/hooks/use-auth.tsx';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getAuthenticatedUser();

  if (!user) {
    redirect('/login');
  }

  return (
    <AuthProvider user={user}>
      <AppLayoutClient user={user}>
        <div className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto h-[calc(100vh-4rem)] md:h-screen pb-20 md:pb-8">
          {children}
        </div>
        <Toaster />
      </AppLayoutClient>
    </AuthProvider>
  );
}
