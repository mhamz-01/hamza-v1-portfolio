import ListSkeleton from "@/components/dashboard/ListSkeleton";

// Covers /dashboard/proposals and /dashboard/proposals/[id] while the database answers.
export default function Loading() {
  return <ListSkeleton current="proposals" />;
}
