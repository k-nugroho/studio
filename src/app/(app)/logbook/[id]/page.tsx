

import { adventurePosts } from "@/lib/data";
import { notFound } from "next/navigation";
import type { AdventurePost } from "@/lib/types";
import { AdventureLogClient } from "./adventure-log-client";
import React from 'react';


export default function AdventureLogPage({ params }: { params: { id: string } }) {
  const resolvedParams = React.use(params);
  const log = adventurePosts.find(p => p.adventureLogId === resolvedParams.id);

  if (!log) {
    notFound();
  }

  return <AdventureLogClient log={log} />;
}
