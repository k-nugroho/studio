
import { useState, useEffect } from 'react';
import type { User } from '@/lib/types';
import { users as mockUsers } from '@/lib/data';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // This is a mock authentication hook.
    // In a real app, you would use a proper authentication provider.
    const userJson = localStorage.getItem('currentUser');
    if (userJson) {
      setUser(JSON.parse(userJson));
    } else {
      // If no user is in localStorage, default to the first user for demo purposes.
      const defaultUser = mockUsers[0];
      setUser(defaultUser);
      localStorage.setItem('currentUser', JSON.stringify(defaultUser));
    }
    setIsLoading(false);
  }, []);

  return { user, isLoading };
}
