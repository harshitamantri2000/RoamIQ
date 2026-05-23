"use client";

import Link from "next/link";
import {
  Sparkles,
  CalendarClock,
  Database,
  Truck,
  Star,
  Users,
  Package,
  Settings,
  Bell,
  LogOut,
  ArrowUpRight,
  CircleCheck,
  RotateCcw,
} from "lucide-react";

const CONNECTED_SYSTEMS = [
  { Icon: Database, label: "POS", note: "8,247 orders synced · 8:42 am" },
  { Icon: Truck, label: "Delivery (Swiggy + Zomato)", note: "4,118 deliveries · live" },
  { Icon: Star, label: "Reviews", note: "1,247 reviews · last 30 days" },
  { Icon: Users, label: "Roster", note: "78 staff across 12 outlets" },
  { Icon: Package, label: "Inventory", note: "Stock + suppliers · 8:30 am" },
];

const PREFERENCES = [
  {
    title: "Weekly review",
    detail: "Sunday 8 pm · voice + visual summary, 2–3 minutes",
    Icon: CalendarClock,
  },
  {
    title: "Morning briefing",
    detail: "Weekdays 8:30 am · email + in-app",
    Icon: Bell,
  },
  {
    title: "Alert thresholds",
    detail: "Refund rate 5% · SLA 35 min · staffing 80%",
    Icon: Settings,
  },
];

export default function MorePage() {
  return (
    <div className="mx-auto w-full max-w-[820px] px-8 py-10">
      <div>
        <h1 className="text-[28px] font-semibold tracking-[-0.02em] text-ink">
          More
        </h1>
        <p className="mt-1.5 text-[13px] text-ink-muted">
          Connected data, preferences, and weekly cadence.
        </p>
      </div>

      <section className="mt-7">
        <SectionHeader title="Weekly review" />
        <div className="mt-3 rounded-2xl border border-accent/20 bg-accent-softer/60 p-5">
          <div className="flex items-start gap-3">
            <span className="ai-gradient grid h-9 w-9 shrink-0 place-items-center rounded-lg">
              <CalendarClock className="h-4 w-4 text-white" strokeWidth={2.5} />
            </span>
            <div className="flex-1">
              <div className="text-[15px] font-semibold text-ink leading-tight">
                Your next review · Sunday 8 pm
              </div>
              <p className="mt-1 text-[13px] leading-relaxed text-ink-muted">
                A 2-3 minute voice + visual summary across all 12 outlets. Wins,
                losses, one big recommendation for next week. Ends with a
                proposed plan you can approve in one tap.
              </p>
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  className="flex items-center gap-1.5 rounded-lg ai-gradient px-3 py-1.5 text-[12px] font-semibold text-white shadow-[0_2px_8px_rgba(120,86,255,0.25)] transition-all hover:scale-[1.02]"
                >
                  <Sparkles className="h-3.5 w-3.5" strokeWidth={2.5} />
                  <span>Generate now</span>
                </button>
                <button
                  type="button"
                  className="flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1.5 text-[12px] font-medium text-ink transition-all hover:border-accent/30"
                >
                  <span>Change cadence</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-8">
        <SectionHeader title="Connected systems" />
        <div className="mt-3 space-y-1.5">
          {CONNECTED_SYSTEMS.map((s) => (
            <div
              key={s.label}
              className="flex items-center gap-3 rounded-xl border border-line bg-surface px-4 py-2.5"
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-accent-soft text-accent-ink">
                <s.Icon className="h-3.5 w-3.5" strokeWidth={2.25} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-[13px] font-semibold text-ink leading-tight">
                  {s.label}
                </div>
                <div className="mt-0.5 text-[11.5px] text-ink-muted">
                  {s.note}
                </div>
              </div>
              <span className="flex items-center gap-1 text-[11.5px] font-medium text-positive">
                <CircleCheck className="h-3.5 w-3.5" strokeWidth={2.5} />
                <span>Synced</span>
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <SectionHeader title="Preferences" />
        <div className="mt-3 space-y-1.5">
          {PREFERENCES.map((p) => (
            <div
              key={p.title}
              className="flex items-center gap-3 rounded-xl border border-line bg-surface px-4 py-2.5"
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-surface-muted text-ink-muted">
                <p.Icon className="h-3.5 w-3.5" strokeWidth={2.25} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-[13px] font-semibold text-ink leading-tight">
                  {p.title}
                </div>
                <div className="mt-0.5 text-[11.5px] text-ink-muted">
                  {p.detail}
                </div>
              </div>
              <button
                type="button"
                className="text-[11.5px] font-medium text-accent transition-colors hover:text-accent-hover"
              >
                Edit
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <SectionHeader title="Account" />
        <div className="mt-3 space-y-1.5">
          <Link
            href="/onboarding"
            className="group flex w-full items-center gap-3 rounded-xl border border-line bg-surface px-4 py-2.5 transition-all hover:border-accent/30"
          >
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-accent-soft text-accent-ink">
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={2.25} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-[13px] font-semibold text-ink leading-tight">
                Restart onboarding
              </div>
              <div className="mt-0.5 text-[11.5px] text-ink-muted">
                Walk through the setup flow again
              </div>
            </div>
            <ArrowUpRight
              className="h-3.5 w-3.5 text-ink-subtle transition-all group-hover:text-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              strokeWidth={2.25}
            />
          </Link>

          <Link
            href="/"
            className="group flex w-full items-center gap-3 rounded-xl border border-line bg-surface px-4 py-2.5 transition-all hover:border-accent/30"
          >
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-surface-muted text-ink-muted">
              <Sparkles className="h-3.5 w-3.5" strokeWidth={2.25} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <div className="text-[13px] font-semibold text-ink leading-tight">
                  Legacy briefing home
                </div>
                <span className="rounded bg-surface-muted px-1 py-px text-[9px] font-semibold uppercase tracking-wider text-ink-subtle">
                  archived
                </span>
              </div>
              <div className="mt-0.5 text-[11.5px] text-ink-muted">
                The previous design, kept for reference only
              </div>
            </div>
            <ArrowUpRight
              className="h-3.5 w-3.5 text-ink-subtle transition-all group-hover:text-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              strokeWidth={2.25}
            />
          </Link>

          <button
            type="button"
            className="group flex w-full items-center gap-3 rounded-xl border border-line bg-surface px-4 py-2.5 transition-all hover:border-negative/30"
          >
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-surface-muted text-ink-muted">
              <LogOut className="h-3.5 w-3.5" strokeWidth={2.25} />
            </span>
            <div className="min-w-0 flex-1 text-left">
              <div className="text-[13px] font-semibold text-ink leading-tight">
                Sign out
              </div>
              <div className="mt-0.5 text-[11.5px] text-ink-muted">
                harshita@frankieexpress.example
              </div>
            </div>
          </button>
        </div>
      </section>

      <div className="h-16" />
    </div>
  );
}

function SectionHeader({ title }: { title: string }) {
  return (
    <div className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
      {title}
    </div>
  );
}
