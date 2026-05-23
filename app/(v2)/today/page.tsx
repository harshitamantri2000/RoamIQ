"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  ArrowUpRight,
  ArrowRight,
  Play,
  Pause,
  Lightbulb,
  Trophy,
  ChevronRight,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  OUTLETS,
  totalToday,
  totalTarget,
  totalYesterday,
  outletsByStatus,
} from "@/app/_data/outlets";
import { ANOMALIES, TOP_ITEM, type Severity } from "@/app/_data/anomalies";

export default function TodayPage() {
  const router = useRouter();
  const [listening, setListening] = useState(false);

  const vsTarget = useMemo(() => {
    const delta = ((totalToday - totalTarget) / totalTarget) * 100;
    return { value: delta, label: `${delta >= 0 ? "+" : ""}${delta.toFixed(1)}% vs target` };
  }, []);

  const vsYesterday = useMemo(() => {
    const delta = ((totalToday - totalYesterday) / totalYesterday) * 100;
    return {
      value: delta,
      label: `${delta >= 0 ? "+" : ""}${delta.toFixed(1)}% vs yesterday`,
    };
  }, []);

  const askChat = (q: string) => {
    router.push(`/chat?q=${encodeURIComponent(q)}`);
  };

  return (
    <div className="mx-auto w-full max-w-[1100px] px-8 py-10">
      <GreetingRow listening={listening} onToggleListen={() => setListening((s) => !s)} />

      <section className="mt-8">
        <HeroSummary
          totalToday={totalToday}
          vsTarget={vsTarget}
          vsYesterday={vsYesterday}
        />
      </section>

      <section className="mt-6 grid grid-cols-[1.4fr_1fr] gap-6">
        <OutletPulseCard />
        <div className="space-y-4">
          <AlertsCard onAsk={askChat} />
          <TopItemCard onAsk={askChat} />
        </div>
      </section>

      <section className="mt-8">
        <QuickActionsBar onAsk={askChat} />
      </section>

      <div className="h-24" />
    </div>
  );
}

// ─── Greeting ────────────────────────────────────────────

function GreetingRow({
  listening,
  onToggleListen,
}: {
  listening: boolean;
  onToggleListen: () => void;
}) {
  const critical = outletsByStatus("critical").length;
  const watch = outletsByStatus("watch").length;
  const healthy = outletsByStatus("healthy").length;
  return (
    <div className="flex items-end justify-between gap-6 flex-wrap">
      <div>
        <h1 className="text-[34px] font-semibold tracking-[-0.02em] leading-[1.05] text-ink">
          Good morning, Harshita
        </h1>
        <p className="mt-2 text-[13px] text-ink-muted tabular">
          Monday, 21 May · 12 outlets across Gujarat &amp; Maharashtra · synced
          8:42 am
        </p>
        <div className="mt-3 flex items-center gap-2 flex-wrap text-[12.5px] text-ink-muted">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full bg-negative" />
            <span>{critical} critical</span>
          </span>
          <span className="text-ink-subtle">·</span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full bg-warning" />
            <span>{watch} watch</span>
          </span>
          <span className="text-ink-subtle">·</span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full bg-positive" />
            <span>{healthy} healthy</span>
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={onToggleListen}
        className={`group flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-[12.5px] font-medium transition-all ${
          listening
            ? "border-accent bg-accent-soft text-accent-ink"
            : "border-line bg-surface text-ink-muted hover:border-accent/30 hover:bg-accent-softer hover:text-accent-ink"
        }`}
      >
        <span
          className={`grid h-7 w-7 place-items-center rounded-md ${
            listening ? "ai-gradient text-white" : "bg-accent-soft text-accent-ink"
          }`}
        >
          {listening ? (
            <Pause className="h-3.5 w-3.5" strokeWidth={2.5} />
          ) : (
            <Play className="h-3.5 w-3.5" strokeWidth={2.5} />
          )}
        </span>
        <div className="text-left">
          <div className="text-[12.5px] font-semibold leading-tight">
            {listening ? "Reading aloud…" : "Listen to brief"}
          </div>
          <div className="text-[10.5px] text-ink-subtle leading-tight">
            {listening ? "Tap to stop" : "~ 45 seconds"}
          </div>
        </div>
      </button>
    </div>
  );
}

// ─── Hero summary ────────────────────────────────────────

function HeroSummary({
  totalToday,
  vsTarget,
  vsYesterday,
}: {
  totalToday: number;
  vsTarget: { value: number; label: string };
  vsYesterday: { value: number; label: string };
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-line bg-surface p-6 shadow-[0_2px_16px_rgba(20,22,28,0.04)]">
      <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-accent-softer opacity-60 blur-3xl" />

      <div className="relative grid grid-cols-[1.4fr_1fr_1fr] gap-6">
        <div>
          <div className="flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-accent" strokeWidth={2.5} />
            <span className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-accent-ink">
              Today so far
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <div className="tabular text-[42px] font-semibold leading-none tracking-[-0.02em] text-ink">
              {formatRupees(totalToday)}
            </div>
            <span
              className={`tabular text-[14px] font-semibold ${
                vsTarget.value >= 0 ? "text-positive" : "text-warning"
              }`}
            >
              {vsTarget.label}
            </span>
          </div>
          <p className="mt-2 text-[13.5px] leading-relaxed text-ink">
            <span className="font-medium">3 things need your attention</span>{" "}
            this morning. 9 outlets are running healthy.
          </p>
        </div>

        <SummaryStat
          label="Vs yesterday"
          value={`${vsYesterday.value >= 0 ? "+" : ""}${vsYesterday.value.toFixed(1)}%`}
          detail={`${formatRupees(totalYesterday)} yesterday`}
          positive={vsYesterday.value >= 0}
        />
        <SummaryStat
          label="Vs target"
          value={`${vsTarget.value >= 0 ? "+" : ""}${vsTarget.value.toFixed(1)}%`}
          detail={`${formatRupees(totalTarget)} target`}
          positive={vsTarget.value >= 0}
        />
      </div>
    </div>
  );
}

function SummaryStat({
  label,
  value,
  detail,
  positive,
}: {
  label: string;
  value: string;
  detail: string;
  positive: boolean;
}) {
  return (
    <div className="rounded-xl border border-line bg-surface-muted/40 px-4 py-3">
      <div className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
        {label}
      </div>
      <div className="mt-1.5 flex items-baseline gap-1">
        <span
          className={`tabular text-[22px] font-semibold leading-none ${
            positive ? "text-positive" : "text-warning"
          }`}
        >
          {value}
        </span>
        {positive ? (
          <TrendingUp
            className="h-3.5 w-3.5 text-positive"
            strokeWidth={2.5}
          />
        ) : (
          <TrendingDown
            className="h-3.5 w-3.5 text-warning"
            strokeWidth={2.5}
          />
        )}
      </div>
      <div className="mt-1 text-[11.5px] text-ink-muted tabular">{detail}</div>
    </div>
  );
}

function formatRupees(amount: number): string {
  if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(1)}L`;
  }
  if (amount >= 1000) {
    return `₹${(amount / 1000).toFixed(0)}K`;
  }
  return `₹${amount}`;
}

// ─── Outlet pulse ────────────────────────────────────────

function OutletPulseCard() {
  return (
    <div className="rounded-2xl border border-line bg-surface p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
            Outlet pulse
          </div>
          <div className="mt-0.5 text-[15px] font-semibold text-ink">
            How each outlet is doing right now
          </div>
        </div>
        <Link
          href="/outlets"
          className="group flex items-center gap-1 text-[12px] font-medium text-accent transition-colors hover:text-accent-hover"
        >
          <span>All outlets</span>
          <ArrowUpRight
            className="h-3 w-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            strokeWidth={2.5}
          />
        </Link>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        {OUTLETS.map((o) => (
          <OutletPulseCell key={o.id} outlet={o} />
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-line/70 pt-3 text-[11px] text-ink-subtle">
        <span>Color reflects today vs target</span>
        <div className="flex items-center gap-3">
          <Legend dot="bg-negative" label="Critical" />
          <Legend dot="bg-warning" label="Watch" />
          <Legend dot="bg-positive" label="Healthy" />
        </div>
      </div>
    </div>
  );
}

function Legend({ dot, label }: { dot: string; label: string }) {
  return (
    <span className="flex items-center gap-1">
      <span className={`inline-block h-1.5 w-1.5 rounded-full ${dot}`} />
      <span>{label}</span>
    </span>
  );
}

function OutletPulseCell({ outlet }: { outlet: (typeof OUTLETS)[number] }) {
  const tokens =
    outlet.status === "critical"
      ? { border: "border-negative/35", bg: "bg-negative-tint", dot: "bg-negative" }
      : outlet.status === "watch"
      ? { border: "border-warning/35", bg: "bg-warning-soft/40", dot: "bg-warning" }
      : { border: "border-line", bg: "bg-surface", dot: "bg-positive" };

  const pct = Math.round((outlet.todaySales / outlet.targetSales) * 100);

  return (
    <Link
      href="/outlets"
      className={`group block rounded-xl border ${tokens.border} ${tokens.bg} p-3 transition-all hover:border-accent/30`}
    >
      <div className="flex items-center justify-between">
        <span className={`inline-block h-1.5 w-1.5 rounded-full ${tokens.dot}`} />
        <span className="tabular text-[10.5px] font-semibold text-ink-muted">
          {pct}%
        </span>
      </div>
      <div className="mt-1.5 text-[12.5px] font-semibold leading-tight text-ink truncate">
        {outlet.name}
      </div>
      <div className="mt-0.5 text-[10.5px] text-ink-subtle truncate">
        {outlet.manager}
      </div>
    </Link>
  );
}

// ─── Alerts ──────────────────────────────────────────────

function AlertsCard({ onAsk }: { onAsk: (q: string) => void }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-5">
      <div className="flex items-center gap-1.5">
        <AlertTriangle className="h-3.5 w-3.5 text-accent" strokeWidth={2.25} />
        <span className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
          What needs you today
        </span>
      </div>
      <div className="mt-3 space-y-2">
        {ANOMALIES.map((a) => (
          <AlertRow key={a.id} severity={a.severity} title={a.title} detail={a.detail} metric={a.metric} onClick={() => onAsk(a.query)} />
        ))}
      </div>
    </div>
  );
}

function AlertRow({
  severity,
  title,
  detail,
  metric,
  onClick,
}: {
  severity: Severity;
  title: string;
  detail: string;
  metric: string;
  onClick: () => void;
}) {
  const tokens =
    severity === "critical"
      ? { dot: "bg-negative", text: "text-negative", border: "hover:border-negative/30" }
      : severity === "watch"
      ? { dot: "bg-warning", text: "text-warning", border: "hover:border-warning/30" }
      : { dot: "bg-positive", text: "text-positive", border: "hover:border-positive/30" };

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group flex w-full items-start gap-3 rounded-xl border border-line bg-surface px-3.5 py-3 text-left transition-all ${tokens.border}`}
    >
      <span className={`mt-1 inline-block h-1.5 w-1.5 shrink-0 rounded-full ${tokens.dot}`} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <div className="text-[13.5px] font-semibold text-ink truncate">
            {title}
          </div>
          <span className={`tabular text-[12.5px] font-semibold ${tokens.text}`}>
            {metric}
          </span>
        </div>
        <div className="mt-0.5 text-[12px] text-ink-muted leading-snug">{detail}</div>
      </div>
      <ChevronRight className="mt-1 h-3.5 w-3.5 shrink-0 text-ink-subtle transition-colors group-hover:text-accent" strokeWidth={2.25} />
    </button>
  );
}

// ─── Top item ────────────────────────────────────────────

function TopItemCard({ onAsk }: { onAsk: (q: string) => void }) {
  return (
    <button
      type="button"
      onClick={() => onAsk("Why is the paneer wrap selling so well this week?")}
      className="group block w-full rounded-2xl border border-line bg-surface p-5 text-left transition-all hover:border-accent/30"
    >
      <div className="flex items-center gap-1.5">
        <Trophy className="h-3.5 w-3.5 text-positive" strokeWidth={2.25} />
        <span className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
          Top performer this week
        </span>
      </div>
      <div className="mt-3 flex items-baseline gap-2">
        <div className="text-[18px] font-semibold text-ink">{TOP_ITEM.name}</div>
        <span className="tabular text-[13px] font-semibold text-positive">
          {TOP_ITEM.metric}
        </span>
      </div>
      <p className="mt-1.5 text-[12.5px] text-ink-muted leading-snug">
        {TOP_ITEM.detail}
      </p>
      <div className="mt-3 inline-flex items-center gap-1 text-[12px] font-medium text-accent">
        <span>See what&rsquo;s driving it</span>
        <ArrowUpRight
          className="h-3 w-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          strokeWidth={2.5}
        />
      </div>
    </button>
  );
}

// ─── Quick actions ───────────────────────────────────────

function QuickActionsBar({ onAsk }: { onAsk: (q: string) => void }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-5">
      <div className="flex items-center gap-1.5">
        <Lightbulb className="h-3.5 w-3.5 text-accent" strokeWidth={2.25} />
        <span className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
          Quick actions
        </span>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2.5">
        <QuickActionCard
          title="Give me 2 things to do today"
          detail="A short, prioritised to-do list with reasoning"
          onClick={() => onAsk("Give me 2 things to do today")}
        />
        <QuickActionCard
          title="Outlet deep dive"
          detail="Take me through one outlet end-to-end"
          onClick={() => onAsk("Outlet deep dive — start with Ahmedabad Satellite")}
        />
        <QuickActionCard
          title="Open a full chat"
          detail="Ask anything across your business"
          onClick={() => onAsk("How did the weekend go overall?")}
        />
      </div>
    </div>
  );
}

function QuickActionCard({
  title,
  detail,
  onClick,
}: {
  title: string;
  detail: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full flex-col items-start gap-1 rounded-xl border border-line bg-surface-muted/40 p-4 text-left transition-all hover:border-accent/30 hover:bg-accent-softer"
    >
      <div className="flex w-full items-center justify-between gap-2">
        <span className="text-[13.5px] font-semibold text-ink leading-snug">
          {title}
        </span>
        <ArrowRight
          className="h-3.5 w-3.5 shrink-0 text-ink-subtle transition-all group-hover:text-accent group-hover:translate-x-0.5"
          strokeWidth={2.5}
        />
      </div>
      <span className="text-[11.5px] text-ink-muted leading-snug">{detail}</span>
    </button>
  );
}
