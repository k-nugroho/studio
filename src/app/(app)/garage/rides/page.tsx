
'use client';

import GarageClient from "../garage-client";

export default function RidesPage() {
  // Data fetching will now be handled client-side in GarageClient
  // to ensure authentication context is available.
  return <GarageClient />;
}
