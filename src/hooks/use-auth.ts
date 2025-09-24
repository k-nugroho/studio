
'use client';

import { useState, useEffect, useCallback } from 'react';
import type { User } from '@/lib/types';
import { users as mockUsers } from '@/lib/data';

export function useAuth() {
  const [user, setUserState] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const syncUser = useCallback(() => {
    const userJson = localStorage.getItem('currentUser');
    if (userJson) {
      const storedUser = JSON.parse(userJson);
      // Find the latest version from the mock DB to prevent stale localStorage data
      const dbUser = mockUsers.find(u => u.uid === storedUser.uid);
      setUserState(dbUser || storedUser);
    } else {
      const defaultUser = mockUsers[0];
      setUserState(defaultUser);
      localStorage.setItem('currentUser', JSON.stringify(defaultUser));
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    syncUser();
    // Optional: listen to storage events to sync across tabs
    window.addEventListener('storage', syncUser);
    return () => {
      window.removeEventListener('storage', syncUser);
    };
  }, [syncUser]);

  const setUser = useCallback((newUser: User) => {
    // Also update the mock data array for consistency across the app
    const userIndex = mockUsers.findIndex(u => u.uid === newUser.uid);
    if (userIndex !== -1) {
        mockUsers[userIndex] = newUser;
    } else {
        // If user is not in the mock array, add them.
        mockUsers.push(newUser);
    }
    
    // Update localStorage for session persistence
    localStorage.setItem('currentUser', JSON.stringify(newUser));

    // Update the React state for this hook instance
    setUserState(newUser);

  }, []);

  return { user, isLoading, setUser };
}
