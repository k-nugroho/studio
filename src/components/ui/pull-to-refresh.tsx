
'use client';

import { useState, useRef, useEffect, type ReactNode } from 'react';
import { Loader2, ArrowDown } from 'lucide-react';
import { cn } from '@/lib/utils';

const PULL_THRESHOLD = 80; // pixels
const REFRESH_THRESHOLD = 100; // pixels

type RefreshState = 'inactive' | 'pulling' | 'threshold' | 'refreshing';

export default function PullToRefreshWrapper({ children }: { children: ReactNode }) {
  const [state, setState] = useState<RefreshState>('inactive');
  const [pullDistance, setPullDistance] = useState(0);
  const touchStartY = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (containerRef.current?.scrollTop === 0) {
      touchStartY.current = e.touches[0].clientY;
      setState('pulling');
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const currentY = e.touches[0].clientY;
    const distance = currentY - touchStartY.current;

    if (state === 'pulling' && distance > 0) {
      // Prevent browser's native overscroll behavior
      e.preventDefault();
      setPullDistance(distance);

      if (distance > REFRESH_THRESHOLD) {
        setState('threshold');
      }
    }
  };

  const handleTouchEnd = () => {
    if (state === 'threshold') {
      setState('refreshing');
      window.location.reload();
    } else {
      setPullDistance(0);
      setState('inactive');
    }
    touchStartY.current = 0;
  };

  const indicatorStyle = {
    transform: `translateY(${Math.min(pullDistance, REFRESH_THRESHOLD * 1.5)}px)`,
    opacity: Math.min(pullDistance / PULL_THRESHOLD, 1),
  };

  const iconStyle = {
    transform: `rotate(${Math.min(pullDistance / REFRESH_THRESHOLD, 1) * 180}deg)`,
  };

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full overflow-y-auto"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div 
        className="absolute top-0 left-0 right-0 flex justify-center items-center -z-10 pt-4"
        style={indicatorStyle}
      >
        <div className="bg-background border rounded-full p-2 shadow-lg">
            {state === 'refreshing' ? (
                <Loader2 className="w-5 h-5 animate-spin text-primary" />
            ) : (
                <ArrowDown 
                    className={cn(
                        "w-5 h-5 text-muted-foreground transition-transform",
                        state === 'threshold' && "text-primary"
                    )}
                    style={iconStyle}
                />
            )}
        </div>
      </div>
      {children}
    </div>
  );
}
