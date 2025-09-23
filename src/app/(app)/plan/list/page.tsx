
import PlanList from "@/components/plan/plan-list";

export default function PlanListPage() {
  return (
     <div className="space-y-8">
        <div>
            <h1 className="text-3xl font-bold">Your Saved Plans</h1>
            <p className="text-muted-foreground">
                Here are the plans you've created or saved from AI suggestions.
            </p>
        </div>
        <PlanList />
    </div>
  )
}
