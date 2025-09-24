
import GarageClient from "../garage-client";

export default function VehiclesPage() {
  // Data fetching will now be handled client-side in GarageClient
  // to ensure authentication context is available.
  return <GarageClient />;
}
