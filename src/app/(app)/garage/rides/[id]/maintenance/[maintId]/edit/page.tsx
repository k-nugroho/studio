
import EditMaintenanceClient from './edit-maintenance-client';
import React from 'react';

export default function EditMaintenancePage({ params }: { params: { id: string, maintId: string } }) {
  const resolvedParams = React.use(params);
  const { id: rideId, maintId } = resolvedParams;
  return <EditMaintenanceClient rideId={rideId} maintId={maintId} />;
}
