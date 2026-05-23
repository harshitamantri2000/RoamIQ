"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowRight,
  Play,
  Pause,
  Lightbulb,
  ChevronRight,
  Phone,
  HelpCircle,
  Check,
  AlertTriangle,
  MessageCircle,
  ChevronDown,
  ExternalLink,
  Megaphone,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  OUTLETS,
  totalToday,
  totalYesterday,
  totalSameDayLastWeek,
  outletsByStatus,
  type Outlet,
} from "@/app/_data/outlets";
import { ANOMALIES } from "@/app/_data/anomalies";
import { INVESTIGATIONS } from "@/app/_data/investigations";

export default function TodayPage() {
  const router = useRouter();
  const [listening, setListening] = useState(false);

  const vsLastWeek = useMemo(() => {
    const delta =
      ((totalToday - totalSameDayLastWeek) / totalSameDayLastWeek) * 100;
    return {
      value: delta,
      label: `${delta >= 0 ? "+" : ""}${delta.toFixed(1)}%`,
    };
  }, []);

  const vsYesterday = useMemo(() => {
    const delta = ((totalToday - totalYesterday) / totalYesterday) * 100;
    return {
      value: delta,
      label: `${delta >= 0 ? "+" : ""}${delta.toFixed(1)}%`,
    };
  }, []);

  const topMovers = useMemo(() => {
    return [...OUTLETS]
      .map((o) => ({
        outlet: o,
        delta: ((o.todaySales - o.sameDayLastWeekSales) / o.sameDayLastWeekSales) * 100,
      }))
      .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta))
      .slice(0, 4);
  }, []);

  const askChat = (q: string) =>
    router.push(`/chat?q=${encodeURIComponent(q)}`);

  return (
    <div className="mx-auto w-full max-w-[1080px] px-8 py-10">
      <GreetingRow
        listening={listening}
        onToggleListen={() => setListening((s) => !s)}
      />

      <section className="mt-7">
        <HeroCritical onAsk={askChat} />
      </section>

      <section className="mt-6">
        <NumbersStrip vsLastWeek={vsLastWeek} vsYesterday={vsYesterday} />
      </section>

      <section className="mt-6">
        <OtherSignalsRow onAsk={askChat} />
      </section>

      <section className="mt-6">
        <TopMovers items={topMovers} onAsk={askChat} />
      </section>

      <section className="mt-6">
        <RecommendedNext onAsk={askChat} />
      </section>

      <div className="h-24" />
    </div>
  );
}

// ─── Greeting row ────────────────────────────────────────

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
        <h1 className="text-[30px] font-semibold tracking-[-0.02em] leading-[1.05] text-ink">
          Good morning, Harshita
        </h1>
        <p className="mt-2 text-[12.5px] text-ink-muted tabular">
          Monday, 21 May · 12 outlets across Gujarat &amp; Maharashtra · synced
          8:42 am
        </p>
        <div className="mt-2.5 flex items-center gap-2 flex-wrap text-[12px] text-ink-muted">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-negative" />
            <span>
              <span className="font-semibold text-ink">{critical}</span> critical
            </span>
          </span>
          <span className="text-ink-subtle">·</span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-warning" />
            <span>
              <span className="font-semibold text-ink">{watch}</span> watch
            </span>
          </span>
          <span className="text-ink-subtle">·</span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-positive" />
            <span>
              <span className="font-semibold text-ink">{healthy}</span> healthy
            </span>
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={onToggleListen}
        className={`group relative flex items-center gap-2.5 rounded-xl border px-4 py-2.5 text-[12.5px] font-medium transition-all ${
          listening
            ? "border-accent bg-accent-soft text-accent-ink"
            : "border-line bg-surface text-ink hover:border-accent/30 hover:bg-accent-softer hover:text-accent-ink"
        }`}
      >
        <span
          className={`grid h-8 w-8 place-items-center rounded-md transition-all ${
            listening ? "ai-gradient text-white" : "ai-gradient text-white"
          }`}
        >
          {listening ? (
            <Pause className="h-3.5 w-3.5" strokeWidth={2.5} />
          ) : (
            <Play className="h-3.5 w-3.5 translate-x-[1px]" strokeWidth={2.5} />
          )}
        </span>
        <div className="text-left">
          <div className="text-[13px] font-semibold leading-tight">
            {listening ? "Reading aloud…" : "Listen to 45-sec brief"}
          </div>
          <div className="text-[10.5px] text-ink-subtle leading-tight mt-0.5">
            {listening ? "Tap to stop" : "Voice summary across all outlets"}
          </div>
        </div>
        {!listening && (
          <span className="pulse-dot absolute -top-1 -right-1 inline-block h-2 w-2 rounded-full bg-glow" />
        )}
      </button>
    </div>
  );
}

// ─── Hero Critical card ──────────────────────────────────

function HeroCritical({ onAsk }: { onAsk: (q: string) => void }) {
  const [whyOpen, setWhyOpen] = useState(false);
  const [explainOpen, setExplainOpen] = useState(false);
  const investigation = INVESTIGATIONS.ahmedabad;
  const outlet = OUTLETS.find((o) => o.id === "ahmedabad-satellite")!;

  const sourcesShort = "POS · Swiggy · Roster";

  return (
    <div className="relative overflow-hidden rounded-2xl border border-negative/30 bg-surface shadow-[0_4px_24px_rgba(220,38,38,0.06)]">
      <span className="absolute left-0 top-0 h-full w-[3px] bg-negative" />
      <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-negative-soft/60 blur-3xl" />

      <div className="relative p-6">
        <div className="flex items-center gap-2">
          <span className="pulse-dot inline-block h-2 w-2 rounded-full bg-negative" />
          <span className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-negative">
            Needs you first
          </span>
        </div>

        <div className="mt-3 flex items-start justify-between gap-6 flex-wrap">
          <div className="min-w-0 flex-1">
            <h2 className="text-[22px] font-semibold tracking-[-0.01em] text-ink leading-tight">
              {outlet.name} — weekend collapse
            </h2>
            <p className="mt-2 text-[14.5px] leading-[1.55] text-ink">
              Saturday dinner broke down at {outlet.name}. Two kitchen staff didn&rsquo;t show,
              delivery hit <span className="font-semibold">56 min</span>, and refunds
              spiked to <span className="font-semibold">11%</span>.
            </p>
          </div>
          <div className="flex flex-col items-end shrink-0">
            <div className="tabular text-[32px] font-semibold leading-none text-negative">
              −18%
            </div>
            <div className="mt-1.5 text-[11.5px] text-ink-muted">
              weekend revenue
            </div>
            <div className="mt-0.5 text-[11px] text-ink-subtle">
              ₹1.8L est. loss
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-center gap-3 rounded-xl border border-line bg-surface-muted/40 px-3 py-2.5">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent-soft text-[11px] font-semibold text-accent-ink">
            {outlet.managerInitials}
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-[12.5px] font-semibold text-ink leading-tight">
              {outlet.manager}
            </div>
            <div className="text-[11px] text-ink-muted leading-tight">
              {outlet.name} manager · {outlet.managerContact}
            </div>
          </div>
          <div className="text-[10.5px] text-ink-subtle italic">
            Not yet briefed on this
          </div>
        </div>

        <div className="mt-4">
          <TrustLine
            confidence="high"
            sourcesShort={sourcesShort}
            syncedAt="8:42 am"
            checks={investigation.confidenceChecks}
            sourcesNote={investigation.sourcesNote}
            open={whyOpen}
            onToggle={() => setWhyOpen((s) => !s)}
          />
        </div>

        <div className="mt-5 flex items-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={() => onAsk(investigation.brief.subject ? "Brief Priya about Ahmedabad Satellite this weekend" : "Why did Ahmedabad Satellite drop 18% this weekend?")}
            className="group flex items-center gap-2 rounded-xl ai-gradient px-4 py-2.5 text-[13.5px] font-semibold text-white shadow-[0_4px_16px_rgba(120,86,255,0.3)] transition-all hover:scale-[1.02]"
          >
            <Phone className="h-3.5 w-3.5" strokeWidth={2.5} />
            <span>Do this now — Brief Priya</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
              strokeWidth={2.5}
            />
          </button>

          <button
            type="button"
            onClick={() =>
              onAsk("Why did Ahmedabad Satellite drop 18% this weekend?")
            }
            className="group flex items-center gap-1.5 rounded-xl border border-line bg-surface px-3.5 py-2.5 text-[13px] font-medium text-ink transition-all hover:border-accent/30"
          >
            <span>See full investigation</span>
            <ArrowUpRight
              className="h-3.5 w-3.5 text-ink-subtle transition-all group-hover:text-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              strokeWidth={2.5}
            />
          </button>

          <button
            type="button"
            onClick={() => setExplainOpen((s) => !s)}
            className="group flex items-center gap-1.5 ml-auto text-[12px] font-medium text-ink-muted transition-colors hover:text-ink"
            aria-expanded={explainOpen}
          >
            <HelpCircle className="h-3.5 w-3.5" strokeWidth={2.25} />
            <span>{explainOpen ? "Hide explanation" : "Explain how"}</span>
            <ChevronDown
              className={`h-3 w-3 transition-transform ${
                explainOpen ? "rotate-180" : ""
              }`}
              strokeWidth={2.25}
            />
          </button>
        </div>

        {explainOpen && (
          <div className="mt-4 shimmer-in rounded-xl border border-line bg-surface-muted/60 px-4 py-3">
            <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-accent-ink mb-1.5">
              How I know this
            </div>
            <p className="text-[12.5px] leading-relaxed text-ink-muted">
              I read your last 30 days from POS, Swiggy and Zomato, then
              compared this Saturday&rsquo;s revenue, SLA, refund rate and
              ratings at {outlet.name} against the trailing 4-week baseline.
              The Saturday-only drop (−27% vs the last 5 Saturdays) is
              <span className="font-medium text-ink">
                {" "}
                3.4 standard deviations below
              </span>{" "}
              its baseline — well past my anomaly threshold. I then
              cross-referenced your roster, found two no-shows during the
              7–9 PM dinner peak, and read the 17 reviews you got on the
              weekend (9 cited late delivery, 6 cited cold food).
            </p>
            <div className="mt-2 text-[11px] text-ink-subtle">
              Last refresh 8:42 am · source data is read-only · I never
              modify or share your data outside RoamIQ.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Trust line component ────────────────────────────────

function TrustLine({
  confidence,
  sourcesShort,
  syncedAt,
  checks,
  sourcesNote,
  open,
  onToggle,
}: {
  confidence: "high" | "medium" | "low";
  sourcesShort: string;
  syncedAt: string;
  checks: string[];
  sourcesNote: string;
  open: boolean;
  onToggle: () => void;
}) {
  const tokens =
    confidence === "high"
      ? { dot: "bg-positive", text: "text-positive", label: "High confidence" }
      : confidence === "medium"
      ? { dot: "bg-warning", text: "text-warning", label: "Some uncertainty" }
      : {
          dot: "bg-ink-subtle",
          text: "text-ink-muted",
          label: "Limited data",
        };

  return (
    <div className="rounded-lg border border-line bg-surface-muted/30 overflow-hidden">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left transition-colors hover:bg-surface-muted/70"
      >
        <div className="flex items-center gap-2 flex-wrap min-w-0">
          <span className={`inline-block h-1.5 w-1.5 shrink-0 rounded-full ${tokens.dot}`} />
          <span className={`text-[11.5px] font-semibold ${tokens.text}`}>
            {tokens.label}
          </span>
          <span className="text-ink-subtle">·</span>
          <span className="text-[11.5px] text-ink-muted">{sourcesShort}</span>
          <span className="text-ink-subtle">·</span>
          <span className="text-[11.5px] text-ink-muted">synced {syncedAt}</span>
        </div>
        <div className="flex items-center gap-1 text-[11px] text-ink-subtle shrink-0">
          <span>{open ? "Hide" : "Why?"}</span>
          <ChevronRight
            className={`h-3 w-3 transition-transform ${open ? "rotate-90" : ""}`}
            strokeWidth={2.25}
          />
        </div>
      </button>
      {open && (
        <div className="border-t border-line bg-surface px-3 py-2.5 shimmer-in">
          <ul className="space-y-1">
            {checks.map((c) => (
              <li
                key={c}
                className="flex items-start gap-1.5 text-[12px] text-ink-muted"
              >
                <Check
                  className="mt-0.5 h-3 w-3 shrink-0 text-positive"
                  strokeWidth={2.75}
                />
                <span>{c}</span>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex items-center justify-between border-t border-line/70 pt-2 text-[11px]">
            <span className="text-ink-subtle">All sources: {sourcesNote}</span>
            <button
              type="button"
              className="group flex items-center gap-1 text-ink-subtle transition-colors hover:text-accent"
            >
              <span>View source data</span>
              <ExternalLink className="h-3 w-3" strokeWidth={2.25} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Numbers strip ───────────────────────────────────────

function NumbersStrip({
  vsLastWeek,
  vsYesterday,
}: {
  vsLastWeek: { value: number; label: string };
  vsYesterday: { value: number; label: string };
}) {
  return (
    <div className="rounded-2xl border border-line bg-surface px-5 py-4">
      <div className="grid grid-cols-[1.4fr_1fr_1fr] gap-5 items-end">
        <div>
          <div className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
            Today so far
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="tabular text-[28px] font-semibold leading-none tracking-[-0.01em] text-ink">
              {formatRupees(totalToday)}
            </span>
            <span className="tabular text-[12px] text-ink-muted">
              across 12 outlets
            </span>
          </div>
        </div>

        <CompactStat
          label="vs same day last week"
          value={vsLastWeek.label}
          positive={vsLastWeek.value >= 0}
        />
        <CompactStat
          label="vs yesterday"
          value={vsYesterday.label}
          positive={vsYesterday.value >= 0}
        />
      </div>
    </div>
  );
}

function CompactStat({
  label,
  value,
  positive,
}: {
  label: string;
  value: string;
  positive: boolean;
}) {
  return (
    <div>
      <div className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
        {label}
      </div>
      <div className="mt-1 flex items-center gap-1">
        <span
          className={`tabular text-[20px] font-semibold leading-none ${
            positive ? "text-positive" : "text-warning"
          }`}
        >
          {value}
        </span>
        {positive ? (
          <TrendingUp className="h-3.5 w-3.5 text-positive" strokeWidth={2.5} />
        ) : (
          <TrendingDown
            className="h-3.5 w-3.5 text-warning"
            strokeWidth={2.5}
          />
        )}
      </div>
    </div>
  );
}

// ─── Other signals row ───────────────────────────────────

function OtherSignalsRow({ onAsk }: { onAsk: (q: string) => void }) {
  const watch = ANOMALIES.find((a) => a.severity === "watch");
  const good = ANOMALIES.find((a) => a.severity === "good");

  return (
    <div>
      <div className="mb-2.5 flex items-center justify-between">
        <span className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
          Two more on my radar
        </span>
        <span className="text-[11px] text-ink-subtle">
          Less urgent than the critical above
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {watch && (
          <SecondarySignalCard
            tone="warning"
            kicker="Watch this"
            title={watch.title}
            detail={watch.detail}
            metric={watch.metric}
            onClick={() => onAsk(watch.query)}
          />
        )}
        {good && (
          <SecondarySignalCard
            tone="positive"
            kicker="Good news"
            title={good.title}
            detail={good.detail}
            metric={good.metric}
            onClick={() => onAsk(good.query)}
          />
        )}
      </div>
    </div>
  );
}

function SecondarySignalCard({
  tone,
  kicker,
  title,
  detail,
  metric,
  onClick,
}: {
  tone: "warning" | "positive";
  kicker: string;
  title: string;
  detail: string;
  metric: string;
  onClick: () => void;
}) {
  const tokens =
    tone === "warning"
      ? {
          border: "border-warning/25",
          ring: "hover:border-warning/40",
          tagBg: "bg-warning-soft",
          tagText: "text-warning",
          metricText: "text-warning",
          Icon: AlertTriangle,
        }
      : {
          border: "border-positive/25",
          ring: "hover:border-positive/40",
          tagBg: "bg-positive-soft",
          tagText: "text-positive",
          metricText: "text-positive",
          Icon: TrendingUp,
        };

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group flex w-full items-start gap-3 rounded-xl border ${tokens.border} bg-surface px-4 py-3 text-left transition-all ${tokens.ring}`}
    >
      <span
        className={`grid h-7 w-7 shrink-0 place-items-center rounded-md ${tokens.tagBg} ${tokens.tagText}`}
      >
        <tokens.Icon className="h-3.5 w-3.5" strokeWidth={2.5} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span
            className={`text-[10px] font-semibold uppercase tracking-[0.12em] ${tokens.tagText}`}
          >
            {kicker}
          </span>
          <span className={`tabular text-[13px] font-semibold ${tokens.metricText}`}>
            {metric}
          </span>
        </div>
        <div className="mt-0.5 text-[13.5px] font-semibold text-ink leading-tight">
          {title}
        </div>
        <div className="mt-0.5 text-[12px] text-ink-muted leading-snug">
          {detail}
        </div>
      </div>
      <ChevronRight
        className="mt-1 h-3.5 w-3.5 shrink-0 text-ink-subtle transition-all group-hover:text-accent"
        strokeWidth={2.25}
      />
    </button>
  );
}

// ─── Top movers ──────────────────────────────────────────

function TopMovers({
  items,
  onAsk,
}: {
  items: { outlet: Outlet; delta: number }[];
  onAsk: (q: string) => void;
}) {
  return (
    <div>
      <div className="mb-2.5 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
            Top movers vs last Monday
          </span>
          <span className="text-[10.5px] text-ink-subtle">·</span>
          <span className="text-[10.5px] text-ink-subtle">
            biggest changes only
          </span>
        </div>
        <Link
          href="/outlets"
          className="group flex items-center gap-1 text-[11.5px] font-medium text-accent transition-colors hover:text-accent-hover"
        >
          <span>View all 12</span>
          <ArrowUpRight
            className="h-3 w-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            strokeWidth={2.5}
          />
        </Link>
      </div>
      <div className="grid grid-cols-4 gap-2.5">
        {items.map(({ outlet, delta }) => (
          <TopMoverCard
            key={outlet.id}
            outlet={outlet}
            delta={delta}
            onClick={() => onAsk(`Deep dive on ${outlet.name}`)}
          />
        ))}
      </div>
    </div>
  );
}

function TopMoverCard({
  outlet,
  delta,
  onClick,
}: {
  outlet: Outlet;
  delta: number;
  onClick: () => void;
}) {
  const positive = delta >= 0;
  const tokens =
    outlet.status === "critical"
      ? { border: "border-negative/30", bg: "bg-negative-tint", dot: "bg-negative" }
      : outlet.status === "watch"
      ? { border: "border-warning/30", bg: "bg-warning-soft/30", dot: "bg-warning" }
      : { border: "border-line", bg: "bg-surface", dot: "bg-positive" };

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group flex w-full flex-col items-start rounded-xl border ${tokens.border} ${tokens.bg} px-3 py-2.5 text-left transition-all hover:border-accent/30`}
    >
      <div className="flex w-full items-center justify-between">
        <span className={`inline-block h-1.5 w-1.5 rounded-full ${tokens.dot}`} />
        <span
          className={`tabular text-[12px] font-semibold ${
            positive ? "text-positive" : "text-negative"
          }`}
        >
          {positive ? "+" : ""}
          {delta.toFixed(0)}%
        </span>
      </div>
      <div className="mt-1.5 text-[12.5px] font-semibold leading-tight text-ink truncate w-full">
        {outlet.name}
      </div>
      <div className="mt-0.5 text-[10.5px] text-ink-subtle truncate w-full">
        {outlet.manager}
      </div>
      <div className="mt-2 text-[11px] tabular text-ink-muted">
        {formatRupees(outlet.todaySales)} today
      </div>
    </button>
  );
}

// ─── Recommended next action ─────────────────────────────

function RecommendedNext({ onAsk }: { onAsk: (q: string) => void }) {
  const investigation = INVESTIGATIONS.paneer;
  const top = investigation.options[0];

  return (
    <div>
      <div className="mb-2.5 flex items-center gap-1.5">
        <Lightbulb className="h-3.5 w-3.5 text-accent" strokeWidth={2.5} />
        <span className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
          One more thing to do today
        </span>
      </div>
      <div className="rounded-xl border border-accent/25 bg-accent-softer/60 p-4">
        <div className="flex items-start gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-positive-soft text-positive">
            <Megaphone className="h-4 w-4" strokeWidth={2.25} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="rounded-md bg-positive-soft px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-positive">
                Easy
              </span>
              <span className="text-[10.5px] font-semibold uppercase tracking-wider text-accent-ink">
                +₹65K/week projected
              </span>
              <span className="text-[10.5px] text-ink-subtle">·</span>
              <span className="text-[10.5px] text-ink-subtle">~5 min</span>
            </div>
            <div className="mt-1 text-[14.5px] font-semibold text-ink leading-tight">
              {top.title}
            </div>
            <div className="mt-0.5 text-[12px] text-ink-muted leading-snug">
              {top.detail}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onAsk("Push paneer wrap promo to the 4 lagging outlets")}
            className="group shrink-0 flex items-center gap-1.5 rounded-lg ai-gradient px-3 py-2 text-[12.5px] font-semibold text-white shadow-[0_2px_10px_rgba(120,86,255,0.25)] transition-all hover:scale-[1.02]"
          >
            <span>Do this now</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
              strokeWidth={2.5}
            />
          </button>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-center">
        <button
          type="button"
          onClick={() => onAsk("How did the weekend go overall?")}
          className="group flex items-center gap-1.5 text-[12px] font-medium text-ink-muted transition-colors hover:text-ink"
        >
          <MessageCircle className="h-3.5 w-3.5" strokeWidth={2.25} />
          <span>Or, open a full chat</span>
          <ArrowUpRight
            className="h-3 w-3 transition-all group-hover:text-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            strokeWidth={2.25}
          />
        </button>
      </div>
    </div>
  );
}

// ─── Utilities ───────────────────────────────────────────

function formatRupees(amount: number): string {
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(0)}K`;
  return `₹${amount}`;
}
