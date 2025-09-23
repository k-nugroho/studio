
import EditMaintenanceClient from './edit-maintenance-client';

export default function EditMaintenancePage({ params }: { params: { id: string, maintId: string } }) {
  const { id: vehicleId, maintId } = params;
  return <EditMaintenanceClient vehicleId={vehicleId} maintId={maintId} />;
}
