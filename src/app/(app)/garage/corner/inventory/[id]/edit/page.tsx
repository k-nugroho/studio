

'use client';

import EditCustomizationClient from './edit-part-client';
import React, { useState, useEffect } from 'react';
import { notFound } from 'next/navigation';
import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import type { Customization } from '@/lib/types';
import { Loader2 } from 'lucide-react';

export default function EditPartPage({ params }: { params: { id: string } }) {
    const [part, setPart] = useState<Customization | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const resolvedParams = React.use(params);
    const partId = resolvedParams.id;

    useEffect(() => {
        if (!partId) return;
        const docRef = doc(db, 'customizations', partId);
        getDoc(docRef).then(docSnap => {
            if (docSnap.exists()) {
                setPart({ id: docSnap.id, ...docSnap.data() } as Customization);
            }
            setIsLoading(false);
        });
    }, [partId]);

    if (isLoading) {
        return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin" /></div>;
    }

    if (!part) {
        notFound();
    }
    
    return <EditCustomizationClient part={part} />;
}
