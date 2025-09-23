

import { notFound } from 'next/navigation';
import { vehicles } from '@/lib/data';
import ManageMaintenanceClient from './maintenance-client';

export default function ManageMaintenancePage({ params }: { params: { id: string } }) {
  const vehicle = vehicles.find(b => b.id === params.id);
  
  if (!vehicle) {
    notFound();
  }
  
  return <ManageMaintenanceClient vehicleId={params.id} />;
}
