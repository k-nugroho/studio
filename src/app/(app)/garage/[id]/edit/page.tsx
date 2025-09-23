

import EditVehicleClient from './edit-vehicle-client';
import React from 'react';

export default function EditVehiclePage({ params }: { params: { id: string } }) {
  const resolvedParams = React.use(params);
  const vehicleId = resolvedParams.id;
  return <EditVehicleClient vehicleId={vehicleId} />;
}

    