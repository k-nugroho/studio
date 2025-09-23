

import { notFound } from 'next/navigation';
import { customizations } from '@/lib/data';
import EditCustomizationClient from './edit-customization-client';

export default function EditCustomizationPage({ params }: { params: { id: string } }) {
    const customization = customizations.find(c => c.id === params.id);

    if (!customization) {
        notFound();
    }
    
    return <EditCustomizationClient customization={customization} />;
}
