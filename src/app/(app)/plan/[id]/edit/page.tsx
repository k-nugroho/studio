

import EditPlanClient from './edit-plan-client';
import React from 'react';

export default function EditPlanPage({ params }: { params: { id: string } }) {
  const resolvedParams = React.use(params);
  const routeId = resolvedParams.id;

  return <EditPlanClient routeId={routeId} />;
}
