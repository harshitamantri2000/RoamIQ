"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  Play,
  Pause,
  Mail,
  Check,
  MessageCircle,
  ExternalLink,
  Megaphone,
  RotateCcw,
  ThumbsUp,
  ThumbsDown,
  Sparkles,
} from "lucide-react";
import { ReactNode, useEffect, useMemo, useRef, useState } from "react";
import {
  OUTLETS,
  totalToday,
  totalYesterday,
  totalSameDayLastWeek,
  outletsByStatus,
  type Outlet,
} from "@/app/_data/outlets";
import { INVESTIGATIONS, type Confidence } from "@/app/_data/investigations";

export default function TodayPage() {
  const router = useRouter();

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
        delta:
          ((o.todaySales - o.sameDayLastWeekSales) /
            o.sameDayLastWeekSales) *
          100,
      }))
      .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta))
      .slice(0, 6);
  }, []);

  const askChat = (q: string) =>
    router.push(`/chat?q=${encodeURIComponent(q)}`);

  return (
    <div className="mx-auto w-full max-w-[1080px] px-10 py-8">
      <GreetingRow onAsk={askChat} />

      <section className="mt-7">
        <HeroSignalCard config={CRITICAL_SIGNAL} onAsk={askChat} />
      </section>

      <section className="mt-4">
        <div className="grid grid-cols-2 gap-3">
          <CompactSignalCard config={WATCH_SIGNAL} onAsk={askChat} />
          <CompactSignalCard config={POSITIVE_SIGNAL} onAsk={askChat} />
        </div>
      </section>

      <section className="mt-7">
        <NumbersStrip vsLastWeek={vsLastWeek} vsYesterday={vsYesterday} />
      </section>

      <section className="mt-7">
        <SuggestionChips onAsk={askChat} />
      </section>

      <section className="mt-7">
        <TopMovers items={topMovers} onAsk={askChat} />
      </section>

      <div className="h-16" />
    </div>
  );
}

// ─── Greeting row ────────────────────────────────────────

function GreetingRow({ onAsk }: { onAsk: (q: string) => void }) {
  const critical = outletsByStatus("critical").length;
  const watch = outletsByStatus("watch").length;
  const healthy = outletsByStatus("healthy").length;
  const total = critical + watch + healthy;

  return (
    <div className="flex items-start justify-between gap-8 flex-wrap">
      <div className="max-w-xl">
        <h1 className="text-[40px] font-semibold tracking-[-0.025em] leading-[1.02] text-ink">
          Good morning, Harshita
        </h1>
        <div className="mt-5 flex items-center gap-2.5 flex-wrap text-[13px] text-ink-muted">
          <span>
            <span className="font-semibold text-ink">{total} outlets</span> in Gujarat &amp; Maharashtra
          </span>
          <span className="text-ink-subtle">·</span>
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

      <BriefPlayer onAsk={onAsk} />
    </div>
  );
}

// ─── Brief Player ────────────────────────────────────────

type PlayState = "idle" | "playing" | "paused" | "done";

const BRIEF_PHRASES = [
  "Quick read across all 12 outlets… Monday looks calm overall.",
  "Ahmedabad Satellite needs attention — Saturday revenue dropped 18%.",
  "Vadodara and Pune Kothrud showing refund creep this week.",
  "Good news: paneer wrap is up 22% across 8 outlets.",
];

const PLAYBACK_MS = 8000; // 8 sec demo (45 sec implied)

function BriefPlayer({ onAsk }: { onAsk: (q: string) => void }) {
  const [state, setState] = useState<PlayState>("idle");
  const [progress, setProgress] = useState(0);
  const [feedback, setFeedback] = useState<"pending" | "yes" | "no">("pending");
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

  if (state === "idle") {
    return (
      <button
        type="button"
        onClick={() => setState("playing")}
        className="group relative flex items-center gap-2.5 rounded-xl border border-line bg-surface px-4 py-2.5 text-[12.5px] font-medium text-ink transition-all hover:border-accent/30 hover:bg-accent-softer hover:text-accent-ink"
      >
        <span className="ai-gradient grid h-8 w-8 place-items-center rounded-md text-white shadow-[0_4px_14px_rgba(59,130,246,0.3)]">
          <Play className="h-3.5 w-3.5 translate-x-[1px]" strokeWidth={2.5} />
        </span>
        <div className="text-left">
          <div className="text-[13px] font-semibold leading-tight">
            Play morning brief
          </div>
          <div className="text-[10.5px] text-ink-subtle leading-tight mt-0.5">
            45-sec voice summary across all outlets
          </div>
        </div>
      </button>
    );
  }

  if (state === "playing" || state === "paused") {
    return (
      <div className="w-[320px] rounded-xl border border-accent/30 bg-accent-softer px-3.5 py-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() =>
              setState((s) => (s === "playing" ? "paused" : "playing"))
            }
            className="ai-gradient grid h-8 w-8 shrink-0 place-items-center rounded-md text-white"
            aria-label={state === "playing" ? "Pause" : "Resume"}
          >
            {state === "playing" ? (
              <Pause className="h-3.5 w-3.5" strokeWidth={2.5} />
            ) : (
              <Play className="h-3.5 w-3.5 translate-x-[1px]" strokeWidth={2.5} />
            )}
          </button>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="pulse-dot inline-block h-1.5 w-1.5 rounded-full bg-accent" />
              <span className="text-[11px] font-semibold text-accent-ink">
                {state === "playing" ? "Reading aloud" : "Paused"}
              </span>
              <span className="ml-auto tabular text-[10.5px] text-ink-subtle">
                {Math.ceil((PLAYBACK_MS / 1000) * (1 - progress / 100))}s left
              </span>
            </div>
            <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-line">
              <div
                className="h-full ai-gradient transition-[width] duration-100"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="mt-2 text-[11.5px] italic text-ink-muted leading-snug min-h-[16px]">
              &ldquo;{phrase}&rdquo;
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setState("idle");
              setProgress(0);
              setFeedback("pending");
            }}
            className="shrink-0 self-start text-[11px] text-ink-subtle transition-colors hover:text-ink"
            aria-label="Stop"
          >
            Stop
          </button>
        </div>
      </div>
    );
  }

  // done
  return (
    <div className="w-[340px] rounded-xl border border-line bg-surface px-3.5 py-3 shimmer-in">
      <div className="flex items-center gap-2">
        <Check className="h-3.5 w-3.5 text-positive" strokeWidth={2.5} />
        <span className="text-[11.5px] font-semibold text-ink">
          Brief done. Did that help?
        </span>
      </div>
      <div className="mt-2.5 flex items-center gap-2">
        <FeedbackChip
          active={feedback === "yes"}
          mode="up"
          onClick={() => setFeedback("yes")}
          label="Yes"
        />
        <FeedbackChip
          active={feedback === "no"}
          mode="down"
          onClick={() => setFeedback("no")}
          label="Not really"
        />
        <button
          type="button"
          onClick={() => onAsk("Tell me more about my morning brief")}
          className="ml-auto flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1 text-[11.5px] font-medium text-ink transition-all hover:border-accent/30 hover:bg-accent-softer hover:text-accent-ink"
        >
          <MessageCircle className="h-3 w-3" strokeWidth={2.25} />
          <span>Ask follow-up</span>
        </button>
      </div>
      {feedback !== "pending" && (
        <div className="mt-2 flex items-center gap-2 text-[11px] text-ink-muted shimmer-in">
          {feedback === "yes" ? (
            <span>Got it — I&rsquo;ll keep this style.</span>
          ) : (
            <span>Got it — I&rsquo;ll trim it next time.</span>
          )}
          <button
            type="button"
            onClick={() => {
              setState("idle");
              setProgress(0);
              setFeedback("pending");
            }}
            className="ml-auto flex items-center gap-1 text-[11px] text-ink-subtle transition-colors hover:text-ink"
          >
            <RotateCcw className="h-3 w-3" strokeWidth={2.25} />
            <span>Replay</span>
          </button>
        </div>
      )}
    </div>
  );
}

function FeedbackChip({
  active,
  mode,
  onClick,
  label,
}: {
  active: boolean;
  mode: "up" | "down";
  onClick: () => void;
  label: string;
}) {
  const Icon = mode === "up" ? ThumbsUp : ThumbsDown;
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11.5px] font-medium transition-all ${
        active
          ? mode === "up"
            ? "border-positive/40 bg-positive-soft text-positive"
            : "border-warning/40 bg-warning-soft text-warning"
          : "border-line bg-surface text-ink-muted hover:border-accent/30 hover:text-ink"
      }`}
    >
      <Icon className="h-3 w-3" strokeWidth={2.5} />
      <span>{label}</span>
    </button>
  );
}

// ─── Hero signal card (critical / watch / positive) ──────

type SignalTone = "critical" | "watch" | "positive";

type SignalAction = {
  label: string;
  query: string;
  icon: typeof Mail;
  iconPosition?: "leading" | "trailing";
};

type HeroSignalConfig = {
  tone: SignalTone;
  kicker: string;
  metric: string;
  metricCaption: ReactNode;
  title: string;
  subtitle: string;
  titleQuery: string;
  summary: ReactNode;
  actions: SignalAction[];
  trust: {
    confidence: Confidence;
    sourcesShort: string;
    syncedAt: string;
    checks: string[];
    sourcesNote: string;
    explanation: string;
  };
  feedbackPrompt: string;
  feedbackSuggestions: string[];
};

const TONE_TOKENS: Record<
  SignalTone,
  { dot: string; text: string; bar: string }
> = {
  critical: { dot: "bg-negative", text: "text-negative", bar: "bg-negative" },
  watch: { dot: "bg-warning", text: "text-warning", bar: "bg-warning" },
  positive: { dot: "bg-positive", text: "text-positive", bar: "bg-positive" },
};

const ahmedabadOutlet = OUTLETS.find((o) => o.id === "ahmedabad-satellite")!;

const CRITICAL_SIGNAL: HeroSignalConfig = {
  tone: "critical",
  kicker: "Needs you first",
  metric: "−18%",
  metricCaption: (
    <>
      weekend sales · lost <span className="tabular">₹1.8L</span>
    </>
  ),
  title: "Weekend sales fell sharply",
  subtitle: `${ahmedabadOutlet.name} · worst weekend in 6 weeks`,
  titleQuery:
    "Tell me more about Ahmedabad Satellite — why did it drop this weekend?",
  summary: (
    <>
      Saturday dinner broke down. Two kitchen staff didn&rsquo;t show, delivery
      hit <span className="font-semibold">56 min</span>, and refunds spiked to{" "}
      <span className="font-semibold">11%</span>.
    </>
  ),
  actions: [
    {
      label: "Draft note for Priya",
      query: "Brief Priya about Ahmedabad Satellite this weekend",
      icon: Mail,
    },
    {
      label: "Further investigation",
      query: "Why did Ahmedabad Satellite drop 18% this weekend?",
      icon: ArrowUpRight,
      iconPosition: "trailing",
    },
  ],
  trust: {
    confidence: "high",
    sourcesShort: "POS · Swiggy · Roster",
    syncedAt: "8:42 am",
    checks: INVESTIGATIONS.ahmedabad.confidenceChecks,
    sourcesNote: INVESTIGATIONS.ahmedabad.sourcesNote,
    explanation: `I compared this Saturday's revenue, SLA, refund rate and ratings at ${ahmedabadOutlet.name} against the trailing 4-week baseline. The Saturday-only drop (−27% vs the last 5 Saturdays) sits 3.4 standard deviations below baseline — well past my anomaly threshold. I then cross-referenced your roster (two no-shows during the 7–9 PM peak) and the 17 weekend reviews (9 cited late delivery, 6 cited cold food).`,
  },
  feedbackPrompt: "Right call?",
  feedbackSuggestions: [
    "I'm already on this — Priya was briefed yesterday",
    "Not the most urgent thing this morning",
    "Wrong angle — care more about repeat customers than refunds",
  ],
};

const WATCH_SIGNAL: HeroSignalConfig = {
  tone: "watch",
  kicker: "Worth watching",
  metric: "+0.4%",
  metricCaption: (
    <>
      refund rate · <span className="tabular">₹40K</span> this week
    </>
  ),
  title: "Refund complaints rising",
  subtitle: "Vadodara Alkapuri and Pune Kothrud · last 7 days",
  titleQuery:
    "Tell me why refund complaints are rising at Vadodara and Pune Kothrud",
  summary: (
    <>
      Both outlets are running{" "}
      <span className="font-semibold">30%+ over baseline</span> on delivery time.{" "}
      <span className="font-semibold">6 of 11</span> refunds this week cite cold
      food — peak-hour kitchen lag stacking with longer Swiggy dispatch.
    </>
  ),
  actions: [
    {
      label: "Draft note for both managers",
      query:
        "Send a joint brief to Mehul (Vadodara) and Sneha (Pune Kothrud) about the refund spike",
      icon: Mail,
    },
    {
      label: "Further investigation",
      query: "Why are refund complaints rising at Vadodara and Pune Kothrud?",
      icon: ArrowUpRight,
      iconPosition: "trailing",
    },
  ],
  trust: {
    confidence: "medium",
    sourcesShort: "Swiggy · Reviews · Roster",
    syncedAt: "8:35 am",
    checks: INVESTIGATIONS.refunds.confidenceChecks,
    sourcesNote: INVESTIGATIONS.refunds.sourcesNote,
    explanation: `I tracked refund rate at both outlets across the last 7 days against their 6-week baseline. Both are climbing in lockstep (Vadodara +0.5%, Pune +0.4%), driven by Swiggy delivery times stretching from 31 to 42 min over six weeks. I then read 11 refund tickets — 6 cite cold food, which the delivery delay explains. Roster data is partial for Vadodara, so confidence is medium not high.`,
  },
  feedbackPrompt: "Worth tracking?",
  feedbackSuggestions: [
    "Already in flight — Mehul is on it",
    "Surface this only if it crosses 1%",
    "Roster data is too thin to trust this signal",
  ],
};

const POSITIVE_SIGNAL: HeroSignalConfig = {
  tone: "positive",
  kicker: "Working well",
  metric: "+22%",
  metricCaption: (
    <>
      sales this week · earned <span className="tabular">+₹2.4L</span>
    </>
  ),
  title: "Paneer wrap is selling",
  subtitle: "Up across 8 outlets this week",
  titleQuery: "Tell me why the paneer wrap is selling so well this week",
  summary: (
    <>
      Swiggy featured the paneer wrap on Gujarat homepage Mon–Wed, and the item
      has a <span className="font-semibold">38% repeat-order rate</span> against
      your menu average of 14% — strongest at Bodakdev and Surat Vesu.
    </>
  ),
  actions: [
    {
      label: "Push promo to lagging outlets",
      query:
        "Push the paneer wrap promo to Mumbai Andheri, Bandra, Pune Baner and Nashik",
      icon: Megaphone,
    },
    {
      label: "Further investigation",
      query: "Why is the paneer wrap selling so well this week?",
      icon: ArrowUpRight,
      iconPosition: "trailing",
    },
  ],
  trust: {
    confidence: "high",
    sourcesShort: "POS · Swiggy · Menu",
    syncedAt: "8:40 am",
    checks: INVESTIGATIONS.paneer.confidenceChecks,
    sourcesNote: INVESTIGATIONS.paneer.sourcesNote,
    explanation: `I analyzed 2,894 paneer wrap orders this week against the prior 4-week baseline. Sales up 22% w/w with a 37% first-time-buyer rate — almost certainly tied to the Swiggy Gujarat homepage feature my monitor caught from Monday. Repeat-order rate at 38% (2.7× menu average) suggests the lift is product-led, not just promo-driven, so it should hold past the feature window.`,
  },
  feedbackPrompt: "More like this?",
  feedbackSuggestions: [
    "I want concerns first — only surface wins at end of day",
    "Already pushing this promo — don't repeat",
    "Show me which items are slipping instead",
  ],
};

function HeroSignalCard({
  config,
  onAsk,
}: {
  config: HeroSignalConfig;
  onAsk: (q: string) => void;
}) {
  const [whyOpen, setWhyOpen] = useState(false);
  const [feedback, setFeedback] = useState<"pending" | "yes" | "no">("pending");
  const [note, setNote] = useState("");
  const tokens = TONE_TOKENS[config.tone];

  const resetFeedback = () => {
    setFeedback("pending");
    setNote("");
  };

  const sendNote = () => {
    const trimmed = note.trim();
    if (trimmed) onAsk(trimmed);
  };

  return (
    <div className="relative overflow-hidden rounded-[20px] border border-line bg-surface card-shadow-lg">
      <span
        className={`absolute left-7 top-0 h-1 w-12 rounded-b-full ${tokens.bar}`}
      />

      <div className="relative p-7">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <span
              className={`pulse-dot inline-block h-2 w-2 rounded-full ${tokens.dot}`}
            />
            <span
              className={`text-[11px] font-semibold uppercase tracking-[0.14em] ${tokens.text}`}
            >
              {config.kicker}
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span
              className={`tabular text-[28px] font-semibold leading-none tracking-[-0.02em] ${tokens.text}`}
            >
              {config.metric}
            </span>
            <span className="text-[11.5px] text-ink-muted">
              {config.metricCaption}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onAsk(config.titleQuery)}
          className="group mt-2.5 block w-full text-left"
        >
          <h2 className="text-[22px] font-semibold tracking-[-0.015em] text-ink leading-[1.2]">
            {config.title}
            <ArrowUpRight
              className="inline-block ml-1 h-4 w-4 text-ink-subtle transition-all group-hover:text-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              strokeWidth={2.5}
            />
          </h2>
          <p className="mt-1 text-[12.5px] font-medium text-ink-muted">
            {config.subtitle}
          </p>
        </button>

        <div className="mt-3 rounded-xl border border-accent/15 bg-accent-softer/50 px-4 py-3">
          <div className="mb-1.5 flex items-center gap-1.5">
            <Sparkles className="h-3 w-3 text-accent" strokeWidth={2.5} />
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-accent-ink">
              RoamIQ summary
            </span>
          </div>
          <p className="text-[14px] leading-[1.55] text-ink">
            {config.summary}
          </p>
        </div>

        <div className="mt-5 flex items-center gap-2.5 flex-wrap">
          {config.actions.map((action) => {
            const Icon = action.icon;
            const trailing = action.iconPosition === "trailing";
            return (
              <button
                key={action.label}
                type="button"
                onClick={() => onAsk(action.query)}
                className="group flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3.5 py-2.5 text-[13px] font-medium text-ink transition-all hover:border-accent/40 hover:text-accent-ink"
              >
                {!trailing && (
                  <Icon
                    className="h-3.5 w-3.5 text-ink-subtle transition-colors group-hover:text-accent"
                    strokeWidth={2.25}
                  />
                )}
                <span>{action.label}</span>
                {trailing && (
                  <Icon
                    className="h-3.5 w-3.5 text-ink-subtle transition-all group-hover:text-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    strokeWidth={2.25}
                  />
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 flex-wrap text-[10.5px] text-ink-subtle">
          <div className="flex items-center gap-1.5">
            <span className="font-medium">
              {config.trust.confidence === "high"
                ? "High confidence"
                : config.trust.confidence === "medium"
                ? "Some uncertainty"
                : "Limited data"}
            </span>
            <span>·</span>
            <span>synced {config.trust.syncedAt}</span>
            <button
              type="button"
              onClick={() => setWhyOpen((s) => !s)}
              className="ml-1 underline-offset-2 transition-colors hover:text-accent hover:underline"
            >
              {whyOpen ? "Hide" : "Why?"}
            </button>
          </div>

          {feedback === "pending" && (
            <div className="flex items-center gap-1">
              <span>{config.feedbackPrompt}</span>
              <button
                type="button"
                onClick={() => setFeedback("yes")}
                aria-label="Helpful"
                className="ml-1 grid h-6 w-6 place-items-center rounded text-ink-muted transition-all hover:text-accent hover:bg-accent-softer"
              >
                <ThumbsUp className="h-3 w-3" strokeWidth={2.5} />
              </button>
              <button
                type="button"
                onClick={() => setFeedback("no")}
                aria-label="Not helpful"
                className="grid h-6 w-6 place-items-center rounded text-ink-muted transition-all hover:text-accent hover:bg-accent-softer"
              >
                <ThumbsDown className="h-3 w-3" strokeWidth={2.5} />
              </button>
            </div>
          )}

          {feedback === "yes" && (
            <div className="flex items-center gap-1.5 shimmer-in">
              <Check className="h-3 w-3 text-ink-muted" strokeWidth={2.5} />
              <span>Thanks — noted.</span>
              <button
                type="button"
                onClick={resetFeedback}
                className="ml-1 underline-offset-2 text-ink-subtle transition-colors hover:text-ink hover:underline"
              >
                Undo
              </button>
            </div>
          )}

          {feedback === "no" && (
            <div className="flex items-center gap-1.5 shimmer-in">
              <Check className="h-3 w-3 text-ink-muted" strokeWidth={2.5} />
              <span>Got it — help me tune it below.</span>
              <button
                type="button"
                onClick={resetFeedback}
                className="ml-1 underline-offset-2 text-ink-subtle transition-colors hover:text-ink hover:underline"
              >
                Undo
              </button>
            </div>
          )}
        </div>

        {whyOpen && (
          <div className="mt-2 rounded-lg bg-surface-muted/50 px-3 py-2.5 shimmer-in">
            <ul className="space-y-1">
              {config.trust.checks.map((c) => (
                <li
                  key={c}
                  className="flex items-start gap-1.5 text-[11.5px] text-ink-muted"
                >
                  <Check
                    className="mt-0.5 h-2.5 w-2.5 shrink-0 text-positive"
                    strokeWidth={2.75}
                  />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
            {config.trust.explanation && (
              <div className="mt-2 border-t border-line/60 pt-2">
                <p className="text-[11.5px] leading-relaxed text-ink-muted">
                  {config.trust.explanation}
                </p>
              </div>
            )}
            <div className="mt-2 flex items-center justify-between border-t border-line/60 pt-2 text-[10.5px] text-ink-subtle">
              <span>All sources: {config.trust.sourcesNote}</span>
              <button
                type="button"
                className="group flex items-center gap-1 transition-colors hover:text-accent"
              >
                <span>View source data</span>
                <ExternalLink className="h-2.5 w-2.5" strokeWidth={2.25} />
              </button>
            </div>
          </div>
        )}

        {feedback === "no" && (
          <div className="mt-2 rounded-lg border border-line bg-surface-muted/40 p-3 shimmer-in">
            <div className="text-[11px] font-medium text-ink mb-2">
              What didn&rsquo;t land?
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              {config.feedbackFollowUps.map((f) => (
                <button
                  key={f.label}
                  type="button"
                  onClick={() => onAsk(f.query)}
                  className="group flex items-center gap-1 rounded-full border border-line bg-surface px-2.5 py-1 text-[11px] font-medium text-ink-muted transition-all hover:border-accent/40 hover:bg-accent-softer hover:text-accent-ink"
                >
                  <span>{f.label}</span>
                  <ArrowUpRight
                    className="h-3 w-3 text-ink-subtle transition-all group-hover:text-accent"
                    strokeWidth={2.25}
                  />
                </button>
              ))}
            </div>

            <div className="mt-2.5 border-t border-line/60 pt-2.5">
              <div className="text-[10.5px] text-ink-subtle mb-1.5">
                Or add a suggestion in your own words:
              </div>
              <div className="flex items-end gap-2">
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                      e.preventDefault();
                      sendNote();
                    }
                  }}
                  placeholder="e.g. show me more outlets like Ahmedabad before the weekend"
                  rows={2}
                  className="flex-1 rounded-md border border-line bg-surface px-2.5 py-2 text-[12px] text-ink placeholder:text-ink-subtle resize-none focus:outline-none focus:border-accent/40 focus:shadow-[0_0_0_3px_rgba(59,130,246,0.08)]"
                />
                <button
                  type="button"
                  onClick={sendNote}
                  disabled={!note.trim()}
                  className="shrink-0 flex items-center gap-1 rounded-md bg-accent px-3 py-2 text-[11.5px] font-semibold text-white shadow-sm transition-all hover:bg-accent-hover disabled:bg-surface-muted disabled:text-ink-subtle disabled:cursor-not-allowed disabled:shadow-none"
                >
                  <span>Send</span>
                  <ArrowUpRight className="h-3 w-3" strokeWidth={2.5} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Compact signal card (watch + positive peers) ────────

function CompactSignalCard({
  config,
  onAsk,
}: {
  config: HeroSignalConfig;
  onAsk: (q: string) => void;
}) {
  const tokens = TONE_TOKENS[config.tone];

  return (
    <button
      type="button"
      onClick={() => onAsk(config.titleQuery)}
      className="group flex w-full flex-col rounded-2xl border border-line bg-surface card-shadow px-4 py-3.5 text-left transition-all hover:border-accent/30"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span
            className={`inline-block h-1.5 w-1.5 rounded-full ${tokens.dot}`}
          />
          <span
            className={`text-[10px] font-semibold uppercase tracking-[0.12em] ${tokens.text}`}
          >
            {config.kicker}
          </span>
        </div>
        <span
          className={`tabular text-[14px] font-semibold ${tokens.text}`}
        >
          {config.metric}
        </span>
      </div>
      <div className="mt-1.5 flex items-center gap-1">
        <span className="text-[13.5px] font-semibold text-ink leading-tight">
          {config.title}
        </span>
        <ArrowUpRight
          className="h-3 w-3 text-ink-subtle transition-all group-hover:text-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          strokeWidth={2.5}
        />
      </div>
      <div className="mt-0.5 text-[11.5px] text-ink-muted leading-snug">
        {config.subtitle}
      </div>
    </button>
  );
}

// ─── Numbers strip ───────────────────────────────────────

// 14-day chain-wide sales trend (₹L) — mock data
const SPARKLINE_DAYS = [
  4.6, 4.8, 4.5, 4.9, 5.1, 5.4, 5.2, 4.8, 4.9, 5.0, 5.3, 5.1, 4.9, 5.16,
];

function NumbersStrip({
  vsLastWeek,
  vsYesterday,
}: {
  vsLastWeek: { value: number; label: string };
  vsYesterday: { value: number; label: string };
}) {
  return (
    <div className="rounded-[20px] border border-line bg-surface card-shadow px-7 py-6">
      <div className="grid grid-cols-[1.5fr_1fr_1fr] gap-6 items-end">
        <div>
          <div className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
            Today so far
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="tabular text-[36px] font-semibold leading-none tracking-[-0.02em] text-ink">
              {formatRupees(totalToday)}
            </span>
            <span className="tabular text-[12px] text-ink-muted">
              across 12 outlets
            </span>
          </div>
          <div className="mt-4">
            <Sparkline values={SPARKLINE_DAYS} />
            <div className="mt-1 flex items-center justify-between text-[10px] text-ink-subtle tabular">
              <span>14 days ago</span>
              <span>Today</span>
            </div>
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

function Sparkline({ values }: { values: number[] }) {
  const w = 240;
  const h = 48;
  const pad = 4;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const dx = (w - pad * 2) / (values.length - 1);
  const y = (v: number) => h - pad - ((v - min) / range) * (h - pad * 2);
  const points = values.map((v, i) => `${pad + i * dx},${y(v)}`).join(" ");
  const lastX = pad + (values.length - 1) * dx;
  const lastY = y(values[values.length - 1]);
  const areaPoints =
    `${pad},${h - pad} ` +
    points +
    ` ${pad + (values.length - 1) * dx},${h - pad}`;
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      width="100%"
      height={h}
      preserveAspectRatio="none"
      className="block"
    >
      <polyline
        points={areaPoints}
        fill="rgb(59,130,246)"
        fillOpacity="0.08"
        stroke="none"
      />
      <polyline
        points={points}
        fill="none"
        stroke="rgb(59,130,246)"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx={lastX}
        cy={lastY}
        r="3"
        fill="rgb(59,130,246)"
        stroke="white"
        strokeWidth="1.5"
      />
    </svg>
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

// ─── Suggestion chips ────────────────────────────────────

const SUGGESTIONS = [
  "Why are refunds rising?",
  "How is the paneer wrap performing?",
  "Staff attendance today",
  "Compare Gujarat vs Maharashtra",
  "Which outlet needs me next?",
];

function SuggestionChips({ onAsk }: { onAsk: (q: string) => void }) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      <div className="flex items-center gap-1.5 mr-1">
        <Sparkles className="h-3.5 w-3.5 text-accent" strokeWidth={2.5} />
        <span className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
          Try asking
        </span>
      </div>
      {SUGGESTIONS.map((s) => (
        <button
          key={s}
          type="button"
          onClick={() => onAsk(s)}
          className="group flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-[12px] font-medium text-ink-muted transition-all hover:border-accent/40 hover:bg-accent-softer hover:text-accent-ink"
        >
          <span>{s}</span>
          <ArrowUpRight
            className="h-3 w-3 text-ink-subtle transition-all group-hover:text-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            strokeWidth={2.25}
          />
        </button>
      ))}
    </div>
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
      <div className="grid grid-cols-6 gap-2.5">
        {items.map(({ outlet, delta }) => (
          <TopMoverCard
            key={outlet.id}
            outlet={outlet}
            delta={delta}
            onClick={() => onAsk(`Tell me about ${outlet.name} right now`)}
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
      ? {
          border: "border-negative/30",
          bg: "bg-negative-tint",
          dot: "bg-negative",
        }
      : outlet.status === "watch"
      ? {
          border: "border-warning/30",
          bg: "bg-warning-soft/30",
          dot: "bg-warning",
        }
      : { border: "border-line", bg: "bg-surface", dot: "bg-positive" };

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group flex w-full flex-col items-start rounded-2xl border ${tokens.border} ${tokens.bg} card-shadow px-3.5 py-3 text-left transition-all hover:border-accent/30`}
    >
      <div className="flex w-full items-center justify-between">
        <span
          className={`inline-block h-1.5 w-1.5 rounded-full ${tokens.dot}`}
        />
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

// ─── Utilities ───────────────────────────────────────────

function formatRupees(amount: number): string {
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(0)}K`;
  return `₹${amount}`;
}
