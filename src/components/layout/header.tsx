'use client';

import Link from 'next/link';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth.tsx';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuGroup, DropdownMenuItem } from '../ui/dropdown-menu';
import { User, Settings, LogOut } from 'lucide-react';
import { LogoutConfirmationDialog } from '../auth/login-prompt-dialog';
import { placeholderImages } from '@/lib/placeholder-images';

export default function Header() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  
  const userImageHint = user ? (placeholderImages.find(p => p.imageUrl === user.photoURL)?.imageHint || 'profile person') : '';

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center">
        <div className="mr-4 flex">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <Icons.logo className="h-6 w-6 text-primary" />
            <span className="font-bold">RouteRider</span>
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-end space-x-2">
            {isLoading ? null : user ? (
               <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                       <Avatar className="w-8 h-8 cursor-pointer">
                            <AvatarImage src={user.photoURL} data-ai-hint={userImageHint} />
                            <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56" align="end">
                        <DropdownMenuLabel>My Account</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuGroup>
                        <DropdownMenuItem asChild>
                            <Link href="/profile">
                                <User className="mr-2 h-4 w-4" />
                                <span>Profile</span>
                            </Link>
                        </DropdownMenuItem>
                         <DropdownMenuItem asChild>
                            <Link href="/settings">
                                <Settings className="mr-2 h-4 w-4" />
                                <span>Settings</span>
                            </Link>
                        </DropdownMenuItem>
                        </DropdownMenuGroup>
                        <DropdownMenuSeparator />
                        <LogoutConfirmationDialog>
                            <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                <LogOut className="mr-2 h-4 w-4" />
                                <span>Log out</span>
                            </DropdownMenuItem>
                        </LogoutConfirmationDialog>
                    </DropdownMenuContent>
                </DropdownMenu>
            ) : (
                <>
                    <Button variant="ghost" onClick={() => router.push('/login')}>Login</Button>
                    <Button onClick={() => router.push('/login')}>Sign Up</Button>
                </>
            )}
        </div>
      </div>
    </header>
  );
}