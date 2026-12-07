import Analytics from "@/components/Analytics";

/**
 * The public portfolio: home, /about, /work/*, /writing/*, llms.txt.
 * (portfolio) is a route group: the folder name isn't part of any URL.
 * The <html> shell, fonts and global styles come from app/layout.tsx, shared with (dashboard).
 */
export default function PortfolioLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      {/* Umami analytics: only the public site is counted, never the private dashboard */}
      <Analytics />
    </>
  );
}
