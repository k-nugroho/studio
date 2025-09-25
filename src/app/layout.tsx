import type {Metadata, Viewport} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from '@/components/theme-provider';
import { PT_Sans as FontSans } from "next/font/google"
import { cn } from '@/lib/utils';
import PWAPrompt from '@/components/pwa-prompt';
import { AuthProvider } from '@/hooks/use-auth.tsx';
import { getAuthenticatedUser } from '@/lib/auth';

export const metadata: Metadata = {
  title: 'RouteRider',
  description: 'Your daily companion for every ride.',
  manifest: '/manifest.json'
};

export const viewport: Viewport = {
  themeColor: '#FF7043',
}

const fontSans = FontSans({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "700"],
})

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // The user does not need to be fetched in the root layout for the public pages.
  // The (app) layout will handle authentication for protected routes.
  // const user = await getAuthenticatedUser();
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={cn(
          "min-h-screen bg-background font-body antialiased",
          fontSans.variable
        )}>
        <ThemeProvider>
          <AuthProvider>
            {children}
            <Toaster />
            <PWAPrompt />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
