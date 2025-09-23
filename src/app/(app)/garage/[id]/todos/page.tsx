
import ManageTodosClient from './manage-todos-client';
import React from 'react';

export default function ManageTodosPage({ params }: { params: { id: string } }) {
    const resolvedParams = React.use(params);
    const vehicleId = resolvedParams.id;
    return <ManageTodosClient vehicleId={vehicleId} />;
}
