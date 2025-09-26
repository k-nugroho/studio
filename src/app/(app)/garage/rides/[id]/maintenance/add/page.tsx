
'use client';

import AddMaintenanceClient from './add-maintenance-client';
import React from 'react';

export default function AddMaintenancePage({ params }: { params: { id: string } }) {
  const resolvedParams = React.use(params);
  const rideId = resolvedParams.id;
  return <AddMaintenanceClient rideId={rideId} />;
}
