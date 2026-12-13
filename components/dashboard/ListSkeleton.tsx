import DashHeader from "@/components/dashboard/DashHeader";

/** Shown instantly (via loading.tsx) while a dashboard list or editor waits on the database. */
export default function ListSkeleton({ current }: { current: "analytics" | "writing" | "proposals" }) {
  return (
    <main id="main" className="dash" aria-busy="true">
      <DashHeader current={current} />
      <div className="skel" style={{ height: 44, width: "min(320px, 60%)", marginTop: 8 }} />
      <div style={{ display: "grid", gap: 12, marginTop: 24 }}>
        {Array.from({ length: 5 }, (_, i) => <div key={i} className="skel" style={{ height: 72 }} />)}
      </div>
    </main>
  );
}
