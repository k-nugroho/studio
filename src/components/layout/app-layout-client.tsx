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
  SidebarTrigger,
  SidebarInset,
  SidebarMenuSub,
} from '@/components/ui/sidebar';
import { Icons } from '@/components/icons';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Home, Bike, Map, Users, Wrench, Heart, LogOut, BookOpen, HardHat, Package } from 'lucide-react';
import { Button } from '../ui/button';
import LoginPromptDialog from '../auth/login-prompt-dialog';
import { placeholderImages } from '@/lib/placeholder-images';
import { users } from '@/lib/data';

const menuItems = [
  { href: '/home', label: 'Home', icon: Home },
  { href: '/ride', label: 'Ride', icon: Bike },
  { href: '/plan', label: 'Plan', icon: Map },
  { href: '/logbook', label: 'Logbook', icon: BookOpen },
  { href: '/community', label: 'Community', icon: Users },
  { href: '/garage', label: 'Garage', icon: Wrench, subItems: [
    { href: '/garage', label: 'My Vehicles', icon: Bike },
    { href: '/garage/customizations', label: 'Customizations', icon: Package },
    { href: '/garage/workshops', label: 'Workshops', icon: HardHat },
  ] },
  { href: '/spots', label: 'Favorite Spots', icon: Heart },
];

export function AppLayoutClient({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const user = users[0];
  const userImageHint = placeholderImages.find(p => p.imageUrl === user.photoURL)?.imageHint || 'profile person';

  const isGarageActive = () => {
    return pathname.startsWith('/garage');
  }

  const isMyVehiclesActive = () => {
    return pathname === '/garage' || /^\/garage\/vehicle-\d+.*$/.test(pathname) && !pathname.startsWith('/garage/workshops') && !pathname.startsWith('/garage/customizations');
  }

  return (
    <SidebarProvider>
      <Sidebar side="left" variant="sidebar" collapsible="icon">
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
            {menuItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                  asChild
                  isActive={
                    item.href === '/garage' 
                        ? isGarageActive() && !item.subItems
                        : (pathname === item.href || (item.href !== '/home' && pathname.startsWith(item.href) && !item.subItems))
                  }
                  tooltip={{children: item.label, side: 'right'}}
                >
                  <Link href={item.href}>
                    <item.icon />
                    <span>{item.label}</span>
                  </Link>
                </SidebarMenuButton>
                 {item.subItems && (
                  <SidebarMenuSub>
                    {item.subItems.map(subItem => (
                       <SidebarMenuItem key={subItem.href}>
                        <SidebarMenuButton
                          asChild
                          size="sm"
                          isActive={subItem.href === '/garage' ? isMyVehiclesActive() : pathname.startsWith(subItem.href)}
                          tooltip={{children: subItem.label, side: 'right'}}
                        >
                          <Link href={subItem.href}>
                            <subItem.icon />
                            <span>{subItem.label}</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenuSub>
                )}
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
            <div className="flex items-center justify-between p-2">
                <div className="flex items-center gap-2">
                    <Avatar className="w-8 h-8">
                        <AvatarImage src={user.photoURL} data-ai-hint={userImageHint} />
                        <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col group-data-[collapsible=icon]:hidden">
                        <span className="text-sm font-semibold text-sidebar-foreground">
                        {user.name}
                        </span>
                        <Link href="#" className="text-xs text-muted-foreground hover:underline">
                        View Profile
                        </Link>
                    </div>
                </div>
                <LoginPromptDialog>
                    <Button variant="ghost" size="icon" className="text-sidebar-foreground group-data-[collapsible=icon]:hidden">
                        <LogOut className="w-4 h-4" />
                    </Button>
                </LoginPromptDialog>
            </div>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="flex items-center justify-between p-4 border-b md:justify-end bg-card md:bg-transparent">
          <div className="md:hidden">
            <SidebarTrigger />
          </div>
           <h1 className="text-lg font-semibold md:hidden">RouteRider</h1>
          <div className="flex items-center gap-4">
             {/* Logged in user avatar could go here for mobile top bar */}
          </div>
        </header>
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}
