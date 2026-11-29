"use client";

import { useState } from "react";
import { ThemeSwitch } from "@/components/BrowserShots";

type Side = { shot: string; alt: string; text: string };
type Link = { id: string; k: string; from: "admin" | "student"; admin: Side; student: Side };

const S = "/work/almahdrah/";

// Each pair is one real action and where it shows up on the other side. Screens use demo data.
const links: Link[] = [
  {
    id: "cancel",
    k: "Cancel a class",
    from: "admin",
    admin: { shot: "a-schedule", alt: "Admin class schedule: this week's five classes, Monday and Tuesday held with recordings linked, Wednesday running today, Friday's Tafseer cancelled with a Restore button", text: "The teacher can’t make Friday. The admin cancels Tafseer for that one date; the weekly timetable stays as it is." },
    student: { shot: "s-attendance", alt: "Student attendance: Friday's Tafseer shows as cancelled, not counted, and Monday shows catching up at 42%", text: "Every student sees Friday as “Cancelled · not counted” and gets a notification. This week’s streak target drops from 5 classes to 4, so nobody loses a streak for a class that never ran." },
  },
  {
    id: "task",
    k: "Assign a task",
    from: "admin",
    admin: { shot: "a-tasks", alt: "Admin tasks: eight tasks across five subjects, each with a subject tag, a due date and an optional attachment", text: "The admin adds a task with a subject, a due date and an optional file." },
    student: { shot: "s-tasks", alt: "Student tasks from teachers: five to do, grouped into later this week and coming up, each with its subject and due date", text: "It lands in every student’s “Tasks from teachers”, sorted into this week and coming up. Students drop it onto a day of their weekly plan and can get it in a morning email." },
  },
  {
    id: "present",
    k: "Mark present",
    from: "student",
    student: { shot: "s-home", alt: "Student home: a 12-week streak marked at risk, Mark me present for today's class, and this week's classes as a row of stops", text: "Aisha taps “Mark me present” for Wednesday’s class. Forgot a day she attended? She can fix it on the attendance page." },
    admin: { shot: "a-students", alt: "Admin students list: each student's streak, classes this week, catch-up progress and last missed class, with Aisha's progress open on the right", text: "Her row updates for the admin: streak, classes this week, catch-up progress, last missed. Anyone slipping shows under “Needs follow-up”, so the academy knows who to call." },
  },
  {
    id: "notes",
    k: "Publish notes",
    from: "admin",
    admin: { shot: "a-notes", alt: "Admin lecture notes: lessons of Arabic Grammar, each marked published, draft or edits pending, with a Review button", text: "Study notes are drafted from the lesson’s video. The admin reviews and edits them, then publishes." },
    student: { shot: "s-player", alt: "Student course player: lesson 12 of Tajweed of the Qur'an playing, lecture notes under the video, and the lesson list with a notes tag on each lesson", text: "The notes appear under the video in the course player, and a “New lecture notes” notification goes out. Nothing unreviewed ever reaches a student." },
  },
  {
    id: "join",
    k: "Request access",
    from: "student",
    student: { shot: "s-request", alt: "Request access form: full name, email, mobile number, username, password and how long they have been with Al-Mahdrah", text: "A new student picks their own username and password and asks to join." },
    admin: { shot: "a-students", alt: "Admin students page with a Join requests tab showing two pending requests next to the students list", text: "The request waits under “Join requests”. One click approves it, creates the account and sends a welcome email with the portal link." },
  },
];

/** Pick an action on one portal; see where it lands on the other. */
export default function PortalLink() {
  const [id, setId] = useState(links[0].id);
  const [dark, setDark] = useState(false);
  const l = links.find((x) => x.id === id)!;
  const src = (shot: string) => `${S}${shot}-${dark ? "dark" : "light"}.webp`;

  const pane = (who: "admin" | "student") => {
    const side = l[who];
    const origin = l.from === who;
    return (
      <figure className={`pl-pane pl-${who}${origin ? " is-from" : " is-to"}`}>
        <div className="pl-frame">
          <span className="pl-bar">
            <span className="browser-dots" aria-hidden="true"><i /><i /><i /></span>
            <span className="label">{who === "admin" ? "Admin portal" : "Student portal"}</span>
            <span className="pl-role">{origin ? "Does" : "Sees"}</span>
          </span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img key={src(side.shot)} src={src(side.shot)} alt={side.alt} width={1728} height={1080} loading="lazy" decoding="async" />
        </div>
        <figcaption>{side.text}</figcaption>
      </figure>
    );
  };

  return (
    <div className="pl" data-from={l.from}>
      <div className="pl-top">
        <div className="pl-tabs" role="tablist" aria-label="Actions that link the two portals">
          {links.map((x) => (
            <button key={x.id} type="button" role="tab" aria-selected={x.id === id} className={x.id === id ? "on" : ""} onClick={() => setId(x.id)}>
              <span className={`pl-dot pl-dot-${x.from}`} aria-hidden="true" />{x.k}
            </button>
          ))}
        </div>
        <ThemeSwitch dark={dark} onToggle={() => setDark((d) => !d)} />
      </div>
      <div className="pl-stage" role="tabpanel" aria-live="polite">
        {pane("admin")}
        <div className="pl-wire" aria-hidden="true">
          <span className="pl-wire-line"><i key={id} /></span>
          <span className="pl-wire-k">{l.from === "admin" ? "→" : "←"}</span>
          <span className="pl-wire-db">Supabase</span>
        </div>
        {pane("student")}
      </div>
    </div>
  );
}
