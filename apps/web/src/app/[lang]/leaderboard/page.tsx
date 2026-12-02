import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "@/components/link";
import { connection } from "next/server";
import { Flame } from "lucide-react";
import { getLeaderboard } from "@/lib/api";
import { CausesSection } from "@/components/voices/causes-section";
import { CATEGORY } from "@/lib/labels";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "What India is asking for",
  description: "The problems citizens across India are reporting and voting on today and this week, by category, constituency and state.",
};

export default function LeaderboardPage({ searchParams }: PageProps<"/[lang]/leaderboard">) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <header>
        <p className="flex items-center gap-2 text-sm text-muted">
          <Flame className="size-4 text-saffron" aria-hidden /> Live from citizens across India
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">What India is asking for</h1>
        <p className="mt-3 max-w-2xl text-muted">
          The causes India is voting on this week, and the kinds of problems people report most.
        </p>
      </header>
      <Suspense fallback={<div className="mt-8 h-96 animate-pulse rounded-md bg-surface-muted" aria-busy="true" />}>
        {searchParams.then((sp) => (
          <Board period={sp.period === "day" ? "day" : "week"} />
        ))}
      </Suspense>
    </div>
  );
}

function Tabs({ period }: { period: "day" | "week" }) {
  return (
    <nav aria-label="Time window" className="inline-flex brutal rounded-md bg-surface p-1">
      {(
        [
          ["week", "This week"],
          ["day", "Today"],
        ] as const
      ).map(([p, label]) => (
        <Link
          key={p}
          href={p === "week" ? "/leaderboard" : "/leaderboard?period=day"}
          aria-current={period === p ? "page" : undefined}
          className={cn("rounded-lg px-4 py-2 text-sm font-medium", period === p ? "bg-saffron text-ink font-semibold" : "text-muted hover:text-foreground")}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}

/** Horizontal bar list. `value` decides the bar length; `label`/`right` are display text. */
function Bars({ rows }: { rows: { key: string; label: string; right: string; value: number }[] }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ol className="space-y-3">
      {rows.map((r, i) => (
        <li key={r.key}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="flex min-w-0 items-baseline gap-2">
              <span className="w-5 shrink-0 font-mono text-xs text-saffron">#{i + 1}</span>
              <span className="truncate text-base font-semibold">{r.label}</span>
            </span>
            <span className="shrink-0 font-mono text-xs text-muted">{r.right}</span>
          </div>
          <div className="mt-1.5 h-3 rounded-full border border-ink bg-surface-muted" aria-hidden>
            <div className="h-full rounded-full bg-saffron" style={{ width: `${(r.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ol>
  );
}

const when = (iso: string) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });
const score = (x: { newIssues: number; votes: number }) => x.votes + x.newIssues;

async function Board({ period }: { period: "day" | "week" }) {
  await connection(); // live data: render at request time (it's cached for a minute inside getLeaderboard)
  const b = await getLeaderboard(period).catch(() => null);

  return (
    <div className="mt-2 space-y-12">
      <Section title="India's top causes this week" hint="Picked every Monday from what citizens reported. A cause that stays on top carries on into the next week with its votes.">
        <CausesSection limit={5} />
        <Link href="/causes" className="mt-4 inline-block text-sm font-semibold underline underline-offset-4">
          Vote on all causes →
        </Link>
      </Section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Most-raised kinds of problems</h2>
            <p className="mt-1 text-sm text-muted">New reports plus votes, by kind of problem. Hidden or removed reports are never counted.</p>
          </div>
          <Tabs period={period} />
        </div>
        <div className="mt-6 brutal rounded-md bg-surface p-5 sm:p-6">
          {!b ? (
            <p className="text-sm text-danger">This list is unavailable right now. Please try again shortly.</p>
          ) : b.categories.length === 0 ? (
            <div className="text-sm">
              <p className="font-semibold">Nothing reported {period === "day" ? "today" : "this week"} yet.</p>
              <Link href="/issues/new" className="mt-2 inline-block font-semibold underline underline-offset-4">
                Report a problem in your area →
              </Link>
            </div>
          ) : (
            <Bars rows={b.categories.map((c) => ({ key: c.category, label: CATEGORY[c.category], right: `${c.newIssues} new · ${c.votes} votes`, value: score(c) }))} />
          )}
        </div>
        {b && <p className="mt-3 text-xs text-muted">Counting from {when(b.since)} India time. Updated every minute.</p>}
      </section>
    </div>
  );
}

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
      {hint && <p className="mt-1 mb-6 max-w-2xl text-sm text-muted">{hint}</p>}
      {children}
    </section>
  );
}
