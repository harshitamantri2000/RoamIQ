"use client";

import {
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  Play,
  Pause,
  Mail,
  Check,
  ExternalLink,
  Megaphone,
  RotateCcw,
  ThumbsUp,
  ThumbsDown,
  Sparkles,
  ShieldCheck,
  ChevronDown,
} from "lucide-react";
import { ReactNode, useEffect, useMemo, useRef, useState } from "react";
import {
  OUTLETS,
  totalToday,
  totalTarget,
  totalYesterday,
  totalSameDayLastWeek,
  outletsByStatus,
  type Outlet,
} from "@/app/_data/outlets";
import { INVESTIGATIONS, type Confidence } from "@/app/_data/investigations";
import { useChatPanel } from "../_components/chat-panel-context";

export default function TodayPage() {
  const { openChat } = useChatPanel();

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

  const vsTarget = useMemo(() => {
    const pct = (totalToday / totalTarget) * 100;
    return {
      value: pct,
      label: `${pct.toFixed(0)}%`,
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

  const askChat = (q: string) => openChat(q);

  return (
    <div className="mx-auto w-full max-w-[1080px] px-10 py-8">
      <GreetingRow />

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
        <NumbersStrip
          vsLastWeek={vsLastWeek}
          vsYesterday={vsYesterday}
          vsTarget={vsTarget}
        />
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

function GreetingRow() {
  const critical = outletsByStatus("critical").length;
  const watch = outletsByStatus("watch").length;
  const healthy = outletsByStatus("healthy").length;
  const total = critical + watch + healthy;

  return (
    <div className="flex items-start justify-between gap-8 flex-wrap">
      <div className="max-w-xl">
        <h1 className="text-[36px] font-semibold tracking-[-0.025em] leading-[1.02] text-ink">
          Good morning, Harshita
        </h1>
        <div className="mt-5 flex items-center gap-2.5 flex-wrap text-[14px] text-ink-muted">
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

      <BriefPlayer />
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

function BriefPlayer() {
  const [state, setState] = useState<PlayState>("idle");
  const [progress, setProgress] = useState(0);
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

  if (state === "idle") {
    return (
      <button
        type="button"
        onClick={() => setState("playing")}
        className="group relative flex items-center gap-2.5 rounded-xl border border-line bg-surface px-4 py-2.5 text-[12px] font-medium text-ink transition-all hover:border-accent/30 hover:bg-accent-softer hover:text-accent-ink"
      >
        <span className="ai-gradient grid h-8 w-8 place-items-center rounded-md text-white shadow-[0_4px_14px_rgba(59,130,246,0.3)]">
          <Play className="h-3.5 w-3.5 translate-x-[1px]" strokeWidth={2.5} />
        </span>
        <div className="text-left">
          <div className="text-[14px] font-semibold leading-tight">
            Play morning brief
          </div>
          <div className="text-[11px] text-ink-subtle leading-tight mt-0.5">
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
              <span className="ml-auto tabular text-[11px] text-ink-subtle">
                {Math.ceil((PLAYBACK_MS / 1000) * (1 - progress / 100))}s left
              </span>
            </div>
            <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-line">
              <div
                className="h-full ai-gradient transition-[width] duration-100"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="mt-2 text-[12px] italic text-ink-muted leading-snug min-h-[16px]">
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
      <div className="flex items-center justify-between gap-2 text-[11px] text-ink-subtle">
        <div className="flex items-center gap-1.5">
          <Check className="h-3.5 w-3.5 text-ink-muted" strokeWidth={2.5} />
          <span className="text-[12px] font-semibold text-ink">
            Brief done.
          </span>
        </div>
        <AIFeedbackRow prompt="Did that help?" api={feedback} />
      </div>

      <AIFeedbackPanel
        suggestions={[
          "Too long for the morning — cut it shorter",
          "Missed the urgent stuff first",
          "Wrong outlets — focus on Mumbai team next time",
        ]}
        placeholder="What should the brief have said?"
        api={feedback}
      />

      <div className="mt-2 flex items-center justify-end">
        <button
          type="button"
          onClick={() => {
            setState("idle");
            setProgress(0);
            feedback.reset();
          }}
          className="flex items-center gap-1 text-[11px] text-ink-subtle transition-colors hover:text-ink"
        >
          <RotateCcw className="h-3 w-3" strokeWidth={2.25} />
          <span>Replay</span>
        </button>
      </div>
    </div>
  );
}

// ─── AI feedback (reusable, used wherever we collect AI feedback) ─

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
    // ignore — feedback collection is best-effort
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

  const openNo = () => {
    setThumbs("no");
  };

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
    <div className="mt-2 rounded-lg border border-line bg-surface-muted/40 p-3 shimmer-in">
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
            className="flex-1 rounded-md border border-line bg-surface px-2.5 py-2 text-[12px] text-ink placeholder:text-ink-subtle resize-none focus:outline-none focus:border-accent/40 focus:shadow-[0_0_0_3px_rgba(59,130,246,0.08)]"
          />
          <button
            type="button"
            onClick={saveNote}
            disabled={!note.trim()}
            className="shrink-0 flex items-center gap-1 rounded-md bg-accent px-3 py-2 text-[12px] font-semibold text-white shadow-sm transition-all hover:bg-accent-hover disabled:bg-surface-muted disabled:text-ink-subtle disabled:cursor-not-allowed disabled:shadow-none"
          >
            <span>Save</span>
            <Check className="h-3 w-3" strokeWidth={2.5} />
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Hero signal card (critical / watch / positive) ──────

type SignalTone = "critical" | "watch" | "positive";

type SignalAction = {
  label: string;
  query: string;
  icon: typeof Mail;
  iconPosition?: "leading" | "trailing";
  variant?: "primary" | "secondary";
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
  impactNumbers: { value: string; label: string }[];
  summaryLead: string;
  summaryBullets: string[];
  factors: string[];
  actions: SignalAction[];
  trust: {
    confidence: Confidence;
    confidenceScore: number;
    sourcesShort: string;
    syncedAt: string;
    checks: string[];
    sourcesNote: string;
    explanation: string;
  };
  feedbackPrompt: string;
  feedbackSuggestions: string[];
};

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

const TONE_WASH: Record<SignalTone, string> = {
  critical: "bg-negative/10",
  watch: "bg-warning/10",
  positive: "bg-positive/10",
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
  impactNumbers: [
    { value: "−18%", label: "weekend sales" },
    { value: "₹1.8L", label: "estimated revenue loss" },
  ],
  summaryLead: "Saturday dinner service broke down:",
  summaryBullets: [
    "2 kitchen staff absent during 7–9 PM peak",
    "Delivery SLA hit 56 min on Swiggy",
    "Refunds climbed from 3% to 11%",
  ],
  factors: ["Staffing shortage", "Delivery delays", "Refund spike"],
  actions: [
    {
      label: "Ask RoamIQ Copilot",
      query: "Why did Ahmedabad Satellite drop 18% this weekend?",
      icon: Sparkles,
      variant: "primary",
    },
    {
      label: "Draft brief for branch manager",
      query: "Brief Priya about Ahmedabad Satellite this weekend",
      icon: Mail,
      variant: "secondary",
    },
  ],
  trust: {
    confidence: "high",
    confidenceScore: 92,
    sourcesShort: "POS · Swiggy · Roster",
    syncedAt: "8:42 am",
    checks: INVESTIGATIONS.ahmedabad.confidenceChecks,
    sourcesNote: INVESTIGATIONS.ahmedabad.sourcesNote,
    explanation: `I compared this Saturday's revenue, SLA, refund rate and ratings at ${ahmedabadOutlet.name} against the trailing 4-week baseline. The Saturday-only drop (−27% vs the last 5 Saturdays) sits 3.4 standard deviations below baseline — well past my anomaly threshold. I then cross-referenced your roster (two no-shows during the 7–9 PM peak) and the 17 weekend reviews (9 cited late delivery, 6 cited cold food).`,
  },
  feedbackPrompt: "Useful?",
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
  impactNumbers: [
    { value: "+0.4%", label: "refund rate, 7 days" },
    { value: "₹40K", label: "refund cost this week" },
  ],
  summaryLead:
    "Peak-hour kitchen lag is stacking with longer Swiggy dispatch:",
  summaryBullets: [
    "Both outlets 30%+ over baseline on delivery time",
    "Swiggy SLA stretched from 31 to 42 min over 6 weeks",
    "6 of 11 refunds this week cite cold food",
  ],
  factors: ["Late deliveries", "Cold food", "Peak-hour staffing"],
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
    confidenceScore: 76,
    sourcesShort: "Swiggy · Reviews · Roster",
    syncedAt: "8:35 am",
    checks: INVESTIGATIONS.refunds.confidenceChecks,
    sourcesNote: INVESTIGATIONS.refunds.sourcesNote,
    explanation: `I tracked refund rate at both outlets across the last 7 days against their 6-week baseline. Both are climbing in lockstep (Vadodara +0.5%, Pune +0.4%), driven by Swiggy delivery times stretching from 31 to 42 min over six weeks. I then read 11 refund tickets — 6 cite cold food, which the delivery delay explains. Roster data is partial for Vadodara, so confidence is medium not high.`,
  },
  feedbackPrompt: "Useful?",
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
  impactNumbers: [
    { value: "+22%", label: "week-on-week sales" },
    { value: "+₹2.4L", label: "additional revenue" },
  ],
  summaryLead: "Two things lined up this week:",
  summaryBullets: [
    "Swiggy featured paneer wrap on Gujarat homepage Mon–Wed",
    "38% repeat-order rate vs 14% menu average",
    "Strongest lift at Bodakdev (+28%) and Surat Vesu (+26%)",
  ],
  factors: ["Featured on app", "Repeat customers", "High first-time trials"],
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
    confidenceScore: 95,
    sourcesShort: "POS · Swiggy · Menu",
    syncedAt: "8:40 am",
    checks: INVESTIGATIONS.paneer.confidenceChecks,
    sourcesNote: INVESTIGATIONS.paneer.sourcesNote,
    explanation: `I analyzed 2,894 paneer wrap orders this week against the prior 4-week baseline. Sales up 22% w/w with a 37% first-time-buyer rate — almost certainly tied to the Swiggy Gujarat homepage feature my monitor caught from Monday. Repeat-order rate at 38% (2.7× menu average) suggests the lift is product-led, not just promo-driven, so it should hold past the feature window.`,
  },
  feedbackPrompt: "Useful?",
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
  const feedback = useAIFeedback(`hero-signal:${config.tone}`);
  const tokens = TONE_TOKENS[config.tone];
  const ct = CONFIDENCE_TOKENS[config.trust.confidence];

  return (
    <div className="relative overflow-hidden rounded-2xl border border-line bg-surface card-shadow max-w-[720px]">
      <div
        className={`pointer-events-none absolute -top-20 -right-16 h-44 w-44 rounded-full ${TONE_WASH[config.tone]} blur-3xl`}
      />

      <div className="relative">
        {/* ── Section 1 · Impact + Severity + Title ─────────── */}
        <div className="px-7 pt-6 pb-6">
          {/* Big impact numbers — first thing the eye sees */}
          <div className="flex items-end gap-8">
            {config.impactNumbers.map((n, i) => (
              <div key={n.label}>
                <div
                  className={`tabular text-[32px] font-semibold leading-none tracking-[-0.02em] ${
                    i === 0 ? tokens.text : "text-ink"
                  }`}
                >
                  {n.value}
                </div>
                <div className="mt-2 text-[11.5px] text-ink-muted leading-tight">
                  {n.label}
                </div>
              </div>
            ))}
          </div>

          {/* Severity kicker — small context tag */}
          <div className="mt-5 flex items-center gap-1.5">
            <span
              className={`pulse-dot inline-block h-1.5 w-1.5 rounded-full ${tokens.dot}`}
            />
            <span
              className={`text-[10.5px] font-semibold uppercase tracking-[0.16em] ${tokens.text}`}
            >
              {config.kicker}
            </span>
          </div>

          {/* Title + subtitle */}
          <button
            type="button"
            onClick={() => onAsk(config.titleQuery)}
            className="group mt-2 block w-full text-left"
          >
            <h2 className="text-[20px] font-semibold tracking-[-0.01em] text-ink leading-snug">
              {config.title}
              <ArrowUpRight
                className="inline-block ml-1 h-4 w-4 text-ink-subtle transition-all group-hover:text-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                strokeWidth={2.25}
              />
            </h2>
            <p className="mt-1 text-[12.5px] text-ink-muted">
              {config.subtitle}
            </p>
          </button>
        </div>

        {/* ── Section 2 · Cause ─────────────────────────────── */}
        <div className="border-t border-line/70 px-7 py-5">
          <div className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
            What happened
          </div>
          <p className="mt-2 text-[13.5px] text-ink leading-relaxed">
            {config.summaryLead}
          </p>
          <ul className="mt-2 space-y-1.5">
            {config.summaryBullets.map((b) => (
              <li
                key={b}
                className="flex items-start gap-2.5 text-[13.5px] text-ink-muted leading-relaxed"
              >
                <span className="mt-2 inline-block h-1 w-1 shrink-0 rounded-full bg-ink-subtle" />
                <span>{b}</span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex items-center gap-1.5 flex-wrap">
            {config.factors.map((f) => (
              <span
                key={f}
                className="rounded-md border border-line bg-surface-muted/50 px-2 py-0.5 text-[11px] font-medium text-ink-muted"
              >
                {f}
              </span>
            ))}
          </div>
        </div>

        {/* ── Section 3 · Confidence + Actions + Feedback ────── */}
        <div className="border-t border-line/70 px-7 py-5">
          <div className="flex items-center gap-2 text-[12.5px]">
            <span
              className={`inline-block h-1.5 w-1.5 rounded-full ${ct.dot}`}
            />
            <span className="text-ink-muted">Confidence</span>
            <span className={`tabular font-semibold ${ct.score}`}>
              {config.trust.confidenceScore}%
            </span>
            <span className="text-ink-subtle">·</span>
            <span className="text-ink-subtle">{config.trust.sourcesShort}</span>
            <button
              type="button"
              onClick={() => setWhyOpen((s) => !s)}
              className="ml-1 flex items-center gap-0.5 text-[11.5px] font-medium text-accent transition-colors hover:text-accent-hover"
              aria-expanded={whyOpen}
            >
              <span>{whyOpen ? "Hide why" : "See why"}</span>
              <ChevronDown
                className={`h-3 w-3 transition-transform ${
                  whyOpen ? "rotate-180" : ""
                }`}
                strokeWidth={2.25}
              />
            </button>
          </div>

          {whyOpen && (
            <div className="mt-3 border-l-2 border-accent/40 pl-4 shimmer-in">
              <ul className="space-y-1.5">
                {config.trust.checks.map((c) => (
                  <li
                    key={c}
                    className="flex items-start gap-2 text-[12.5px] text-ink-muted leading-relaxed"
                  >
                    <Check
                      className="mt-1 h-3 w-3 shrink-0 text-positive"
                      strokeWidth={2.75}
                    />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
              {config.trust.explanation && (
                <p className="mt-2.5 text-[12.5px] leading-relaxed text-ink-muted">
                  {config.trust.explanation}
                </p>
              )}
              <div className="mt-2.5 flex items-center gap-2 text-[11.5px] text-ink-subtle">
                <span>Sources: {config.trust.sourcesNote}</span>
                <span>·</span>
                <button
                  type="button"
                  className="flex items-center gap-1 font-medium text-accent transition-colors hover:text-accent-hover"
                >
                  <span>View source data</span>
                  <ExternalLink className="h-3 w-3" strokeWidth={2.25} />
                </button>
              </div>
            </div>
          )}

          <div className="mt-4 flex items-center gap-2 flex-wrap">
            {config.actions.map((action) => {
              const Icon = action.icon;
              const isPrimary = action.variant === "primary";
              return (
                <button
                  key={action.label}
                  type="button"
                  onClick={() => onAsk(action.query)}
                  className={
                    isPrimary
                      ? "group flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-[13px] font-semibold text-white transition-all hover:bg-ink/90"
                      : "group flex items-center gap-2 rounded-full border border-line px-4 py-2.5 text-[13px] font-medium text-ink transition-colors hover:border-accent/40 hover:bg-accent-softer hover:text-accent-ink"
                  }
                >
                  <Icon className="h-3.5 w-3.5" strokeWidth={2.25} />
                  <span>{action.label}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 text-[11px] text-ink-subtle">
            <AIFeedbackRow prompt={config.feedbackPrompt} api={feedback} />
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
            className={`text-[11px] font-semibold uppercase tracking-[0.12em] ${tokens.text}`}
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
        <span className="text-[14px] font-semibold text-ink leading-tight">
          {config.title}
        </span>
        <ArrowUpRight
          className="h-3 w-3 text-ink-subtle transition-all group-hover:text-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          strokeWidth={2.5}
        />
      </div>
      <div className="mt-0.5 text-[12px] text-ink-muted leading-snug">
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
  vsTarget,
}: {
  vsLastWeek: { value: number; label: string };
  vsYesterday: { value: number; label: string };
  vsTarget: { value: number; label: string };
}) {
  const targetTone: StatTone =
    vsTarget.value >= 100 ? "positive" : vsTarget.value >= 90 ? "neutral" : "warning";

  return (
    <div className="rounded-[20px] border border-line bg-surface card-shadow px-7 py-6">
      <div className="grid grid-cols-[1.5fr_1fr_1fr_1fr] gap-6 items-end">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
            Today so far
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="tabular text-[36px] font-semibold leading-none tracking-[-0.02em] text-ink">
              {formatRupees(totalToday)}
            </span>
            <span className="tabular text-[12px] text-ink-muted">
              of {formatRupees(totalTarget)} target
            </span>
          </div>
          <div className="mt-4">
            <Sparkline values={SPARKLINE_DAYS} />
            <div className="mt-1 flex items-center justify-between text-[11px] text-ink-subtle tabular">
              <span>14 days ago</span>
              <span>Today</span>
            </div>
          </div>
        </div>

        <CompactStat
          label="of target"
          value={vsTarget.label}
          tone={targetTone}
        />
        <CompactStat
          label="vs last week"
          value={vsLastWeek.label}
          tone={vsLastWeek.value >= 0 ? "positive" : "warning"}
        />
        <CompactStat
          label="vs yesterday"
          value={vsYesterday.label}
          tone={vsYesterday.value >= 0 ? "positive" : "warning"}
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

type StatTone = "positive" | "warning" | "neutral";

function CompactStat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: StatTone;
}) {
  const valueColor =
    tone === "positive"
      ? "text-positive"
      : tone === "warning"
      ? "text-warning"
      : "text-ink";

  return (
    <div>
      <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
        {label}
      </div>
      <div className="mt-1 flex items-center gap-1">
        <span
          className={`tabular text-[18px] font-semibold leading-none ${valueColor}`}
        >
          {value}
        </span>
        {tone === "positive" && (
          <TrendingUp className="h-3.5 w-3.5 text-positive" strokeWidth={2.5} />
        )}
        {tone === "warning" && (
          <TrendingDown className="h-3.5 w-3.5 text-warning" strokeWidth={2.5} />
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
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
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
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
            Top movers vs last Monday
          </span>
          <span className="text-[11px] text-ink-subtle">·</span>
          <span className="text-[11px] text-ink-subtle">
            biggest changes only
          </span>
        </div>
        <button
          type="button"
          onClick={() => onAsk("Show me performance of all 12 outlets")}
          className="group flex items-center gap-1 text-[12px] font-medium text-accent transition-colors hover:text-accent-hover"
        >
          <span>Compare all 12</span>
          <ArrowUpRight
            className="h-3 w-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            strokeWidth={2.5}
          />
        </button>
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
      <div className="mt-1.5 text-[12px] font-semibold leading-tight text-ink truncate w-full">
        {outlet.name}
      </div>
      <div className="mt-0.5 text-[11px] text-ink-subtle truncate w-full">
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
