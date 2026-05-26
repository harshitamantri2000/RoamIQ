"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Sparkles,
  Mic,
  MicOff,
  Send,
  CornerDownLeft,
  ChevronRight,
  ArrowUpRight,
  ArrowLeft,
  Check,
  CircleCheck,
  CircleAlert,
  Search,
  Banknote,
  Lightbulb,
  Database,
  History,
  ShieldCheck,
  Mail,
  MessageCircle,
  RotateCcw,
  Zap,
  Wrench,
  Mountain,
  TrendingUp,
  ThumbsUp,
  ThumbsDown,
  CalendarClock,
  Info,
  Globe2,
  Building2,
  Layers,
  X,
  ChevronDown,
} from "lucide-react";
import {
  initialResponse,
  matchUserInput,
  respondTo,
  investigationForOutletId,
  type AIResponse,
  type ChatMode,
  type ConversationOption,
  type OptionIcon,
  type RevealedSection,
} from "./chat-flow";
import {
  NO_DATA_INVESTIGATION,
  type ActionDifficulty,
  type DecisionOption,
  type Investigation,
} from "@/app/_data/investigations";
import { useSpeechRecognition } from "./useSpeechRecognition";
import {
  ALL_SCOPE,
  outletsForScope,
  sameScope,
  scopeProportion,
  scopeShape,
  scopeShortLabel,
  type Scope,
} from "@/app/_data/scope";
import { OUTLETS } from "@/app/_data/outlets";
import { ScopeBar } from "./ScopeBar";
import { ChainRollupView, ComparisonTable } from "./ScopeViews";

// ─── Types ───────────────────────────────────────────────

type UserTurn = { kind: "user"; id: number; text: string };
type AiTurn = {
  kind: "ai";
  id: number;
  response: AIResponse;
  investigation: Investigation;
};
type Turn = UserTurn | AiTurn;

type View = "thread" | "brief" | "sent";

// ─── Thinking phase ──────────────────────────────────────
// Total time between user message and AI reveal. Tuned to feel intentional
// without making the user wait — long enough for the eye to read the progressive
// status, short enough that it never feels like the app is stuck.
const THINKING_REVEAL_MS = 1800;

const THINKING_STEPS: { at: number; label: string }[] = [
  { at: 0, label: "Reading your POS data…" },
  { at: 450, label: "Cross-checking Swiggy + Zomato…" },
  { at: 900, label: "Reading reviews and roster…" },
  { at: 1350, label: "Forming the answer…" },
];

function FALLBACK_INVESTIGATION(): Investigation {
  // Honest fallback: when we can't match the query/outlet to a real mocked investigation,
  // surface that explicitly instead of pretending it's Ahmedabad.
  return NO_DATA_INVESTIGATION;
}

const SUGGESTIONS_DAY15 = [
  "How did the weekend go across the chain?",
  "Compare my Gujarat outlets",
  "Which outlet needs me next?",
  "Why is the paneer wrap surging?",
];

const SUGGESTIONS_DAY1 = [
  "Show me a summary across all 12 outlets",
  "Which outlets had the most refunds this week?",
  "Compare Gujarat vs Maharashtra",
  "What does my POS say about Saturday?",
];

// Suggestions tuned to the active scope so the empty state is contextual rather than generic.
function suggestionsForScope(scope: Scope, mode: ChatMode): string[] {
  const shape = scopeShape(scope);
  if (shape === "chain") {
    return mode === "day1" ? SUGGESTIONS_DAY1 : SUGGESTIONS_DAY15;
  }
  if (shape === "single") {
    const outlet = outletsForScope(scope)[0];
    const name = outlet ? outlet.name : "this outlet";
    return [
      `How is ${name} doing today?`,
      `Why did ${name} have that weekend?`,
      `Compare ${name} to its peers`,
      `Has this happened at ${name} before?`,
    ];
  }
  // compare / group
  return [
    `Compare these ${outletsForScope(scope).length} outlets`,
    `Which of these needs me first?`,
    `Are they showing the same pattern?`,
    `Widen to all 12 outlets`,
  ];
}

// ─── Main export ─────────────────────────────────────────

export default function ChatExperience({
  mode,
  initialQuery,
  initialView = "thread",
  onClose,
}: {
  mode: ChatMode;
  initialQuery?: string;
  initialView?: View;
  onClose?: () => void;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-[820px] px-8 py-10 text-ink-muted">
          Loading…
        </div>
      }
    >
      <ChatInner
        mode={mode}
        initialQuery={initialQuery}
        initialView={initialView}
        onClose={onClose}
      />
    </Suspense>
  );
}

function ChatInner({
  mode,
  initialQuery,
  initialView,
  onClose,
}: {
  mode: ChatMode;
  initialQuery?: string;
  initialView: View;
  onClose?: () => void;
}) {
  const router = useRouter();
  const params = useSearchParams();
  const initialQ = initialQuery ?? params.get("q") ?? "";

  const [scope, setScope] = useState<Scope>(() => {
    const q = initialQ.trim();
    if (!q) return ALL_SCOPE;
    const r = initialResponse(q, mode, ALL_SCOPE);
    return r.scope;
  });

  // Turns start with just the user message; the AI turn is queued as
  // `pendingAi` and revealed after the thinking phase. This gives the
  // progressive-fetching feel users expect from Claude / ChatGPT / Notion AI.
  const [turns, setTurns] = useState<Turn[]>(() => {
    const q = initialQ.trim();
    if (!q) return [];
    return [{ kind: "user", id: Date.now(), text: q }];
  });
  const [pendingAi, setPendingAi] = useState<AiTurn | null>(() => {
    const q = initialQ.trim();
    if (!q) return null;
    const { investigation, response } = initialResponse(q, mode, ALL_SCOPE);
    return { kind: "ai", id: Date.now() + 1, response, investigation };
  });
  const [draft, setDraft] = useState("");
  const [view, setView] = useState<View>(initialView);
  const scrollerRef = useRef<HTMLDivElement>(null);

  // When a pending AI turn is set, reveal it after the thinking phase
  useEffect(() => {
    if (!pendingAi) return;
    const id = setTimeout(() => {
      setTurns((prev) => [...prev, pendingAi]);
      setPendingAi(null);
    }, THINKING_REVEAL_MS);
    return () => clearTimeout(id);
  }, [pendingAi]);

  // Helper used everywhere that produces a user turn + AI response
  const queueAi = (userText: string, aiTurn: AiTurn) => {
    // If a prior AI was still pending, flush it to turns so it isn't lost
    setTurns((prev) =>
      pendingAi
        ? [...prev, pendingAi, { kind: "user", id: Date.now(), text: userText }]
        : [...prev, { kind: "user", id: Date.now(), text: userText }]
    );
    setPendingAi(aiTurn);
  };

  useEffect(() => {
    if (initialQuery !== undefined) return;
    if (initialQ.trim().length > 0) {
      router.replace(mode === "day1" ? "/chat-day1" : "/chat-day15");
    }
  }, [initialQ, router, mode, initialQuery]);

  // Latest AI turn — used for sticky draft CTA and ongoing investigation context.
  // Includes the pending AI so the brief view + composer affordances reflect the
  // newest investigation even while the thinking phase is still playing.
  const latestAi = useMemo(() => {
    if (pendingAi) return pendingAi;
    for (let i = turns.length - 1; i >= 0; i--) {
      const t = turns[i];
      if (t.kind === "ai") return t;
    }
    return null;
  }, [turns, pendingAi]);

  const sendFreeform = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    // If there's already an active investigation, this might be a correction to it
    const activeInv = latestAi ? latestAi.investigation : null;
    const { investigation, response, scope: nextScope } = matchUserInput(
      trimmed,
      activeInv,
      mode,
      scope
    );
    if (!sameScope(nextScope, scope)) setScope(nextScope);
    queueAi(trimmed, {
      kind: "ai",
      id: Date.now() + 1,
      response,
      investigation,
    });
    setDraft("");
  };

  const tapOption = (option: ConversationOption, investigation: Investigation) => {
    const response = respondTo(investigation, option.intent, mode, scope);
    // Commit any scope shift the response carries.
    if (response.scopeShift && !sameScope(response.scopeShift, scope)) {
      setScope(response.scopeShift);
    }
    // If we narrowed to a single outlet, swap the investigation to match the new topic
    // so subsequent corrections + briefs key off the right context.
    let nextInvestigation = investigation;
    if (typeof option.intent === "object" && option.intent.kind === "narrow") {
      nextInvestigation =
        investigationForOutletId(option.intent.outletId) ?? investigation;
    } else if (
      typeof option.intent === "object" &&
      option.intent.kind === "set-scope" &&
      option.intent.scope.kind === "outlets" &&
      option.intent.scope.outletIds.length === 1
    ) {
      nextInvestigation =
        investigationForOutletId(option.intent.scope.outletIds[0]) ?? investigation;
    }

    // Special case: tapping the "Draft for X" intent should open the BriefView directly
    if (
      typeof option.intent === "object" &&
      option.intent.kind === "act" &&
      (option.intent.optionId === "brief-manager" ||
        option.intent.optionId === "joint-brief")
    ) {
      queueAi(option.label, {
        kind: "ai",
        id: Date.now() + 1,
        response,
        investigation: nextInvestigation,
      });
      setView("brief");
      return;
    }
    queueAi(option.label, {
      kind: "ai",
      id: Date.now() + 1,
      response,
      investigation: nextInvestigation,
    });
  };

  // Scope picker → applies a scope change AND streams a fresh response in the new scope.
  const applyScopeChange = (next: Scope) => {
    if (sameScope(next, scope)) return;
    setScope(next);
    const activeInv = latestAi ? latestAi.investigation : null;
    const response = respondTo(
      activeInv ?? FALLBACK_INVESTIGATION(),
      { kind: "set-scope", scope: next },
      mode,
      next
    );
    // If new scope narrows to a single outlet (any kind: outlets, or status that resolves to 1),
    // attach the right investigation so corrections + briefs match.
    let investigation = activeInv ?? FALLBACK_INVESTIGATION();
    const resolved = outletsForScope(next);
    if (resolved.length === 1) {
      investigation = investigationForOutletId(resolved[0].id) ?? investigation;
    }
    queueAi(`Switch focus to ${scopeShortLabel(next)}`, {
      kind: "ai",
      id: Date.now() + 1,
      response,
      investigation,
    });
  };

  const drillIntoOutlet = (outletId: string) => {
    const activeInv = latestAi ? latestAi.investigation : null;
    const response = respondTo(
      activeInv ?? FALLBACK_INVESTIGATION(),
      { kind: "narrow", outletId },
      mode,
      scope
    );
    if (response.scopeShift) setScope(response.scopeShift);
    const outlet = outletsForScope({ kind: "outlets", outletIds: [outletId] })[0];
    const label = outlet ? `Dig into ${outlet.name}` : "Dig into this outlet";
    const investigation =
      investigationForOutletId(outletId) ?? activeInv ?? FALLBACK_INVESTIGATION();
    queueAi(label, {
      kind: "ai",
      id: Date.now() + 1,
      response,
      investigation,
    });
  };

  const openDraftFromSticky = () => {
    setView("brief");
  };

  useEffect(() => {
    if (!scrollerRef.current) return;
    const scroller = scrollerRef.current;
    const latestUser = scroller.querySelector<HTMLElement>(
      '[data-latest-user="true"]'
    );
    if (latestUser) {
      // Scroll the latest user message just below the top of the viewport,
      // so the new AI response below it has room to breathe.
      const top = latestUser.offsetTop - 8;
      scroller.scrollTo({ top, behavior: "smooth" });
    } else {
      scroller.scrollTo({
        top: scroller.scrollHeight,
        behavior: "smooth",
      });
    }
    // Also scroll when the thinking placeholder appears/disappears so the
    // user sees the progressive status without manually scrolling.
  }, [turns.length, pendingAi !== null]);

  const showStickyDraft =
    view === "thread" &&
    !!latestAi &&
    latestAi.response.showDraftCTA === true;

  return (
    <div className="flex h-full flex-col">
      {onClose ? <PanelCloseHeader onClose={onClose} /> : <ChatTopBar mode={mode} />}

      {view === "brief" && latestAi ? (
        <BriefView
          investigation={latestAi.investigation}
          onBack={() => setView("thread")}
          onSend={() => setView("sent")}
        />
      ) : view === "sent" && latestAi ? (
        <SentConfirmation
          investigation={latestAi.investigation}
          onBack={() => setView("thread")}
        />
      ) : (
        <>
          <ScopeBar scope={scope} onChange={applyScopeChange} />

          <div ref={scrollerRef} className="relative flex-1 overflow-y-auto">
            <div className="mx-auto w-full max-w-[760px] px-6 py-6">
              {turns.length === 0 && (
                <EmptyState
                  mode={mode}
                  scope={scope}
                  onPick={sendFreeform}
                  suggestions={suggestionsForScope(scope, mode)}
                  compact={onClose !== undefined}
                />
              )}

              {turns.map((turn, i) => {
                const lastTurnIsAi =
                  turns[turns.length - 1]?.kind === "ai" && !pendingAi;
                return turn.kind === "user" ? (
                  <UserBubble
                    key={turn.id}
                    text={turn.text}
                    isLatestUser={
                      // Mark the latest user-bubble so the auto-scroll lands here.
                      // When there's a pending AI, the latest user is the bottom-most
                      // message above the thinking placeholder.
                      pendingAi
                        ? i === turns.length - 1
                        : i === turns.length - 1 ||
                          (i === turns.length - 2 && lastTurnIsAi)
                    }
                  />
                ) : (
                  <AiTurnView
                    key={turn.id}
                    turn={turn}
                    mode={mode}
                    onPickOption={tapOption}
                    onPushback={sendFreeform}
                    onDrillOutlet={drillIntoOutlet}
                  />
                );
              })}

              {pendingAi && <ThinkingTurnView />}

              <div className="h-24" />
            </div>
          </div>

          {showStickyDraft && latestAi && (
            <StickyDraftCTA
              investigation={latestAi.investigation}
              onClick={openDraftFromSticky}
            />
          )}

          <ChatComposer
            value={draft}
            onChange={setDraft}
            onSend={() => sendFreeform(draft)}
          />
        </>
      )}
    </div>
  );
}

// ─── Panel mode header (close only, blends with dashboard) ───

function PanelCloseHeader({ onClose }: { onClose: () => void }) {
  return (
    <div className="shrink-0 flex items-center justify-between border-b border-line px-5 py-3.5">
      <span className="font-semibold tracking-tight text-ink text-[13px]">
        Copilot
      </span>
      <button
        type="button"
        onClick={onClose}
        className="grid h-8 w-8 place-items-center rounded-lg text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
        aria-label="Close"
      >
        <X className="h-4 w-4" strokeWidth={2.25} />
      </button>
    </div>
  );
}

// ─── Top bar with Back + mode pill ───────────────────────

function ChatTopBar({ mode }: { mode: ChatMode }) {
  const router = useRouter();
  const otherRoute = mode === "day1" ? "/chat-day15" : "/chat-day1";
  const otherLabel = mode === "day1" ? "Day 15" : "Day 2";

  return (
    <div className="shrink-0 border-b border-line bg-surface">
      <div className="mx-auto flex h-12 w-full max-w-[760px] items-center justify-between px-6">
        <button
          type="button"
          onClick={() => router.push("/today")}
          className="group flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-[13px] font-medium text-ink-muted transition-all hover:border-accent/30 hover:bg-accent-softer hover:text-accent-ink"
        >
          <ArrowLeft
            className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5"
            strokeWidth={2.25}
          />
          <span>Back to Today</span>
        </button>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-full bg-surface-muted/60 px-2.5 py-1">
            <span
              className={`inline-block h-1.5 w-1.5 rounded-full ${
                mode === "day1" ? "bg-warning" : "bg-positive"
              }`}
            />
            <span className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
              {mode === "day1" ? "Day 2 · learning" : "Day 15 · trained"}
            </span>
          </div>
          <button
            type="button"
            onClick={() => router.push(otherRoute)}
            className="text-[10.5px] font-medium text-ink-subtle underline-offset-2 transition-colors hover:text-accent hover:underline"
            title="Demo only: switch chat-trained state"
          >
            View as {otherLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Empty state ─────────────────────────────────────────

function EmptyState({
  mode,
  scope,
  onPick,
  suggestions,
  compact,
}: {
  mode: ChatMode;
  scope: Scope;
  onPick: (q: string) => void;
  suggestions: string[];
  compact?: boolean;
}) {
  const shape = scopeShape(scope);
  const outlets = outletsForScope(scope);
  const scopeText =
    shape === "chain"
      ? "all 12 outlets"
      : shape === "single"
      ? outlets[0]?.name ?? "one outlet"
      : `${outlets.length} outlets`;
  if (compact) {
    return (
      <div className="shimmer-in">
        <h3 className="text-[15px] font-semibold text-ink">
          {shape === "single"
            ? `Ask about ${scopeText}`
            : shape === "chain"
            ? "Ask anything across the chain"
            : `Ask across these ${outlets.length} outlets`}
        </h3>
        <p className="mt-1 text-[13px] text-ink-muted">
          {shape === "single"
            ? "Deep investigation, manager brief, follow-ups — anything for this outlet."
            : shape === "chain"
            ? "Plain English. Comparisons, rollups, anything across your outlets."
            : "Side-by-side answers. RoamIQ will highlight the outlier."}
        </p>
        <div className="mt-4 space-y-2">
          {suggestions.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onPick(s)}
              className="group flex w-full items-center justify-between gap-3 rounded-lg border border-line bg-surface px-4 py-2.5 text-left text-[13px] text-ink transition-all hover:border-accent/30 hover:bg-accent-softer"
            >
              <span>{s}</span>
              <ArrowUpRight
                className="h-3.5 w-3.5 shrink-0 text-ink-subtle transition-all group-hover:text-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                strokeWidth={2.25}
              />
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="shimmer-in">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-line bg-surface">
          <Sparkles className="h-4 w-4 text-accent" strokeWidth={2.5} />
        </span>
        <div>
          <div className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
            RoamIQ
          </div>
          {mode === "day1" ? (
            <>
              <h2 className="mt-0.5 text-[24px] font-semibold tracking-[-0.01em] text-ink leading-tight">
                I&rsquo;m still learning your business.
              </h2>
              <p className="mt-1.5 text-[13px] text-ink-muted leading-relaxed">
                I&rsquo;ve been syncing with your POS, Swiggy, Zomato and reviews for{" "}
                <span className="font-semibold text-ink">2 days</span>. I can read what your
                sources say, but I can&rsquo;t yet tell you what&rsquo;s normal. Ask me
                anything — I&rsquo;ll be honest about what I do and don&rsquo;t know.
              </p>
              <p className="mt-2 text-[11px] text-ink-subtle leading-relaxed">
                Right now looking at <span className="font-semibold text-ink">{scopeText}</span>. Use the chip above to change.
              </p>
            </>
          ) : (
            <>
              <h2 className="mt-0.5 text-[24px] font-semibold tracking-[-0.01em] text-ink leading-tight">
                Hi Harshita, what would you like to look at?
              </h2>
              <p className="mt-1.5 text-[13px] text-ink-muted leading-relaxed">
                {shape === "single"
                  ? `We're zoomed in on ${scopeText}. Ask about today, this weekend, the staff, or anything else.`
                  : shape === "chain"
                  ? `Right now I'm watching all 12 outlets across Gujarat & Maharashtra. Ask a chain-wide question, or narrow the scope using the chip above.`
                  : `Looking across ${scopeText}. I'll show side-by-side answers and call out the outlier — use the chip above to widen or narrow.`}
              </p>
            </>
          )}
        </div>
      </div>

      <div className="mt-6 ml-11 space-y-2">
        {suggestions.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => onPick(s)}
            className="group flex w-full items-center justify-between gap-3 rounded-xl border border-line bg-surface px-4 py-2.5 text-left text-[13px] text-ink transition-all hover:border-accent/30 hover:bg-accent-softer"
          >
            <span>{s}</span>
            <ArrowUpRight
              className="h-3.5 w-3.5 shrink-0 text-ink-subtle transition-all group-hover:text-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              strokeWidth={2.25}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── User bubble ─────────────────────────────────────────

function UserBubble({
  text,
  isLatestUser,
}: {
  text: string;
  isLatestUser?: boolean;
}) {
  return (
    <div
      data-latest-user={isLatestUser ? "true" : undefined}
      className="mb-6 flex justify-end shimmer-in scroll-mt-4"
    >
      <div className="max-w-[80%] rounded-2xl rounded-tr-md bg-accent-soft px-4 py-2.5 text-[13px] text-accent-ink leading-snug">
        {text}
      </div>
    </div>
  );
}

// ─── Confidence row — mode-aware.
// Day 1  = qualitative ("Reading raw data") because no baseline exists yet.
// Day 15 = percentage + Why? expansion, mirroring the hero card so the
//          chat answer and the dashboard surface trust the same way.

const CONFIDENCE_SCORE: Record<Investigation["confidence"], number> = {
  high: 92,
  medium: 76,
  low: 62,
};

function ConfidenceRow({
  mode,
  investigation,
  sourcesNote,
}: {
  mode: ChatMode;
  investigation: Investigation;
  sourcesNote?: string;
}) {
  const [whyOpen, setWhyOpen] = useState(false);

  if (mode === "day1") {
    // Same shape as the Day 15 row below — just qualitative copy instead of
    // a percentage. Keeps the two modes visually consistent.
    return (
      <div className="mt-3">
        <button
          type="button"
          onClick={() => setWhyOpen((s) => !s)}
          aria-expanded={whyOpen}
          className="group flex items-center gap-1.5 text-[11px]"
        >
          <span className="font-medium text-ink-muted">Reading raw data</span>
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

        {whyOpen && (
          <div className="mt-2 border-l-2 border-accent/40 pl-4 shimmer-in">
            {sourcesNote && (
              <p className="flex items-center gap-1.5 text-[12px] text-ink-muted">
                <Database className="h-3 w-3" strokeWidth={2.25} />
                <span>Reading from {sourcesNote}</span>
              </p>
            )}
            <p className="mt-2 text-[12px] leading-relaxed text-ink-muted">
              I&rsquo;m still building a baseline — I can show what your data
              says, but I haven&rsquo;t seen enough of your week to call this
              normal or unusual yet.
            </p>
          </div>
        )}
      </div>
    );
  }

  // Day 15 — percentage + Why? expansion
  const score = CONFIDENCE_SCORE[investigation.confidence];
  return (
    <div className="mt-3">
      <button
        type="button"
        onClick={() => setWhyOpen((s) => !s)}
        aria-expanded={whyOpen}
        className="group flex items-center gap-1.5 text-[11px]"
      >
        <span className="font-medium text-ink-muted">AI confidence</span>
        <span className="tabular font-semibold text-ink">{score}%</span>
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

      {whyOpen && (
        <div className="mt-2 border-l-2 border-accent/40 pl-4 shimmer-in">
          <ul className="space-y-1.5">
            {investigation.confidenceChecks.map((c) => (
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
          {sourcesNote && (
            <p className="mt-2.5 flex items-center gap-1.5 text-[11px] text-ink-subtle">
              <Database className="h-3 w-3" strokeWidth={2.25} />
              <span>Cross-checked across {sourcesNote}</span>
            </p>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Thinking turn — progressive status before the AI reveals ─

function ThinkingTurnView() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timers = THINKING_STEPS.slice(1).map((s, i) =>
      setTimeout(() => setStep(i + 1), s.at),
    );
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div className="mb-8 flex items-start gap-3 shimmer-in" aria-live="polite">
      <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-md border border-line bg-surface">
        <Sparkles
          className="h-3.5 w-3.5 text-accent animate-pulse"
          strokeWidth={2.5}
        />
      </span>
      <div className="min-w-0 flex-1">
        <div className="mb-2 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
          RoamIQ
        </div>
        <ol className="space-y-1.5">
          {THINKING_STEPS.map((s, i) => {
            const isDone = i < step;
            const isActive = i === step;
            return (
              <li
                key={s.label}
                className={`flex items-center gap-2 text-[12.5px] transition-colors ${
                  isDone
                    ? "text-ink-muted"
                    : isActive
                      ? "text-ink"
                      : "text-ink-subtle"
                }`}
              >
                <span className="grid h-3.5 w-3.5 shrink-0 place-items-center">
                  {isDone ? (
                    <Check
                      className="h-3 w-3 text-positive"
                      strokeWidth={2.75}
                    />
                  ) : isActive ? (
                    <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
                  ) : (
                    <span className="inline-block h-1 w-1 rounded-full bg-ink-subtle/40" />
                  )}
                </span>
                <span>{s.label}</span>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

// ─── AI turn ─────────────────────────────────────────────

function AiTurnView({
  turn,
  mode,
  onPickOption,
  onPushback,
  onDrillOutlet,
}: {
  turn: AiTurn;
  mode: ChatMode;
  onPickOption: (option: ConversationOption, investigation: Investigation) => void;
  onPushback: (note: string) => void;
  onDrillOutlet: (outletId: string) => void;
}) {
  const { response, investigation } = turn;
  const [feedback, setFeedback] = useState<
    "idle" | "awaiting-note" | "thanks-up" | "thanks-down"
  >("idle");

  const showFooter =
    !!response.sourcesLine ||
    (response.reveal?.kind !== "act-confirmation" && response.reveal?.kind !== "decision-options");

  const onThumbsUp = () => {
    persistFeedback(turn.id, "up");
    setFeedback("thanks-up");
  };

  const onThumbsDown = () => {
    setFeedback("awaiting-note");
  };

  const onSubmitNote = (note: string) => {
    persistFeedback(turn.id, "down", note);
    setFeedback("thanks-down");
    onPushback(note);
  };

  return (
    <div className="mb-8 flex items-start gap-3 shimmer-in">
      <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-md border border-line bg-surface">
        <Sparkles className="h-3.5 w-3.5 text-accent" strokeWidth={2.5} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="mb-1.5 flex items-center gap-2 flex-wrap">
          <div className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
            RoamIQ
          </div>
          {response.scope && <TurnScopeChip scope={response.scope} />}
        </div>

        <p className="text-[15px] leading-[1.55] text-ink">{response.text}</p>

        {response.recurringFlag && (
          <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-warning/30 bg-warning-soft/40 px-3 py-1">
            <RotateCcw className="h-3 w-3 text-warning" strokeWidth={2.5} />
            <span className="text-[11px] font-medium text-ink">
              {response.recurringFlag}
            </span>
          </div>
        )}

        {response.bullets && response.bullets.length > 0 && (
          <ul className="mt-3 space-y-1.5">
            {response.bullets.map((b, i) => (
              <li
                key={i}
                className="flex items-start gap-2 text-[13px] leading-snug text-ink"
              >
                <span className="mt-1.5 inline-block h-1 w-1 shrink-0 rounded-full bg-accent" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        )}

        {response.caveat && (
          <div className="mt-3 flex items-start gap-2 rounded-lg bg-warning-soft/40 px-3 py-2">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" strokeWidth={2.25} />
            <p className="text-[11px] leading-snug text-ink-muted">{response.caveat}</p>
          </div>
        )}

        <ConfidenceRow
          mode={mode}
          investigation={investigation}
          sourcesNote={response.sourcesLine}
        />

        {response.reveal && (
          <div className="mt-4">
            <RevealedSectionView
              section={response.reveal}
              onDrillOutlet={onDrillOutlet}
            />
          </div>
        )}

        {showFooter && (
          <div className="mt-3 flex flex-wrap items-center gap-3 text-[10.5px] text-ink-subtle">
            {/* Sources moved into ConfidenceRow above to keep one place for trust signals. */}
            <ThumbsRow
              state={feedback}
              onUp={onThumbsUp}
              onDown={onThumbsDown}
            />
          </div>
        )}

        {feedback === "awaiting-note" && (
          <FeedbackNotePanel
            onSubmit={onSubmitNote}
            onCancel={() => setFeedback("idle")}
          />
        )}

        {response.options.length > 0 && (
          <div className="mt-3">
            <OptionCardList
              options={response.options}
              onPick={(opt) => onPickOption(opt, investigation)}
            />
          </div>
        )}
      </div>
    </div>
  );
}

function ThumbsRow({
  state,
  onUp,
  onDown,
}: {
  state: "idle" | "awaiting-note" | "thanks-up" | "thanks-down";
  onUp: () => void;
  onDown: () => void;
}) {
  if (state === "thanks-up") {
    return (
      <span className="inline-flex items-center gap-1 text-ink-muted">
        <Check className="h-3 w-3 text-positive" strokeWidth={2.5} />
        <span>Thanks — saved.</span>
      </span>
    );
  }
  if (state === "thanks-down") {
    return (
      <span className="inline-flex items-center gap-1 text-ink-muted">
        <Check className="h-3 w-3 text-positive" strokeWidth={2.5} />
        <span>Saved — learning from that.</span>
      </span>
    );
  }
  if (state === "awaiting-note") {
    return (
      <span className="inline-flex items-center gap-1 text-ink-muted">
        <Info className="h-3 w-3" strokeWidth={2.5} />
        <span>Tell me what I missed below</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5">
      <span>Helpful?</span>
      <button
        type="button"
        aria-label="Helpful"
        onClick={onUp}
        className="grid h-5 w-5 place-items-center rounded text-ink-subtle transition-colors hover:bg-accent-softer hover:text-accent-ink"
      >
        <ThumbsUp className="h-3 w-3" strokeWidth={2.25} />
      </button>
      <button
        type="button"
        aria-label="Not helpful"
        onClick={onDown}
        className="grid h-5 w-5 place-items-center rounded text-ink-subtle transition-colors hover:bg-accent-softer hover:text-accent-ink"
      >
        <ThumbsDown className="h-3 w-3" strokeWidth={2.25} />
      </button>
    </span>
  );
}

function FeedbackNotePanel({
  onSubmit,
  onCancel,
}: {
  onSubmit: (note: string) => void;
  onCancel: () => void;
}) {
  const [note, setNote] = useState("I knew Karan was off Saturday");

  const submit = () => {
    const trimmed = note.trim();
    if (!trimmed) return;
    onSubmit(trimmed);
  };

  return (
    <div className="mt-3 rounded-lg border border-line bg-canvas p-3 shimmer-in">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-ink">
        <ThumbsDown className="h-3 w-3 text-ink-muted" strokeWidth={2.5} />
        <span>What should I have caught?</span>
      </div>
      <div className="mt-1 text-[11px] text-ink-muted leading-snug">
        Tell me what was missing — I&rsquo;ll save it and rethink the answer.
      </div>
      <div className="mt-2.5 flex items-center gap-2">
        <input
          type="text"
          autoFocus
          value={note}
          onChange={(e) => setNote(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              submit();
            } else if (e.key === "Escape") {
              onCancel();
            }
          }}
          placeholder='e.g. "I knew Karan was off Saturday"'
          className="flex-1 rounded-lg border border-line bg-surface px-3 py-1.5 text-[13px] text-ink placeholder:text-ink-subtle focus:border-accent/40 focus:outline-none focus:shadow-[0_0_0_3px_rgba(59,130,246,0.08)]"
        />
        <button
          type="button"
          onClick={submit}
          disabled={!note.trim()}
          className="grid h-7 w-7 place-items-center rounded-lg bg-accent text-white transition-colors hover:bg-accent-hover disabled:opacity-40"
          aria-label="Send"
        >
          <Send className="h-3 w-3" strokeWidth={2.5} />
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="text-[11px] text-ink-subtle transition-colors hover:text-ink"
        >
          Skip
        </button>
      </div>
    </div>
  );
}

function persistFeedback(turnId: number, value: "up" | "down", note?: string) {
  if (typeof window === "undefined") return;
  try {
    const key = "roamiq-chat-feedback";
    const existing = JSON.parse(localStorage.getItem(key) ?? "[]");
    existing.push({ turnId, value, note, ts: Date.now() });
    localStorage.setItem(key, JSON.stringify(existing));
  } catch {
    // best-effort
  }
}

// ─── Option cards (Swiggy / Zomato menu style) ───────────

const ICONS: Record<OptionIcon, typeof Search> = {
  search: Search,
  banknote: Banknote,
  lightbulb: Lightbulb,
  database: Database,
  history: History,
  shield: ShieldCheck,
  alert: CircleAlert,
  mail: Mail,
  check: CircleCheck,
  trend: TrendingUp,
  "scope-narrow": Building2,
  "scope-widen": Globe2,
  "scope-compare": Layers,
};

function OptionCardList({
  options,
  onPick,
}: {
  options: ConversationOption[];
  onPick: (opt: ConversationOption) => void;
}) {
  return (
    <div className="flex flex-col">
      {options.map((opt, i) => {
        const Icon = ICONS[opt.icon] ?? Search;
        const isCorrection =
          typeof opt.intent === "object" && opt.intent.kind === "correction";
        return (
          <button
            key={`${opt.label}-${i}`}
            type="button"
            onClick={() => onPick(opt)}
            className={`group flex w-full items-center gap-2.5 py-2 text-left transition-colors ${
              i > 0 ? "border-t border-line/60" : ""
            }`}
          >
            <Icon
              className={`h-3.5 w-3.5 shrink-0 transition-colors ${
                isCorrection
                  ? "text-warning"
                  : "text-ink-subtle group-hover:text-accent"
              }`}
              strokeWidth={2.25}
            />
            <span
              className={`flex-1 text-[13px] leading-snug transition-colors ${
                isCorrection
                  ? "text-ink-muted italic"
                  : "text-ink group-hover:text-accent"
              }`}
            >
              {opt.label}
            </span>
            <ChevronRight
              className="h-3.5 w-3.5 shrink-0 text-ink-subtle/60 transition-all group-hover:translate-x-0.5 group-hover:text-accent"
              strokeWidth={2.25}
            />
          </button>
        );
      })}
    </div>
  );
}

// ─── Revealed sections ───────────────────────────────────

function RevealedSectionView({
  section,
  onDrillOutlet,
}: {
  section: RevealedSection;
  onDrillOutlet: (outletId: string) => void;
}) {
  if (section.kind === "decision-options") {
    return <DecisionOptionsList options={section.options} />;
  }
  if (section.kind === "act-confirmation") {
    return <ActConfirmation option={section.option} />;
  }
  if (section.kind === "comparison") {
    return <ComparisonTable rows={section.rows} onDrill={onDrillOutlet} />;
  }
  if (section.kind === "chain-rollup") {
    return <ChainRollupView rollup={section.rollup} />;
  }
  return null;
}

// ─── Scope chip shown alongside the RoamIQ label on every turn ─

function TurnScopeChip({ scope }: { scope: Scope }) {
  const outlets = outletsForScope(scope);
  const shape = scopeShape(scope);
  const total = OUTLETS.length;
  const count = outlets.length;
  const Icon =
    shape === "chain"
      ? Globe2
      : shape === "single"
      ? Building2
      : Layers;
  const label =
    shape === "single"
      ? `${outlets[0]?.name ?? "outlet"} · 1 of ${total}`
      : shape === "chain"
      ? `All ${total} outlets`
      : `${scopeShortLabel(scope)} · ${count} of ${total}`;
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full border border-line bg-surface-muted/60 px-2 py-0.5 text-[10.5px] font-medium text-ink-muted"
      title={`Answer scoped to ${scopeProportion(scope)}`}
    >
      <Icon className="h-2.5 w-2.5" strokeWidth={2.5} />
      <span>{label}</span>
    </span>
  );
}

// ─── Decision options (rich cards) ───────────────────────

const difficultyTokens: Record<
  ActionDifficulty,
  { label: string; bg: string; text: string; Icon: typeof Zap }
> = {
  easy: { label: "Easy", bg: "bg-positive-soft", text: "text-positive", Icon: Zap },
  medium: { label: "Medium", bg: "bg-warning-soft", text: "text-warning", Icon: Wrench },
  hard: { label: "Harder", bg: "bg-surface-muted", text: "text-ink-muted", Icon: Mountain },
};

function DecisionOptionsList({ options }: { options: DecisionOption[] }) {
  return (
    <div className="space-y-2">
      {options.map((opt) => {
        const t = difficultyTokens[opt.difficulty];
        return (
          <div
            key={opt.id}
            className="rounded-xl border border-line bg-surface p-3.5"
          >
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`inline-flex items-center gap-1 rounded-md ${t.bg} ${t.text} px-1.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-wider`}
              >
                <t.Icon className="h-2.5 w-2.5" strokeWidth={2.5} />
                {t.label}
              </span>
              <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold uppercase tracking-wider text-accent-ink">
                <TrendingUp className="h-2.5 w-2.5" strokeWidth={2.5} />
                {opt.projectedImpact}
              </span>
            </div>
            <div className="mt-1.5 text-[13px] font-semibold text-ink leading-snug">
              {opt.title}
            </div>
            <div className="mt-0.5 text-[11px] text-ink-muted leading-snug">
              {opt.detail}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Act confirmation ────────────────────────────────────

function ActConfirmation({ option }: { option: DecisionOption }) {
  const t = difficultyTokens[option.difficulty];
  return (
    <div className="flex items-start gap-3 rounded-xl border border-positive/30 bg-positive-soft/40 px-3.5 py-3">
      <CircleCheck
        className="mt-0.5 h-5 w-5 shrink-0 text-positive"
        strokeWidth={2.25}
      />
      <div className="min-w-0 flex-1">
        <div className="text-[13px] font-semibold text-ink leading-snug">
          {option.title}
        </div>
        <div className="mt-0.5 text-[11px] text-ink-muted">{option.detail}</div>
        <div className="mt-1.5 flex items-center gap-2 flex-wrap">
          <span
            className={`inline-flex items-center gap-1 rounded-md ${t.bg} ${t.text} px-1.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-wider`}
          >
            <t.Icon className="h-2.5 w-2.5" strokeWidth={2.5} />
            {t.label}
          </span>
          <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold uppercase tracking-wider text-accent-ink">
            <TrendingUp className="h-2.5 w-2.5" strokeWidth={2.5} />
            {option.projectedImpact}
          </span>
        </div>
      </div>
    </div>
  );
}

// ─── Sticky draft CTA ────────────────────────────────────

function StickyDraftCTA({
  investigation,
  onClick,
}: {
  investigation: Investigation;
  onClick: () => void;
}) {
  return (
    <div className="shrink-0 border-t border-line bg-accent-softer/60 backdrop-blur">
      <div className="mx-auto w-full max-w-[760px] px-6 py-2.5">
        <button
          type="button"
          onClick={onClick}
          className="group flex w-full items-center gap-3 rounded-xl border border-accent/30 bg-surface px-4 py-2.5 text-left transition-all hover:border-accent hover:bg-accent-softer"
        >
          <span className="ai-gradient grid h-9 w-9 shrink-0 place-items-center rounded-md">
            <Mail className="h-4 w-4 text-white" strokeWidth={2.5} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-[13px] font-semibold text-ink leading-tight">
              Draft note for {investigation.brief.to}
            </div>
            <div className="text-[11px] text-ink-muted leading-tight">
              Evidence attached · ready to send
            </div>
          </div>
          <ChevronRight
            className="h-4 w-4 text-ink-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-accent"
            strokeWidth={2.25}
          />
        </button>
      </div>
    </div>
  );
}

// ─── Composer (text + working voice) ─────────────────────

function ChatComposer({
  value,
  onChange,
  onSend,
}: {
  value: string;
  onChange: (v: string) => void;
  onSend: () => void;
}) {
  const voice = useSpeechRecognition();
  const [fallbackListening, setFallbackListening] = useState(false);
  const [fallbackInterim, setFallbackInterim] = useState("");

  // Real voice → on transcript change, pipe into draft
  useEffect(() => {
    if (!voice.supported) return;
    if (voice.transcript) onChange(voice.transcript);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voice.transcript]);

  const handleMicTap = () => {
    if (voice.supported) {
      if (voice.listening) voice.stop();
      else voice.start();
      return;
    }
    // Fallback: simulated transcription animation of a canned demo phrase
    if (fallbackListening) {
      setFallbackListening(false);
      return;
    }
    setFallbackListening(true);
    setFallbackInterim("");
    const canned = "Why did Ahmedabad drop this weekend?";
    let i = 0;
    const id = setInterval(() => {
      i++;
      if (i > canned.length) {
        clearInterval(id);
        onChange(canned);
        setFallbackListening(false);
        setFallbackInterim("");
        return;
      }
      setFallbackInterim(canned.slice(0, i));
    }, 40);
  };

  const isListening = voice.supported ? voice.listening : fallbackListening;
  const interim = voice.supported ? voice.interim : fallbackInterim;

  return (
    <div className="shrink-0 border-t border-line bg-canvas/95 backdrop-blur">
      <div className="mx-auto w-full max-w-[760px] px-6 py-3.5">
        {isListening && interim && (
          <div className="mb-2 flex items-center gap-2 rounded-lg bg-accent-softer px-3 py-2 shimmer-in">
            <span className="pulse-dot inline-block h-1.5 w-1.5 rounded-full bg-accent" />
            <span className="text-[13px] italic text-accent-ink">{interim}</span>
          </div>
        )}
        <div className="group flex items-center gap-2 rounded-xl border border-line bg-surface pl-4 pr-2 py-2 shadow-[0_1px_2px_rgba(20,22,28,0.03)] transition-all focus-within:border-accent/40 focus-within:shadow-[0_0_0_4px_rgba(59,130,246,0.08)]">
          <Sparkles className="h-4 w-4 shrink-0 text-accent" strokeWidth={2.25} />
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                if (voice.listening) voice.stop();
                if (fallbackListening) setFallbackListening(false);
                onSend();
              }
            }}
            placeholder={
              isListening ? "Listening… speak now" : "Ask anything — or tap the mic"
            }
            className="flex-1 bg-transparent text-[13px] text-ink placeholder:text-ink-subtle focus:outline-none"
          />
          <button
            type="button"
            onClick={handleMicTap}
            aria-label={isListening ? "Stop voice input" : "Start voice input"}
            title={
              voice.supported
                ? isListening
                  ? "Stop listening"
                  : "Tap to dictate"
                : "Voice not supported in this browser — simulated"
            }
            className={`grid h-8 w-8 place-items-center rounded-lg transition-colors ${
              isListening
                ? "bg-negative text-white"
                : "text-ink-subtle hover:bg-surface-muted hover:text-accent"
            }`}
          >
            {isListening ? (
              <MicOff className="h-4 w-4" strokeWidth={2.5} />
            ) : (
              <Mic className="h-4 w-4" strokeWidth={2.25} />
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              if (voice.listening) voice.stop();
              if (fallbackListening) setFallbackListening(false);
              onSend();
            }}
            disabled={!value.trim()}
            className="grid h-8 w-8 place-items-center rounded-lg bg-surface-muted text-ink-subtle transition-colors hover:bg-accent hover:text-white disabled:opacity-40 disabled:hover:bg-surface-muted disabled:hover:text-ink-subtle"
            aria-label="Send"
          >
            <CornerDownLeft className="h-4 w-4" strokeWidth={2.25} />
          </button>
        </div>
        <div className="mt-1.5 flex items-center justify-between text-[10.5px] text-ink-subtle">
          <span className="flex items-center gap-1">
            <ShieldCheck className="h-3 w-3" strokeWidth={2.25} />
            <span>
              {voice.supported
                ? "Real-time voice · read-only across your systems"
                : "Simulated voice · this browser doesn't support Web Speech"}
            </span>
          </span>
          <span>↵ to send</span>
        </div>
      </div>
    </div>
  );
}

// ─── Brief view (inline editor) ──────────────────────────

function whatsappFor(name: string): string {
  const digits = Array.from(name)
    .reduce((sum, c) => sum + c.charCodeAt(0), 0)
    .toString()
    .slice(-5);
  return `+91 98${digits.slice(0, 3)} ${digits.slice(3, 5)}xxx`;
}

function BriefView({
  investigation,
  onBack,
  onSend,
}: {
  investigation: Investigation;
  onBack: () => void;
  onSend: () => void;
}) {
  const [subject, setSubject] = useState(investigation.brief.subject);
  const [body, setBody] = useState(investigation.brief.body);
  const [ownerNote, setOwnerNote] = useState("");
  const [attachEvidence, setAttachEvidence] = useState(true);
  const [sendEmail, setSendEmail] = useState(true);
  const [sendWhatsApp, setSendWhatsApp] = useState(true);
  const whatsappNumber = whatsappFor(investigation.brief.to);
  const canSend = sendEmail || sendWhatsApp;

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto w-full max-w-[760px] px-6 py-6">
        <button
          type="button"
          onClick={onBack}
          className="group flex items-center gap-1 text-[13px] text-ink-muted transition-colors hover:text-ink"
        >
          <ArrowLeft
            className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5"
            strokeWidth={2.25}
          />
          <span>Back to chat</span>
        </button>

        <div className="mt-4 flex items-center gap-2.5">
          <span className="ai-gradient grid h-8 w-8 place-items-center rounded-lg">
            <Mail className="h-4 w-4 text-white" strokeWidth={2.5} />
          </span>
          <div>
            <div className="text-[15px] font-semibold text-ink leading-tight">
              Draft note for {investigation.brief.to}
            </div>
            <div className="text-[11px] text-ink-muted">
              I&rsquo;ve drafted the findings. Add your comments — sends via email +
              WhatsApp.
            </div>
          </div>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <Label>Send to</Label>
            <div className="rounded-xl border border-line px-3.5 py-3">
              <div className="text-[13px] font-semibold text-ink">
                {investigation.brief.to}
              </div>
              <div className="text-[11px] text-ink-muted">
                {investigation.brief.role}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <ChannelToggle
                  kind="email"
                  label="Email"
                  value={investigation.brief.contact}
                  checked={sendEmail}
                  onToggle={() => setSendEmail((s) => !s)}
                />
                <ChannelToggle
                  kind="whatsapp"
                  label="WhatsApp"
                  value={whatsappNumber}
                  checked={sendWhatsApp}
                  onToggle={() => setSendWhatsApp((s) => !s)}
                />
              </div>
              {!canSend && (
                <div className="mt-2 text-[11px] text-warning">
                  Pick at least one channel
                </div>
              )}
            </div>
          </div>

          <div>
            <Label>Subject</Label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-[13px] text-ink transition-all focus:border-accent/40 focus:outline-none focus:shadow-[0_0_0_4px_rgba(59,130,246,0.08)]"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <Label>What I found</Label>
              <span className="text-[10.5px] text-ink-subtle italic">
                Edit freely — this is yours to send
              </span>
            </div>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={10}
              className="w-full resize-none rounded-xl border border-line bg-surface px-3.5 py-2.5 text-[13px] leading-[1.55] text-ink transition-all focus:border-accent/40 focus:outline-none focus:shadow-[0_0_0_4px_rgba(59,130,246,0.08)]"
            />
          </div>

          <div>
            <Label>Your comments (optional)</Label>
            <textarea
              value={ownerNote}
              onChange={(e) => setOwnerNote(e.target.value)}
              rows={3}
              placeholder="Anything you want to add before this goes out…"
              className="w-full resize-none rounded-xl border border-line bg-surface px-3.5 py-2.5 text-[13px] leading-[1.55] text-ink transition-all placeholder:text-ink-subtle focus:border-accent/40 focus:outline-none focus:shadow-[0_0_0_4px_rgba(59,130,246,0.08)]"
            />
          </div>

          <label className="flex items-start gap-2.5 rounded-xl border border-line px-3.5 py-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={attachEvidence}
              onChange={(e) => setAttachEvidence(e.target.checked)}
              className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-accent"
            />
            <div>
              <div className="text-[13px] font-medium text-ink">
                Attach evidence summary
              </div>
              <div className="text-[11px] text-ink-muted">
                {investigation.brief.attachmentSummary}
              </div>
            </div>
          </label>

          <div className="rounded-lg border-l-2 border-accent bg-accent-softer px-3.5 py-2.5">
            <div className="flex items-start gap-2">
              <CalendarClock
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent"
                strokeWidth={2.25}
              />
              <div>
                <div className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-accent-ink">
                  Follow-up scheduled
                </div>
                <div className="mt-0.5 text-[13px] text-ink">
                  {investigation.brief.checkpoint}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={onBack}
              className="text-[13px] text-ink-muted transition-colors hover:text-ink"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={canSend ? onSend : undefined}
              disabled={!canSend}
              className="group flex items-center gap-1.5 rounded-xl ai-gradient px-4 py-2 text-[13px] font-semibold text-white shadow-[0_4px_14px_rgba(59,130,246,0.25)] transition-all enabled:hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
            >
              <Send className="h-3.5 w-3.5" strokeWidth={2.5} />
              {sendEmail && sendWhatsApp
                ? "Send via Email + WhatsApp"
                : sendEmail
                ? "Send via Email"
                : sendWhatsApp
                ? "Send via WhatsApp"
                : "Send"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ChannelToggle({
  kind,
  label,
  value,
  checked,
  onToggle,
}: {
  kind: "email" | "whatsapp";
  label: string;
  value: string;
  checked: boolean;
  onToggle: () => void;
}) {
  const Icon = kind === "email" ? Mail : MessageCircle;
  return (
    <button
      type="button"
      onClick={onToggle}
      title={`${label} · ${value}`}
      className={`group inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-left transition-colors ${
        checked
          ? "border-accent/40 bg-accent-softer text-accent-ink"
          : "border-line bg-surface text-ink-muted hover:border-accent/30"
      }`}
    >
      <span
        className={`grid h-3.5 w-3.5 shrink-0 place-items-center rounded-full ${
          checked
            ? "bg-accent text-white"
            : "border border-line-strong bg-surface"
        }`}
      >
        {checked && <Check className="h-2 w-2" strokeWidth={3.5} />}
      </span>
      <Icon className="h-3 w-3 shrink-0" strokeWidth={2.5} />
      <span className="text-[11px] font-semibold">{label}</span>
      <span className="truncate text-[11px] text-ink-subtle max-w-[180px]">
        {value}
      </span>
    </button>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
      {children}
    </div>
  );
}

function SentConfirmation({
  investigation,
  onBack,
}: {
  investigation: Investigation;
  onBack: () => void;
}) {
  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto w-full max-w-[560px] px-6 py-12 flex flex-col items-center text-center">
        <div className="grid h-16 w-16 place-items-center rounded-full bg-positive-soft text-positive">
          <CircleCheck className="h-8 w-8" strokeWidth={2.25} />
        </div>

        <h3 className="mt-4 text-[20px] font-semibold tracking-tight text-ink">
          Brief sent
        </h3>
        <p className="mt-1.5 text-[13px] text-ink-muted">
          Sent to{" "}
          <span className="font-medium text-ink">{investigation.brief.to}</span>{" "}
          via {investigation.brief.channels.join(" + ")}.
        </p>

        <div className="mt-5 w-full rounded-xl border border-line bg-surface-muted/40 px-4 py-3 text-left">
          <div className="flex items-start gap-2">
            <CalendarClock
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent"
              strokeWidth={2.25}
            />
            <div>
              <div className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-accent-ink">
                Follow-up scheduled
              </div>
              <div className="mt-0.5 text-[13px] text-ink">
                {investigation.brief.checkpoint}.
              </div>
              <div className="mt-1 text-[11px] text-ink-subtle">
                You will see the result in Tuesday&rsquo;s morning briefing.
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onBack}
          className="group mt-6 flex items-center gap-1.5 text-[13px] font-medium text-accent transition-colors hover:text-accent-hover"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2.25} />
          <span>Back to chat</span>
        </button>
      </div>
    </div>
  );
}
