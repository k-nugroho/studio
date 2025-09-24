
'use client';

import { usePathname as useNextPathname } from 'next/navigation';
import { Suspense } from 'react';

function usePathnameInternal() {
  try {
    return useNextPathname();
  } catch (error) {
    // This can happen if the hook is used in a context where the router is not available.
    // We'll return null and let the component handle it.
    return null;
  }
}

export function usePathname() {
  // Using Suspense boundary to be safe
  return usePathnameInternal();
}
