"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics";

type Props = { calendly: string | null; email: string | null; name: string };

/**
 * Calendly inline embed URL, themed to the site. This is the same iframe Calendly's
 * widget.js would inject, without loading their script.
 */
function embedUrl(base: string) {
  const u = new URL(base);
  u.searchParams.set("embed_type", "Inline");
  u.searchParams.set("embed_domain", window.location.hostname || "localhost");
  u.searchParams.set("hide_gdpr_banner", "1");
  u.searchParams.set("background_color", "121212");
  u.searchParams.set("text_color", "fafaf7");
  u.searchParams.set("primary_color", "ff5a1f");
  return u.toString();
}

/**
 * Contact, kept clean: one "Book a call" button and the email address.
 * The booking calendar lives in a panel that opens on click. It preloads quietly
 * as the contact section approaches (or on hover), so it opens ready.
 * Any element with data-book opens it too, and arriving at /#book opens it on load.
 */
export default function ContactCTA({ calendly, email, name }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [booked, setBooked] = useState(false);
  const [copied, setCopied] = useState(false);

  const preload = useCallback(() => {
    if (calendly) setSrc((s) => s ?? embedUrl(calendly));
  }, [calendly]);

  // `from` says which button opened it (analytics): contact, topbar, another page, ...
  const openBooking = useCallback((e?: Event | React.MouseEvent, from = "contact") => {
    if (!calendly) return;
    e?.preventDefault();
    opener.current = document.activeElement as HTMLElement | null;
    preload();
    setOpen(true);
    track("book-call-open", { from });
  }, [calendly, preload]);

  const close = useCallback(() => {
    setOpen(false);
    opener.current?.focus?.();
    if (window.location.hash === "#book") history.replaceState(null, "", window.location.pathname + window.location.search);
  }, []);

  // preload the calendar a screen and a half before the contact section
  useEffect(() => {
    const el = host.current;
    if (!el || !calendly) return;
    const io = new IntersectionObserver((en) => { if (en.some((x) => x.isIntersecting)) { preload(); io.disconnect(); } }, { rootMargin: "150% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [calendly, preload]);

  // data-book anywhere opens the panel; /#book (from other pages) opens it on arrival
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>("[data-book]");
      if (t) openBooking(e, t.dataset.book || "link");
    };
    document.addEventListener("click", onClick);
    if (window.location.hash === "#book") openBooking(undefined, "other-page");
    return () => document.removeEventListener("click", onClick);
  }, [openBooking]);

  // Calendly tells the page when a booking is made
  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      let h = "";
      try { h = new URL(e.origin).hostname; } catch { return; }
      if (/(^|\.)calendly\.com$/.test(h) && e.data?.event === "calendly.event_scheduled") {
        setBooked(true);
        track("booking-completed");
      }
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, []);

  // while open: lock page scroll, Escape closes, Tab stays inside
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    dialog.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "Tab" && dialog.current) {
        const f = Array.from(dialog.current.querySelectorAll<HTMLElement>("button, a[href], iframe"));
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => { root.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [open, close]);

  const copy = async () => {
    if (!email) return;
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = email;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    track("email-copied");
    window.setTimeout(() => setCopied(false), 1800);
  };

  const mailto = email ? `mailto:${email}?subject=${encodeURIComponent(`Project enquiry for ${name}`)}` : undefined;

  return (
    <>
      {/* on the page: just two calm choices */}
      <div id="book" ref={host} className="cta-row">
        <a
          className={`cta-book-btn${calendly ? "" : " is-todo"}`}
          href={calendly ?? "#contact"}
          target="_blank"
          rel="noopener"
          onClick={openBooking}
          onMouseEnter={preload}
          onFocus={preload}
          aria-haspopup="dialog"
        >
          <span className="cta-book-btn-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="20" height="20"><rect x="3.5" y="5" width="17" height="15" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.7" /><path d="M3.5 10h17M8 3v4M16 3v4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
          </span>
          <span className="cta-book-btn-text">
            <span>{calendly ? "Book a 30-min call" : "[Add Calendly link]"}</span>
            <small>Pick a time that suits you</small>
          </span>
          <span className="cta-arrow" aria-hidden="true">→</span>
        </a>

        <div className="cta-mail-inline">
          <span className="label">or email</span>
          <button type="button" className="cta-email-addr" onClick={copy} disabled={!email} aria-label={email ? `Copy ${email}` : undefined}>
            <span className="cta-email-text">{email ?? "[Add email]"}</span>
            <span className="cta-email-state" aria-live="polite">{copied ? "Copied ✓" : "Copy"}</span>
          </button>
          {mailto && <a className="cta-mail-link" href={mailto} data-umami-event="email-write" data-umami-event-from="contact">Write an email <span className="cta-arrow" aria-hidden="true">→</span></a>}
        </div>
      </div>

      {/* the booking module: opens on click */}
      {calendly && (
        <div className={`book${open ? " is-open" : ""}`} inert={!open} onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
          <div ref={dialog} className="book-panel" role="dialog" aria-modal="true" aria-labelledby="book-title">
            <div className="book-head">
              <span className="cta-book-btn-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="20" height="20"><rect x="3.5" y="5" width="17" height="15" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.7" /><path d="M3.5 10h17M8 3v4M16 3v4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
              </span>
              <div>
                <p id="book-title" className="book-title">Book a 30-minute call with {name}</p>
                <p className="label">Video call · pick any open slot</p>
              </div>
              <button type="button" className="book-close" onClick={close} data-autofocus aria-label="Close">
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
              </button>
            </div>
            <div className="book-body">
              {booked ? (
                <div className="book-done">
                  <p className="book-done-mark" aria-hidden="true">✓</p>
                  <p className="book-done-title">You’re booked.</p>
                  <p className="book-done-sub">The invite is on its way to your inbox. Talk soon.</p>
                  <button type="button" className="btn" onClick={close}>Back to the site</button>
                </div>
              ) : (
                <>
                  {!loaded && <div className="book-loading" aria-hidden="true"><span /><span /><span /></div>}
                  {src && (
                    <iframe
                      title={`Book a 30-minute call with ${name}`}
                      src={src}
                      className={loaded ? "is-loaded" : ""}
                      onLoad={() => setLoaded(true)}
                    />
                  )}
                </>
              )}
            </div>
            <p className="book-foot">
              Calendar not loading? <a href={calendly} target="_blank" rel="noopener" data-umami-event="calendar-new-tab">Open it in a new tab</a>
              {mailto && <> or <a href={mailto} data-umami-event="email-write" data-umami-event-from="booking-window">email instead</a></>}.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
