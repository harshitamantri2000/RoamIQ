"use client";

/**
 * /today-day1 — Day 1 version of /today.
 *
 * Single-column flow. The onboarding step already showed proof-of-work
 * (orders / deliveries / reviews read), so this page doesn't repeat it —
 * it goes straight to the first observation, then offers the morning
 * brief sample, then a light outlet orientation.
 *
 * Voice rule: confident about what RoamIQ HAS done. Silent about what
 * it can't do yet.
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Sparkles,
  ArrowRight,
  AudioLines,
  Play,
  Pause,
  Check,
  ChevronDown,
  Database,
  ThumbsUp,
  ThumbsDown,
  RotateCcw,
} from "lucide-react";
import { OUTLETS, totalToday } from "@/app/_data/outlets";
import { useChatPanel } from "../_components/chat-panel-context";

function formatRupees(amount: number): string {
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(0)}K`;
  return `₹${amount}`;
}

const PRIMARY_BTN =
  "group inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-accent-hover";

export default function TodayDay1Page() {
  const { openChat, setMode } = useChatPanel();
  const askChat = (q: string) => openChat(q);

  useEffect(() => {
    setMode("day1");
  }, [setMode]);

  return (
    <div className="@container mx-auto w-full max-w-[840px] px-8 pt-5 pb-5">
      <GreetingHeader />

      <section className="mt-5">
        <ObservationCard onAsk={askChat} />
      </section>

      <section className="mt-4">
        <Day1BriefPlayer />
      </section>

      <section className="mt-4">
        <OutletGridDay1 onAsk={askChat} />
      </section>
    </div>
  );
}

// ─── Greeting ────────────────────────────────────────────

function GreetingHeader() {
  return (
    <div className="flex items-center justify-between gap-4 flex-wrap">
      <div className="min-w-0">
        <div className="flex items-center gap-3">
          <h1 className="text-[24px] font-semibold tracking-[-0.02em] leading-[1.15] text-ink">
            Today
          </h1>
          <DayToggle />
        </div>
        <p className="mt-1.5 text-[13px] text-ink-muted">
          First read complete
        </p>
      </div>
      <SalesSummary />
    </div>
  );
}

function DayToggle() {
  const pathname = usePathname();
  const isDay1 = pathname === "/today-day1";
  return (
    <div className="inline-flex items-center gap-0.5 rounded-full border border-line bg-surface p-0.5">
      <Link
        href="/today-day1"
        className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] transition-colors ${
          isDay1
            ? "bg-accent text-white"
            : "text-ink-subtle hover:text-ink"
        }`}
      >
        Day 1
      </Link>
      <Link
        href="/today"
        className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] transition-colors ${
          !isDay1
            ? "bg-accent text-white"
            : "text-ink-subtle hover:text-ink"
        }`}
      >
        Day 15
      </Link>
    </div>
  );
}

function SalesSummary() {
  return (
    <div className="text-right">
      <div className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
        Today across 12 outlets
      </div>
      <div className="tabular mt-0.5 text-[20px] font-semibold leading-none tracking-[-0.02em] text-ink">
        {formatRupees(totalToday)}
      </div>
    </div>
  );
}

// ─── Observation card — the invitation, with inline feedback ───

type ObservationFeedback = "idle" | "saved-yes" | "saved-no";

const DAY1_SOURCES_READ = [
  "POS · 247 Saturday orders",
  "Swiggy delivery logs · 56-min peak SLA",
  "Roster file · 2 of 6 staff absent",
  "Reviews · 17 weekend reviews read",
];

function ObservationCard({ onAsk }: { onAsk: (q: string) => void }) {
  const [feedback, setFeedback] = useState<ObservationFeedback>("idle");
  const [whyOpen, setWhyOpen] = useState(false);

  return (
    <div className="relative overflow-hidden rounded-3xl border border-line bg-surface">
      <div className="pointer-events-none absolute -top-20 -right-16 h-44 w-44 rounded-full bg-accent/6 blur-3xl" />

      <div className="relative px-7 py-6">
        <div className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
          Something worth a look
        </div>
        <h3 className="mt-2 text-[18px] font-semibold tracking-[-0.01em] leading-snug text-ink">
          Ahmedabad Satellite&rsquo;s Saturday looks different.
        </h3>
        <p className="mt-2.5 text-[13px] leading-[1.6] text-ink-muted max-w-[640px]">
          Sales were 18% lower than the day before, two kitchen staff weren&rsquo;t
          on the roster during the 7–9 PM peak, and delivery time stretched to
          56 min. The numbers line up — want me to walk through them?
        </p>

        <div className="mt-5 flex items-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={() =>
              onAsk("Walk me through what you saw at Ahmedabad on Saturday")
            }
            className={PRIMARY_BTN}
          >
            <span>Walk me through it</span>
            <ArrowRight
              className="h-3 w-3 transition-transform group-hover:translate-x-0.5"
              strokeWidth={2.25}
            />
          </button>
        </div>

        {/* Single trust footer — confidence on the left, feedback on the
           right. Same shape as the Day 15 hero so the dashboard reads
           consistently across modes. */}
        <div className="mt-5 border-t border-line/60 pt-3">
          <div className="flex items-center justify-between gap-3 flex-wrap text-[11.5px]">
            <button
              type="button"
              onClick={() => setWhyOpen((s) => !s)}
              aria-expanded={whyOpen}
              className="group flex shrink-0 items-center gap-1.5"
            >
              <span className="font-medium text-ink-muted">
                Reading raw data
              </span>
              <span className="text-ink-subtle">·</span>
              <span className="font-medium text-accent transition-colors group-hover:text-accent-hover">
                Why?
              </span>
              <ChevronDown
                className={`h-3 w-3 text-accent transition-transform ${
                  whyOpen ? "rotate-180" : ""
                }`}
                strokeWidth={2.5}
              />
            </button>

            {feedback === "idle" ? (
              <div className="flex items-center gap-1.5">
                <span className="text-ink-muted">
                  Surface issues like this?
                </span>
                <FeedbackButton
                  Icon={ThumbsUp}
                  label="Yes"
                  onClick={() => setFeedback("saved-yes")}
                />
                <FeedbackButton
                  Icon={ThumbsDown}
                  label="Not for me"
                  onClick={() => setFeedback("saved-no")}
                />
              </div>
            ) : (
              <div className="flex items-center gap-2 text-ink-muted shimmer-in">
                <Check className="h-3 w-3 text-positive" strokeWidth={3} />
                <span>
                  {feedback === "saved-yes"
                    ? "Saved — I'll keep surfacing things like this."
                    : "Saved — I'll deprioritize this kind of signal."}
                </span>
                <button
                  type="button"
                  onClick={() => setFeedback("idle")}
                  className="text-ink-subtle underline-offset-2 transition-colors hover:text-ink hover:underline"
                >
                  Undo
                </button>
              </div>
            )}
          </div>

          {whyOpen && (
            <div className="mt-3 border-l-2 border-accent/40 pl-4 shimmer-in">
              <ul className="space-y-1.5">
                {DAY1_SOURCES_READ.map((s) => (
                  <li
                    key={s}
                    className="flex items-start gap-2 text-[12.5px] text-ink-muted leading-relaxed"
                  >
                    <Check
                      className="mt-1 h-3 w-3 shrink-0 text-positive"
                      strokeWidth={2.75}
                    />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-2.5 flex items-center gap-1.5 text-[11px] text-ink-subtle">
                <Database className="h-3 w-3" strokeWidth={2.25} />
                <span>
                  I&rsquo;m still building a baseline — I can show what your
                  data says, but I haven&rsquo;t seen enough of your week to
                  call this normal or unusual yet.
                </span>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FeedbackButton({
  Icon,
  label,
  onClick,
}: {
  Icon: typeof ThumbsUp;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group inline-flex items-center gap-1 rounded-full border border-line bg-surface px-2.5 py-1 text-[11px] font-medium text-ink-muted transition-all hover:border-accent/40 hover:bg-accent-softer hover:text-accent-ink"
    >
      <Icon className="h-3 w-3" strokeWidth={2.5} />
      <span>{label}</span>
    </button>
  );
}

// ─── Day 1 brief player ──────────────────────────────────
// Plays a sample first, then asks if the user wants this daily.

const BRIEF_PHRASES = [
  "Good morning, Harshita — here's your read across 12 outlets.",
  "Saturday at Ahmedabad Satellite came in 18% under your other weekend.",
  "Two kitchen staff weren't on the roster — your delivery times took a hit.",
  "Paneer wrap is your top seller this week — 438 orders across 8 outlets.",
];

const BRIEF_MS = 9000;

type BriefState =
  | "idle"
  | "playing"
  | "paused"
  | "done"
  | "feedback-yes"
  | "feedback-no";

function Day1BriefPlayer() {
  const [state, setState] = useState<BriefState>("idle");
  const [progress, setProgress] = useState(0);
  const tickerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (state !== "playing") {
      if (tickerRef.current) clearInterval(tickerRef.current);
      tickerRef.current = null;
      return;
    }
    const tickMs = 80;
    const step = (100 * tickMs) / BRIEF_MS;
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

  const phrase =
    BRIEF_PHRASES[
      Math.min(Math.floor(progress / 25), BRIEF_PHRASES.length - 1)
    ];

  const reset = () => {
    setState("idle");
    setProgress(0);
  };

  // ── Idle: invite to hear sample
  if (state === "idle") {
    return (
      <button
        type="button"
        onClick={() => setState("playing")}
        className="group flex w-full items-center gap-3 rounded-2xl border border-accent/25 bg-accent-softer/30 px-5 py-3 text-left transition-colors hover:border-accent/40 hover:bg-accent-softer/50"
      >
        <span className="ai-gradient grid h-10 w-10 shrink-0 place-items-center rounded-full text-white shadow-[0_4px_14px_rgba(59,130,246,0.3)]">
          <Play className="h-4 w-4 translate-x-[1px]" strokeWidth={2.5} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-[13px] font-semibold leading-tight text-ink">
            Hear what your morning brief sounds like
          </div>
          <div className="mt-0.5 text-[11px] leading-tight text-ink-muted">
            60-second sample · narrated across all 12 outlets
          </div>
        </div>
        <ArrowRight
          className="h-3.5 w-3.5 shrink-0 text-ink-subtle transition-all group-hover:text-accent group-hover:translate-x-0.5"
          strokeWidth={2.25}
        />
      </button>
    );
  }

  // ── Playing / Paused: progress + transcript
  if (state === "playing" || state === "paused") {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-accent/30 bg-accent-softer/50 px-5 py-3">
        <button
          type="button"
          onClick={() =>
            setState((s) => (s === "playing" ? "paused" : "playing"))
          }
          className="ai-gradient grid h-10 w-10 shrink-0 place-items-center rounded-full text-white shadow-[0_4px_14px_rgba(59,130,246,0.3)]"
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
              {Math.ceil((BRIEF_MS / 1000) * (1 - progress / 100))}s
            </span>
          </div>
          <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-line">
            <div
              className="h-full ai-gradient transition-[width] duration-100"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-1.5 truncate text-[11.5px] italic text-ink-muted leading-tight">
            &ldquo;{phrase}&rdquo;
          </div>
        </div>
        <button
          type="button"
          onClick={reset}
          className="shrink-0 self-start text-[10.5px] font-medium text-ink-subtle transition-colors hover:text-ink"
        >
          Stop
        </button>
      </div>
    );
  }

  // ── Done: feedback
  if (state === "done") {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-accent/25 bg-accent-softer/30 px-5 py-3 shimmer-in">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-positive-soft text-positive">
          <Check className="h-4 w-4" strokeWidth={2.75} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-[13px] font-semibold leading-tight text-ink">
            Want this every weekday at 8 AM?
          </div>
          <div className="mt-0.5 text-[11px] leading-tight text-ink-muted">
            I&rsquo;ll narrate a fresh brief like this one, every morning.
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => setState("feedback-yes")}
            className="group inline-flex items-center gap-1 rounded-full bg-accent px-3 py-1.5 text-[11.5px] font-semibold text-white transition-colors hover:bg-accent-hover"
          >
            <ThumbsUp className="h-3 w-3" strokeWidth={2.5} />
            <span>Yes, daily</span>
          </button>
          <button
            type="button"
            onClick={() => setState("feedback-no")}
            className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-3 py-1.5 text-[11.5px] font-medium text-ink-muted transition-colors hover:border-accent/40 hover:text-accent-ink"
          >
            <span>Maybe later</span>
          </button>
        </div>
      </div>
    );
  }

  // ── Saved
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface px-5 py-3 shimmer-in">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-positive-soft text-positive">
        <Check className="h-4 w-4" strokeWidth={2.75} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-[13px] font-semibold leading-tight text-ink">
          {state === "feedback-yes"
            ? "Great — your first brief drops Thursday at 8 AM."
            : "No problem — you can turn this on anytime from settings."}
        </div>
        <div className="mt-0.5 text-[11px] leading-tight text-ink-muted">
          {state === "feedback-yes"
            ? "I'll narrate it fresh every weekday morning."
            : "Your dashboard still has everything you need."}
        </div>
      </div>
      <button
        type="button"
        onClick={reset}
        className="group inline-flex shrink-0 items-center gap-1 text-[10.5px] font-medium text-ink-subtle transition-colors hover:text-ink"
      >
        <RotateCcw
          className="h-3 w-3 transition-transform group-hover:-rotate-45"
          strokeWidth={2.25}
        />
        <span>Replay sample</span>
      </button>
    </div>
  );
}

// ─── Outlets grid — 6 in 3×2, compact ────────────────────

function OutletGridDay1({ onAsk }: { onAsk: (q: string) => void }) {
  const ranked = [...OUTLETS]
    .sort((a, b) => b.todaySales - a.todaySales)
    .slice(0, 6);
  const remaining = OUTLETS.length - ranked.length;

  return (
    <div className="rounded-2xl border border-line bg-surface overflow-hidden">
      <div className="flex items-center justify-between border-b border-line/60 px-4 py-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-3 w-3 text-ink-subtle" strokeWidth={2.5} />
          <span className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
            Today by outlet
          </span>
        </div>
        <button
          type="button"
          onClick={() => onAsk(`Compare all ${OUTLETS.length} outlets today`)}
          className="group flex items-center gap-1 text-[11px] font-medium text-accent transition-colors hover:text-accent-hover"
        >
          <span>See all {OUTLETS.length}</span>
          <ArrowRight
            className="h-3 w-3 transition-transform group-hover:translate-x-0.5"
            strokeWidth={2.5}
          />
        </button>
      </div>

      <div className="grid grid-cols-1 gap-px bg-line/60 @md:grid-cols-2 @2xl:grid-cols-3">
        {ranked.map((outlet, i) => (
          <button
            key={outlet.id}
            type="button"
            onClick={() => onAsk(`Tell me about ${outlet.name}`)}
            className="group flex items-center gap-2.5 bg-surface px-4 py-2 text-left transition-colors hover:bg-accent-softer/30"
          >
            <span
              className="tabular w-4 shrink-0 text-center text-[10.5px] font-semibold text-ink-subtle"
              aria-hidden
            >
              {i + 1}
            </span>
            <div className="min-w-0 flex-1">
              <div className="truncate text-[12.5px] font-semibold text-ink leading-tight">
                {outlet.name}
              </div>
              <div className="mt-0.5 truncate text-[10.5px] text-ink-subtle leading-tight">
                {outlet.city}
              </div>
            </div>
            <span className="tabular shrink-0 text-[11.5px] font-semibold text-ink">
              {formatRupees(outlet.todaySales)}
            </span>
          </button>
        ))}
      </div>

      {remaining > 0 && (
        <div className="border-t border-line/60 px-4 py-2 text-[10.5px] text-ink-subtle">
          +{remaining} more outlets · ranked by today&rsquo;s sales
        </div>
      )}
    </div>
  );
}
