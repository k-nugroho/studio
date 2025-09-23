
import { adventurePosts } from "@/lib/data";
import { notFound } from "next/navigation";
import type { AdventurePost } from "@/lib/types";
import { AdventureLogClient } from "./adventure-log-client";


export default function AdventureLogPage({ params }: { params: { id: string } }) {
  const log = adventurePosts.find(p => p.adventureLogId === params.id);

  if (!log) {
    notFound();
  }

  return <AdventureLogClient log={log} />;
}
