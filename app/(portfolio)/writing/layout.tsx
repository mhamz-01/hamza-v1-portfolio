import Link from "next/link";
import { person } from "@/content/site";
import "./writing.css";

/** Shared chrome for the writing index and every post. */
export default function WritingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="topbar">
        <Link href="/" className="wordmark" aria-label={`${person.name}, home`}>HAMZA</Link>
        <nav aria-label="Primary" className="topnav">
          <Link href="/about/#why">Why hire</Link>
          <Link href="/about/">About</Link>
          <Link href="/#work">Products</Link>
          <Link href="/writing/">Writing</Link>
        </nav>
        <Link href="/#book" className="btn btn-signal" data-umami-event="book-call-click" data-umami-event-from="writing-topbar">Book a call</Link>
      </header>
      {children}
    </>
  );
}
