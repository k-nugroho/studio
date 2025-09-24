import type {Metadata, Viewport} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from '@/components/theme-provider';
import { Inter as FontSans } from "next/font/google"
import { cn } from '@/lib/utils';
import PWAPrompt from '@/components/pwa-prompt';

export const metadata: Metadata = {
  title: 'RouteRider',
  description: 'Your daily companion for every ride.',
  manifest: '/manifest.json'
};

export const viewport: Viewport = {
  themeColor: '#F56E28',
}

const fontSans = FontSans({
  subsets: ["latin"],
  variable: "--font-sans",
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={cn(
          "min-h-screen bg-background font-sans antialiased",
          fontSans.variable
        )}>
        <ThemeProvider>
            {children}
            <Toaster />
            <PWAPrompt />
        </ThemeProvider>
      </body>
    </html>
  );
}
