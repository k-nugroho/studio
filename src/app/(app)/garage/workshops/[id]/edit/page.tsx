

'use client';

import React from 'react';
import EditWorkshopClient from './edit-workshop-client';

export default function EditWorkshopPage({ params }: { params: { id: string } }) {
    const resolvedParams = React.use(params);
    return <EditWorkshopClient workshopId={resolvedParams.id} />;
}
