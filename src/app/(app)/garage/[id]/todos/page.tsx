import ManageTodosClient from './manage-todos-client';

export default function ManageTodosPage({ params }: { params: { id: string } }) {
    const vehicleId = params.id;
    return <ManageTodosClient vehicleId={vehicleId} />;
}
