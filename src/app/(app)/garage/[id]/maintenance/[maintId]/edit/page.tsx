

import EditMaintenanceClient from './edit-maintenance-client';
import React from 'react';

export default function EditMaintenancePage({ params }: { params: { id: string, maintId: string } }) {
  const resolvedParams = React.use(params);
  const { id: vehicleId, maintId } = resolvedParams;
  return <EditMaintenanceClient vehicleId={vehicleId} maintId={maintId} />;
}
