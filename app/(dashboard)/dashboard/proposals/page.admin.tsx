import Link from "next/link";
import { redirect } from "next/navigation";
import DashHeader from "@/components/dashboard/DashHeader";
import { ago } from "@/lib/time-ago";
import { getSession } from "@/lib/dashboard/auth";
import { newProposal } from "@/lib/dashboard/proposal-actions";
import { listProposals, proposalsConfigured } from "@/lib/proposals";

export const dynamic = "force-dynamic";

export default async function ProposalList() {
  if (!(await getSession())) redirect("/dashboard/login");

  if (!proposalsConfigured()) {
    return (
      <main id="main" className="dash">
        <DashHeader current="proposals" />
        <section className="panel dash-setup">
          <h1>Connect the database</h1>
          <p>Proposals are saved in your Neon database. Add <code>DATABASE_URL</code> to your host’s environment variables, then redeploy.</p>
        </section>
      </main>
    );
  }

  const all = await listProposals();
  const opened = all.filter((p) => p.visits > 0).length;
  const accepted = all.filter((p) => p.acceptedAt).length;

  return (
    <main id="main" className="dash">
      <DashHeader current="proposals" />
      <div className="wl-top">
        <div>
          <h1 className="dash-title">Proposals</h1>
          <p className="wl-sub">{all.length} total · {opened} opened · {accepted} accepted</p>
        </div>
        <form action={newProposal}><button type="submit" className="btn btn-signal">+ New proposal</button></form>
      </div>

      {all.length === 0 ? (
        <section className="panel wl-empty">
          <p>No proposals yet. Make one for a client: you get a private link, and see here when they open it and what they click.</p>
          <form action={newProposal}><button type="submit" className="btn btn-signal">Create your first proposal</button></form>
        </section>
      ) : (
        <ul className="wl">
          {all.map((p) => {
            const state = p.acceptedAt ? ["Accepted", "is-live"] : p.visits ? ["Opened", "is-open"] : p.active ? ["Not opened", ""] : ["Off", ""];
            return (
              <li key={p.id}>
                <Link href={`/dashboard/proposals/${p.id}`} className="wl-item">
                  <span className={`wl-status ${state[1]}`}>{state[0]}</span>
                  <span className="wl-main">
                    <span className="wl-title">{p.project || <em>Untitled project</em>}</span>
                    <span className="wl-sum">{p.client ? `For ${p.client}` : "No client name yet"}{!p.active && " · link switched off"}</span>
                  </span>
                  <span className="wl-meta">
                    <span>{p.visits} {p.visits === 1 ? "visit" : "visits"} · {p.clicks} {p.clicks === 1 ? "click" : "clicks"}</span>
                    <span>{p.lastSeen ? `Last seen ${ago(p.lastSeen)}` : "Never opened"}</span>
                    <span>Edited {ago(p.updatedAt)}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
