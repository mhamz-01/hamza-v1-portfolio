"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import dynamic from "next/dynamic";
import { track } from "@/lib/analytics";

// The calendar is only needed once someone opens the booking window, so it gets its own chunk.
const BookingPanel = dynamic(() => import("@/components/BookingPanel"), {
  ssr: false,
  loading: () => <div className="skel" style={{ height: 320, margin: 24 }} aria-busy="true" />,
});

type Props = { email: string | null; name: string; calendly: string };

/**
 * Contact, kept clean: one "Book a call" button and the email address.
 * The booking calendar (components/BookingPanel.tsx) lives in a panel that opens on click.
 * Any element with data-book opens it too, and arriving at /#book opens it on load.
 */
export default function ContactCTA({ email, name, calendly }: Props) {
  const dialog = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState(false); // the calendar loads the first time the panel opens
  const [copied, setCopied] = useState(false);
  const [mounted, setMounted] = useState(false); // the modal is drawn at the top of <body>, above the fixed navbar
  useEffect(() => setMounted(true), []);

  // `from` says which button opened it (analytics): contact, topbar, another page, ...
  const openBooking = useCallback((e?: Event | React.MouseEvent, from = "contact") => {
    e?.preventDefault();
    opener.current = document.activeElement as HTMLElement | null;
    setSeen(true);
    setOpen(true);
    track("book-call-open", { from });
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    opener.current?.focus?.();
    if (window.location.hash === "#book") history.replaceState(null, "", window.location.pathname + window.location.search);
  }, []);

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
        const f = Array.from(dialog.current.querySelectorAll<HTMLElement>("button:not(:disabled), a[href], input:not([tabindex='-1']), textarea"));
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
  const icon = (
    <svg viewBox="0 0 24 24" width="20" height="20"><rect x="3.5" y="5" width="17" height="15" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.7" /><path d="M3.5 10h17M8 3v4M16 3v4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
  );

  return (
    <>
      {/* on the page: just two calm choices */}
      <div id="book" className="cta-row">
        <a className="cta-book-btn" href="#book" onClick={openBooking} aria-haspopup="dialog">
          <span className="cta-book-btn-icon" aria-hidden="true">{icon}</span>
          <span className="cta-book-btn-text">
            <span>Book a 30-min call</span>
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

      {/* the booking module: opens on click. Portalled to <body>: inside <main> it would sit under the navbar. */}
      {mounted && createPortal(
        <div className={`book${open ? " is-open" : ""}`} inert={!open} onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
          <div ref={dialog} className="book-panel" role="dialog" aria-modal="true" aria-labelledby="book-title">
            <button type="button" className="book-close" onClick={close} data-autofocus aria-label="Close booking">
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
            </button>
            {seen && <BookingPanel name={name} email={email} calendly={calendly} active={open} onClose={close} />}
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
