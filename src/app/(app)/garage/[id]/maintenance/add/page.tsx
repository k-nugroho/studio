
import AddMaintenanceClient from './add-maintenance-client';

export default function AddMaintenancePage({ params }: { params: { id: string } }) {
  const vehicleId = params.id;
  return <AddMaintenanceClient vehicleId={vehicleId} />;
}
