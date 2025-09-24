
'use client';

import { useState, useEffect, useCallback } from 'react';
import type { User } from '@/lib/types';
import { users as mockUsers } from '@/lib/data';

export function useAuth() {
  const [user, setUserState] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const userJson = localStorage.getItem('currentUser');
    if (userJson) {
      setUserState(JSON.parse(userJson));
    } else {
      const defaultUser = mockUsers[0];
      setUserState(defaultUser);
      localStorage.setItem('currentUser', JSON.stringify(defaultUser));
    }
    setIsLoading(false);
  }, []);

  const setUser = useCallback((newUser: User) => {
    // Update the React state for the hook
    setUserState(newUser);
    
    // Update localStorage for session persistence
    localStorage.setItem('currentUser', JSON.stringify(newUser));
    
    // Also update the mock data array for consistency across the app
    const userIndex = mockUsers.findIndex(u => u.uid === newUser.uid);
    if (userIndex !== -1) {
        mockUsers[userIndex] = newUser;
    } else {
        // If user is not in the mock array, add them.
        mockUsers.push(newUser);
    }
  }, []);

  return { user, isLoading, setUser };
}
