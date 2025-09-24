
'use client';

import { usePathname as useNextPathname } from 'next/navigation';
import { Suspense } from 'react';

// This is a workaround for a bug in Next.js where usePathname() throws an error when used in a layout component.
// By wrapping it in a Suspense boundary, we can avoid the error.

function Pathname() {
    return useNextPathname()
}

export function usePathname() {
    return (
        <Suspense>
            <Pathname />
        </Suspense>
    )
}
