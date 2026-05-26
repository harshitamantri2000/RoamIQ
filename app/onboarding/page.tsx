"use client";

/**
 * Type scale (shared with /today — only these 6 sizes should ever be used):
 *   text-[28px]   display    page H1 ("Welcome", "Connect your sources", etc.)
 *   text-[24px]   heading    step H2 titles, large stat numbers
 *   text-[20px]   subhead    H3 / section subtitle
 *   text-[13px]   body       body text, button labels, list-row titles
 *   text-[11px]   meta       small secondary text, captions, metric sub-labels
 *   text-[10.5px] kicker     uppercase tracking labels
 */

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Check,
  Mic,
  CheckCircle2,
  Database,
  Truck,
  Star,
  Users,
  Package,
  ArrowUpRight,
  Lock,
  TrendingDown,
  TrendingUp,
  Search,
} from "lucide-react";
import {
  OUTLETS,
  totalToday,
  totalYesterday,
  outletsByStatus,
} from "@/app/_data/outlets";

// ────────────────────────────────────────────────────────────
// Types & static data
// ────────────────────────────────────────────────────────────

type StepIndex = 0 | 1 | 2 | 3;

type ChallengeKey =
  | "sales"
  | "food-cost"
  | "staff"
  | "refunds"
  | "delivery"
  | "inventory"
  | "growth";

const CHALLENGES: { key: ChallengeKey; label: string }[] = [
  { key: "sales", label: "Sales dropping at some outlets" },
  { key: "staff", label: "Staff turnover & no-shows" },
  { key: "refunds", label: "Refunds & bad ratings" },
  { key: "delivery", label: "Delivery times slowing down" },
  { key: "food-cost", label: "Food cost creeping up" },
  { key: "inventory", label: "Stock running out at peak" },
  { key: "growth", label: "Getting more first-time customers" },
];

type SourceKey = "pos" | "delivery" | "reviews" | "roster" | "inventory";

const SOURCES: {
  key: SourceKey;
  label: string;
  description: string;
  brands: string;
  syncedNote: string;
  Icon: typeof Database;
}[] = [
  {
    key: "pos",
    label: "POS",
    description: "Sales, items, order timing",
    brands: "Works with Petpooja, Rista, Square, Toast",
    syncedNote: "8,247 orders · last 7 days",
    Icon: Database,
  },
  {
    key: "delivery",
    label: "Delivery platforms",
    description: "Dispatch times, refunds, SLA",
    brands: "Swiggy, Zomato, Uber Eats",
    syncedNote: "4,118 deliveries · 12 outlets",
    Icon: Truck,
  },
  {
    key: "reviews",
    label: "Reviews",
    description: "Ratings & customer comments",
    brands: "Google, Swiggy, Zomato, Yelp",
    syncedNote: "1,247 reviews · last 30 days",
    Icon: Star,
  },
  {
    key: "roster",
    label: "Roster",
    description: "Shifts, attendance, no-shows",
    brands: "Bizom, Schedule, Deputy",
    syncedNote: "78 staff · 12 outlets",
    Icon: Users,
  },
  {
    key: "inventory",
    label: "Inventory",
    description: "Stock levels, supplier orders, waste",
    brands: "Petpooja, UrbanPiper, in-house",
    syncedNote: "Stock + suppliers synced",
    Icon: Package,
  },
];

type AnalyzeInsight = {
  text: string;
  highlight?: boolean;
};

const ANALYZE_INSIGHTS: AnalyzeInsight[] = [
  { text: "Reading 8,247 orders from your last 30 days" },
  { text: "Found 12 outlets across Gujarat & Maharashtra" },
  { text: "Spotted a refund spike at Ahmedabad Satellite this weekend", highlight: true },
  { text: "Mumbai outlets are your strongest region — 4 of 4 healthy" },
  { text: "Paneer wrap is up 22% — your top performer", highlight: true },
  { text: "Cross-checked staff roster against weekend SLA" },
];

// ────────────────────────────────────────────────────────────
// Page
// ────────────────────────────────────────────────────────────

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState<StepIndex>(0);

  // Setup form state
  const [name, setName] = useState("Harshita Shah");
  const [brand, setBrand] = useState("FrankieExpress");
  const [outletCount, setOutletCount] = useState("12");
  const [monthlyTarget, setMonthlyTarget] = useState("1.5Cr");
  const [challenges, setChallenges] = useState<ChallengeKey[]>([
    "sales",
    "refunds",
    "staff",
  ]);

  // Connect step state
  const [connected, setConnected] = useState<SourceKey[]>([]);

  const canContinue = useMemo(() => {
    if (step === 0) return true;
    if (step === 1)
      return (
        name.trim().length > 0 &&
        brand.trim().length > 0 &&
        Number(outletCount) > 0 &&
        challenges.length > 0
      );
    if (step === 2) return connected.length >= 3;
    return true;
  }, [step, name, brand, outletCount, challenges, connected]);

  const next = () => setStep((s) => (s < 3 ? ((s + 1) as StepIndex) : s));
  const back = () => setStep((s) => (s > 0 ? ((s - 1) as StepIndex) : s));
  const finish = () => router.push("/today");
  const askChat = (q: string) =>
    router.push(`/chat?q=${encodeURIComponent(q)}`);

  const firstName = name.trim().split(/\s+/)[0] || "there";

  return (
    <div className="flex h-screen w-full flex-col bg-canvas overflow-hidden">
      <Header />
      <Progress step={step} />

      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-[620px] px-6 py-12">
          {step === 0 && <WelcomeStep firstName={firstName} onStart={next} />}

          {step === 1 && (
            <SetupStep
              name={name}
              setName={setName}
              brand={brand}
              setBrand={setBrand}
              outletCount={outletCount}
              setOutletCount={setOutletCount}
              monthlyTarget={monthlyTarget}
              setMonthlyTarget={setMonthlyTarget}
              challenges={challenges}
              setChallenges={setChallenges}
            />
          )}

          {step === 2 && (
            <ConnectStep
              connected={connected}
              setConnected={setConnected}
              firstName={firstName}
            />
          )}

          {step === 3 && (
            <InsightsStep
              firstName={firstName}
              onFinish={finish}
              onAsk={askChat}
            />
          )}
        </div>
      </main>

      {step !== 0 && step !== 3 && (
        <Footer
          onBack={back}
          onContinue={next}
          canContinue={canContinue}
          step={step}
          onSkip={finish}
        />
      )}
    </div>
  );
}

// ────────────────────────────────────────────────────────────
// Chrome
// ────────────────────────────────────────────────────────────

function Header() {
  return (
    <header className="shrink-0 border-b border-line bg-canvas/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center px-6 py-3">
        <div className="flex items-center gap-2">
          <span className="grid h-6 w-6 place-items-center rounded-md border border-line bg-surface">
            <Sparkles className="h-3.5 w-3.5 text-accent" strokeWidth={2.5} />
          </span>
          <span className="font-semibold tracking-tight text-ink text-[13px]">
            RoamIQ
          </span>
        </div>
      </div>
    </header>
  );
}

function Progress({ step }: { step: StepIndex }) {
  const labels = [
    "Welcome",
    "About you",
    "Connect systems",
    "Instant insights",
  ];
  return (
    <div className="shrink-0 border-b border-line bg-canvas">
      <div className="mx-auto flex max-w-[820px] items-center gap-2 px-6 py-3">
        {labels.map((label, i) => {
          const isDone = i < step;
          const isActive = i === step;
          return (
            <div key={label} className="flex flex-1 items-center gap-2">
              <div className="flex items-center gap-2">
                <span
                  className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[11px] font-bold tabular transition-colors ${
                    isDone
                      ? "bg-accent text-white"
                      : isActive
                      ? "bg-accent-soft text-accent-ink"
                      : "bg-surface-muted text-ink-subtle"
                  }`}
                >
                  {isDone ? (
                    <Check className="h-3 w-3" strokeWidth={3} />
                  ) : (
                    i + 1
                  )}
                </span>
                <span
                  className={`hidden sm:inline text-[11px] font-medium tracking-tight ${
                    isActive
                      ? "text-ink"
                      : isDone
                      ? "text-ink-muted"
                      : "text-ink-subtle"
                  }`}
                >
                  {label}
                </span>
              </div>
              {i < labels.length - 1 && (
                <div
                  className={`h-px flex-1 transition-colors ${
                    isDone ? "bg-accent/40" : "bg-line"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Footer({
  onBack,
  onContinue,
  canContinue,
  step,
  onSkip,
}: {
  onBack: () => void;
  onContinue: () => void;
  canContinue: boolean;
  step: StepIndex;
  onSkip: () => void;
}) {
  return (
    <div className="shrink-0 border-t border-line bg-canvas/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-[620px] items-center justify-between px-6 py-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[13px] text-ink-muted transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2.25} />
            <span>Back</span>
          </button>
          <button
            type="button"
            onClick={onSkip}
            className="text-[11px] text-ink-subtle transition-colors hover:text-ink underline-offset-2 hover:underline"
          >
            Skip for now
          </button>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[11px] text-ink-subtle tabular">
            Step {step + 1} of 4
          </span>
          <button
            type="button"
            onClick={onContinue}
            disabled={!canContinue}
            className="group flex items-center gap-1.5 rounded-xl ai-gradient px-4 py-2 text-[13px] font-semibold text-white shadow-[0_4px_14px_rgba(59,130,246,0.25)] transition-all enabled:hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
          >
            <span>Continue</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform group-enabled:group-hover:translate-x-0.5"
              strokeWidth={2.5}
            />
          </button>
        </div>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────
// Step 0 — Welcome
// ────────────────────────────────────────────────────────────

function WelcomeStep({
  firstName,
  onStart,
}: {
  firstName: string;
  onStart: () => void;
}) {
  return (
    <div className="shimmer-in flex min-h-[420px] flex-col items-center justify-center text-center">
      <span className="grid h-16 w-16 place-items-center rounded-2xl border border-line bg-surface shadow-[0_8px_24px_rgba(15,23,42,0.06)]">
        <Sparkles className="h-7 w-7 text-accent" strokeWidth={2.25} />
      </span>

      <h1 className="mt-8 text-[28px] font-semibold tracking-[-0.025em] leading-[1.05] text-ink">
        Hi {firstName} 👋
      </h1>
      <h2 className="mt-3 max-w-sm text-[20px] tracking-[-0.005em] text-ink-muted leading-snug">
        I&rsquo;m <span className="text-accent font-semibold">RoamIQ</span>,
        your restaurant co-pilot.
      </h2>

      <button
        type="button"
        onClick={onStart}
        className="group mt-9 flex items-center gap-2 rounded-xl ai-gradient px-6 py-3.5 text-[13px] font-semibold text-white shadow-[0_6px_22px_rgba(59,130,246,0.35)] transition-all hover:scale-[1.02]"
      >
        <span>Set me up in 3 minutes</span>
        <ArrowRight
          className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
          strokeWidth={2.5}
        />
      </button>

      <p className="mt-4 text-[11px] text-ink-subtle">
        4 quick steps · read-only · edit anything later
      </p>
    </div>
  );
}

// ────────────────────────────────────────────────────────────
// Step 1 — Tell me about you
// ────────────────────────────────────────────────────────────

function SetupStep({
  name,
  setName,
  brand,
  setBrand,
  outletCount,
  setOutletCount,
  monthlyTarget,
  setMonthlyTarget,
  challenges,
  setChallenges,
}: {
  name: string;
  setName: (v: string) => void;
  brand: string;
  setBrand: (v: string) => void;
  outletCount: string;
  setOutletCount: (v: string) => void;
  monthlyTarget: string;
  setMonthlyTarget: (v: string) => void;
  challenges: ChallengeKey[];
  setChallenges: (v: ChallengeKey[]) => void;
}) {
  const toggleChallenge = (c: ChallengeKey) => {
    if (challenges.includes(c)) {
      setChallenges(challenges.filter((x) => x !== c));
    } else if (challenges.length < 3) {
      setChallenges([...challenges, c]);
    }
  };

  return (
    <div className="shimmer-in">
      <h2 className="text-[24px] font-semibold tracking-[-0.015em] text-ink leading-tight">
        Tell me about you
      </h2>
      <p className="mt-1.5 text-[13px] text-ink-muted">
        Confirm your details and pick what&rsquo;s on your mind.
      </p>

      <div className="mt-7 grid grid-cols-[1fr_1fr] gap-2.5">
        <TextInput
          label="Your name"
          value={name}
          onChange={setName}
          placeholder="Harshita Shah"
        />
        <TextInput
          label="Brand"
          value={brand}
          onChange={setBrand}
          placeholder="FrankieExpress"
        />
        <TextInput
          label="Outlets"
          value={outletCount}
          onChange={(v) => setOutletCount(v.replace(/[^0-9]/g, ""))}
          placeholder="12"
        />
        <TextInput
          label="Monthly target (₹)"
          value={monthlyTarget}
          onChange={setMonthlyTarget}
          placeholder="1.5Cr"
        />
      </div>

      <div className="mt-8">
        <div className="flex items-baseline justify-between">
          <h3 className="text-[13px] font-semibold text-ink">
            What&rsquo;s on your mind right now?
          </h3>
          <span className="text-[11px] tabular text-ink-subtle">
            {challenges.length} / 3
          </span>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {CHALLENGES.map((c) => {
            const active = challenges.includes(c.key);
            const disabled = !active && challenges.length >= 3;
            return (
              <button
                key={c.key}
                type="button"
                onClick={() => toggleChallenge(c.key)}
                disabled={disabled}
                className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium transition-all ${
                  active
                    ? "border-accent bg-accent-soft text-accent-ink"
                    : "border-line bg-surface text-ink-muted hover:border-accent/30 hover:text-ink"
                } ${
                  disabled
                    ? "cursor-not-allowed opacity-40 hover:border-line hover:text-ink-muted"
                    : ""
                }`}
              >
                {active && <Check className="h-3 w-3" strokeWidth={3} />}
                <span>{c.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
      {children}
    </div>
  );
}

function TextInput({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <div>
      <Label>{label}</Label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-[13px] text-ink transition-all placeholder:text-ink-subtle focus:border-accent/40 focus:outline-none focus:shadow-[0_0_0_4px_rgba(59,130,246,0.08)]"
      />
    </div>
  );
}

// ────────────────────────────────────────────────────────────
// Step 2 — Connect data
// ────────────────────────────────────────────────────────────

type ConnectionState = "idle" | "connecting" | "connected";

function ConnectStep({
  connected,
  setConnected,
  firstName,
}: {
  connected: SourceKey[];
  setConnected: (v: SourceKey[]) => void;
  firstName: string;
}) {
  const [pending, setPending] = useState<Record<SourceKey, boolean>>({
    pos: false,
    delivery: false,
    reviews: false,
    roster: false,
    inventory: false,
  });

  const stateFor = (key: SourceKey): ConnectionState => {
    if (connected.includes(key)) return "connected";
    if (pending[key]) return "connecting";
    return "idle";
  };

  const handleConnect = (key: SourceKey) => {
    if (connected.includes(key) || pending[key]) return;
    setPending((p) => ({ ...p, [key]: true }));
    window.setTimeout(() => {
      setPending((p) => ({ ...p, [key]: false }));
      setConnected(
        connected.includes(key) ? connected : [...connected, key]
      );
    }, 1400);
  };

  const connectAll = () => {
    const remaining = SOURCES.filter(
      (s) => !connected.includes(s.key) && !pending[s.key]
    );
    if (remaining.length === 0) return;

    setPending((p) => {
      const next = { ...p };
      remaining.forEach((s) => {
        next[s.key] = true;
      });
      return next;
    });

    window.setTimeout(() => {
      setPending((p) => {
        const next = { ...p };
        remaining.forEach((s) => {
          next[s.key] = false;
        });
        return next;
      });
      setConnected(SOURCES.map((s) => s.key));
    }, 1400);
  };

  const allConnected = connected.length === SOURCES.length;
  const showPreview = connected.length >= 2 && connected.length < SOURCES.length;

  return (
    <div>
      <StepHeading
        eyebrow="Connect systems"
        title="Plug in what you already use"
        subtitle={`Don't worry, ${firstName} — I'm read-only. Nothing changes in your systems without your say-so.`}
      />

      <div className="mt-5 rounded-2xl border border-positive/25 bg-positive-soft/40 px-4 py-3">
        <div className="flex items-start gap-2.5">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-surface text-positive">
            <Lock className="h-3.5 w-3.5" strokeWidth={2.5} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-semibold text-ink leading-tight">
              We only read your data. Nothing changes without your permission.
            </div>
            <div className="mt-1 flex items-center gap-2 text-[11px] text-ink-muted">
              <span>Takes 30–45 sec</span>
              <span className="text-ink-subtle">·</span>
              <span>Bank-level encryption</span>
              <span className="text-ink-subtle">·</span>
              <span>Disconnect anytime</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-line bg-surface-muted/40 px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <div className="text-[11px] text-ink-muted min-w-0">
            <span className="font-semibold text-ink">
              {connected.length} of {SOURCES.length}
            </span>{" "}
            connected
            <span className="text-ink-subtle">{" · "}</span>
            {connected.length >= 3 ? (
              <span className="inline-flex items-center gap-1 font-medium text-positive">
                <Check className="h-3 w-3" strokeWidth={2.75} />
                Enough to get started
              </span>
            ) : (
              <span className="font-semibold text-warning">
                {3 - connected.length} more to continue
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={connectAll}
            disabled={allConnected}
            className="flex shrink-0 items-center gap-1.5 text-[11px] font-medium text-accent transition-colors hover:text-accent-hover disabled:opacity-40"
          >
            <Sparkles className="h-3 w-3" strokeWidth={2.5} />
            <span>Connect all</span>
          </button>
        </div>
        <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-line">
          <div
            className="h-full ai-gradient transition-all duration-500"
            style={{
              width: `${(connected.length / SOURCES.length) * 100}%`,
            }}
          />
        </div>
      </div>

      <div className="mt-3 space-y-2">
        {SOURCES.map((src) => (
          <SourceRow
            key={src.key}
            source={src}
            state={stateFor(src.key)}
            onConnect={() => handleConnect(src.key)}
          />
        ))}
      </div>

      {showPreview && (
        <div className="mt-4 shimmer-in flex items-start gap-3 rounded-xl border border-accent/25 bg-accent-softer/60 px-4 py-3">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md border border-line bg-surface">
            <Sparkles className="h-3.5 w-3.5 text-accent" strokeWidth={2.5} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-semibold text-ink leading-tight">
              I can already see your sales from last week.
            </div>
            <div className="mt-0.5 text-[11px] text-ink-muted leading-snug">
              Connect a couple more for the full picture — staffing patterns,
              review themes, stockouts.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SourceRow({
  source,
  state,
  onConnect,
}: {
  source: (typeof SOURCES)[number];
  state: ConnectionState;
  onConnect: () => void;
}) {
  const { Icon } = source;
  return (
    <div
      className={`flex items-center gap-3 rounded-xl border bg-surface px-4 py-3 transition-all ${
        state === "connected"
          ? "border-positive/30 bg-positive-soft/30"
          : "border-line card-shadow"
      }`}
    >
      <span
        className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${
          state === "connected"
            ? "bg-positive-soft text-positive"
            : "bg-accent-soft text-accent-ink"
        }`}
      >
        <Icon className="h-4 w-4" strokeWidth={2.25} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-[13px] font-semibold text-ink">
          {source.label}
        </div>
        <div className="mt-0.5 text-[11px] text-ink-muted">
          {state === "connected" ? source.syncedNote : source.description}
        </div>
        {state === "idle" && (
          <div className="mt-0.5 text-[11px] text-ink-subtle italic">
            {source.brands}
          </div>
        )}
      </div>

      {state === "idle" && (
        <button
          type="button"
          onClick={onConnect}
          className="flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1.5 text-[11px] font-semibold text-ink transition-all hover:border-accent/40 hover:bg-accent-softer hover:text-accent-ink"
        >
          Connect
        </button>
      )}

      {state === "connecting" && (
        <div className="flex items-center gap-1.5 text-[11px] text-accent">
          <span className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-accent/30 border-t-accent" />
          <span>Connecting…</span>
        </div>
      )}

      {state === "connected" && (
        <span className="flex items-center gap-1.5 text-[11px] font-semibold text-positive">
          <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2.5} />
          <span>Connected</span>
        </span>
      )}
    </div>
  );
}

// ────────────────────────────────────────────────────────────
// Step 3 — Instant insights (analyze + reveal — the wow moment)
// ────────────────────────────────────────────────────────────

function InsightsStep({
  firstName,
  onFinish,
  onAsk,
}: {
  firstName: string;
  onFinish: () => void;
  onAsk: (q: string) => void;
}) {
  const [phase, setPhase] = useState<"analyzing" | "ready">("analyzing");
  const [completed, setCompleted] = useState(0);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const cadence = 420;
    ANALYZE_INSIGHTS.forEach((_, i) => {
      timersRef.current.push(
        setTimeout(() => setCompleted(i + 1), cadence * (i + 1))
      );
    });
    timersRef.current.push(
      setTimeout(
        () => setPhase("ready"),
        cadence * (ANALYZE_INSIGHTS.length + 1)
      )
    );
    return () => {
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
    };
  }, []);

  if (phase === "analyzing") {
    return <AnalyzingPhase firstName={firstName} completed={completed} />;
  }

  return <ReadyPhase firstName={firstName} onFinish={onFinish} onAsk={onAsk} />;
}

function AnalyzingPhase({
  firstName,
  completed,
}: {
  firstName: string;
  completed: number;
}) {
  return (
    <div className="shimmer-in">
      <div className="flex flex-col items-center text-center">
        <span className="grid h-14 w-14 place-items-center rounded-2xl border border-line bg-surface shadow-[0_8px_24px_rgba(15,23,42,0.06)]">
          <Search className="h-6 w-6 text-accent" strokeWidth={2.25} />
        </span>
        <h2 className="mt-5 text-[24px] font-semibold tracking-[-0.01em] text-ink">
          Reading your last 30 days
        </h2>
        <p className="mt-1 text-[13px] text-ink-muted">
          Hang tight, {firstName}.
        </p>
      </div>

      <ol className="mt-8 space-y-2">
        {ANALYZE_INSIGHTS.map((insight, i) => {
          const isDone = i < completed;
          const isActive = i === completed;
          const isPending = i > completed;
          return (
            <li
              key={insight.text}
              className={`flex items-start gap-3 rounded-xl border px-4 py-2.5 transition-all ${
                isDone && insight.highlight
                  ? "border-accent/30 bg-accent-softer"
                  : isDone
                  ? "border-positive/25 bg-positive-soft/25"
                  : isActive
                  ? "border-accent/30 bg-accent-softer"
                  : "border-line bg-surface"
              }`}
            >
              <span
                className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full transition-colors ${
                  isDone
                    ? insight.highlight
                      ? "bg-accent text-white"
                      : "bg-positive text-white"
                    : isActive
                    ? "bg-accent text-white"
                    : "bg-surface-muted text-ink-subtle"
                }`}
              >
                {isDone ? (
                  <Check className="h-3 w-3" strokeWidth={3} />
                ) : isActive ? (
                  <span className="inline-block h-2 w-2 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                ) : (
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-ink-subtle" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <div
                  className={`text-[13px] leading-snug ${
                    isPending ? "text-ink-subtle" : "text-ink"
                  }`}
                >
                  {insight.text}
                  {isActive && (
                    <span className="ml-0.5 text-ink-subtle">…</span>
                  )}
                </div>
                {isDone && insight.highlight && (
                  <div className="mt-0.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-accent-ink">
                    Insight worth your attention
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      <div className="mt-6 flex items-center justify-center gap-1.5 text-[11px] text-ink-subtle">
        <Mic className="h-3 w-3" strokeWidth={2.25} />
        <span>Tip — you can ask me anything by voice or text after this</span>
      </div>
    </div>
  );
}

function ReadyPhase({
  firstName,
  onFinish,
}: {
  firstName: string;
  onFinish: () => void;
  onAsk: (q: string) => void;
}) {
  const critical = outletsByStatus("critical").length;
  const watch = outletsByStatus("watch").length;
  const healthy = outletsByStatus("healthy").length;
  const total = OUTLETS.length;
  const deltaYday = ((totalToday - totalYesterday) / totalYesterday) * 100;

  return (
    <div className="shimmer-in">
      <div>
        <div className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-accent-ink">
          Done · 2.5 sec
        </div>
        <h2 className="mt-1.5 text-[24px] font-semibold tracking-[-0.015em] leading-[1.15] text-ink">
          Setup complete, {firstName}.
        </h2>
        <p className="mt-1.5 text-[13px] text-ink-muted leading-snug">
          I read across your {total} outlets and flagged a few things worth
          your attention. Your dashboard has the details.
        </p>
      </div>

      <div className="mt-5 space-y-3">
        <ProofOfWorkSummary />

        <OverallCard
          totalLabel={formatLakh(totalToday)}
          delta={deltaYday}
          critical={critical}
          watch={watch}
          healthy={healthy}
          total={total}
        />
      </div>

      <div className="mt-6 flex flex-col items-center text-center">
        <button
          type="button"
          onClick={onFinish}
          className="group flex items-center gap-2 rounded-xl ai-gradient px-5 py-3 text-[13px] font-semibold text-white shadow-[0_6px_22px_rgba(59,130,246,0.35)] transition-all hover:scale-[1.02]"
        >
          <span>Open your dashboard</span>
          <ArrowRight
            className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
            strokeWidth={2.5}
          />
        </button>
        <p className="mt-3 text-[11px] text-ink-subtle">
          The specifics are waiting on your dashboard.
        </p>
      </div>
    </div>
  );
}

// Aggregated proof-of-capability — what RoamIQ actually read.
// Specific findings live on the dashboard, not here.
function ProofOfWorkSummary() {
  const items: { Icon: typeof Database; value: string; label: string }[] = [
    { Icon: Database, value: "8,247", label: "orders" },
    { Icon: Truck, value: "4,118", label: "deliveries" },
    { Icon: Star, value: "1,247", label: "reviews" },
    { Icon: Users, value: "78", label: "staff shifts" },
  ];
  return (
    <div className="rounded-2xl border border-accent/20 bg-accent-softer/30 px-5 py-4">
      <div className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-accent-ink">
        What I read this morning
      </div>
      <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3">
        {items.map((it) => (
          <div key={it.label} className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-surface text-accent border border-accent/15">
              <it.Icon className="h-3.5 w-3.5" strokeWidth={2.25} />
            </span>
            <div>
              <div className="tabular text-[16px] font-semibold leading-none tracking-[-0.01em] text-ink">
                {it.value}
              </div>
              <div className="mt-1 text-[10.5px] text-ink-muted leading-tight">
                {it.label}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function OverallCard({
  totalLabel,
  delta,
  critical,
  watch,
  healthy,
  total,
}: {
  totalLabel: string;
  delta: number;
  critical: number;
  watch: number;
  healthy: number;
  total: number;
}) {
  const positive = delta >= 0;
  const deltaLabel = `${positive ? "+" : ""}${delta.toFixed(1)}%`;
  return (
    <div className="rounded-2xl border border-line bg-surface card-shadow px-5 py-4">
      <div className="flex items-baseline justify-between gap-2 flex-wrap">
        <div>
          <div className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
            Today across {total} outlets
          </div>
          <div className="mt-1 tabular text-[24px] font-semibold leading-none tracking-[-0.02em] text-ink">
            {totalLabel}
          </div>
        </div>
        <div
          className={`flex items-center gap-1 text-[11px] font-semibold ${
            positive ? "text-positive" : "text-negative"
          }`}
        >
          {positive ? (
            <TrendingUp className="h-3 w-3" strokeWidth={2.5} />
          ) : (
            <TrendingDown className="h-3 w-3" strokeWidth={2.5} />
          )}
          <span className="tabular">{deltaLabel}</span>
          <span className="text-ink-subtle font-normal">vs yesterday</span>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-2.5 flex-wrap text-[11px] text-ink-muted">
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
  );
}

type PreviewTone = "critical" | "watch" | "positive";

const PREVIEW_TONE_TOKENS: Record<
  PreviewTone,
  { dot: string; text: string; bar: string }
> = {
  critical: { dot: "bg-negative", text: "text-negative", bar: "bg-negative" },
  watch: { dot: "bg-warning", text: "text-warning", bar: "bg-warning" },
  positive: { dot: "bg-positive", text: "text-positive", bar: "bg-positive" },
};

// Mirrors today/page.tsx HeroSignalCard, simplified for preview
function PreviewHeroCard({
  tone,
  kicker,
  metric,
  metricCaption,
  title,
  subtitle,
  summary,
  onClick,
}: {
  tone: PreviewTone;
  kicker: string;
  metric: string;
  metricCaption: React.ReactNode;
  title: string;
  subtitle: string;
  summary: React.ReactNode;
  onClick: () => void;
}) {
  const tokens = PREVIEW_TONE_TOKENS[tone];

  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative block w-full overflow-hidden rounded-[20px] border border-line bg-surface card-shadow-lg text-left transition-all hover:border-accent/30"
    >
      <span
        className={`absolute left-6 top-0 h-1 w-10 rounded-b-full ${tokens.bar}`}
      />
      <div className="relative p-5">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <span
              className={`pulse-dot inline-block h-2 w-2 rounded-full ${tokens.dot}`}
            />
            <span
              className={`text-[10.5px] font-semibold uppercase tracking-[0.14em] ${tokens.text}`}
            >
              {kicker}
            </span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span
              className={`tabular text-[24px] font-semibold leading-none tracking-[-0.02em] ${tokens.text}`}
            >
              {metric}
            </span>
            <span className="text-[11px] text-ink-muted">{metricCaption}</span>
          </div>
        </div>

        <div className="mt-2.5 flex items-center gap-1.5">
          <h3 className="text-[20px] font-semibold tracking-[-0.015em] text-ink leading-[1.2]">
            {title}
          </h3>
          <ArrowUpRight
            className="h-4 w-4 text-ink-subtle transition-all group-hover:text-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            strokeWidth={2.5}
          />
        </div>
        <p className="mt-0.5 text-[11px] font-medium text-ink-muted">
          {subtitle}
        </p>

        <div className="mt-3 rounded-xl border border-accent/15 bg-accent-softer/50 px-3.5 py-2.5">
          <div className="mb-1 flex items-center gap-1.5">
            <Sparkles className="h-3 w-3 text-accent" strokeWidth={2.5} />
            <span className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-accent-ink">
              RoamIQ summary
            </span>
          </div>
          <p className="text-[13px] leading-[1.5] text-ink">{summary}</p>
        </div>
      </div>
    </button>
  );
}

// Mirrors today/page.tsx CompactSignalCard
function PreviewCompactCard({
  tone,
  kicker,
  metric,
  title,
  subtitle,
}: {
  tone: PreviewTone;
  kicker: string;
  metric: string;
  title: string;
  subtitle: string;
}) {
  const tokens = PREVIEW_TONE_TOKENS[tone];

  return (
    <div className="flex w-full flex-col rounded-2xl border border-line bg-surface card-shadow px-4 py-3.5 text-left">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span
            className={`inline-block h-1.5 w-1.5 rounded-full ${tokens.dot}`}
          />
          <span
            className={`text-[10.5px] font-semibold uppercase tracking-[0.12em] ${tokens.text}`}
          >
            {kicker}
          </span>
        </div>
        <span className={`tabular text-[13px] font-semibold ${tokens.text}`}>
          {metric}
        </span>
      </div>
      <div className="mt-1.5 text-[13px] font-semibold text-ink leading-tight">
        {title}
      </div>
      <div className="mt-0.5 text-[11px] text-ink-muted leading-snug">
        {subtitle}
      </div>
    </div>
  );
}

function formatLakh(amount: number): string {
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(2)} Lakh`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(0)}K`;
  return `₹${amount}`;
}

// ────────────────────────────────────────────────────────────
// Shared
// ────────────────────────────────────────────────────────────

function StepHeading({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="shimmer-in">
      <div className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-accent-ink">
        {eyebrow}
      </div>
      <h2 className="text-[24px] font-semibold leading-tight tracking-[-0.01em] text-ink">
        {title}
      </h2>
      <p className="mt-1.5 text-[13px] leading-relaxed text-ink-muted">
        {subtitle}
      </p>
    </div>
  );
}
