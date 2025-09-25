
'use client';

import { Wrapper } from "@googlemaps/react-wrapper";
import AddSpotClient from "./add-spot-client";

function AddSpotPageWrapper() {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  if (!apiKey) {
    return <div className="p-4">API Key for Google Maps is missing.</div>;
  }

  return (
    <Wrapper apiKey={apiKey} libraries={["places"]}>
      <AddSpotClient />
    </Wrapper>
  );
}

export default function AddSpotPage() {
    return <AddSpotPageWrapper />
}
