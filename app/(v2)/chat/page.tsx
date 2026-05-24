"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Sparkles,
  Send,
  Mic,
  CornerDownLeft,
  ChevronRight,
  ChevronUp,
  ArrowDown,
  ArrowUpRight,
  Check,
  CircleCheck,
  CircleAlert,
  Lightbulb,
  RotateCcw,
  ExternalLink,
  MessageCircle,
  Zap,
  Wrench,
  Mountain,
  TrendingUp,
  ShieldCheck,
  ArrowLeft,
  CalendarClock,
  Mail,
} from "lucide-react";
import {
  matchInvestigation,
  type Investigation,
  type Confidence,
  type OutcomeSignal,
  type ImpactLevel,
  type ImpactNode,
  type DrilldownData,
  type ChartBar,
  type DecisionOption,
  type ActionDifficulty,
} from "@/app/_data/investigations";

const SUGGESTIONS = [
  "Why did Ahmedabad drop this weekend?",
  "Compare my Gujarat outlets this week",
  "What is driving the paneer wrap surge?",
  "How did the weekend go overall?",
];

type Turn = { id: number; query: string };
type Phase = "thinking" | "answer" | "chain" | "options" | "complete";

const THINKING_STEPS = [
  "Pulling Saturday roster from your scheduling system",
  "Comparing weekend SLA against 4-week baseline",
  "Reading 47 reviews from Saturday and Sunday",
  "Cross-checking against your other Gujarat outlets",
];

export default function ChatPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-[820px] px-8 py-10 text-ink-muted">
          Loading…
        </div>
      }
    >
      <ChatInner />
    </Suspense>
  );
}

function ChatInner() {
  const params = useSearchParams();
  const initialQ = params.get("q") ?? "";
  const router = useRouter();

  const [turns, setTurns] = useState<Turn[]>(() =>
    initialQ.trim().length > 0
      ? [{ id: Date.now(), query: initialQ.trim() }]
      : []
  );
  const [draft, setDraft] = useState("");
  const scrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialQ.trim().length > 0) {
      router.replace("/chat");
    }
  }, [initialQ, router]);

  const sendQuery = (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    setTurns((prev) => [...prev, { id: Date.now(), query: trimmed }]);
    setDraft("");
  };

  useEffect(() => {
    if (!scrollerRef.current) return;
    scrollerRef.current.scrollTo({
      top: scrollerRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [turns.length]);

  return (
    <div className="flex h-full flex-col">
      <div ref={scrollerRef} className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-[820px] px-8 py-10">
          {turns.length === 0 && <EmptyState onPick={sendQuery} />}

          {turns.map((turn, i) => (
            <Turn
              key={turn.id}
              query={turn.query}
              isLatest={i === turns.length - 1}
              onAskFollowUp={sendQuery}
            />
          ))}

          <div className="h-32" />
        </div>
      </div>

      <ChatComposer value={draft} onChange={setDraft} onSend={() => sendQuery(draft)} />
    </div>
  );
}

// ─── Empty state ─────────────────────────────────────────

function EmptyState({ onPick }: { onPick: (q: string) => void }) {
  return (
    <div className="shimmer-in">
      <div className="flex items-start gap-3">
        <span className="ai-gradient mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg">
          <Sparkles className="h-4 w-4 text-white" strokeWidth={2.5} />
        </span>
        <div>
          <div className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
            RoamIQ
          </div>
          <h2 className="mt-0.5 text-[22px] font-semibold tracking-[-0.01em] text-ink">
            Hi Harshita, what would you like to look at?
          </h2>
          <p className="mt-1.5 text-[13.5px] text-ink-muted leading-relaxed">
            Ask in plain English. I&rsquo;ll pull from POS, delivery,
            reviews and roster. You can also ask by voice.
          </p>
        </div>
      </div>

      <div className="mt-6 ml-11 space-y-2">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => onPick(s)}
            className="group flex w-full items-center justify-between gap-3 rounded-xl border border-line bg-surface px-4 py-2.5 text-left text-[13.5px] text-ink transition-all hover:border-accent/30 hover:bg-accent-softer"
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

// ─── Single turn ─────────────────────────────────────────

function Turn({
  query,
  isLatest,
  onAskFollowUp,
}: {
  query: string;
  isLatest: boolean;
  onAskFollowUp: (q: string) => void;
}) {
  const [phase, setPhase] = useState<Phase>(isLatest ? "thinking" : "complete");
  const [thinkingStep, setThinkingStep] = useState(0);
  const [expandedNode, setExpandedNode] = useState<number | null>(null);
  const [view, setView] = useState<"conversation" | "brief" | "sent">(
    "conversation"
  );
  const [correctionOpen, setCorrectionOpen] = useState(false);
  const [correctionPicked, setCorrectionPicked] = useState<string | null>(null);

  const investigation = matchInvestigation(query);

  useEffect(() => {
    if (!isLatest) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    timers.push(setTimeout(() => setThinkingStep(1), 500));
    timers.push(setTimeout(() => setThinkingStep(2), 1100));
    timers.push(setTimeout(() => setThinkingStep(3), 1700));
    timers.push(setTimeout(() => setPhase("answer"), 2200));
    timers.push(setTimeout(() => setPhase("chain"), 2900));
    timers.push(setTimeout(() => setPhase("options"), 3600));
    timers.push(setTimeout(() => setPhase("complete"), 4300));
    return () => timers.forEach(clearTimeout);
  }, [isLatest, query]);

  return (
    <div className="mb-10">
      <UserBubble text={query} />

      <div className="mt-5 flex items-start gap-3">
        <span className="ai-gradient mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-md">
          <Sparkles className="h-3.5 w-3.5 text-white" strokeWidth={2.5} />
        </span>
        <div className="min-w-0 flex-1">
          {view === "brief" ? (
            <BriefView
              investigation={investigation}
              onBack={() => setView("conversation")}
              onSend={() => setView("sent")}
            />
          ) : view === "sent" ? (
            <SentConfirmation
              investigation={investigation}
              onBack={() => setView("conversation")}
            />
          ) : (
            <Response
              investigation={investigation}
              phase={phase}
              thinkingStep={thinkingStep}
              expandedNode={expandedNode}
              setExpandedNode={setExpandedNode}
              onAskFollowUp={onAskFollowUp}
              onOpenBrief={() => setView("brief")}
              correctionOpen={correctionOpen}
              setCorrectionOpen={setCorrectionOpen}
              correctionPicked={correctionPicked}
              setCorrectionPicked={setCorrectionPicked}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function UserBubble({ text }: { text: string }) {
  return (
    <div className="flex justify-end shimmer-in">
      <div className="max-w-[80%] rounded-2xl rounded-tr-md bg-accent-soft px-4 py-2.5 text-[14.5px] text-accent-ink leading-snug">
        {text}
      </div>
    </div>
  );
}

// ─── Response ────────────────────────────────────────────

function Response({
  investigation,
  phase,
  thinkingStep,
  expandedNode,
  setExpandedNode,
  onAskFollowUp,
  onOpenBrief,
  correctionOpen,
  setCorrectionOpen,
  correctionPicked,
  setCorrectionPicked,
}: {
  investigation: Investigation;
  phase: Phase;
  thinkingStep: number;
  expandedNode: number | null;
  setExpandedNode: (i: number | null) => void;
  onAskFollowUp: (q: string) => void;
  onOpenBrief: () => void;
  correctionOpen: boolean;
  setCorrectionOpen: (s: boolean) => void;
  correctionPicked: string | null;
  setCorrectionPicked: (s: string | null) => void;
}) {
  const showAnswer = phase !== "thinking";
  const showChain = ["chain", "options", "complete"].includes(phase);
  const showOptions = ["options", "complete"].includes(phase);
  const showComplete = phase === "complete";

  return (
    <div>
      <div className="mb-2 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
        RoamIQ
      </div>

      {phase === "thinking" ? (
        <ThinkingStatus step={thinkingStep} />
      ) : (
        <>
          {showAnswer && (
            <>
              <p className="text-[15.5px] leading-[1.6] text-ink shimmer-in">
                {investigation.answer}
              </p>

              <div className="mt-3 shimmer-in" style={{ animationDelay: "120ms" }}>
                <SpokenLine text={investigation.spokenSummary} />
              </div>

              <div className="mt-4 shimmer-in" style={{ animationDelay: "200ms" }}>
                <BusinessImpactGrid
                  items={investigation.businessImpact}
                  outcome={investigation.outcomeSignal}
                />
              </div>

              <div className="mt-3 shimmer-in" style={{ animationDelay: "280ms" }}>
                <ConfidenceChecklist
                  level={investigation.confidence}
                  checks={investigation.confidenceChecks}
                  sourcesNote={investigation.sourcesNote}
                />
              </div>
            </>
          )}

          {showChain && (
            <div className="mt-6">
              <SectionLabel
                icon={<Wrench className="h-3.5 w-3.5 text-accent" strokeWidth={2.5} />}
              >
                Diagnosis · how this happened
              </SectionLabel>
              <div className="mt-3">
                <ImpactChain
                  nodes={investigation.impactChain}
                  outcome={investigation.outcomeSignal}
                  expandedIndex={expandedNode}
                  onToggle={(i) =>
                    setExpandedNode(expandedNode === i ? null : i)
                  }
                />
              </div>
              <div className="mt-3 shimmer-in" style={{ animationDelay: "200ms" }}>
                <ForecastLine text={investigation.forecast} />
              </div>
            </div>
          )}

          {showOptions && (
            <div className="mt-6 shimmer-in">
              <SectionLabel
                icon={<Lightbulb className="h-3.5 w-3.5 text-accent" strokeWidth={2.5} />}
              >
                Your options · pick one to act
              </SectionLabel>
              <div className="mt-3 space-y-2">
                {investigation.options.map((opt, i) => (
                  <div
                    key={opt.id}
                    className="shimmer-in"
                    style={{ animationDelay: `${i * 90}ms` }}
                  >
                    <OptionCard
                      option={opt}
                      onAction={i === 0 ? onOpenBrief : undefined}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {showComplete && (
            <>
              <div className="mt-5 shimmer-in">
                <details className="group">
                  <summary className="flex cursor-pointer items-center gap-1.5 list-none">
                    <ChevronRight
                      className="h-3 w-3 text-ink-subtle transition-transform group-open:rotate-90"
                      strokeWidth={2.25}
                    />
                    <span className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
                      Preventive · going forward
                    </span>
                  </summary>
                  <div className="mt-2.5 space-y-1.5">
                    {investigation.preventiveActions.map((r) => (
                      <RecommendationRow key={r} text={r} />
                    ))}
                  </div>
                </details>
              </div>

              <div className="mt-5 shimmer-in" style={{ animationDelay: "120ms" }}>
                <div className="mb-2 flex items-center gap-1.5">
                  <MessageCircle
                    className="h-3.5 w-3.5 text-ink-subtle"
                    strokeWidth={2.25}
                  />
                  <span className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
                    Dig deeper · try asking
                  </span>
                </div>
                <div className="space-y-1.5">
                  {investigation.relatedQuestions.map((q) => (
                    <button
                      key={q}
                      onClick={() => onAskFollowUp(q)}
                      className="group/q flex w-full items-center justify-between gap-3 rounded-lg border border-line bg-surface px-3.5 py-2 text-left text-[13px] text-ink transition-all hover:border-accent/30 hover:bg-accent-softer"
                    >
                      <span>{q}</span>
                      <ArrowUpRight
                        className="h-3.5 w-3.5 shrink-0 text-ink-subtle transition-all group-hover/q:text-accent group-hover/q:translate-x-0.5 group-hover/q:-translate-y-0.5"
                        strokeWidth={2.25}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-5 shimmer-in" style={{ animationDelay: "200ms" }}>
                <CorrectionPrompt
                  open={correctionOpen}
                  picked={correctionPicked}
                  onToggle={() => setCorrectionOpen(!correctionOpen)}
                  onPick={(reply) => {
                    setCorrectionPicked(reply);
                    setCorrectionOpen(false);
                  }}
                />
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

function ThinkingStatus({ step }: { step: number }) {
  const label =
    THINKING_STEPS[step] ?? THINKING_STEPS[THINKING_STEPS.length - 1];
  return (
    <div className="flex items-center gap-2 text-[13.5px] text-ink-muted">
      <span className="pulse-dot inline-block h-1.5 w-1.5 rounded-full bg-accent" />
      <span key={step} className="shimmer-in">
        {label}…
      </span>
    </div>
  );
}

function SectionLabel({
  icon,
  children,
}: {
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-1.5">
      {icon}
      <span className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
        {children}
      </span>
    </div>
  );
}

function SpokenLine({ text }: { text: string }) {
  return (
    <div className="flex items-start gap-2 rounded-lg bg-accent-softer px-3 py-2">
      <Mic className="mt-0.5 h-3 w-3 shrink-0 text-accent" strokeWidth={2.5} />
      <div className="text-[12.5px] italic text-accent-ink leading-snug">
        Spoken summary · {text}
      </div>
    </div>
  );
}

// ─── Business impact ─────────────────────────────────────

function BusinessImpactGrid({
  items,
  outcome,
}: {
  items: { metric: string; note: string }[];
  outcome: OutcomeSignal;
}) {
  const metricColor =
    outcome === "negative" ? "text-negative" : "text-positive";
  return (
    <div>
      <div className="mb-2 flex items-center gap-1.5">
        <CircleAlert
          className={`h-3.5 w-3.5 ${
            outcome === "negative" ? "text-negative" : "text-positive"
          }`}
          strokeWidth={2.5}
        />
        <span className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
          Business impact
        </span>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {items.map((item) => (
          <div
            key={item.note}
            className="rounded-lg border border-line bg-surface-muted/40 px-3 py-2.5"
          >
            <div
              className={`tabular text-[16px] font-semibold leading-none ${metricColor}`}
            >
              {item.metric}
            </div>
            <div className="mt-1.5 text-[11px] leading-snug text-ink-muted">
              {item.note}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Confidence ──────────────────────────────────────────

const confidenceTokens: Record<
  Confidence,
  { dot: string; label: string; text: string }
> = {
  high: { dot: "bg-positive", label: "High confidence", text: "text-positive" },
  medium: {
    dot: "bg-warning",
    label: "Some uncertainty",
    text: "text-warning",
  },
  low: { dot: "bg-ink-subtle", label: "Limited data", text: "text-ink-muted" },
};

function ConfidenceChecklist({
  level,
  checks,
  sourcesNote,
}: {
  level: Confidence;
  checks: string[];
  sourcesNote: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const t = confidenceTokens[level];
  const sampleNote =
    checks.find((c) => /\d/.test(c)) ?? `${checks.length} checks`;

  return (
    <div className="rounded-lg border border-line bg-surface-muted/40 overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded((s) => !s)}
        className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left transition-colors hover:bg-surface-muted/70"
      >
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`inline-block h-1.5 w-1.5 shrink-0 rounded-full ${t.dot}`}
          />
          <span className={`text-[12px] font-semibold ${t.text}`}>
            {t.label}
          </span>
          <span className="text-[11.5px] text-ink-subtle truncate">
            · {sampleNote.toLowerCase()}
          </span>
        </div>
        <div className="flex items-center gap-1 text-[11.5px] text-ink-subtle">
          <span>{expanded ? "Hide" : "Why?"}</span>
          <ChevronRight
            className={`h-3 w-3 transition-transform ${
              expanded ? "rotate-90" : ""
            }`}
            strokeWidth={2.25}
          />
        </div>
      </button>

      {expanded && (
        <div className="border-t border-line bg-surface px-3 py-2.5 shimmer-in">
          <ul className="grid grid-cols-1 gap-1">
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
          <div className="mt-2 flex items-center justify-between border-t border-line/70 pt-2">
            <span className="text-[11px] text-ink-subtle">
              Sources: {sourcesNote}
            </span>
            <button
              type="button"
              className="group flex items-center gap-1 text-[11px] text-ink-subtle transition-colors hover:text-accent"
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

// ─── Impact chain ────────────────────────────────────────

function ImpactChain({
  nodes,
  outcome,
  expandedIndex,
  onToggle,
}: {
  nodes: ImpactNode[];
  outcome: OutcomeSignal;
  expandedIndex: number | null;
  onToggle: (i: number) => void;
}) {
  const outcomeClasses =
    outcome === "negative"
      ? {
          container: "border-negative/30 bg-negative-soft/40",
          badge: "bg-negative text-white",
        }
      : {
          container: "border-positive/30 bg-positive-soft/50",
          badge: "bg-positive text-white",
        };

  return (
    <ol className="space-y-1.5">
      {nodes.map((node, i) => {
        const isLast = i === nodes.length - 1;
        const hasDrilldown = !!node.drilldown;
        const isExpanded = expandedIndex === i;
        return (
          <li key={node.step}>
            <button
              type="button"
              onClick={hasDrilldown ? () => onToggle(i) : undefined}
              disabled={!hasDrilldown}
              className={`group flex w-full items-start gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                isLast ? outcomeClasses.container : "border-line bg-surface"
              } ${
                hasDrilldown
                  ? "cursor-pointer hover:border-accent/30 hover:shadow-[0_2px_8px_rgba(59,130,246,0.04)]"
                  : "cursor-default"
              } ${
                isExpanded
                  ? "border-accent/40 shadow-[0_2px_8px_rgba(59,130,246,0.06)]"
                  : ""
              }`}
            >
              <span
                className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-bold tabular ${
                  isLast
                    ? outcomeClasses.badge
                    : "bg-accent-soft text-accent-ink"
                }`}
              >
                {i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div
                    className={`text-[13.5px] leading-snug ${
                      isLast ? "font-semibold text-ink" : "text-ink"
                    }`}
                  >
                    {node.step}
                  </div>
                  {node.impact && !isLast && (
                    <ImpactTag level={node.impact} outcome={outcome} />
                  )}
                </div>
                <div className="mt-1 text-[11.5px] font-medium tabular text-ink-muted">
                  {node.metric}
                </div>
                {node.pattern && (
                  <div className="mt-1.5 inline-flex items-center gap-1 rounded-md bg-accent-softer px-1.5 py-0.5 text-[10.5px] font-medium text-accent-ink">
                    <RotateCcw className="h-2.5 w-2.5" strokeWidth={2.5} />
                    <span>{node.pattern}</span>
                  </div>
                )}
              </div>
              {hasDrilldown && (
                <ChevronRight
                  className={`mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-subtle transition-all group-hover:text-accent ${
                    isExpanded ? "rotate-90 text-accent" : ""
                  }`}
                  strokeWidth={2.25}
                />
              )}
            </button>

            {isExpanded && node.drilldown && (
              <div className="mt-1.5 ml-9 shimmer-in">
                <NodeDrilldown
                  data={node.drilldown}
                  onClose={() => onToggle(i)}
                />
              </div>
            )}

            {!isLast && (
              <div className="my-1 flex justify-center">
                <ArrowDown
                  className="h-3 w-3 text-accent/70"
                  strokeWidth={2.25}
                />
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

function ImpactTag({
  level,
  outcome,
}: {
  level: ImpactLevel;
  outcome: OutcomeSignal;
}) {
  const isPositive = outcome === "positive";
  const tokens: Record<ImpactLevel, string> = {
    high: isPositive
      ? "bg-positive-soft text-positive"
      : "bg-negative-soft text-negative",
    medium: "bg-warning-soft text-warning",
    low: "bg-surface-muted text-ink-muted",
  };
  const labels: Record<ImpactLevel, string> = {
    high: "High impact",
    medium: "Medium impact",
    low: "Low impact",
  };
  return (
    <span
      className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${tokens[level]}`}
    >
      {labels[level]}
    </span>
  );
}

function NodeDrilldown({
  data,
  onClose,
}: {
  data: DrilldownData;
  onClose: () => void;
}) {
  return (
    <div className="rounded-xl border border-line bg-surface-muted/40 p-4">
      <div className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
        {data.chartTitle}
      </div>
      <div className="mt-3">
        <MiniBarChart bars={data.bars} />
      </div>

      {data.details && data.details.length > 0 && (
        <div className="mt-4 space-y-1.5 border-t border-line/70 pt-3">
          {data.details.map((d) => (
            <div
              key={d.label}
              className="flex flex-wrap items-baseline gap-x-2 text-[12.5px]"
            >
              <span className="font-medium text-ink">{d.label}</span>
              <span className="text-ink-muted">{d.value}</span>
            </div>
          ))}
        </div>
      )}

      <div className="mt-3 flex items-center gap-1 text-[11px] text-ink-subtle">
        <ExternalLink className="h-3 w-3" strokeWidth={2.25} />
        <span>{data.lastSync}</span>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {data.followups.map((f) => (
          <button
            key={f}
            type="button"
            className="group rounded-full border border-line bg-surface px-2.5 py-1 text-[11.5px] text-ink transition-all hover:border-accent/40 hover:bg-accent-softer"
          >
            {f}
            <ArrowUpRight
              className="ml-1 inline h-3 w-3 text-ink-subtle transition-colors group-hover:text-accent"
              strokeWidth={2.25}
            />
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={onClose}
        className="mt-3 flex items-center gap-1 text-[11px] text-ink-subtle transition-colors hover:text-ink"
      >
        <ChevronUp className="h-3 w-3" strokeWidth={2.25} />
        <span>Collapse</span>
      </button>
    </div>
  );
}

function MiniBarChart({ bars }: { bars: ChartBar[] }) {
  const max = Math.max(...bars.map((b) => b.value));
  return (
    <div>
      <div className="flex h-24 items-end gap-1.5 px-0.5">
        {bars.map((b) => {
          const pct = max > 0 ? (b.value / max) * 78 : 0;
          return (
            <div
              key={b.label}
              className="flex h-full flex-1 flex-col items-center justify-end gap-1"
            >
              <div className="text-[10px] font-semibold tabular text-ink-muted">
                {b.value}
              </div>
              <div
                style={{ height: `${pct}%` }}
                className={`w-full rounded-sm ${
                  b.highlight ? "bg-accent" : "bg-accent-soft"
                }`}
              />
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex gap-1.5">
        {bars.map((b) => (
          <div
            key={b.label}
            className={`flex-1 text-center text-[10px] tabular ${
              b.highlight ? "font-semibold text-ink" : "text-ink-subtle"
            }`}
          >
            {b.label}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Forecast ────────────────────────────────────────────

function ForecastLine({ text }: { text: string }) {
  return (
    <div className="rounded-lg border-l-2 border-accent bg-accent-softer px-3.5 py-2.5">
      <div className="mb-0.5 flex items-center gap-1.5">
        <TrendingUp className="h-3 w-3 text-accent-ink" strokeWidth={2.5} />
        <span className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-accent-ink">
          Looking ahead
        </span>
      </div>
      <p className="text-[13px] leading-snug text-ink">{text}</p>
    </div>
  );
}

// ─── Options (decision flow) ─────────────────────────────

const difficultyTokens: Record<
  ActionDifficulty,
  { label: string; bg: string; text: string; Icon: typeof Zap }
> = {
  easy: {
    label: "Easy",
    bg: "bg-positive-soft",
    text: "text-positive",
    Icon: Zap,
  },
  medium: {
    label: "Medium",
    bg: "bg-warning-soft",
    text: "text-warning",
    Icon: Wrench,
  },
  hard: {
    label: "Harder",
    bg: "bg-surface-muted",
    text: "text-ink-muted",
    Icon: Mountain,
  },
};

function OptionCard({
  option,
  onAction,
}: {
  option: DecisionOption;
  onAction?: () => void;
}) {
  const t = difficultyTokens[option.difficulty];
  return (
    <div className="rounded-xl border border-line bg-surface p-3.5 transition-all hover:border-accent/30">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-md ${t.bg} ${t.text} px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider`}
            >
              <t.Icon className="h-2.5 w-2.5" strokeWidth={2.5} />
              {t.label}
            </span>
            <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold uppercase tracking-wider text-accent-ink">
              <TrendingUp className="h-2.5 w-2.5" strokeWidth={2.5} />
              {option.projectedImpact}
            </span>
          </div>
          <div className="mt-1.5 text-[13.5px] font-semibold text-ink leading-snug">
            {option.title}
          </div>
          <div className="mt-0.5 text-[12px] text-ink-muted leading-snug">
            {option.detail}
          </div>
        </div>
        <button
          type="button"
          onClick={onAction}
          className="shrink-0 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-[11.5px] font-semibold text-ink transition-all hover:border-accent/40 hover:bg-accent-softer hover:text-accent-ink"
        >
          {onAction ? "Open draft" : "Take this"}
        </button>
      </div>
    </div>
  );
}

// ─── Recommendation row ──────────────────────────────────

function RecommendationRow({ text }: { text: string }) {
  return (
    <div className="group flex items-start gap-2 rounded-lg px-2 py-1.5 transition-colors hover:bg-surface-muted/50">
      <span className="mt-1.5 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
      <span className="flex-1 text-[13px] leading-snug text-ink">{text}</span>
    </div>
  );
}

// ─── Correction prompt ───────────────────────────────────

const CORRECTION_REPLIES = [
  "We had a festival Saturday",
  "Staff issue was planned",
  "Something else",
];

function CorrectionPrompt({
  open,
  picked,
  onToggle,
  onPick,
}: {
  open: boolean;
  picked: string | null;
  onToggle: () => void;
  onPick: (reply: string) => void;
}) {
  if (picked) {
    return (
      <div className="rounded-xl border border-line bg-surface-muted/60 px-3.5 py-2.5">
        <div className="flex items-start gap-2">
          <CircleCheck
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-positive"
            strokeWidth={2.5}
          />
          <div className="flex-1 text-[12.5px] text-ink-muted">
            Got it. Taking{" "}
            <span className="font-medium text-ink">
              &ldquo;{picked}&rdquo;
            </span>{" "}
            into account and revising the read…
          </div>
        </div>
      </div>
    );
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={onToggle}
        className="group flex items-center gap-1.5 text-[12.5px] text-ink-subtle transition-colors hover:text-ink"
      >
        <CircleAlert className="h-3.5 w-3.5" strokeWidth={2.25} />
        <span className="underline-offset-2 group-hover:underline">
          Does this not feel right?
        </span>
      </button>
    );
  }

  return (
    <div className="space-y-2">
      <div className="text-[12.5px] text-ink-muted">
        What is RoamIQ missing?
      </div>
      <div className="flex flex-wrap gap-1.5">
        {CORRECTION_REPLIES.map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => onPick(r)}
            className="rounded-full border border-line bg-surface px-3 py-1.5 text-[12.5px] text-ink transition-all hover:border-accent/40 hover:bg-accent-softer"
          >
            {r}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={onToggle}
        className="text-[11.5px] text-ink-subtle transition-colors hover:text-ink"
      >
        Cancel
      </button>
    </div>
  );
}

// ─── Brief view (inline) ─────────────────────────────────

// WhatsApp number is a placeholder — derive a plausible per-recipient number.
function whatsappFor(name: string): string {
  const digits =
    Array.from(name)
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
    <div className="shimmer-in rounded-2xl border border-line bg-surface p-5">
      <button
        type="button"
        onClick={onBack}
        className="group flex items-center gap-1 text-[12px] text-ink-subtle transition-colors hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2.25} />
        <span>Back to investigation</span>
      </button>

      <div className="mt-3 flex items-center gap-2">
        <span className="ai-gradient grid h-6 w-6 place-items-center rounded-md">
          <Mail className="h-3 w-3 text-white" strokeWidth={2.5} />
        </span>
        <div>
          <div className="text-[15px] font-semibold text-ink leading-tight">
            Draft note for {investigation.brief.to}
          </div>
          <div className="text-[11.5px] text-ink-muted">
            I&rsquo;ve drafted the findings. Add your comments below — I&rsquo;ll
            send it as email and WhatsApp.
          </div>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        <div>
          <Label>Send to</Label>
          <div className="rounded-xl border border-line px-3.5 py-3">
            <div className="text-[13.5px] font-semibold text-ink">
              {investigation.brief.to}
            </div>
            <div className="text-[12px] text-ink-muted">
              {investigation.brief.role}
            </div>
            <div className="mt-3 space-y-1.5">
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
            className="w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-[14px] text-ink transition-all focus:border-accent/40 focus:outline-none focus:shadow-[0_0_0_4px_rgba(59,130,246,0.08)]"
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
            rows={11}
            className="w-full resize-none rounded-xl border border-line bg-surface px-3.5 py-2.5 text-[13.5px] leading-[1.55] text-ink transition-all focus:border-accent/40 focus:outline-none focus:shadow-[0_0_0_4px_rgba(59,130,246,0.08)]"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <Label>Your comments (optional)</Label>
            <span className="text-[10.5px] text-ink-subtle italic">
              Added at the top, in your voice
            </span>
          </div>
          <textarea
            value={ownerNote}
            onChange={(e) => setOwnerNote(e.target.value)}
            rows={3}
            placeholder="Anything you want to add before this goes out — context, instructions, urgency, etc."
            className="w-full resize-none rounded-xl border border-line bg-surface px-3.5 py-2.5 text-[13.5px] leading-[1.55] text-ink transition-all placeholder:text-ink-subtle focus:border-accent/40 focus:outline-none focus:shadow-[0_0_0_4px_rgba(59,130,246,0.08)]"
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
            <div className="text-[12.5px] font-medium text-ink">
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
              <div className="mt-0.5 text-[12.5px] text-ink">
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
            className="group flex items-center gap-1.5 rounded-xl ai-gradient px-4 py-2 text-[13.5px] font-semibold text-white shadow-[0_4px_14px_rgba(59,130,246,0.25)] transition-all enabled:hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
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
      className={`group flex w-full items-center gap-2.5 rounded-lg border px-2.5 py-2 text-left transition-all ${
        checked
          ? "border-accent/40 bg-accent-softer"
          : "border-line hover:border-accent/30"
      }`}
    >
      <span
        className={`grid h-7 w-7 shrink-0 place-items-center rounded-md ${
          checked
            ? kind === "whatsapp"
              ? "bg-positive-soft text-positive"
              : "bg-accent-soft text-accent-ink"
            : "bg-surface-muted text-ink-subtle"
        }`}
      >
        <Icon className="h-3.5 w-3.5" strokeWidth={2.5} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-[12.5px] font-semibold text-ink leading-tight">
          {label}
        </div>
        <div className="text-[11px] text-ink-muted truncate">{value}</div>
      </div>
      <span
        className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border ${
          checked
            ? "border-accent bg-accent text-white"
            : "border-line-strong bg-surface"
        }`}
      >
        {checked && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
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
    <div className="shimmer-in rounded-2xl border border-line bg-surface p-5 flex flex-col items-center text-center">
      <div className="grid h-14 w-14 place-items-center rounded-full bg-positive-soft text-positive">
        <CircleCheck className="h-7 w-7" strokeWidth={2.25} />
      </div>

      <h3 className="mt-4 text-[18px] font-semibold tracking-tight text-ink">
        Brief sent
      </h3>
      <p className="mt-1 text-[13px] text-ink-muted">
        Sent to{" "}
        <span className="font-medium text-ink">{investigation.brief.to}</span>{" "}
        via {investigation.brief.channels.join(" + ")}.
      </p>

      <div className="mt-5 w-full max-w-md rounded-xl border border-line bg-surface-muted/40 px-4 py-3 text-left">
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
            <div className="mt-1 text-[11.5px] text-ink-subtle">
              You will see the result in Tuesday&rsquo;s morning briefing.
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onBack}
        className="group mt-5 flex items-center gap-1.5 text-[13px] font-medium text-accent transition-colors hover:text-accent-hover"
      >
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2.25} />
        <span>Back to investigation</span>
      </button>
    </div>
  );
}

// ─── Composer ────────────────────────────────────────────

function ChatComposer({
  value,
  onChange,
  onSend,
}: {
  value: string;
  onChange: (v: string) => void;
  onSend: () => void;
}) {
  return (
    <div className="shrink-0 border-t border-line bg-canvas/95 backdrop-blur">
      <div className="mx-auto w-full max-w-[820px] px-8 py-4">
        <div className="group flex items-center gap-3 rounded-xl border border-line bg-surface pl-4 pr-2 py-2.5 shadow-[0_1px_2px_rgba(20,22,28,0.03)] transition-all focus-within:border-accent/40 focus-within:shadow-[0_0_0_4px_rgba(59,130,246,0.08)]">
          <Sparkles
            className="h-4 w-4 shrink-0 text-accent"
            strokeWidth={2.25}
          />
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                onSend();
              }
            }}
            placeholder="Ask a follow-up… or hold the mic to ask by voice"
            className="flex-1 bg-transparent text-[14.5px] text-ink placeholder:text-ink-subtle focus:outline-none"
          />
          <button
            type="button"
            className="grid h-8 w-8 place-items-center rounded-lg text-ink-subtle transition-colors hover:bg-surface-muted hover:text-accent"
            aria-label="Voice input"
            title="Hold to ask by voice"
          >
            <Mic className="h-4 w-4" strokeWidth={2.25} />
          </button>
          <button
            type="button"
            onClick={onSend}
            className="grid h-8 w-8 place-items-center rounded-lg bg-surface-muted text-ink-subtle transition-colors hover:bg-accent hover:text-white"
            aria-label="Send"
          >
            <CornerDownLeft className="h-4 w-4" strokeWidth={2.25} />
          </button>
        </div>
        <div className="mt-2 flex items-center justify-between text-[11px] text-ink-subtle">
          <span className="flex items-center gap-1">
            <ShieldCheck className="h-3 w-3" strokeWidth={2.25} />
            <span>RoamIQ reads from your connected systems · read-only</span>
          </span>
          <span>Press ↵ to send</span>
        </div>
      </div>
    </div>
  );
}
