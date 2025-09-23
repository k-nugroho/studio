


import { notFound } from 'next/navigation';
import { vehicles } from '@/lib/data';
import ManageMaintenanceClient from './maintenance-client';
import React from 'react';

export default function ManageMaintenancePage({ params }: { params: { id: string } }) {
  const resolvedParams = React.use(params);
  const vehicle = vehicles.find(b => b.id === resolvedParams.id);
  
  if (!vehicle) {
    notFound();
  }
  
  return <ManageMaintenanceClient vehicleId={resolvedParams.id} />;
}
