
'use client';

import EditCustomizationClient from './edit-customization-client';
import React from 'react';
import { notFound } from 'next/navigation';
import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import type { Customization } from '@/lib/types';
import { Loader2 } from 'lucide-react';

export default function EditCustomizationPage({ params }: { params: { id: string } }) {
    const resolvedParams = React.use(params);
    const [customization, setCustomization] = React.useState<Customization | null>(null);
    const [isLoading, setIsLoading] = React.useState(true);
    const customizationId = resolvedParams.id;

    React.useEffect(() => {
        if (!customizationId) return;
        const docRef = doc(db, 'customizations', customizationId);
        getDoc(docRef).then(docSnap => {
            if (docSnap.exists()) {
                setCustomization({ id: docSnap.id, ...docSnap.data() } as Customization);
            }
            setIsLoading(false);
        });
    }, [customizationId]);

    if (isLoading) {
        return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin" /></div>;
    }

    if (!customization) {
        notFound();
    }
    
    return <EditCustomizationClient customization={customization} />;
}
