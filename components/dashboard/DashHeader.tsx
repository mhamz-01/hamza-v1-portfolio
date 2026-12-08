import Link from "next/link";
import { logout } from "@/lib/dashboard/actions";

/** Top of every dashboard page: brand, Analytics / Writing switch, page-specific controls, sign out. */
export default function DashHeader({ current, children, right }: { current: "analytics" | "writing" | "proposals"; children?: React.ReactNode; right?: React.ReactNode }) {
  return (
    <header className="dash-head">
      <div className="dash-brand">
        <Link href="/" className="wordmark">HAMZA</Link>
        <nav className="dash-nav" aria-label="Dashboard">
          <Link href="/dashboard" className={current === "analytics" ? "is-on" : ""} aria-current={current === "analytics" ? "page" : undefined}>Analytics</Link>
          <Link href="/dashboard/writing" className={current === "writing" ? "is-on" : ""} aria-current={current === "writing" ? "page" : undefined}>Writing</Link>
          <Link href="/dashboard/proposals" className={current === "proposals" ? "is-on" : ""} aria-current={current === "proposals" ? "page" : undefined}>Proposals</Link>
        </nav>
      </div>
      {children}
      <div className="dash-right">
        {right}
        <form action={logout}><button type="submit" className="btn dash-out">Sign out</button></form>
      </div>
    </header>
  );
}
