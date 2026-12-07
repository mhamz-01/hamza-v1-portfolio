import type { Metadata } from "next";
import "./dashboard.css";

/**
 * Private analytics dashboard: /dashboard and /dashboard/login.
 * (dashboard) is a route group: the folder name isn't part of any URL. It shares the <html>
 * shell with the portfolio (app/layout.tsx) but not its Umami script, so visits here aren't counted.
 * Files here end in .admin.tsx: next.config.ts only builds them on a server host, so the
 * static export (npm run export) leaves the dashboard out.
 */
export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <div className="dash-root">{children}</div>;
}
