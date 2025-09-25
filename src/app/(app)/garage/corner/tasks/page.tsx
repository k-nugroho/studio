
import ManageTasksClient from './manage-tasks-client';
import React, { Suspense } from 'react';
import { Loader2 } from 'lucide-react';

export default function ManageTasksPage() {
    return (
        <Suspense fallback={<div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>}>
            <ManageTasksClient />
        </Suspense>
    )
}

    