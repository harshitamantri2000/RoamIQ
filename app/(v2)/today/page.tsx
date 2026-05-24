"use client";

/**
 * Type scale for /today (only these 6 sizes — any others should be replaced):
 *   text-[28px]   display    hero numbers (−18%, −₹1.8L) — just one tier above heading
 *   text-[24px]   heading    page title, chain-stat numbers (₹5.2L, +1.0%)
 *   text-[18px]   subhead    hero outlet name, status pip numbers (1 / 2 / 9)
 *   text-[13px]   body       body text, button labels, list-row titles, descriptions
 *   text-[11px]   meta       metric labels, secondary text, factor chips, confidence
 *   text-[10.5px] kicker     uppercase tracking labels (UPPERCASE SECTION LABELS)
 */

import {
  Play,
  Pause,
  Mail,
  Check,
  RotateCcw,
  ThumbsUp,
  ThumbsDown,
  Sparkles,
  ChevronDown,
  ArrowRight,
  ArrowUpRight,
  ArrowDownRight,
  AudioLines,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  OUTLETS,
  totalToday,
  totalTarget,
  totalSameDayLastWeek,
  outletsByStatus,
  type Outlet,
} from "@/app/_data/outlets";
import { INVESTIGATIONS, type Confidence } from "@/app/_data/investigations";
import { useChatPanel } from "../_components/chat-panel-context";

// ─── Page ────────────────────────────────────────────────

export default function TodayPage() {
  const { openChat } = useChatPanel();
  const askChat = (q: string) => openChat(q);

  return (
    <div className="@container mx-auto w-full max-w-[1280px] px-8 pt-6 pb-16">
      <GreetingHeader />

      {/* Section 1: chain stats — 3-cell strip (today's revenue, vs last week, status counts) */}
      <ChainStatsStrip />

      {/* Sections 2, 3, 4: hero (left) + secondary signals + top movers (right rail).
         Right rail is balanced dynamically — when "Also worth knowing" has fewer signals,
         "Worth a glance" expands its row cap to fill the same vertical space as the hero. */}
      <div className="mt-6 grid grid-cols-1 gap-5 @4xl:grid-cols-[1.55fr_1fr] @4xl:items-stretch">
        <div>
          <ColumnLabel label="One thing worth your attention" tone="critical" />
          <HeroSignal config={CRITICAL_SIGNAL} onAsk={askChat} />
        </div>
        <div className="flex flex-col gap-5">
          <div>
            <ColumnLabel label="Also worth knowing" tone="neutral" />
            <SecondarySignalsCard signals={ALSO_SIGNALS} onAsk={askChat} />
          </div>
          <div className="flex flex-1 flex-col">
            <ColumnLabel
              label="Worth a glance"
              tone="neutral"
              action={
                <button
                  type="button"
                  onClick={() => askChat(`Compare all ${OUTLETS.length} outlets`)}
                  className="group flex items-center gap-1 text-[11px] font-medium text-accent transition-colors hover:text-accent-hover"
                >
                  <span>Compare all {OUTLETS.length}</span>
                  <ArrowRight
                    className="h-3 w-3 transition-transform group-hover:translate-x-0.5"
                    strokeWidth={2.5}
                  />
                </button>
              }
            />
            <NotableMovers
              onAsk={askChat}
              moversCap={dynamicMoversCap(ALSO_SIGNALS.length)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// Right-rail balancing — more signals up top means fewer mover rows, and vice versa.
// The rail is intentionally kept slightly shorter than the hero in every state, so the
// hero column always "frames" the rail rather than the rail spilling past the hero.
function dynamicMoversCap(signalCount: number): number {
  if (signalCount === 0) return 6;
  if (signalCount === 1) return 5;
  if (signalCount === 2) return 4;
  return 3;
}

// ─── Column label ────────────────────────────────────────
// A tight header for use above a single column section. No long horizontal rule because
// in the 2-col layout the rule would look messy across narrow columns.

function ColumnLabel({
  label,
  tone,
  action,
}: {
  label: string;
  tone: "critical" | "neutral";
  action?: React.ReactNode;
}) {
  const dot = tone === "critical" ? "bg-negative" : "bg-ink-subtle/60";
  return (
    <div className="mb-3 flex items-center gap-2">
      <span
        className={`inline-block h-1.5 w-1.5 rounded-full ${dot} ${
          tone === "critical" ? "pulse-dot" : ""
        }`}
      />
      <span className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-ink-subtle">
        {label}
      </span>
      {action && <span className="ml-auto">{action}</span>}
    </div>
  );
}

// ─── Greeting header ─────────────────────────────────────

function GreetingHeader() {
  return (
    <div className="flex items-center justify-between gap-6 flex-wrap">
      <div className="min-w-0">
        <h1 className="text-[24px] font-semibold tracking-[-0.02em] leading-[1.15] text-ink">
          Today
        </h1>
        <p className="mt-1.5 text-[13px] text-ink-muted">
          Monday, 21 May · across 12 outlets · synced 8:42 am
        </p>
      </div>
      <BriefPlayer />
    </div>
  );
}

// ─── Chain stats strip (section 1) ────────────────────────
// 3-cell stats row. Just numbers — clean, no signal mixing. Each cell tells one thing.

function ChainStatsStrip() {
  const vsLastWeek =
    ((totalToday - totalSameDayLastWeek) / totalSameDayLastWeek) * 100;
  const positiveDelta = vsLastWeek >= 0;
  const critical = outletsByStatus("critical").length;
  const watch = outletsByStatus("watch").length;
  const healthy = outletsByStatus("healthy").length;

  return (
    <div className="mt-5 overflow-hidden rounded-2xl border border-line bg-surface card-shadow">
      <div className="grid grid-cols-1 divide-y divide-line/70 @md:grid-cols-3 @md:divide-y-0 @md:divide-x">
        <div className="px-6 py-4">
          <div className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
            Your chain today
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="tabular text-[24px] font-semibold leading-none tracking-[-0.02em] text-ink">
              {formatRupees(totalToday)}
            </span>
            <span className="tabular text-[11px] text-ink-muted">
              of {formatRupees(totalTarget)} target
            </span>
          </div>
        </div>

        <div className="px-6 py-4">
          <div className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
            vs last Monday
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span
              className={`tabular text-[24px] font-semibold leading-none tracking-[-0.02em] ${
                positiveDelta ? "text-positive" : "text-negative"
              }`}
            >
              {positiveDelta ? "+" : ""}
              {vsLastWeek.toFixed(1)}%
            </span>
            <span className="text-[11px] text-ink-muted">
              ₹{((totalToday - totalSameDayLastWeek) / 1000).toFixed(0)}K {positiveDelta ? "ahead" : "behind"}
            </span>
          </div>
        </div>

        <div className="px-6 py-4">
          <div className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
            Across 12 outlets
          </div>
          <div className="mt-2 flex items-center gap-4">
            <StatPip count={critical} tone="critical" label="needs you" />
            <StatPip count={watch} tone="watch" label="watch" />
            <StatPip count={healthy} tone="healthy" label="healthy" />
          </div>
        </div>
      </div>
    </div>
  );
}

function StatPip({
  count,
  tone,
  label,
}: {
  count: number;
  tone: "critical" | "watch" | "healthy";
  label: string;
}) {
  const dim = count === 0;
  const dot =
    tone === "critical"
      ? "bg-negative"
      : tone === "watch"
      ? "bg-warning"
      : "bg-positive";
  const text =
    tone === "critical"
      ? "text-negative"
      : tone === "watch"
      ? "text-warning"
      : "text-positive";
  return (
    <div className={`flex items-center gap-1.5 ${dim ? "opacity-40" : ""}`}>
      <span className={`inline-block h-1.5 w-1.5 rounded-full ${dot}`} />
      <span className={`tabular text-[18px] font-semibold leading-none ${text}`}>
        {count}
      </span>
      <span className="text-[11px] text-ink-muted">{label}</span>
    </div>
  );
}

// ─── Secondary signals (right rail) ───────────────────────
// Scalable list. Same pattern as NotableMovers below:
//   - empty: quiet single-row "all clear" message
//   - 1-MAX: list each as a row
//   - MAX+: top MAX + "+N more" footer that hands off to chat
// The chain can have any number of secondary signals; the visual height stays bounded.

const MAX_ALSO_SIGNALS = 3;

function SecondarySignalsCard({
  signals,
  onAsk,
}: {
  signals: SecondarySignal[];
  onAsk: (q: string) => void;
}) {
  // Empty state — calm reassurance, single quiet row inside the same card shell so the
  // page layout doesn't shift between days with and without signals.
  if (signals.length === 0) {
    return (
      <div className="rounded-2xl border border-line bg-surface card-shadow px-4 py-3 text-[13px] text-ink-muted">
        <span className="inline-flex items-center gap-2">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-positive" />
          <span>Nothing else needs your attention this morning.</span>
        </span>
      </div>
    );
  }

  // Sort: watch signals first (more urgent), then positive. Within group, original order.
  const sorted = [...signals].sort((a, b) => {
    const order = { watch: 0, positive: 1 } as const;
    return order[a.tone] - order[b.tone];
  });

  const visible = sorted.slice(0, MAX_ALSO_SIGNALS);
  const overflow = sorted.length - visible.length;

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface card-shadow">
      {visible.map((signal, i) => (
        <SecondarySignalRow
          key={signal.title}
          signal={signal}
          onAsk={onAsk}
          isFirst={i === 0}
        />
      ))}

      {overflow > 0 && (
        <button
          type="button"
          onClick={() => onAsk("Show me everything else worth knowing today")}
          className="group flex w-full items-center justify-between gap-2 border-t border-line/60 px-4 py-2.5 text-left transition-colors hover:bg-accent-softer/30"
        >
          <span className="flex items-center gap-2 text-[11px] text-ink-muted">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-ink-subtle/60" />
            <span>
              <span className="tabular font-semibold text-ink">+{overflow}</span>{" "}
              more {overflow === 1 ? "signal" : "signals"}
            </span>
          </span>
          <ArrowRight
            className="h-3 w-3 shrink-0 text-ink-subtle transition-all group-hover:translate-x-0.5 group-hover:text-accent"
            strokeWidth={2.5}
          />
        </button>
      )}
    </div>
  );
}

function SecondarySignalRow({
  signal,
  onAsk,
  isFirst,
}: {
  signal: SecondarySignal;
  onAsk: (q: string) => void;
  isFirst: boolean;
}) {
  const dot = signal.tone === "watch" ? "bg-warning" : "bg-positive";
  const text = signal.tone === "watch" ? "text-warning" : "text-positive";

  return (
    <button
      type="button"
      onClick={() => onAsk(signal.query)}
      className={`group flex w-full items-center gap-2.5 px-4 py-2.5 text-left transition-colors hover:bg-accent-softer/30 ${
        !isFirst ? "border-t border-line/60" : ""
      }`}
    >
      <span className={`inline-block h-1.5 w-1.5 shrink-0 rounded-full ${dot}`} />
      <div className="min-w-0 flex-1">
        <div className="truncate text-[13px] font-semibold leading-tight text-ink">
          {signal.title}
        </div>
        <div className="mt-0.5 truncate text-[10.5px] text-ink-muted leading-tight">
          {signal.detail}
        </div>
      </div>
      <span className={`tabular shrink-0 text-[11px] font-semibold ${text}`}>
        {signal.metric}
      </span>
      <ArrowUpRight
        className="h-3 w-3 shrink-0 text-ink-subtle transition-all group-hover:text-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        strokeWidth={2.25}
      />
    </button>
  );
}

// ─── Hero signal — the one thing ─────────────────────────
// Replaces the old 3-section card. Single block, one focal number, one cause paragraph,
// two actions. Confidence/sources collapse into a subtle "See why" footer.

type SignalConfig = {
  outletName: string;
  occasion: string;
  metric: string;
  metricLabel: string;
  loss: string;
  lossLabel: string;
  cause: string;
  factors: string[];
  primaryAction: { label: string; query: string };
  secondaryAction: { label: string; query: string };
  confidence: Confidence;
  confidenceScore: number;
  sourcesShort: string;
  checks: string[];
  explanation: string;
  feedbackSuggestions: string[];
};

const CRITICAL_SIGNAL: SignalConfig = {
  outletName: "Ahmedabad Satellite",
  occasion: "Saturday weekend",
  metric: "−18%",
  metricLabel: "weekend sales",
  loss: "−₹1.8L",
  lossLabel: "estimated revenue lost",
  cause:
    "Saturday dinner broke down. Two kitchen staff didn't show, delivery hit 56 min, and refunds spiked from 3% to 11%.",
  factors: ["Staffing", "Delivery", "Refunds"],
  primaryAction: {
    label: "Investigate with RoamIQ",
    query: "Why did Ahmedabad Satellite drop 18% this weekend?",
  },
  secondaryAction: {
    label: "Draft brief for Priya",
    query: "Brief Priya about Ahmedabad Satellite this weekend",
  },
  confidence: "high",
  confidenceScore: 92,
  sourcesShort: "POS · Swiggy · Roster",
  checks: INVESTIGATIONS.ahmedabad.confidenceChecks,
  explanation:
    "I compared this Saturday at Ahmedabad Satellite against the trailing 4-week baseline. The Saturday-only drop (−27% vs the last 5 Saturdays) sits 3.4 standard deviations below baseline. I then cross-referenced your roster (two no-shows during the 7–9 PM peak) and the 17 weekend reviews (9 cited late delivery, 6 cited cold food).",
  feedbackSuggestions: [
    "I'm already on this — Priya was briefed yesterday",
    "Not the most urgent thing this morning",
    "Wrong angle — care more about repeat customers than refunds",
  ],
};

function HeroSignal({
  config,
  onAsk,
}: {
  config: SignalConfig;
  onAsk: (q: string) => void;
}) {
  const [whyOpen, setWhyOpen] = useState(false);
  const feedback = useAIFeedback(`hero-signal:${config.outletName}`);
  const ct = CONFIDENCE_TOKENS[config.confidence];

  return (
    <div className="relative overflow-hidden rounded-3xl border border-line bg-surface card-shadow-lg">
      {/* Subtle critical wash in the top-right corner */}
      <div className="pointer-events-none absolute -top-24 -right-20 h-64 w-64 rounded-full bg-negative/10 blur-3xl" />

      <div className="relative px-8 pt-7 pb-7">
        {/* Top row: outlet + occasion */}
        <div className="flex items-baseline gap-3 flex-wrap">
          <h2 className="text-[18px] font-semibold tracking-[-0.015em] text-ink leading-none">
            {config.outletName}
          </h2>
          <span className="text-[13px] text-ink-muted">{config.occasion}</span>
          <div className="ml-auto flex items-center gap-1.5">
            <span className="pulse-dot inline-block h-1.5 w-1.5 rounded-full bg-negative" />
            <span className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-negative">
              Critical
            </span>
          </div>
        </div>

        {/* Two big numbers — the only stat block on the page */}
        <div className="mt-7 grid grid-cols-2 gap-8 max-w-[480px]">
          <div>
            <div className="tabular text-[28px] font-semibold leading-none tracking-[-0.025em] text-negative">
              {config.metric}
            </div>
            <div className="mt-2 text-[11px] text-ink-muted">
              {config.metricLabel}
            </div>
          </div>
          <div>
            <div className="tabular text-[28px] font-semibold leading-none tracking-[-0.025em] text-ink">
              {config.loss}
            </div>
            <div className="mt-2 text-[11px] text-ink-muted">
              {config.lossLabel}
            </div>
          </div>
        </div>

        {/* The single cause sentence */}
        <p className="mt-7 text-[13px] leading-[1.55] text-ink max-w-[600px]">
          {config.cause}
        </p>

        {/* Factor chips — tiny, low-key */}
        <div className="mt-4 flex items-center gap-1.5 flex-wrap">
          {config.factors.map((f) => (
            <span
              key={f}
              className="rounded-md border border-line bg-canvas px-2 py-0.5 text-[11px] font-medium text-ink-muted"
            >
              {f}
            </span>
          ))}
        </div>

        {/* Primary + secondary actions */}
        <div className="mt-6 flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => onAsk(config.primaryAction.query)}
            className="group flex items-center gap-1.5 rounded-full bg-ink px-4 py-2.5 text-[13px] font-semibold text-white transition-all hover:bg-ink/90"
          >
            <Sparkles className="h-3.5 w-3.5" strokeWidth={2.25} />
            <span>{config.primaryAction.label}</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
              strokeWidth={2.25}
            />
          </button>
          <button
            type="button"
            onClick={() => onAsk(config.secondaryAction.query)}
            className="group flex items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-2.5 text-[13px] font-medium text-ink transition-colors hover:border-accent/40 hover:bg-accent-softer hover:text-accent-ink"
          >
            <Mail className="h-3.5 w-3.5" strokeWidth={2.25} />
            <span>{config.secondaryAction.label}</span>
          </button>
        </div>

        {/* Trust footer — quiet, expandable */}
        <div className="mt-7 pt-5 border-t border-line/70">
          <div className="flex items-center gap-2 text-[11px] flex-wrap">
            <span className={`inline-block h-1.5 w-1.5 rounded-full ${ct.dot}`} />
            <span className="text-ink-muted">Confidence</span>
            <span className={`tabular font-semibold ${ct.score}`}>
              {config.confidenceScore}%
            </span>
            <span className="text-ink-subtle">·</span>
            <span className="text-ink-subtle">{config.sourcesShort}</span>
            <button
              type="button"
              onClick={() => setWhyOpen((s) => !s)}
              className="ml-auto flex items-center gap-0.5 font-medium text-accent transition-colors hover:text-accent-hover"
              aria-expanded={whyOpen}
            >
              <span>{whyOpen ? "Hide why" : "See why"}</span>
              <ChevronDown
                className={`h-3 w-3 transition-transform ${whyOpen ? "rotate-180" : ""}`}
                strokeWidth={2.25}
              />
            </button>
          </div>

          {whyOpen && (
            <div className="mt-3 border-l-2 border-accent/40 pl-4 shimmer-in">
              <ul className="space-y-1.5">
                {config.checks.map((c) => (
                  <li
                    key={c}
                    className="flex items-start gap-2 text-[13px] text-ink-muted leading-relaxed"
                  >
                    <Check className="mt-1 h-3 w-3 shrink-0 text-positive" strokeWidth={2.75} />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-2.5 text-[13px] leading-relaxed text-ink-muted max-w-[640px]">
                {config.explanation}
              </p>
            </div>
          )}

          {/* Feedback — even more low-key, only opens if user wants to give it */}
          <div className="mt-3 text-[11px] text-ink-subtle">
            <AIFeedbackRow prompt="Was this useful?" api={feedback} />
          </div>
          <AIFeedbackPanel
            suggestions={config.feedbackSuggestions}
            api={feedback}
          />
        </div>
      </div>
    </div>
  );
}

// ─── Secondary signals ────────────────────────────────────
// Watch + positive as compact horizontal rows, not cards. Each row is a one-liner with affordance.

type SecondarySignal = {
  tone: "watch" | "positive";
  title: string;
  detail: string;
  metric: string;
  query: string;
};

// The list of "also worth knowing" signals. The component handles 0, 1, N, or many.
// Add or remove entries here — the section's empty state and overflow logic adapt.
const ALSO_SIGNALS: SecondarySignal[] = [
  {
    tone: "watch",
    title: "Refunds rising",
    detail: "Vadodara + Pune Kothrud · 6 of 11 refunds cite cold food",
    metric: "+0.4% · ₹40K",
    query: "Why are refund complaints rising at Vadodara and Pune Kothrud?",
  },
  {
    tone: "positive",
    title: "Paneer wrap is selling",
    detail: "8 outlets up · Swiggy featured it Mon–Wed · 38% repeat rate",
    metric: "+22% · +₹2.4L",
    query: "Why is the paneer wrap selling so well this week?",
  },
];


// ─── Outlet pulse grid ────────────────────────────────────
// All 12 outlets in a tight grid, sorted by status. Each card: name + Δ + manager initials.
// Replaces the old "Top movers" grid with a complete-picture view.

// Outlets already covered by the hero + secondary signals above.
// We exclude them here so this section adds new information, not duplication.
const COVERED_BY_SIGNALS = new Set([
  "ahmedabad-satellite", // hero
  "vadodara-alkapuri",   // watch
  "pune-kothrud",        // watch
]);

// Movement threshold: anything within ±MOVEMENT_THRESHOLD% counts as "steady" and is aggregated.
const MOVEMENT_THRESHOLD = 2;

// Default cap on rows shown. The page can pass an override via the moversCap prop —
// useful for keeping the right rail balanced with the hero column height.
const DEFAULT_MOVERS_CAP = 6;

function NotableMovers({
  onAsk,
  moversCap = DEFAULT_MOVERS_CAP,
}: {
  onAsk: (q: string) => void;
  moversCap?: number;
}) {
  const { movers, steadyCount, totalCount } = useMemo(() => {
    const all = OUTLETS.map((o) => ({
      outlet: o,
      delta:
        ((o.todaySales - o.sameDayLastWeekSales) / o.sameDayLastWeekSales) *
        100,
    }));

    const remaining = all.filter((x) => !COVERED_BY_SIGNALS.has(x.outlet.id));

    // Split: notable (|Δ| ≥ threshold OR status != healthy) vs steady (within threshold).
    const notable = remaining.filter(
      (x) => Math.abs(x.delta) >= MOVEMENT_THRESHOLD || x.outlet.status !== "healthy"
    );
    const steady = remaining.filter(
      (x) => Math.abs(x.delta) < MOVEMENT_THRESHOLD && x.outlet.status === "healthy"
    );

    // Rank notables by absolute movement, take top moversCap.
    notable.sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
    const overflow = Math.max(0, notable.length - moversCap);

    return {
      movers: notable.slice(0, moversCap),
      steadyCount: steady.length + overflow,
      totalCount: OUTLETS.length,
    };
  }, [moversCap]);

  // If literally nothing moved, just show a calm summary.
  if (movers.length === 0) {
    return (
      <div className="rounded-2xl border border-line bg-surface card-shadow px-6 py-5 text-[13px] text-ink-muted">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <span>
            All {totalCount - COVERED_BY_SIGNALS.size} other outlets are steady this Monday — within ±{MOVEMENT_THRESHOLD}% of last week.
          </span>
          <button
            type="button"
            onClick={() => onAsk(`Compare all ${totalCount} outlets`)}
            className="group flex items-center gap-1 text-[13px] font-medium text-accent transition-colors hover:text-accent-hover"
          >
            <span>Compare all {totalCount}</span>
            <ArrowRight
              className="h-3 w-3 transition-transform group-hover:translate-x-0.5"
              strokeWidth={2.5}
            />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-line bg-surface card-shadow overflow-hidden">
      <div>
        {movers.map(({ outlet, delta }, i) => (
          <OutletRow
            key={outlet.id}
            outlet={outlet}
            delta={delta}
            isFirst={i === 0}
            onClick={() => onAsk(`Tell me about ${outlet.name} right now`)}
          />
        ))}
      </div>

      {steadyCount > 0 && (
        <button
          type="button"
          onClick={() =>
            onAsk(
              `Show me the ${steadyCount} steady outlets within ±${MOVEMENT_THRESHOLD}% this Monday`
            )
          }
          className="group flex w-full items-center justify-between gap-2 border-t border-line/70 px-4 py-2 text-left transition-colors hover:bg-accent-softer/30"
        >
          <span className="flex items-center gap-2 text-[11px] text-ink-muted">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-positive" />
            <span>
              <span className="tabular font-semibold text-ink">{steadyCount}</span>{" "}
              {steadyCount === 1 ? "other steady" : "others steady"} · within ±{MOVEMENT_THRESHOLD}%
            </span>
          </span>
          <ArrowRight
            className="h-3 w-3 shrink-0 text-ink-subtle transition-all group-hover:translate-x-0.5 group-hover:text-accent"
            strokeWidth={2.5}
          />
        </button>
      )}
    </div>
  );
}

function OutletRow({
  outlet,
  delta,
  isFirst,
  onClick,
}: {
  outlet: Outlet;
  delta: number;
  isFirst: boolean;
  onClick: () => void;
}) {
  const positive = delta >= 0;
  const deltaCls = positive
    ? "text-positive"
    : outlet.status === "critical"
    ? "text-negative"
    : "text-warning";

  const dotCls =
    outlet.status === "critical"
      ? "bg-negative"
      : outlet.status === "watch"
      ? "bg-warning"
      : "bg-positive";

  const Arrow = positive ? ArrowUpRight : ArrowDownRight;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group flex w-full items-center gap-2.5 px-4 py-2.5 text-left transition-colors hover:bg-accent-softer/30 ${
        !isFirst ? "border-t border-line/60" : ""
      }`}
    >
      <span className={`inline-block h-1.5 w-1.5 shrink-0 rounded-full ${dotCls}`} />
      <div className="min-w-0 flex-1">
        <div className="truncate text-[13px] font-semibold text-ink leading-tight">
          {outlet.name}
        </div>
        <div className="mt-0.5 truncate text-[10.5px] text-ink-subtle leading-tight">
          {outlet.manager}
        </div>
      </div>
      <div className={`flex shrink-0 items-center gap-0.5 ${deltaCls}`}>
        <Arrow className="h-3 w-3" strokeWidth={2.5} />
        <span className="tabular text-[11px] font-semibold">
          {positive ? "+" : ""}
          {delta.toFixed(0)}%
        </span>
      </div>
    </button>
  );
}

// ─── Brief player (preserved from previous design, minor tweaks) ────

type PlayState = "idle" | "playing" | "paused" | "done";

const BRIEF_PHRASES = [
  "Quick read across all 12 outlets… Monday looks calm overall.",
  "Ahmedabad Satellite needs attention — Saturday revenue dropped 18%.",
  "Vadodara and Pune Kothrud showing refund creep this week.",
  "Good news: paneer wrap is up 22% across 8 outlets.",
];

const PLAYBACK_MS = 8000;

function BriefPlayer() {
  const [state, setState] = useState<PlayState>("idle");
  const [progress, setProgress] = useState(0);
  const [thumb, setThumb] = useState<"up" | "down" | null>(null);
  const feedback = useAIFeedback("brief-player");
  const tickerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (state !== "playing") {
      if (tickerRef.current) {
        clearInterval(tickerRef.current);
        tickerRef.current = null;
      }
      return;
    }
    const tickMs = 80;
    const step = (100 * tickMs) / PLAYBACK_MS;
    tickerRef.current = setInterval(() => {
      setProgress((p) => {
        const next = p + step;
        if (next >= 100) {
          if (tickerRef.current) clearInterval(tickerRef.current);
          tickerRef.current = null;
          setState("done");
          return 100;
        }
        return next;
      });
    }, tickMs);
    return () => {
      if (tickerRef.current) clearInterval(tickerRef.current);
      tickerRef.current = null;
    };
  }, [state]);

  const phrase = BRIEF_PHRASES[Math.min(Math.floor(progress / 25), 3)];

  // Shared shell — fixed width + min-height so the page layout never shifts between states.
  const shellBase =
    "w-[340px] h-[68px] rounded-2xl border px-3 py-2.5 card-shadow flex items-center gap-2.5 transition-colors";

  // ── Idle ───────────────────────────────────────────────
  if (state === "idle") {
    return (
      <button
        type="button"
        onClick={() => setState("playing")}
        className={`group ${shellBase} border-line bg-surface text-left hover:border-accent/40 hover:bg-accent-softer/40`}
      >
        <span className="ai-gradient grid h-10 w-10 shrink-0 place-items-center rounded-full text-white">
          <AudioLines className="h-4 w-4" strokeWidth={2.5} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-[13px] font-semibold leading-tight text-ink">
            Listen to morning brief
          </div>
          <div className="mt-0.5 text-[11px] leading-tight text-ink-subtle">
            45-sec voice summary across all outlets
          </div>
        </div>
      </button>
    );
  }

  // ── Playing / Paused ───────────────────────────────────
  if (state === "playing" || state === "paused") {
    return (
      <div className={`${shellBase} border-accent/30 bg-accent-softer`}>
        <button
          type="button"
          onClick={() => setState((s) => (s === "playing" ? "paused" : "playing"))}
          className="ai-gradient grid h-10 w-10 shrink-0 place-items-center rounded-full text-white"
          aria-label={state === "playing" ? "Pause" : "Resume"}
        >
          {state === "playing" ? (
            <Pause className="h-4 w-4" strokeWidth={2.5} />
          ) : (
            <Play className="h-4 w-4 translate-x-[1px]" strokeWidth={2.5} />
          )}
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="pulse-dot inline-block h-1.5 w-1.5 rounded-full bg-accent" />
            <span className="text-[11px] font-semibold text-accent-ink">
              {state === "playing" ? "Reading aloud" : "Paused"}
            </span>
            <span className="ml-auto tabular text-[10.5px] text-ink-subtle">
              {Math.ceil((PLAYBACK_MS / 1000) * (1 - progress / 100))}s
            </span>
          </div>
          <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-line">
            <div
              className="h-full ai-gradient transition-[width] duration-100"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-1 truncate text-[11px] italic text-ink-muted leading-tight">
            &ldquo;{phrase}&rdquo;
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setState("idle");
            setProgress(0);
            feedback.reset();
          }}
          className="shrink-0 self-start text-[10.5px] font-medium text-ink-subtle transition-colors hover:text-ink"
          aria-label="Stop"
        >
          Stop
        </button>
      </div>
    );
  }

  // ── Done ───────────────────────────────────────────────
  // Compact one-row layout: ✓ Brief done · 👍 / 👎 · Replay. No expanding panels.
  return (
    <div className={`${shellBase} border-line bg-surface shimmer-in`}>
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-positive-soft text-positive">
        <Check className="h-4 w-4" strokeWidth={2.5} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-[13px] font-semibold leading-tight text-ink">
          Brief done
        </div>
        <div className="mt-1 flex items-center gap-1.5">
          <BriefThumb
            value="up"
            active={thumb === "up"}
            onClick={() => {
              setThumb("up");
              persistFeedback({ source: "brief-player", thumbs: "yes", ts: Date.now() });
            }}
          />
          <BriefThumb
            value="down"
            active={thumb === "down"}
            onClick={() => {
              setThumb("down");
              persistFeedback({ source: "brief-player", thumbs: "no", ts: Date.now() });
            }}
          />
          {thumb && (
            <span className="text-[10.5px] text-ink-subtle shimmer-in">
              {thumb === "up" ? "Saved — thanks." : "Saved — I'll tune it."}
            </span>
          )}
        </div>
      </div>
      <button
        type="button"
        onClick={() => {
          setState("idle");
          setProgress(0);
          setThumb(null);
          feedback.reset();
        }}
        className="group flex shrink-0 items-center gap-1 self-start text-[10.5px] font-medium text-ink-subtle transition-colors hover:text-ink"
      >
        <RotateCcw className="h-3 w-3 transition-transform group-hover:-rotate-45" strokeWidth={2.25} />
        <span>Replay</span>
      </button>
    </div>
  );
}

function BriefThumb({
  value,
  active,
  onClick,
}: {
  value: "up" | "down";
  active: boolean;
  onClick: () => void;
}) {
  const Icon = value === "up" ? ThumbsUp : ThumbsDown;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={value === "up" ? "Useful" : "Needs review"}
      className={`grid h-5 w-5 place-items-center rounded transition-colors ${
        active
          ? value === "up"
            ? "bg-positive-soft text-positive"
            : "bg-warning-soft text-warning"
          : "text-ink-subtle hover:bg-surface-muted hover:text-ink"
      }`}
    >
      <Icon className="h-3 w-3" strokeWidth={2.5} />
    </button>
  );
}

// ─── AI feedback (reused) ────────────────────────────────

type AIFeedbackData = {
  source: string;
  thumbs: "yes" | "no";
  note?: string;
  ts: number;
};

function persistFeedback(data: AIFeedbackData) {
  if (typeof window === "undefined") return;
  try {
    const key = "roamiq-ai-feedback";
    const existing = JSON.parse(localStorage.getItem(key) || "[]");
    existing.push(data);
    localStorage.setItem(key, JSON.stringify(existing));
  } catch {
    // best-effort
  }
}

function useAIFeedback(source: string) {
  const [thumbs, setThumbs] = useState<"none" | "yes" | "no">("none");
  const [submitted, setSubmitted] = useState(false);
  const [note, setNote] = useState("");

  const reset = () => {
    setThumbs("none");
    setSubmitted(false);
    setNote("");
  };

  const saveYes = () => {
    setThumbs("yes");
    setSubmitted(true);
    persistFeedback({ source, thumbs: "yes", ts: Date.now() });
  };

  const openNo = () => setThumbs("no");

  const saveNote = () => {
    const trimmed = note.trim();
    if (!trimmed) return;
    setSubmitted(true);
    persistFeedback({ source, thumbs: "no", note: trimmed, ts: Date.now() });
  };

  return {
    thumbs,
    submitted,
    note,
    setNote,
    reset,
    saveYes,
    openNo,
    saveNote,
  };
}

function AIFeedbackRow({
  prompt,
  api,
}: {
  prompt: string;
  api: ReturnType<typeof useAIFeedback>;
}) {
  const { thumbs, submitted, saveYes, openNo, reset } = api;

  if (thumbs === "none") {
    return (
      <div className="flex items-center gap-1.5 flex-wrap">
        <span>{prompt}</span>
        <button
          type="button"
          onClick={saveYes}
          className="ml-1 flex items-center gap-1 rounded-full border border-line bg-surface px-2 py-0.5 text-[11px] font-medium text-ink-muted transition-all hover:border-accent/40 hover:bg-accent-softer hover:text-accent-ink"
        >
          <ThumbsUp className="h-3 w-3" strokeWidth={2.5} />
          <span>Useful</span>
        </button>
        <button
          type="button"
          onClick={openNo}
          className="flex items-center gap-1 rounded-full border border-line bg-surface px-2 py-0.5 text-[11px] font-medium text-ink-muted transition-all hover:border-accent/40 hover:bg-accent-softer hover:text-accent-ink"
        >
          <ThumbsDown className="h-3 w-3" strokeWidth={2.5} />
          <span>Needs review</span>
        </button>
      </div>
    );
  }

  const message =
    thumbs === "yes"
      ? "Saved — thanks."
      : submitted
      ? "Saved your note — thanks."
      : "Got it — help me tune it below.";

  const showUndo = thumbs === "no" && !submitted;

  return (
    <div className="flex items-center gap-1.5 shimmer-in">
      <Check className="h-3 w-3 text-ink-muted" strokeWidth={2.5} />
      <span>{message}</span>
      {showUndo && (
        <button
          type="button"
          onClick={reset}
          className="ml-1 underline-offset-2 text-ink-subtle transition-colors hover:text-ink hover:underline"
        >
          Undo
        </button>
      )}
    </div>
  );
}

function AIFeedbackPanel({
  suggestions,
  placeholder = "Add your own note (this trains your RoamIQ)",
  api,
}: {
  suggestions: string[];
  placeholder?: string;
  api: ReturnType<typeof useAIFeedback>;
}) {
  const { thumbs, submitted, note, setNote, saveNote } = api;

  if (thumbs !== "no" || submitted) return null;

  return (
    <div className="mt-2 rounded-lg border border-line bg-canvas p-3 shimmer-in">
      <div className="text-[11px] font-medium text-ink mb-2">
        What can I improve? I&rsquo;ll use this next time.
      </div>

      <div className="flex items-center gap-1.5 flex-wrap">
        {suggestions.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setNote(s)}
            className="rounded-full border border-line bg-surface px-2.5 py-1 text-[11px] font-medium text-ink-muted transition-all hover:border-accent/40 hover:bg-accent-softer hover:text-accent-ink"
          >
            {s}
          </button>
        ))}
      </div>

      <div className="mt-2.5 border-t border-line/60 pt-2.5">
        <div className="text-[11px] text-ink-subtle mb-1.5">
          Or write your own — pick a chip above to start.
        </div>
        <div className="flex items-end gap-2">
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                saveNote();
              }
            }}
            placeholder={placeholder}
            rows={2}
            className="flex-1 rounded-md border border-line bg-surface px-2.5 py-2 text-[11px] text-ink placeholder:text-ink-subtle resize-none focus:outline-none focus:border-accent/40 focus:shadow-[0_0_0_3px_rgba(59,130,246,0.08)]"
          />
          <button
            type="button"
            onClick={saveNote}
            disabled={!note.trim()}
            className="shrink-0 flex items-center gap-1 rounded-md bg-accent px-3 py-2 text-[11px] font-semibold text-white shadow-sm transition-all hover:bg-accent-hover disabled:bg-surface-muted disabled:text-ink-subtle disabled:cursor-not-allowed disabled:shadow-none"
          >
            <span>Save</span>
            <Check className="h-3 w-3" strokeWidth={2.5} />
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Confidence tokens ────────────────────────────────────

const CONFIDENCE_TOKENS: Record<
  Confidence,
  { label: string; dot: string; text: string; score: string }
> = {
  high: {
    label: "High confidence",
    dot: "bg-positive",
    text: "text-ink",
    score: "text-positive",
  },
  medium: {
    label: "Some uncertainty",
    dot: "bg-warning",
    text: "text-ink",
    score: "text-warning",
  },
  low: {
    label: "Limited data",
    dot: "bg-ink-subtle",
    text: "text-ink-muted",
    score: "text-ink-muted",
  },
};

// ─── Utilities ────────────────────────────────────────────

function formatRupees(amount: number): string {
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(0)}K`;
  return `₹${amount}`;
}

