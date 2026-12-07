"use server";

/**
 * Writing actions for /dashboard/writing. Server actions can be called by anyone who finds them,
 * so EVERY action checks the dashboard session first, then validates its input.
 * (Next.js also rejects calls coming from other sites.)
 */
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/dashboard/auth";
import { createDraft, deletePost, getPostById, setPublished, slugTaken, updatePost, type PostInput } from "@/lib/posts";

export type SaveResult = { ok: true; updatedAt: number; published: boolean } | { ok: false; error: string };

async function requireSession() {
  if (!(await getSession())) throw new Error("Not signed in");
}

const LIMITS = { title: 200, summary: 400, body: 150_000, slug: 100 };

function clean(raw: PostInput): PostInput | string {
  const input = {
    slug: String(raw.slug ?? "").trim().toLowerCase(),
    title: String(raw.title ?? "").trim(),
    summary: String(raw.summary ?? "").trim(),
    body: String(raw.body ?? "").replace(/\r\n?/g, "\n"),
    date: String(raw.date ?? "").trim(),
  };
  if (input.title.length > LIMITS.title) return `Title is too long (max ${LIMITS.title} characters).`;
  if (input.summary.length > LIMITS.summary) return `Summary is too long (max ${LIMITS.summary} characters).`;
  if (input.body.length > LIMITS.body) return "The post is too long to save.";
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(input.slug) || input.slug.length > LIMITS.slug)
    return "The address can only use lowercase letters, numbers and single dashes.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date) || Number.isNaN(Date.parse(`${input.date}T00:00:00Z`))) return "Pick a valid date.";
  return input;
}

/** Every public page that lists or shows posts. */
function refreshSite(...slugs: (string | null | undefined)[]) {
  revalidatePath("/");
  revalidatePath("/writing");
  revalidatePath("/sitemap.xml");
  revalidatePath("/llms.txt");
  for (const s of new Set(slugs.filter(Boolean))) revalidatePath(`/writing/${s}`);
}

export async function newPost() {
  await requireSession();
  const id = await createDraft();
  redirect(`/dashboard/writing/${id}`);
}

/** Saves the text. `publish`: true publishes, false unpublishes, undefined keeps the status. */
export async function savePost(id: string, raw: PostInput, publish?: boolean): Promise<SaveResult> {
  await requireSession();
  const before = await getPostById(id);
  if (!before) return { ok: false, error: "This post no longer exists." };
  const input = clean(raw);
  if (typeof input === "string") return { ok: false, error: input };
  const willBeLive = publish ?? before.published;
  if (willBeLive) {
    if (!input.title) return { ok: false, error: "Add a title before publishing." };
    if (!input.summary) return { ok: false, error: "Add a short summary before publishing (it shows in lists and search results)." };
    if (!input.body.trim()) return { ok: false, error: "The post is empty." };
  }
  if (await slugTaken(input.slug, id)) return { ok: false, error: "Another post already uses this address. Change it in Post settings." };
  try {
    const r = await updatePost(id, input, publish);
    // the public site only changes when a live post changes, or when one goes live / comes down
    if (before.published || r.published) refreshSite(before.slug, input.slug);
    return { ok: true, ...r };
  } catch {
    return { ok: false, error: "Couldn’t save. Check your connection and try again." };
  }
}

export async function unpublishPost(id: string): Promise<SaveResult> {
  await requireSession();
  const p = await getPostById(id);
  if (!p) return { ok: false, error: "This post no longer exists." };
  await setPublished(id, false);
  refreshSite(p.slug);
  return { ok: true, updatedAt: Date.now(), published: false };
}

export async function removePost(id: string) {
  await requireSession();
  const p = await getPostById(id);
  if (p) {
    await deletePost(id);
    if (p.published) refreshSite(p.slug);
  }
  redirect("/dashboard/writing");
}
