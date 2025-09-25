

'use client';

import { notFound } from "next/navigation";
import type { AdventurePost } from "@/lib/types";
import { AdventureLogClient } from "./adventure-log-client";
import React, { useEffect, useState } from 'react';
import { Loader2 } from "lucide-react";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";


export default function AdventureLogPage({ params }: { params: { id: string } }) {
  const [log, setLog] = useState<AdventurePost | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const resolvedParams = React.use(params);
  
  useEffect(() => {
    if (!resolvedParams.id) {
        setIsLoading(false);
        return;
    };

    const q = query(collection(db, "adventurePosts"), where("adventureLogId", "==", resolvedParams.id));
    const unsubscribe = onSnapshot(q, (snapshot) => {
        if (!snapshot.empty) {
            setLog({ id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as AdventurePost);
        }
        setIsLoading(false);
    });

    return () => unsubscribe();
  }, [resolvedParams.id]);

  if (isLoading) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  if (!log) {
    notFound();
  }

  return <AdventureLogClient log={log} />;
}
