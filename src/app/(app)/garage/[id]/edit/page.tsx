
import EditVehicleClient from './edit-vehicle-client';

export default function EditVehiclePage({ params }: { params: { id: string } }) {
  const vehicleId = params.id;
  return <EditVehicleClient vehicleId={vehicleId} />;
}

    