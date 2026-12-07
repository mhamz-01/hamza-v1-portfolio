import type { MetadataRoute } from "next";
import { SITE_URL, projectPages } from "@/content/site";
import { listPosts } from "@/lib/posts";

// Built once, then refreshed whenever a post is published, updated or taken down in the dashboard.
export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const posts = await listPosts({ publishedOnly: true });
  return [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/about/`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/writing/`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/llms.txt`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    ...projectPages.map((p) => ({ url: `${SITE_URL}${p.href}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...posts.map((w) => ({
      url: `${SITE_URL}/writing/${w.slug}/`,
      lastModified: w.updatedAt ? new Date(w.updatedAt) : new Date(w.date),
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
  ];
}
