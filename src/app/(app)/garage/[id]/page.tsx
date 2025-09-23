
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { maintenanceItems as allMaintenanceItems, todos as allTodos, customizations as allCustomizations, adventurePosts, workshops, vehicles as allVehicles } from "@/lib/data"
import Image from "next/image"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Plus, Pencil, Wrench, Settings, ArrowLeft, Images, MoreHorizontal, Bot, User, Hammer, MapPin, CheckCircle2 } from "lucide-react"
import type { Vehicle, SavedRoute, Todo, Workshop, Maintenance } from "@/lib/types";
import { notFound } from 'next/navigation';
import { Checkbox } from "@/components/ui/checkbox";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import FormattedDate from "@/components/FormattedDate";
import { placeholderImages } from "@/lib/placeholder-images";
import VehicleDetailClient from './vehicle-detail-client';
import React from 'react';

export default function VehicleDetailPage({ params }: { params: { id: string } }) {
  const resolvedParams = React.use(params);
  const vehicle = allVehicles.find(b => b.id === resolvedParams.id);

  if (!vehicle) {
    notFound();
  }
  
  return <VehicleDetailClient vehicle={vehicle} />;
}
