
'use client';

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import WorkshopList from "./workshop-list";


export default function WorkshopsPage() {
    return (
        <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                 <div className="hidden md:flex flex-col">
                    <h1 className="text-2xl font-bold">Community Workshops</h1>
                    <p className="text-muted-foreground">A shared list of trusted service centers from all riders.</p>
                </div>
                <Button className="w-full sm:w-auto" asChild>
                    <Link href="/garage/workshops/add">
                        <Plus className="w-4 h-4 mr-2" />
                        Add to Directory
                    </Link>
                </Button>
            </div>
            
            <WorkshopList />

        </div>
    )
}
