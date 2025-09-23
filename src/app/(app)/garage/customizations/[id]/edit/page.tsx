

import { notFound } from 'next/navigation';
import { customizations } from '@/lib/data';
import EditCustomizationClient from './edit-customization-client';
import React from 'react';

export default function EditCustomizationPage({ params }: { params: { id: string } }) {
    const resolvedParams = React.use(params);
    const customization = customizations.find(c => c.id === resolvedParams.id);

    if (!customization) {
        notFound();
    }
    
    return <EditCustomizationClient customization={customization} />;
}
