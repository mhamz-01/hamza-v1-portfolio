import Link from "next/link";
import { redirect } from "next/navigation";
import LoginForm from "@/components/dashboard/LoginForm";
import { codeRequired, getSession, isConfigured } from "@/lib/dashboard/auth";

export const dynamic = "force-dynamic";

export default async function DashboardLogin() {
  if (await getSession()) redirect("/dashboard");
  const configured = isConfigured();

  return (
    <main id="main" className="dl">
      <div className="dl-card">
        <Link href="/" className="wordmark dl-mark" aria-label="Back to the site">HAMZA</Link>
        <p className="label">Private</p>
        <h1>Dashboard</h1>
        <p className="dl-sub">Visitors and bookings for your site. Sign in to continue.</p>
        {!configured && (
          <p className="dl-warn">
            Not set up yet: run <code>npm run dashboard:setup</code> and add the values it prints to your environment variables.
          </p>
        )}
        <LoginForm needCode={codeRequired()} configured={configured} />
      </div>
    </main>
  );
}
