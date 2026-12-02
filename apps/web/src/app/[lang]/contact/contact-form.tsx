"use client";

import { useState, type FormEvent } from "react";
import emailjs from "@emailjs/browser";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// NEXT_PUBLIC_ vars are inlined into the browser bundle at build time. Only
// values designed to be public (like EmailJS IDs) may use that prefix.
// On Vercel: add all three, then redeploy (a build reads them, a running site doesn't).
const SERVICE = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
const TEMPLATE = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
const KEY = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;

/** What people write in about. The first is chosen already (the most common case). */
const TOPICS = [
  { id: "suggest", label: "Suggest data", hint: "A promise, a leader or a source we're missing" },
  { id: "mistake", label: "Report a mistake", hint: "A wrong number, name or status" },
  { id: "problem", label: "A problem in my area", hint: "Something the site should show" },
  { id: "contribute", label: "Help build it", hint: "Code, design, translation or research" },
  { id: "other", label: "Something else", hint: "Anything else" },
] as const;

const field = "mt-1.5 h-11 w-full rounded-md border-2 border-ink bg-background px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-saffron";

/**
 * CONTACT / SUGGEST FORM. Sends straight to the team's inbox through EmailJS.
 * The template knows three fields (from_name, user_email, message), so the topic,
 * place and source are written into the message where the reader sees them first.
 */
export function ContactForm() {
  const [topic, setTopic] = useState<(typeof TOPICS)[number]["id"]>("suggest");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [sentTo, setSentTo] = useState("");

  if (!SERVICE || !TEMPLATE || !KEY) {
    return (
      <p className="text-sm text-muted">
        The form isn&apos;t connected on this copy of the site yet. Write to us on LinkedIn meanwhile.
      </p>
    );
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const get = (k: string) => String(data.get(k) ?? "").trim();
    const chosen = TOPICS.find((t) => t.id === topic)!;
    const head = [`Topic: ${chosen.label}`];
    if (get("place")) head.push(`Where: ${get("place")}`);
    if (get("source")) head.push(`Source: ${get("source")}`);
    const message = `${head.join("\n")}\n\n${get("message")}`;
    setStatus("sending");
    try {
      await emailjs.send(
        SERVICE!,
        TEMPLATE!,
        { from_name: get("name"), user_email: get("email"), from_email: get("email"), reply_to: get("email"), subject: `TrackBharat: ${chosen.label}`, message },
        { publicKey: KEY! },
      );
      setSentTo(get("email"));
      form.reset();
      setStatus("sent");
      // The thank-you note is shorter than the form, so jump back to the top where it's seen.
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent")
    return (
      <div role="status" className="space-y-3 py-4">
        <p className="text-2xl font-bold">Sent. Thank you.</p>
        <p className="text-muted">
          We check every message against its source before anything goes on the site. If we need more, we&apos;ll write to{" "}
          <span className="font-semibold text-foreground">{sentTo}</span>.
        </p>
        <Button variant="secondary" onClick={() => setStatus("idle")}>
          Send another
        </Button>
      </div>
    );

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <fieldset>
        <legend className="text-sm font-semibold">What is this about?</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {TOPICS.map((t) => (
            <label
              key={t.id}
              className={cn(
                "cursor-pointer rounded-md border-2 border-ink px-3 py-2 text-sm font-semibold has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-saffron",
                topic === t.id ? "bg-saffron text-ink" : "bg-surface",
              )}
            >
              <input type="radio" name="topic" value={t.id} checked={topic === t.id} onChange={() => setTopic(t.id)} className="sr-only" />
              {t.label}
            </label>
          ))}
        </div>
        <p className="mt-2 text-sm text-muted">{TOPICS.find((t) => t.id === topic)!.hint}</p>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-semibold">
          Your name
          <input name="name" required autoComplete="name" className={field} />
        </label>
        <label className="block text-sm font-semibold">
          Your email
          <input name="email" type="email" required autoComplete="email" className={field} />
        </label>
      </div>

      {topic !== "contribute" && topic !== "other" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-semibold">
            Where <span className="font-normal text-muted">(optional)</span>
            <input name="place" placeholder="PIN code, constituency or state" className={field} />
          </label>
          <label className="block text-sm font-semibold">
            Source link <span className="font-normal text-muted">(optional)</span>
            <input name="source" type="url" inputMode="url" placeholder="https://" className={field} />
          </label>
        </div>
      )}

      <label className="block text-sm font-semibold">
        Message
        <textarea
          name="message"
          required
          minLength={10}
          rows={5}
          placeholder={topic === "mistake" ? "Which page, what it says, and what it should say" : "Tell us in a few lines"}
          className={cn(field, "h-auto py-2.5")}
        />
      </label>

      <Button type="submit" size="lg" disabled={status === "sending"} className="w-full">
        {status === "sending" ? "Sending…" : "Send to the TrackBharat team"}
      </Button>
      <p role="status" className="min-h-5 text-sm">
        {status === "error" && <span className="text-danger">Couldn&apos;t send just now. Check your connection and try again.</span>}
      </p>
    </form>
  );
}
