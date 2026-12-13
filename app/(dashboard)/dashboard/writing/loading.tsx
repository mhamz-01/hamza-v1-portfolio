import ListSkeleton from "@/components/dashboard/ListSkeleton";

// Covers /dashboard/writing and /dashboard/writing/[id] while the database answers.
export default function Loading() {
  return <ListSkeleton current="writing" />;
}
