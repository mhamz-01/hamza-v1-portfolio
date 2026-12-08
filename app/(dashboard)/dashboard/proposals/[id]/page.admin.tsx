import { notFound, redirect } from "next/navigation";
import ProposalEditor from "@/components/dashboard/ProposalEditor";
import { getSession } from "@/lib/dashboard/auth";
import { getProposalById, getStats, proposalsConfigured } from "@/lib/proposals";
import { person } from "@/content/site";
import { SITE_URL } from "@/content/site";

export const dynamic = "force-dynamic";

export default async function EditProposal({ params }: { params: Promise<{ id: string }> }) {
  if (!(await getSession())) redirect("/dashboard/login");
  if (!proposalsConfigured()) redirect("/dashboard/proposals");
  const proposal = await getProposalById((await params).id);
  if (!proposal) notFound();
  const stats = await getStats(proposal.id);
  return <ProposalEditor proposal={proposal} stats={stats} siteUrl={SITE_URL} hasCalendly={/^https:\/\/calendly\.com\//.test(person.calendly)} />;
}
