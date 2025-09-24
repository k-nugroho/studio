
'use client';

import * as React from 'react';
import { useEffect } from 'react';

type ThemeProviderProps = {
  children: React.ReactNode;
};

export function ThemeProvider({ children }: ThemeProviderProps) {
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    const applyTheme = () => {
      if (mediaQuery.matches) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    };

    // Apply theme on initial load
    applyTheme();

    // Listen for changes
    mediaQuery.addEventListener('change', applyTheme);

    // Cleanup listener on component unmount
    return () => mediaQuery.removeEventListener('change', applyTheme);
  }, []);

  return <>{children}</>;
}
