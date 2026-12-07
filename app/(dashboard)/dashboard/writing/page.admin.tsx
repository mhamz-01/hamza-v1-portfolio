import Link from "next/link";
import { redirect } from "next/navigation";
import DashHeader from "@/components/dashboard/DashHeader";
import { getSession } from "@/lib/dashboard/auth";
import { newPost } from "@/lib/dashboard/post-actions";
import { formatDate, readingTime, wordCount } from "@/lib/post-format";
import { listPosts, postsConfigured } from "@/lib/posts";

export const dynamic = "force-dynamic";

const ago = (ms: number) => {
  const s = Math.max(0, (Date.now() - ms) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 86400 * 30) return `${Math.floor(s / 86400)} d ago`;
  return new Date(ms).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

export default async function WritingList({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  if (!(await getSession())) redirect("/dashboard/login");

  if (!postsConfigured()) {
    return (
      <main id="main" className="dash">
        <DashHeader current="writing" />
        <section className="panel dash-setup">
          <h1>Connect the posts database</h1>
          <p>Posts are saved in your Neon database. Add <code>DATABASE_URL</code> (the pooled connection string of the <b>portfolio</b> database) to your host’s environment variables, then redeploy.</p>
        </section>
      </main>
    );
  }

  const show = (await searchParams).show;
  const all = await listPosts({ publishedOnly: false });
  const posts = show === "drafts" ? all.filter((p) => !p.published) : show === "published" ? all.filter((p) => p.published) : all;
  const live = all.filter((p) => p.published).length;

  return (
    <main id="main" className="dash">
      <DashHeader current="writing" />

      <div className="wl-top">
        <div>
          <h1 className="dash-title">Writing</h1>
          <p className="wl-sub">{live} published · {all.length - live} {all.length - live === 1 ? "draft" : "drafts"}</p>
        </div>
        <form action={newPost}><button type="submit" className="btn btn-signal">+ New post</button></form>
      </div>

      <nav className="dash-ranges wl-filter" aria-label="Filter posts">
        {[["", "All"], ["drafts", "Drafts"], ["published", "Published"]].map(([k, label]) => (
          <Link key={k} href={k ? `/dashboard/writing?show=${k}` : "/dashboard/writing"} className={(show ?? "") === k ? "is-on" : ""}>{label}</Link>
        ))}
      </nav>

      {posts.length === 0 ? (
        <section className="panel wl-empty">
          <p>{all.length === 0 ? "No posts yet. Start your first one: it saves as a private draft until you publish." : "Nothing here."}</p>
          {all.length === 0 && <form action={newPost}><button type="submit" className="btn btn-signal">Write your first post</button></form>}
        </section>
      ) : (
        <ul className="wl">
          {posts.map((p) => (
            <li key={p.id}>
              <Link href={`/dashboard/writing/${p.id}`} className="wl-item">
                <span className={`wl-status${p.published ? " is-live" : ""}`}>{p.published ? "Published" : "Draft"}</span>
                <span className="wl-main">
                  <span className="wl-title">{p.title || <em>Untitled</em>}</span>
                  <span className="wl-sum">{p.summary || "No summary yet"}</span>
                </span>
                <span className="wl-meta">
                  <span>{formatDate(p.date)}</span>
                  <span>{wordCount(p.body).toLocaleString("en-US")} words · {readingTime(p.body)} min</span>
                  <span>Edited {p.updatedAt ? ago(p.updatedAt) : "—"}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
