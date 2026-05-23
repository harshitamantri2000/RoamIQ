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
  RotateCcw,
  ThumbsUp,
  ThumbsDown,
  Sparkles,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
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
    <div className="mx-auto w-full max-w-[1080px] px-10 py-14">
      <GreetingRow onAsk={askChat} />

      <section className="mt-10">
        <HeroCritical onAsk={askChat} />
      </section>

      <section className="mt-10">
        <NumbersStrip vsLastWeek={vsLastWeek} vsYesterday={vsYesterday} />
      </section>

      <section className="mt-10">
        <OtherSignalsRow onAsk={askChat} />
      </section>

      <section className="mt-10">
        <SuggestionChips onAsk={askChat} />
      </section>

      <section className="mt-10">
        <TopMovers items={topMovers} onAsk={askChat} />
      </section>

      <section className="mt-10">
        <TwoPriorities onAsk={askChat} />
      </section>

      <div className="h-24" />
    </div>
  );
}

// ─── Greeting row ────────────────────────────────────────

function GreetingRow({ onAsk }: { onAsk: (q: string) => void }) {
  const critical = outletsByStatus("critical").length;
  const watch = outletsByStatus("watch").length;
  const healthy = outletsByStatus("healthy").length;

  return (
    <div className="flex items-start justify-between gap-8 flex-wrap">
      <div className="max-w-xl">
        <h1 className="text-[40px] font-semibold tracking-[-0.025em] leading-[1.02] text-ink">
          Good morning, Harshita
        </h1>
        <p className="mt-3 text-[16px] leading-snug text-ink-muted">
          How are your outlets doing today?
        </p>
        <div className="mt-4 flex items-center gap-2.5 flex-wrap text-[12px] text-ink-muted tabular">
          <span>Monday, 21 May</span>
          <span className="text-ink-subtle">·</span>
          <span>12 outlets · Gujarat &amp; Maharashtra</span>
          <span className="text-ink-subtle">·</span>
          <span>synced 8:42 am</span>
        </div>
        <div className="mt-3 flex items-center gap-3 flex-wrap text-[12px] text-ink-muted">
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
        <span className="pulse-dot absolute -top-1 -right-1 inline-block h-2 w-2 rounded-full bg-glow" />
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

// ─── Hero Critical card ──────────────────────────────────

function HeroCritical({ onAsk }: { onAsk: (q: string) => void }) {
  const [whyOpen, setWhyOpen] = useState(false);
  const [explainOpen, setExplainOpen] = useState(false);
  const [feedback, setFeedback] = useState<"pending" | "yes" | "no">("pending");
  const investigation = INVESTIGATIONS.ahmedabad;
  const outlet = OUTLETS.find((o) => o.id === "ahmedabad-satellite")!;
  const sourcesShort = "POS · Swiggy · Roster";

  return (
    <div className="relative overflow-hidden rounded-[20px] border border-line bg-surface card-shadow-lg">
      <span className="absolute left-8 top-0 h-1 w-14 rounded-b-full bg-accent" />

      <div className="relative p-9">
        <div className="flex items-center gap-2">
          <span className="pulse-dot inline-block h-2 w-2 rounded-full bg-negative" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-negative">
            Needs you first
          </span>
        </div>

        <div className="mt-5 flex items-start justify-between gap-8 flex-wrap">
          <button
            type="button"
            onClick={() =>
              onAsk(
                "Tell me more about Ahmedabad Satellite — why did it drop this weekend?"
              )
            }
            className="group min-w-0 flex-1 text-left"
          >
            <h2 className="text-[28px] font-semibold tracking-[-0.015em] text-ink leading-[1.15]">
              {outlet.name}
              <ArrowUpRight
                className="inline-block ml-1.5 h-5 w-5 text-ink-subtle transition-all group-hover:text-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                strokeWidth={2.5}
              />
            </h2>
            <p className="mt-2 text-[14px] font-medium text-ink-muted leading-snug">
              Worst weekend in 6 weeks
            </p>
            <p className="mt-4 text-[15px] leading-[1.6] text-ink">
              Saturday dinner broke down. Two kitchen staff didn&rsquo;t show,
              delivery hit <span className="font-semibold">56 min</span>, and
              refunds spiked to <span className="font-semibold">11%</span>.
            </p>
          </button>
          <div className="flex flex-col items-end shrink-0">
            <div className="tabular text-[56px] font-semibold leading-[0.95] tracking-[-0.02em] text-negative">
              −18%
            </div>
            <div className="mt-2 text-[12px] text-ink-muted">
              weekend revenue
            </div>
            <div className="mt-0.5 text-[11.5px] text-ink-subtle tabular">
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

        <div className="mt-6 flex items-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={() =>
              onAsk("Brief Priya about Ahmedabad Satellite this weekend")
            }
            className="group flex items-center gap-2 rounded-xl bg-accent px-5 py-3 text-[14px] font-semibold text-white shadow-[0_4px_16px_rgba(59,130,246,0.3)] transition-all hover:bg-accent-hover hover:scale-[1.02]"
          >
            <Phone className="h-4 w-4" strokeWidth={2.5} />
            <span>Brief Priya now</span>
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
              strokeWidth={2.5}
            />
          </button>

          <button
            type="button"
            onClick={() =>
              onAsk("Why did Ahmedabad Satellite drop 18% this weekend?")
            }
            className="group flex items-center gap-1.5 rounded-xl border border-line bg-surface px-4 py-3 text-[13.5px] font-medium text-ink transition-all hover:border-accent/30 hover:text-accent-ink"
          >
            <span>See investigation</span>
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
              cross-referenced your roster, found two no-shows during the 7–9
              PM dinner peak, and read the 17 reviews you got on the weekend (9
              cited late delivery, 6 cited cold food).
            </p>
            <div className="mt-2 text-[11px] text-ink-subtle">
              Last refresh 8:42 am · source data is read-only · I never modify
              or share your data outside RoamIQ.
            </div>
          </div>
        )}

        <InlineFeedback
          feedback={feedback}
          setFeedback={setFeedback}
          prompt="Was this the right thing to surface first?"
        />
      </div>
    </div>
  );
}

// ─── Inline feedback strip (used on hero + priorities) ───

function InlineFeedback({
  feedback,
  setFeedback,
  prompt,
}: {
  feedback: "pending" | "yes" | "no";
  setFeedback: (s: "pending" | "yes" | "no") => void;
  prompt: string;
}) {
  return (
    <div className="mt-4 flex items-center gap-2 border-t border-line/60 pt-3 text-[11.5px] text-ink-muted">
      {feedback === "pending" ? (
        <>
          <span>{prompt}</span>
          <button
            type="button"
            onClick={() => setFeedback("yes")}
            aria-label="Helpful"
            className="ml-auto grid h-7 w-7 place-items-center rounded-md border border-line bg-surface text-ink-muted transition-all hover:border-positive/40 hover:text-positive"
          >
            <ThumbsUp className="h-3 w-3" strokeWidth={2.5} />
          </button>
          <button
            type="button"
            onClick={() => setFeedback("no")}
            aria-label="Not helpful"
            className="grid h-7 w-7 place-items-center rounded-md border border-line bg-surface text-ink-muted transition-all hover:border-warning/40 hover:text-warning"
          >
            <ThumbsDown className="h-3 w-3" strokeWidth={2.5} />
          </button>
        </>
      ) : (
        <span className="shimmer-in">
          {feedback === "yes"
            ? "Thanks — I'll prioritise this kind of insight."
            : "Got it — I'll tune what gets surfaced first."}
        </span>
      )}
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
          <span
            className={`inline-block h-1.5 w-1.5 shrink-0 rounded-full ${tokens.dot}`}
          />
          <span className={`text-[11.5px] font-semibold ${tokens.text}`}>
            {tokens.label}
          </span>
          <span className="text-ink-subtle">·</span>
          <span className="text-[11.5px] text-ink-muted">{sourcesShort}</span>
          <span className="text-ink-subtle">·</span>
          <span className="text-[11.5px] text-ink-muted">
            synced {syncedAt}
          </span>
        </div>
        <div className="flex items-center gap-1 text-[11px] text-ink-subtle shrink-0">
          <span>{open ? "Hide" : "Why?"}</span>
          <ChevronRight
            className={`h-3 w-3 transition-transform ${
              open ? "rotate-90" : ""
            }`}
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
            onClick={() =>
              onAsk("Tell me more about the refund complaints rising this week")
            }
          />
        )}
        {good && (
          <SecondarySignalCard
            tone="positive"
            kicker="Good news"
            title={good.title}
            detail={good.detail}
            metric={good.metric}
            onClick={() => onAsk("How is the paneer wrap performing this week?")}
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
      className={`group flex w-full items-start gap-3 rounded-2xl border ${tokens.border} bg-surface card-shadow px-4 py-3.5 text-left transition-all ${tokens.ring}`}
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
          <span
            className={`tabular text-[13px] font-semibold ${tokens.metricText}`}
          >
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

// ─── Two priorities today ────────────────────────────────

type Priority = {
  id: string;
  Icon: typeof Phone;
  iconBg: string;
  iconText: string;
  difficultyLabel: string;
  difficultyClasses: string;
  projected: string;
  time: string;
  title: string;
  detail: string;
  ctaLabel: string;
  query: string;
};

const PRIORITIES: Priority[] = [
  {
    id: "brief-priya",
    Icon: Phone,
    iconBg: "bg-negative-soft",
    iconText: "text-negative",
    difficultyLabel: "Easy",
    difficultyClasses: "bg-positive-soft text-positive",
    projected: "Prevents repeat next weekend",
    time: "~3 min",
    title: "Brief Priya about Ahmedabad Satellite",
    detail: "Lock Saturday roster · escalate Karan no-show · evidence attached",
    ctaLabel: "Do this now",
    query: "Brief Priya about Ahmedabad Satellite this weekend",
  },
  {
    id: "push-paneer",
    Icon: Megaphone,
    iconBg: "bg-positive-soft",
    iconText: "text-positive",
    difficultyLabel: "Easy",
    difficultyClasses: "bg-positive-soft text-positive",
    projected: "+₹65K/week projected",
    time: "~5 min",
    title: "Push paneer wrap promo to 4 outlets",
    detail: "Mumbai Andheri, Bandra, Pune Baner, Nashik · Swiggy creative ready",
    ctaLabel: "Do this now",
    query: "Push the paneer wrap promo to the 4 lagging outlets",
  },
];

function TwoPriorities({ onAsk }: { onAsk: (q: string) => void }) {
  const [feedback, setFeedback] = useState<"pending" | "yes" | "no">("pending");
  const [doneIds, setDoneIds] = useState<string[]>([]);

  const markDone = (id: string, query: string) => {
    setDoneIds((d) => (d.includes(id) ? d : [...d, id]));
    onAsk(query);
  };

  return (
    <div className="rounded-[20px] border border-accent/20 bg-accent-softer/40 card-shadow p-7">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-1.5">
          <Lightbulb className="h-3.5 w-3.5 text-accent" strokeWidth={2.5} />
          <span className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
            Your 2 priorities today
          </span>
        </div>
        <span className="text-[11px] text-ink-subtle">
          Estimated total time · ~8 min
        </span>
      </div>

      <div className="mt-3 space-y-2.5">
        {PRIORITIES.map((p, i) => (
          <PriorityCard
            key={p.id}
            priority={p}
            index={i + 1}
            done={doneIds.includes(p.id)}
            onAction={() => markDone(p.id, p.query)}
          />
        ))}
      </div>

      <InlineFeedback
        feedback={feedback}
        setFeedback={setFeedback}
        prompt="Were these the right 2 picks?"
      />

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

function PriorityCard({
  priority,
  index,
  done,
  onAction,
}: {
  priority: Priority;
  index: number;
  done: boolean;
  onAction: () => void;
}) {
  const { Icon } = priority;
  return (
    <div
      className={`flex items-start gap-3.5 rounded-2xl border bg-surface card-shadow px-5 py-4 transition-all ${
        done ? "border-positive/30 opacity-80" : "border-line"
      }`}
    >
      <span
        className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${priority.iconBg} ${priority.iconText}`}
      >
        <Icon className="h-4 w-4" strokeWidth={2.25} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-ink-subtle">
            #{index}
          </span>
          <span
            className={`rounded-md ${priority.difficultyClasses} px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider`}
          >
            {priority.difficultyLabel}
          </span>
          <span className="text-[10.5px] font-semibold uppercase tracking-wider text-accent-ink">
            {priority.projected}
          </span>
          <span className="text-[10.5px] text-ink-subtle">·</span>
          <span className="text-[10.5px] text-ink-subtle">{priority.time}</span>
        </div>
        <div className="mt-1 text-[14px] font-semibold text-ink leading-tight">
          {priority.title}
        </div>
        <div className="mt-0.5 text-[12px] text-ink-muted leading-snug">
          {priority.detail}
        </div>
      </div>
      {done ? (
        <span className="shrink-0 flex items-center gap-1 rounded-md bg-positive-soft px-2 py-1 text-[11px] font-semibold text-positive">
          <Check className="h-3 w-3" strokeWidth={2.5} />
          <span>Drafted</span>
        </span>
      ) : (
        <button
          type="button"
          onClick={onAction}
          className="group shrink-0 flex items-center gap-1.5 rounded-lg ai-gradient px-3 py-2 text-[12.5px] font-semibold text-white shadow-[0_2px_10px_rgba(59,130,246,0.25)] transition-all hover:scale-[1.02]"
        >
          <span>{priority.ctaLabel}</span>
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
            strokeWidth={2.5}
          />
        </button>
      )}
    </div>
  );
}

// ─── Utilities ───────────────────────────────────────────

function formatRupees(amount: number): string {
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(0)}K`;
  return `₹${amount}`;
}
