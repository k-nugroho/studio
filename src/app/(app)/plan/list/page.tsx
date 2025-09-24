
'use client';

import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import PlanList from '@/components/plan/plan-list';

export default function PlanListPage() {
  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Your Saved Plans</CardTitle>
          <CardDescription>
            Here are the plans you've created or saved from AI suggestions.
          </CardDescription>
        </CardHeader>
      </Card>
      <PlanList />
    </div>
  );
}
