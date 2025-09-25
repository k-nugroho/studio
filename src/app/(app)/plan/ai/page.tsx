

'use client';

import AiRouteGenerator from "@/components/plan/ai-route-generator"

export default function PlanPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">AI Route Generator</h1>
        <p className="text-muted-foreground">
          Describe your ideal ride, and our AI will create a personalized route for you.
        </p>
      </div>
      <AiRouteGenerator />
    </div>
  )
}
