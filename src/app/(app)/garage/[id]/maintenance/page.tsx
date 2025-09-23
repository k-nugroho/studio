
import { notFound } from 'next/navigation';
import { vehicles, maintenanceItems } from '@/lib/data';
import ManageMaintenanceClient from './maintenance-client';

export default function ManageMaintenancePage({ params }: { params: { id: string } }) {
  const vehicle = vehicles.find(b => b.id === params.id);
  
  if (!vehicle) {
    notFound();
  }

  const initialItems = maintenanceItems
    .filter(m => m.vehicleId === params.id)
    .sort((a, b) => new Date(b.plannedDate).getTime() - new Date(a.plannedDate).getTime());
  
  return <ManageMaintenanceClient vehicle={vehicle} initialItems={initialItems} />;
}
