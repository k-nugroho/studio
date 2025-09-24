
import React from 'react';
import EditProfileClient from './edit-profile-client';

// This is now a simple Server Component wrapper.
export default function EditProfilePage() {
  // In a real app, you would fetch user data here server-side.
  // For our mock app, the client component will handle loading from the auth hook.
  return <EditProfileClient />;
}
