
'use client';

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Bike, Plus } from "lucide-react"
import Link from "next/link";

interface AddVehicleCardProps {
  ownerId: string;
}

export default function AddVehicleCard({ ownerId }: AddVehicleCardProps) {
  return (
    <Card className="h-full flex flex-col">
        <CardContent className="flex-grow flex items-center justify-center p-6">
            <div className="text-center">
                <div className="flex justify-center mb-4">
                    <div className="w-24 h-24 rounded-full bg-muted border-4 border-dashed flex items-center justify-center">
                        <Bike className="w-12 h-12 text-muted-foreground" />
                    </div>
                </div>
                <h3 className="text-lg font-semibold mb-2">Add a New Vehicle</h3>
                <p className="text-sm text-muted-foreground mb-4">
                    Start tracking maintenance, parts, and rides.
                </p>
                <Button asChild>
                  <Link href="/garage/vehicles/add">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Vehicle
                  </Link>
                </Button>
            </div>
        </CardContent>
    </Card>
  )
}
