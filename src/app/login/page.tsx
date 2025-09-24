
import LoginClient from './login-client';

// This is a Server Component that now only renders the client component.
// All data fetching is moved to the client to avoid server build issues.
export default function LoginPage() {
  return <LoginClient />;
}
