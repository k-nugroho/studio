
'use client';

import { useRef, useEffect, useCallback } from 'react';

interface UseIntersectionObserverProps {
  onIntersect: () => void;
  options?: IntersectionObserverInit;
}

export function useIntersectionObserver({
  onIntersect,
  options,
}: UseIntersectionObserverProps) {
  const ref = useRef<HTMLDivElement>(null);

  const handleIntersect = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const [entry] = entries;
      if (entry.isIntersecting) {
        onIntersect();
      }
    },
    [onIntersect]
  );

  useEffect(() => {
    const observer = new IntersectionObserver(handleIntersect, options);
    const element = ref.current;

    if (element) {
      observer.observe(element);
    }

    return () => {
      if (element) {
        observer.unobserve(element);
      }
    };
  }, [handleIntersect, options]);

  return { ref };
}
