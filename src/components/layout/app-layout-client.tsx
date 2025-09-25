
'use client';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarInset,
  SidebarMenuSub,
} from '@/components/ui/sidebar';
import { Icons } from '@/components/icons';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Home, Bike, Map, Users, Wrench, LogOut, HardHat, Package, User, Settings, Bot, Construction, List, Newspaper, UserPlus, Loader2, Notebook } from 'lucide-react';
import { Button } from '../ui/button';
import { LogoutConfirmationDialog } from '../auth/login-prompt-dialog';
import { placeholderImages } from '@/lib/placeholder-images';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '../ui/dropdown-menu';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '../ui/sheet';
import { Separator } from '../ui/separator';
import React, { useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth.tsx';

const menuItems = [
  { href: '/home', label: 'Home', icon: Home },
  { href: '/plan', label: 'Plan', icon: Map, subItems: [
    { href: '/plan/ai', label: 'AI Generator', icon: Bot },
    { href: '/plan/builder', label: 'Route Builder', icon: Construction },
    { href: '/plan/list', label: 'Plan List', icon: List },
    { href: '/plan/logbook', label: 'Adventure Log', icon: Notebook },
  ] },
  { href: '/ride', label: 'Ride', icon: Bike, isCentral: true },
  { href: '/social', label: 'Social', icon: Users, subItems: [
    { href: '/social', label: 'Feed', icon: Newspaper },
    { href: '/social/friends', label: 'Friends', icon: UserPlus },
  ] },
  { href: '/garage', label: 'Garage', icon: Wrench, subItems: [
    { href: '/garage/vehicles', label: 'My Vehicles', icon: Bike },
    { href: '/garage/corner', label: 'Corner', icon: Package },
    { href: '/garage/workshops', label: 'Workshops', icon: HardHat },
  ] },
];

const mobileMenuItems = [
  { href: '/home', label: 'Home', icon: Home },
  { href: '/plan', label: 'Plan', icon: Map },
  { href: '/ride', label: 'Ride', icon: Bike },
  { href: '/social', label: 'Social', icon: Users },
  { href: '/garage', label: 'Garage', icon: Wrench },
];

function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <div className="fixed bottom-0 left-0 right-0 h-16 bg-bottom-nav border-t border-bottom-nav z-50 md:hidden">
      <div className="relative flex justify-around items-center h-full">
        {mobileMenuItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/home' && pathname.startsWith(item.href));
          return (
            <Link href={item.href} key={item.href} className="flex flex-col items-center justify-center flex-1 h-full">
                <item.icon className={cn("w-6 h-6", isActive ? 'text-primary' : 'text-muted-foreground')} />
            </Link>
          );
        })}
      </div>
    </div>
  );
}


function MobileHeader() {
    const { user, isLoading } = useAuth();
    const pathname = usePathname();

    if (isLoading || !user) {
        return (
            <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-sm border-b h-16 md:hidden flex items-center justify-center">
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </header>
        );
    }
    const userImageHint = placeholderImages.find(p => p.imageUrl === user.photoURL)?.imageHint || 'profile person';

    return (
        <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-sm border-b h-16 md:hidden">
            <div className="grid grid-cols-3 items-center h-full px-4">
                <div className="flex justify-start">
                    <Sheet>
                        <SheetTrigger asChild>
                             <Avatar className="w-8 h-8 cursor-pointer">
                                <AvatarImage src={user.photoURL} data-ai-hint={userImageHint} />
                                <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                        </SheetTrigger>
                        <SheetContent side="left" className="w-3/4 p-0">
                            <SheetHeader className="p-4 border-b">
                                <SheetTitle className="sr-only">Main Menu</SheetTitle>
                                <div className="flex items-center gap-3">
                                    <Avatar className="w-10 h-10">
                                        <AvatarImage src={user.photoURL} data-ai-hint={userImageHint} />
                                        <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <Link href={`/profile/${user.username || user.uid}`} className="block">
                                            <p className="font-bold">{user.name}</p>
                                            <p className="text-xs text-muted-foreground hover:underline">View Profile</p>
                                        </Link>
                                    </div>
                                </div>
                            </SheetHeader>
                             <div className="p-4">
                                <nav className="flex flex-col gap-1">
                                  {menuItems.map((item) => {
                                    const isActive = pathname?.startsWith(item.href);
                                    if (item.subItems) {
                                      return (
                                        <div key={item.label}>
                                          <Button variant={isActive ? 'secondary' : 'ghost'} className="justify-start text-lg w-full" asChild>
                                            <Link href={item.href}>
                                              <item.icon className="w-5 h-5 mr-4"/>
                                              {item.label}
                                            </Link>
                                          </Button>
                                          <div className="pl-8 py-1">
                                            {item.subItems.map(sub => (
                                              <Button key={sub.label} variant='ghost' className="justify-start text-base w-full" asChild>
                                                <Link href={sub.href}>
                                                   <sub.icon className="w-4 h-4 mr-3" />
                                                   {sub.label}
                                                </Link>
                                              </Button>
                                            ))}
                                          </div>
                                        </div>
                                      )
                                    }
                                    return (
                                      <Button key={item.label} variant="ghost" className="justify-start text-lg" asChild>
                                        <Link href={item.href}>
                                          <item.icon className="w-5 h-5 mr-4"/>
                                          {item.label}
                                        </Link>
                                      </Button>
                                    )
                                  })}
                                  <Separator className="my-2" />
                                   <LogoutConfirmationDialog>
                                      <Button variant="ghost" className="justify-start text-lg">
                                          <LogOut className="w-5 h-5 mr-4" />
                                          <span>Log out</span>
                                      </Button>
                                  </LogoutConfirmationDialog>
                                </nav>
                             </div>
                        </SheetContent>
                    </Sheet>
                </div>
                <div className="flex justify-center">
                    <Link href="/home">
                        <Icons.logo className="w-8 h-8 text-primary" />
                    </Link>
                </div>
                <div className="flex justify-end">
                     <Button variant="ghost" size="icon" asChild>
                        <Link href="/settings">
                            <Settings className="w-5 h-5" />
                        </Link>
                    </Button>
                </div>
            </div>
        </header>
    )
}

export function AppLayoutClient({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isLoading } = useAuth();
  const isMobile = useIsMobile();
  
  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login');
    }
  }, [isLoading, user, router]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }
  
  if (!user) {
    // This case should be handled by the useEffect redirect,
    // but as a fallback, show a loader to prevent flashing content.
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }


  const userImageHint = placeholderImages.find(p => p.imageUrl === user.photoURL)?.imageHint || 'profile person';

  return (
    <SidebarProvider>
      <Sidebar side="left" variant="sidebar" collapsible="icon" className="hidden md:block">
        <SidebarHeader>
          <div className="flex items-center gap-2 p-2 justify-center group-data-[collapsible=icon]:justify-center">
            <Link href="/home" className="flex items-center gap-2">
              <Icons.logo className="w-8 h-8 text-primary" />
              <span className="font-bold text-lg text-sidebar-foreground group-data-[collapsible=icon]:hidden">
                RouteRider
              </span>
            </Link>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {menuItems.map((item) => {
              if (item.isCentral) return null;
              const isActive = pathname?.startsWith(item.href);
              return (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                  asChild
                  isActive={isActive && (!item.subItems || pathname === item.href)}
                  tooltip={{children: item.label, side: 'right'}}
                >
                  <Link href={item.href}>
                    <item.icon />
                    <span>{item.label}</span>
                  </Link>
                </SidebarMenuButton>
                 {item.subItems && (
                  <SidebarMenuSub>
                    {item.subItems.map(subItem => {
                      const isSubActive = subItem.href === item.href ? pathname === subItem.href : pathname?.startsWith(subItem.href);
                      return (
                       <SidebarMenuItem key={subItem.href}>
                        <SidebarMenuButton
                          asChild
                          size="sm"
                          isActive={!!isSubActive}
                          tooltip={{children: subItem.label, side: 'right'}}
                        >
                          <Link href={subItem.href}>
                            <subItem.icon />
                            <span>{subItem.label}</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    )})}
                  </SidebarMenuSub>
                )}
              </SidebarMenuItem>
            )})}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
            {user && (
                <div className="flex items-center justify-between p-2">
                    <div className="flex items-center gap-2">
                        <Avatar className="w-8 h-8">
                            <AvatarImage src={user.photoURL} data-ai-hint={userImageHint} />
                            <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col group-data-[collapsible=icon]:hidden">
                             <Link href={`/profile/${user.username || user.uid}`} className="text-sm font-semibold text-sidebar-foreground hover:underline">
                                {user.name}
                            </Link>
                            {user.username && <Link href={`/profile/${user.username}`} className="text-xs text-muted-foreground hover:underline">
                                View Public Profile
                            </Link>}
                        </div>
                    </div>
                     <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                           <Button variant="ghost" size="icon" className="text-sidebar-foreground group-data-[collapsible=icon]:hidden">
                                <LogOut className="w-4 h-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-48" align="end">
                            <DropdownMenuLabel>My Account</DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuGroup>
                                <DropdownMenuItem asChild>
                                    <Link href="/profile">
                                        <User className="mr-2 h-4 w-4" />
                                        <span>My Profile</span>
                                    </Link>
                                </DropdownMenuItem>
                                 <DropdownMenuItem asChild>
                                    <Link href="/settings">
                                        <Settings className="mr-2 h-4 w-4" />
                                        <span>Settings</span>
                                    </Link>
                                </DropdownMenuItem>
                                <LogoutConfirmationDialog>
                                    <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                        <LogOut className="mr-2 h-4 w-4" />
                                        <span>Log out</span>
                                    </DropdownMenuItem>
                                </LogoutConfirmationDialog>
                            </DropdownMenuGroup>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            )}
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        {isMobile && <MobileHeader />}
        {children}
        {isMobile && <MobileBottomNav />}
      </SidebarInset>
    </SidebarProvider>
  );
}
