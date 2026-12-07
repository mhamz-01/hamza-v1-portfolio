"use client";

import Link from "next/link";
import { useCallback, useDeferredValue, useEffect, useLayoutEffect, useRef, useState } from "react";
import PostBody from "@/components/PostBody";
import { removePost, savePost, unpublishPost } from "@/lib/dashboard/post-actions";
import { formatDate, readingTime, slugify, wordCount } from "@/lib/post-format";
import type { Post } from "@/lib/posts";

/**
 * The writing editor.
 * - Drafts autosave about a second after you stop typing.
 * - Published posts never change on their own: edits go live only when you press Update.
 * - Toolbar + shortcuts (Ctrl/⌘ B, I, K, S); lists continue when you press Enter.
 * - The preview uses the same renderer as the public post page.
 */

type Status = "saved" | "dirty" | "saving" | "error";
const AUTOSAVE_MS = 1200;

function grow(el: HTMLTextAreaElement | null) {
  if (!el) return;
  el.style.height = "auto";
  el.style.height = `${el.scrollHeight}px`;
}

export default function PostEditor({ post }: { post: Post }) {
  const [title, setTitle] = useState(post.title);
  const [summary, setSummary] = useState(post.summary);
  const [body, setBody] = useState(post.body);
  const [slug, setSlug] = useState(post.slug);
  const [date, setDate] = useState(post.date);
  const [published, setPublished] = useState(post.published);
  // the address follows the title until you edit it yourself, or the post has gone live
  const [slugAuto, setSlugAuto] = useState(!post.published && (post.slug.startsWith("untitled-") || post.slug === slugify(post.title)));
  const [status, setStatus] = useState<Status>("saved");
  const [savedAt, setSavedAt] = useState(post.updatedAt);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [view, setView] = useState<"write" | "preview">("write");
  const [confirmDelete, setConfirmDelete] = useState(false);

  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const titleRef = useRef<HTMLTextAreaElement>(null);
  const summaryRef = useRef<HTMLTextAreaElement>(null);
  const version = useRef(0);
  const saving = useRef(false);
  const fields = useRef({ title, summary, body, slug, date });
  fields.current = { title, summary, body, slug, date };

  const previewBody = useDeferredValue(body);
  const words = wordCount(body);

  const touch = () => { version.current++; setStatus("dirty"); setError(""); setNotice(""); };

  /* ---------- saving ---------- */

  const save = useCallback(async (publish?: boolean) => {
    if (saving.current) return;
    saving.current = true;
    const v = version.current;
    setStatus("saving");
    setError("");
    try {
      const r = await savePost(post.id, fields.current, publish);
      if (!r.ok) { setStatus("error"); setError(r.error); return; }
      setPublished(r.published);
      setSavedAt(r.updatedAt);
      if (r.published) setSlugAuto(false);
      setStatus(version.current === v ? "saved" : "dirty");
      if (publish === true) setNotice("Published. It’s live on your site now.");
      else if (r.published) setNotice("Updated on your site.");
    } catch {
      setStatus("error");
      setError("Couldn’t save. You may have been signed out: copy your text somewhere safe, then reload.");
    } finally {
      saving.current = false;
    }
  }, [post.id]);

  // drafts autosave; live posts wait for "Update"
  useEffect(() => {
    if (published || status !== "dirty") return;
    const t = setTimeout(() => save(), AUTOSAVE_MS);
    return () => clearTimeout(t);
  }, [title, summary, body, slug, date, published, status, save]);

  const unpublish = async () => {
    const wasDirty = status === "dirty";
    setStatus("saving");
    const r = await unpublishPost(post.id);
    if (!r.ok) { setStatus("error"); setError(r.error); return; }
    setPublished(false);
    setStatus(wasDirty ? "dirty" : "saved"); // unsaved edits now autosave as a draft
    setNotice("Unpublished. It’s a private draft again.");
  };

  // Ctrl/⌘+S saves; warn before leaving with unsaved work
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") { e.preventDefault(); save(); }
    };
    const onLeave = (e: BeforeUnloadEvent) => {
      if (status === "dirty" || status === "saving" || status === "error") { e.preventDefault(); e.returnValue = ""; }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("beforeunload", onLeave);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("beforeunload", onLeave); };
  }, [save, status]);

  useLayoutEffect(() => { grow(titleRef.current); grow(summaryRef.current); grow(bodyRef.current); }, [title, summary, body, view]);
  // re-fit the text boxes when the window changes size (rotating a phone, resizing a window)
  useEffect(() => {
    const fit = () => { grow(titleRef.current); grow(summaryRef.current); grow(bodyRef.current); };
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  /* ---------- toolbar ---------- */

  /** Replace a range of the body, keeping the browser's undo history where possible. */
  const replace = (start: number, end: number, text: string, selStart: number, selEnd: number) => {
    const ta = bodyRef.current;
    if (!ta) return;
    ta.focus();
    ta.setSelectionRange(start, end);
    const ok = typeof document.execCommand === "function" && document.execCommand("insertText", false, text);
    if (!ok) { ta.setRangeText(text, start, end, "end"); setBody(ta.value); touch(); }
    requestAnimationFrame(() => ta.setSelectionRange(selStart, selEnd));
  };

  const wrap = (mark: string, placeholder: string) => {
    const ta = bodyRef.current;
    if (!ta) return;
    const { selectionStart: s, selectionEnd: e, value } = ta;
    if (value.slice(s - mark.length, s) === mark && value.slice(e, e + mark.length) === mark) {
      replace(s - mark.length, e + mark.length, value.slice(s, e), s - mark.length, e - mark.length); // toggle off
      return;
    }
    const sel = value.slice(s, e) || placeholder;
    replace(s, e, `${mark}${sel}${mark}`, s + mark.length, s + mark.length + sel.length);
  };

  const link = () => {
    const ta = bodyRef.current;
    if (!ta) return;
    const { selectionStart: s, selectionEnd: e, value } = ta;
    const sel = value.slice(s, e);
    if (/^https?:\/\/\S+$/.test(sel)) { replace(s, e, `[link text](${sel})`, s + 1, s + 10); return; }
    const text = sel || "link text";
    const out = `[${text}](https://)`;
    replace(s, e, out, s + text.length + 3, s + out.length - 1); // select "https://" to type over
  };

  /** Turn the selected lines into a heading / quote / list (or back to plain text). */
  const lines = (kind: "h2" | "h3" | "quote" | "ul" | "ol") => {
    const ta = bodyRef.current;
    if (!ta) return;
    const { selectionStart: s, selectionEnd: e, value } = ta;
    const start = value.lastIndexOf("\n", s - 1) + 1;
    const endIdx = value.indexOf("\n", e);
    const end = endIdx === -1 ? value.length : endIdx;
    const block = value.slice(start, end).split("\n");
    const strip = (l: string) => l.replace(/^(#{1,3} |> ?|[-*] |\d+[.)] )/, "");
    const has = { h2: /^## /, h3: /^### /, quote: /^> ?/, ul: /^[-*] /, ol: /^\d+[.)] / }[kind];
    const on = block.every((l) => !l.trim() || has.test(l));
    const next = block.map((l, i) => {
      if (!l.trim()) return l;
      const plain = strip(l);
      if (on) return plain;
      return { h2: "## ", h3: "### ", quote: "> ", ul: "- ", ol: `${i + 1}. ` }[kind] + plain;
    }).join("\n");
    replace(start, end, next, start, start + next.length);
  };

  const onBodyKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key.toLowerCase() === "b") { e.preventDefault(); wrap("**", "bold text"); return; }
    if (mod && e.key.toLowerCase() === "i") { e.preventDefault(); wrap("*", "italic text"); return; }
    if (mod && e.key.toLowerCase() === "k") { e.preventDefault(); link(); return; }
    // Enter inside a list continues it; Enter on an empty item ends the list
    if (e.key === "Enter" && !e.shiftKey && !mod) {
      const ta = e.currentTarget;
      const { selectionStart: s, selectionEnd: end, value } = ta;
      if (s !== end) return;
      const lineStart = value.lastIndexOf("\n", s - 1) + 1;
      const line = value.slice(lineStart, s);
      const m = /^(\s*)([-*]|\d+[.)]) /.exec(line);
      if (!m) return;
      e.preventDefault();
      if (line.trim() === m[2]) { replace(lineStart, s, "", lineStart, lineStart); return; }
      const marker = /\d/.test(m[2]) ? `${parseInt(m[2], 10) + 1}${m[2].slice(-1)}` : m[2];
      const ins = `\n${m[1]}${marker} `;
      replace(s, s, ins, s + ins.length, s + ins.length);
    }
  };

  /* ---------- render ---------- */

  const statusText =
    status === "saving" ? "Saving…"
    : status === "error" ? "Not saved"
    : status === "dirty" ? (published ? "Unpublished changes" : "Editing…")
    : savedAt ? `Saved ${new Date(savedAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}` : "Saved";

  return (
    <main id="main" className="pe">
      <header className="pe-bar">
        <Link href="/dashboard/writing" className="pe-back">← All posts</Link>
        <div className="pe-state">
          <span className={`wl-status${published ? " is-live" : ""}`}>{published ? "Published" : "Draft"}</span>
          <span className={`pe-saved is-${status}`} aria-live="polite">{statusText}</span>
        </div>
        <div className="pe-actions">
          <div className="pe-tabs" role="tablist" aria-label="View">
            <button role="tab" aria-selected={view === "write"} className={view === "write" ? "is-on" : ""} onClick={() => setView("write")}>Write</button>
            <button role="tab" aria-selected={view === "preview"} className={view === "preview" ? "is-on" : ""} onClick={() => setView("preview")}>Preview</button>
          </div>
          {published && <a className="btn pe-btn" href={`/writing/${slug}`} target="_blank" rel="noopener">View live ↗</a>}
          {published ? (
            <button className="btn btn-signal pe-btn" onClick={() => save()} disabled={status === "saving" || status === "saved"}>Update</button>
          ) : (
            <button className="btn btn-signal pe-btn" onClick={() => save(true)} disabled={status === "saving"}>Publish</button>
          )}
        </div>
      </header>

      {(error || notice || (published && status === "dirty")) && (
        <div className={`pe-msg${error ? " is-error" : ""}`} role={error ? "alert" : "status"}>
          {error || notice || "These changes aren’t on your site yet. Press Update to publish them."}
        </div>
      )}

      <div className={`pe-grid is-${view}`}>
        <section className="pe-write" aria-label="Write">
          <textarea
            ref={titleRef} className="pe-title" rows={1} placeholder="Title" value={title} maxLength={200}
            onChange={(e) => { setTitle(e.target.value); if (slugAuto) setSlug(slugify(e.target.value) || slug); touch(); }}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); summaryRef.current?.focus(); } }}
          />
          <textarea
            ref={summaryRef} className="pe-summary" rows={1} maxLength={400}
            placeholder="One or two sentences on what this post is about. It shows under the title, in post lists and in search results."
            value={summary} onChange={(e) => { setSummary(e.target.value); touch(); }}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); bodyRef.current?.focus(); } }}
          />
          <p className={`pe-count${summary.length > 160 ? " is-over" : ""}`}>{summary.length} / 160 recommended</p>

          <div className="pe-toolbar" role="toolbar" aria-label="Formatting">
            <button type="button" onClick={() => lines("h2")} title="Heading">H2</button>
            <button type="button" onClick={() => lines("h3")} title="Smaller heading">H3</button>
            <span className="pe-sep" />
            <button type="button" onClick={() => wrap("**", "bold text")} title="Bold (Ctrl+B)"><b>B</b></button>
            <button type="button" onClick={() => wrap("*", "italic text")} title="Italic (Ctrl+I)"><i>I</i></button>
            <button type="button" onClick={link} title="Link (Ctrl+K)">Link</button>
            <button type="button" onClick={() => wrap("`", "code")} title="Inline code">{"</>"}</button>
            <span className="pe-sep" />
            <button type="button" onClick={() => lines("quote")} title="Pull quote">“ ”</button>
            <button type="button" onClick={() => lines("ul")} title="Bullet list">• List</button>
            <button type="button" onClick={() => lines("ol")} title="Numbered list">1. List</button>
          </div>

          <textarea
            ref={bodyRef} className="pe-body" placeholder={"Start writing…\n\nLeave an empty line between paragraphs."}
            value={body} onChange={(e) => { setBody(e.target.value); touch(); }} onKeyDown={onBodyKey} spellCheck
          />

          <details className="pe-help">
            <summary>Formatting help</summary>
            <dl>
              <dt>## Heading</dt><dd>a section heading (### for a smaller one)</dd>
              <dt>**bold**  *italic*</dt><dd>emphasis inside a sentence</dd>
              <dt>[text](https://…)</dt><dd>a link</dd>
              <dt>&gt; Quote</dt><dd>a large pull quote</dd>
              <dt>- item  /  1. item</dt><dd>lists (Enter continues, Enter twice ends)</dd>
              <dt>```  …  ```</dt><dd>a code block</dd>
              <dt>---</dt><dd>a divider</dd>
            </dl>
          </details>

          <section className="pe-settings" aria-label="Post settings">
            <h2 className="panel-title">Post settings</h2>
            <label className="pe-field">
              <span className="label">Address</span>
              <span className="pe-slug">
                <span>/writing/</span>
                <input value={slug} maxLength={100} spellCheck={false}
                  onChange={(e) => { setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-{2,}/g, "-")); setSlugAuto(false); touch(); }}
                  onBlur={() => setSlug((s) => slugify(s) || s)} />
              </span>
              {published && <span className="pe-hint">Changing the address of a published post breaks links people already shared.</span>}
            </label>
            <label className="pe-field">
              <span className="label">Date shown on the post</span>
              <input type="date" value={date} onChange={(e) => { if (e.target.value) { setDate(e.target.value); touch(); } }} />
            </label>
            <p className="pe-stats">{words.toLocaleString("en-US")} words · {readingTime(body)} min read</p>
            <div className="pe-danger">
              {published && <button type="button" className="btn pe-btn" onClick={unpublish}>Unpublish</button>}
              {!confirmDelete ? (
                <button type="button" className="btn pe-btn pe-del" onClick={() => setConfirmDelete(true)}>Delete post…</button>
              ) : (
                <form action={removePost.bind(null, post.id)} className="pe-confirm">
                  <span>Delete “{title || "Untitled"}” for good?</span>
                  <button type="submit" className="btn pe-btn pe-del-yes" onClick={() => setStatus("saved")}>Delete</button>
                  <button type="button" className="btn pe-btn" onClick={() => setConfirmDelete(false)}>Cancel</button>
                </form>
              )}
            </div>
          </section>
        </section>

        <section className="pe-preview" aria-label="Preview">
          <p className="pe-preview-label label">Preview</p>
          <header className="post-head">
            <p className="post-meta label">
              <time dateTime={date}>{formatDate(date)}</time>
              <span aria-hidden="true">·</span>
              <span>{readingTime(previewBody)} min read</span>
            </p>
            <h1>{title || "Untitled"}</h1>
            {summary && <p className="post-lede">{summary}</p>}
          </header>
          {previewBody.trim() ? <PostBody body={previewBody} /> : <p className="dash-empty">Your post will appear here as you write.</p>}
        </section>
      </div>
    </main>
  );
}
