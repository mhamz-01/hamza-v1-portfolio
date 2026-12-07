import { notFound, redirect } from "next/navigation";
import PostEditor from "@/components/dashboard/PostEditor";
import { getSession } from "@/lib/dashboard/auth";
import { getPostById, postsConfigured } from "@/lib/posts";
// the published post's own styles, so the live preview looks exactly like the real page
import "../../../../(portfolio)/writing/writing.css";

export const dynamic = "force-dynamic";

export default async function EditPost({ params }: { params: Promise<{ id: string }> }) {
  if (!(await getSession())) redirect("/dashboard/login");
  if (!postsConfigured()) redirect("/dashboard/writing");
  const post = await getPostById((await params).id);
  if (!post) notFound();
  return <PostEditor post={post} />;
}
