
import EditPlanClient from './edit-plan-client';

export default function EditPlanPage({ params }: { params: { id: string } }) {
  const routeId = params.id;

  return <EditPlanClient routeId={routeId} />;
}
