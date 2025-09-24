
'use client';

import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { X, ArrowDownToLine } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';

const PWAPrompt = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const isPWAInstalled = window.matchMedia('(display-mode: standalone)').matches;
    const isIOsDevice = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;
    const hasSeenPrompt = localStorage.getItem('pwaPromptSeen');

    if (!isPWAInstalled && !hasSeenPrompt) {
      setIsIOS(isIOsDevice);
      setIsVisible(true);
    }
  }, []);

  const handleDismiss = () => {
    localStorage.setItem('pwaPromptSeen', 'true');
    setIsVisible(false);
  };
  
  const handleInstallClick = async () => {
    // This part is for Android/Chrome which supports the native prompt
    // The prompt event handling would need to be set up earlier in the app lifecycle.
    // For this component, we assume an event `deferredPrompt` is available on `window`.
    const deferredPrompt = (window as any).deferredPrompt;
    if (deferredPrompt) {
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === 'accepted') {
            console.log('User accepted the A2HS prompt');
        }
        (window as any).deferredPrompt = null;
    }
    handleDismiss();
  };

  if (!isVisible) {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 w-full max-w-sm">
      <Alert>
        <div className="flex justify-between items-start">
            <div className="flex-grow">
                <AlertTitle className="flex items-center gap-2">
                   <ArrowDownToLine className="w-4 h-4" /> Install RouteRider
                </AlertTitle>
                <AlertDescription>
                    {isIOS 
                    ? "Tap the Share button, then 'Add to Home Screen' for a better experience."
                    : "Add our app to your home screen for quick and easy access."
                    }
                </AlertDescription>
            </div>
             <Button variant="ghost" size="icon" className="h-6 w-6 -mr-2 -mt-2" onClick={handleDismiss}>
                <X className="w-4 h-4" />
            </Button>
        </div>
        {!isIOS && (
          <div className="mt-4 flex gap-2">
            <Button onClick={handleInstallClick} className="w-full">Install</Button>
            <Button onClick={handleDismiss} variant="outline" className="w-full">Dismiss</Button>
          </div>
        )}
      </Alert>
    </div>
  );
};

export default PWAPrompt;
