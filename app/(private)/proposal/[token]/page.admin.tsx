import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProposalView from "@/components/ProposalView";
import { getSession } from "@/lib/dashboard/auth";
import { getProposalByToken } from "@/lib/proposals";
import { person } from "@/content/site";
import "./proposal.css";

/**
 * A private proposal, at /proposal/<token>/. It lives in its own route group, (private), so the
 * public site's analytics script never loads here: the only tracking is our own, per proposal
 * (/api/proposal-track), and it shows in the dashboard under Proposals.
 * Unknown or switched-off links are a plain 404.
 */
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Proposal",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  referrer: "no-referrer",
};

export default async function ProposalPage({ params }: { params: Promise<{ token: string }> }) {
  const token = (await params).token;
  const p = await getProposalByToken(token);
  const admin = !!(await getSession()); // you, signed in: you can preview even a switched-off proposal
  if (!p || (!p.active && !admin)) notFound();
  const calendly = /^https:\/\/calendly\.com\//.test(person.calendly) ? person.calendly : "";
  return (
    <ProposalView
      token={token} client={p.client} project={p.project} content={p.content}
      from={person.name} email={person.email} calendly={calendly}
      track={!admin /* your own previews are never counted */}
      preview={admin && !p.active}
    />
  );
}
