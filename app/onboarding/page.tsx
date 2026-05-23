"use client";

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
  Lightbulb,
  ArrowUpRight,
  ShieldCheck,
  Lock,
  TrendingDown,
  TrendingUp,
  PartyPopper,
  Search,
} from "lucide-react";

// ────────────────────────────────────────────────────────────
// Types & static data
// ────────────────────────────────────────────────────────────

type StepIndex = 0 | 1 | 2 | 3 | 4;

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

  const next = () => setStep((s) => (s < 4 ? ((s + 1) as StepIndex) : s));
  const back = () => setStep((s) => (s > 0 ? ((s - 1) as StepIndex) : s));
  const finish = () => router.push("/today");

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
              firstName={firstName}
              name={name}
              setName={setName}
              brand={brand}
              setBrand={setBrand}
              outletCount={outletCount}
              setOutletCount={setOutletCount}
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
            <AnalyzeStep firstName={firstName} onComplete={() => setStep(4)} />
          )}

          {step === 4 && (
            <ValueMomentStep firstName={firstName} onFinish={finish} />
          )}
        </div>
      </main>

      {step !== 0 && step !== 3 && step !== 4 && (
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
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
        <div className="flex items-center gap-2">
          <span className="ai-gradient grid h-6 w-6 place-items-center rounded-md">
            <Sparkles className="h-3.5 w-3.5 text-white" strokeWidth={2.5} />
          </span>
          <span className="font-semibold tracking-tight text-ink text-[15px]">
            RoamIQ
          </span>
          <span className="ml-2 rounded-md bg-accent-softer px-1.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-accent-ink">
            Let&rsquo;s get to know each other
          </span>
        </div>
        <div className="flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 text-[11px] text-ink-muted">
          <Lock className="h-3 w-3 text-positive" strokeWidth={2.5} />
          <span>Secure · read-only</span>
        </div>
      </div>
    </header>
  );
}

function Progress({ step }: { step: StepIndex }) {
  const labels = [
    "Welcome",
    "Tell me about you",
    "Connect systems",
    "Let's analyze",
    "All set!",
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
                  className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[10px] font-bold tabular transition-colors ${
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
                  className={`hidden sm:inline text-[11.5px] font-medium tracking-tight ${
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
            className="text-[11.5px] text-ink-subtle transition-colors hover:text-ink underline-offset-2 hover:underline"
          >
            Skip for now
          </button>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[11.5px] text-ink-subtle tabular">
            Step {step + 1} of 5
          </span>
          <button
            type="button"
            onClick={onContinue}
            disabled={!canContinue}
            className="group flex items-center gap-1.5 rounded-xl ai-gradient px-4 py-2 text-[13.5px] font-semibold text-white shadow-[0_4px_14px_rgba(59,130,246,0.25)] transition-all enabled:hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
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
    <div className="shimmer-in">
      <div className="flex flex-col items-center text-center">
        <div className="relative">
          <span className="ai-gradient grid h-16 w-16 place-items-center rounded-2xl shadow-[0_8px_28px_rgba(59,130,246,0.35)]">
            <Sparkles className="h-8 w-8 text-white" strokeWidth={2.25} />
          </span>
          <span className="pulse-dot absolute -right-1 -top-1 inline-block h-2.5 w-2.5 rounded-full bg-glow" />
        </div>

        <h1 className="mt-7 text-[34px] font-semibold tracking-[-0.02em] leading-[1.1] text-ink">
          Hi {firstName}{" "}
          <span className="inline-block" aria-hidden>
            👋
          </span>
        </h1>
        <h2 className="mt-2 text-[20px] font-medium tracking-[-0.01em] text-ink-muted leading-snug">
          I&rsquo;m <span className="text-accent font-semibold">RoamIQ</span> —
          your new restaurant co-pilot.
        </h2>

        <p className="mt-4 max-w-md text-[14.5px] leading-relaxed text-ink-muted">
          I&rsquo;ll help you run your outlets without the morning stress. No
          spreadsheets, no apps to juggle. Just ask, and I&rsquo;ll find the
          answer.
        </p>
      </div>

      <div className="mt-9 space-y-2">
        <FeatureRow
          title="I'll spot what matters first"
          detail="Anomalies surface automatically across POS, delivery, reviews and roster."
        />
        <FeatureRow
          title="We'll figure things out together"
          detail="Ask follow-ups in plain English. Drill into evidence. Compare outlets."
        />
        <FeatureRow
          title="I'll draft the manager note when you're ready"
          detail="One tap to brief your team with evidence and a scheduled follow-up."
        />
      </div>

      <div className="mt-9 flex flex-col items-center">
        <button
          type="button"
          onClick={onStart}
          className="group flex items-center gap-2 rounded-xl ai-gradient px-5 py-3 text-[14px] font-semibold text-white shadow-[0_6px_22px_rgba(59,130,246,0.35)] transition-all hover:scale-[1.02]"
        >
          <span>Let&rsquo;s set up in 3 minutes</span>
          <ArrowRight
            className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
            strokeWidth={2.5}
          />
        </button>

        <button
          type="button"
          onClick={onStart}
          className="group mt-3 flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-[11.5px] font-medium text-ink-muted transition-all hover:border-accent/30 hover:text-accent-ink"
        >
          <Mic className="h-3 w-3 text-accent" strokeWidth={2.5} />
          <span>Prefer to speak? Use the mic anytime →</span>
        </button>

        <p className="mt-3 text-[11.5px] text-ink-subtle">
          You can edit anything later · No credit card needed
        </p>
      </div>
    </div>
  );
}

function FeatureRow({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-line bg-surface px-4 py-3 card-shadow">
      <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md bg-accent-soft text-accent-ink">
        <Sparkles className="h-3 w-3" strokeWidth={2.5} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-[13.5px] font-semibold text-ink">{title}</div>
        <div className="mt-0.5 text-[12.5px] leading-snug text-ink-muted">
          {detail}
        </div>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────
// Step 1 — Tell me about you
// ────────────────────────────────────────────────────────────

function SetupStep({
  firstName,
  name,
  setName,
  brand,
  setBrand,
  outletCount,
  setOutletCount,
  challenges,
  setChallenges,
}: {
  firstName: string;
  name: string;
  setName: (v: string) => void;
  brand: string;
  setBrand: (v: string) => void;
  outletCount: string;
  setOutletCount: (v: string) => void;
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
    <div>
      <StepHeading
        eyebrow="Tell me about you"
        title="A few quick things"
        subtitle="So I can tune the briefing to what you actually care about. This takes about a minute."
      />

      <div className="mt-8 space-y-7">
        <ConversationTurn
          delay={0}
          question="What should I call you?"
          help="And what's your brand name?"
        >
          <div className="grid grid-cols-2 gap-2.5">
            <TextInput
              label="Your name"
              value={name}
              onChange={setName}
              placeholder="Harshita Shah"
            />
            <TextInput
              label="Brand name"
              value={brand}
              onChange={setBrand}
              placeholder="FrankieExpress"
            />
          </div>
        </ConversationTurn>

        <ConversationTurn
          delay={120}
          question={`How many outlets do you run today, ${firstName}?`}
          help="Don't worry about precision — I'll discover the rest from your POS in the next step."
        >
          <div className="grid grid-cols-[140px_1fr] gap-2.5 items-end">
            <TextInput
              label="Outlets"
              value={outletCount}
              onChange={(v) => setOutletCount(v.replace(/[^0-9]/g, ""))}
              placeholder="12"
            />
            <div className="flex items-center gap-2 rounded-xl border border-line bg-surface-muted/40 px-3 py-2.5">
              <Search className="h-3.5 w-3.5 shrink-0 text-accent" strokeWidth={2.25} />
              <span className="text-[11.5px] text-ink-muted leading-snug">
                I&rsquo;ll auto-detect outlet names and locations from your POS
                connection — no need to type each one.
              </span>
            </div>
          </div>
        </ConversationTurn>

        <ConversationTurn
          delay={240}
          question="What's the biggest challenge for you right now?"
          help="Pick up to 3 — I'll prioritise these in your morning briefing."
        >
          <div className="grid grid-cols-1 gap-2">
            {CHALLENGES.map((c) => {
              const active = challenges.includes(c.key);
              const disabled = !active && challenges.length >= 3;
              return (
                <button
                  key={c.key}
                  type="button"
                  onClick={() => toggleChallenge(c.key)}
                  disabled={disabled}
                  className={`group flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-[13px] font-medium transition-all ${
                    active
                      ? "border-accent bg-accent-soft text-accent-ink"
                      : "border-line bg-surface text-ink hover:border-accent/30 hover:bg-accent-softer"
                  } ${
                    disabled
                      ? "cursor-not-allowed opacity-40 hover:border-line hover:bg-surface"
                      : ""
                  }`}
                >
                  <span>{c.label}</span>
                  <span
                    className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border ${
                      active
                        ? "border-accent bg-accent text-white"
                        : "border-line-strong bg-surface"
                    }`}
                  >
                    {active && (
                      <Check className="h-2.5 w-2.5" strokeWidth={3} />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="mt-2 flex items-center justify-between">
            <div className="text-[11px] tabular text-ink-subtle">
              {challenges.length} of 3 picked
            </div>
            <div className="flex items-center gap-1 text-[10.5px] text-ink-subtle">
              <Lock className="h-3 w-3 text-positive" strokeWidth={2.5} />
              <span>I never share this with anyone outside RoamIQ.</span>
            </div>
          </div>
        </ConversationTurn>
      </div>
    </div>
  );
}

function ConversationTurn({
  question,
  help,
  delay,
  children,
}: {
  question: string;
  help?: string;
  delay: number;
  children: React.ReactNode;
}) {
  return (
    <div
      className="shimmer-in flex items-start gap-3"
      style={{ animationDelay: `${delay}ms` }}
    >
      <span className="ai-gradient mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg">
        <Sparkles className="h-3.5 w-3.5 text-white" strokeWidth={2.5} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="rounded-2xl rounded-tl-md border border-line bg-surface px-4 py-3 card-shadow">
          <div className="text-[14px] font-medium text-ink leading-snug">
            {question}
          </div>
          {help && (
            <div className="mt-1 text-[12px] text-ink-muted leading-snug">
              {help}
            </div>
          )}
        </div>
        <div className="mt-3">{children}</div>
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
        className="w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-[14px] text-ink transition-all placeholder:text-ink-subtle focus:border-accent/40 focus:outline-none focus:shadow-[0_0_0_4px_rgba(59,130,246,0.08)]"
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
      setConnected([...connected, key]);
    }, 1400);
  };

  const connectAll = () => {
    SOURCES.forEach((s, i) => {
      if (connected.includes(s.key) || pending[s.key]) return;
      window.setTimeout(() => handleConnect(s.key), i * 250);
    });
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
            <div className="text-[12.5px] font-semibold text-ink leading-tight">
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

      <div className="mt-4 flex items-center justify-end">
        <button
          type="button"
          onClick={connectAll}
          disabled={allConnected}
          className="flex items-center gap-1.5 text-[12px] font-medium text-accent transition-colors hover:text-accent-hover disabled:opacity-40"
        >
          <Sparkles className="h-3 w-3" strokeWidth={2.5} />
          <span>Connect all</span>
        </button>
      </div>

      <div className="mt-2 space-y-2">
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
          <span className="ai-gradient grid h-7 w-7 shrink-0 place-items-center rounded-md">
            <Sparkles className="h-3.5 w-3.5 text-white" strokeWidth={2.5} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-[12.5px] font-semibold text-ink leading-tight">
              I can already see your sales from last week.
            </div>
            <div className="mt-0.5 text-[11.5px] text-ink-muted leading-snug">
              Connect a couple more for the full picture — staffing patterns,
              review themes, stockouts.
            </div>
          </div>
        </div>
      )}

      <div className="mt-5 rounded-xl border border-line bg-surface-muted/40 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="text-[12.5px] text-ink">
            <span className="font-semibold">
              {connected.length} of {SOURCES.length}
            </span>{" "}
            connected
          </div>
          <div className="text-[11.5px] text-ink-subtle">
            {connected.length >= 3
              ? "Enough to get started — add more later for richer briefings"
              : `Connect at least ${3 - connected.length} more to continue`}
          </div>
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
        <div className="text-[13.5px] font-semibold text-ink">
          {source.label}
        </div>
        <div className="mt-0.5 text-[11.5px] text-ink-muted">
          {state === "connected" ? source.syncedNote : source.description}
        </div>
        {state === "idle" && (
          <div className="mt-0.5 text-[10.5px] text-ink-subtle italic">
            {source.brands}
          </div>
        )}
      </div>

      {state === "idle" && (
        <button
          type="button"
          onClick={onConnect}
          className="flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1.5 text-[12px] font-semibold text-ink transition-all hover:border-accent/40 hover:bg-accent-softer hover:text-accent-ink"
        >
          Connect
        </button>
      )}

      {state === "connecting" && (
        <div className="flex items-center gap-1.5 text-[12px] text-accent">
          <span className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-accent/30 border-t-accent" />
          <span>Connecting…</span>
        </div>
      )}

      {state === "connected" && (
        <span className="flex items-center gap-1.5 text-[12px] font-semibold text-positive">
          <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2.5} />
          <span>Connected</span>
        </span>
      )}
    </div>
  );
}

// ────────────────────────────────────────────────────────────
// Step 3 — Let's analyze (the wow moment)
// ────────────────────────────────────────────────────────────

function AnalyzeStep({
  firstName,
  onComplete,
}: {
  firstName: string;
  onComplete: () => void;
}) {
  const [completed, setCompleted] = useState(0);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const cadence = 700;
    ANALYZE_INSIGHTS.forEach((_, i) => {
      timersRef.current.push(
        setTimeout(() => setCompleted(i + 1), cadence * (i + 1))
      );
    });
    timersRef.current.push(
      setTimeout(onComplete, cadence * (ANALYZE_INSIGHTS.length + 1))
    );
    return () => {
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
    };
  }, [onComplete]);

  const allDone = completed >= ANALYZE_INSIGHTS.length;

  return (
    <div className="shimmer-in">
      <div className="flex flex-col items-center text-center">
        <div className="relative">
          <span className="ai-gradient grid h-16 w-16 place-items-center rounded-2xl shadow-[0_8px_28px_rgba(59,130,246,0.35)]">
            <Search className="h-7 w-7 text-white" strokeWidth={2.25} />
          </span>
          <span className="pulse-dot absolute -right-1 -top-1 inline-block h-2.5 w-2.5 rounded-full bg-glow" />
        </div>
        <h2 className="mt-6 text-[24px] font-semibold tracking-[-0.01em] text-ink">
          Reading your last 30 days
        </h2>
        <p className="mt-1.5 text-[13.5px] text-ink-muted">
          Hang tight, {firstName}. Let me see what I can find.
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

      {allDone && (
        <div className="mt-6 shimmer-in flex flex-col items-center gap-2 text-center">
          <div className="flex items-center gap-1.5 rounded-full bg-accent-softer px-3 py-1.5 text-[12px] font-semibold text-accent-ink">
            <Sparkles className="h-3.5 w-3.5" strokeWidth={2.5} />
            <span>I&rsquo;ve already found 3 useful insights for you</span>
          </div>
        </div>
      )}

      <div className="mt-6 flex items-center justify-center gap-1.5 text-[11.5px] text-ink-subtle">
        <Mic className="h-3 w-3" strokeWidth={2.25} />
        <span>
          Tip — once setup is done, you can ask anything by voice or text
        </span>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────
// Step 4 — All set (value moment with celebration)
// ────────────────────────────────────────────────────────────

function ValueMomentStep({
  firstName,
  onFinish,
}: {
  firstName: string;
  onFinish: () => void;
}) {
  return (
    <div className="shimmer-in">
      <div className="flex flex-col items-center text-center">
        <div className="relative">
          <span className="ai-gradient grid h-16 w-16 place-items-center rounded-2xl shadow-[0_8px_28px_rgba(59,130,246,0.35)]">
            <PartyPopper className="h-8 w-8 text-white" strokeWidth={2.25} />
          </span>
          <Confetti />
        </div>
        <h2 className="mt-6 text-[28px] font-semibold tracking-[-0.02em] leading-[1.05] text-ink">
          All set, {firstName}!
        </h2>
        <p className="mt-2 max-w-md text-[14px] leading-relaxed text-ink-muted">
          I&rsquo;ve read your last 30 days across 12 outlets. Here&rsquo;s what
          stood out — these are waiting for you on your dashboard.
        </p>
      </div>

      <div className="mt-7 space-y-2.5">
        <FoundCard
          tone="negative"
          kicker="Needs you first"
          title="Ahmedabad Satellite"
          metric="−18%"
          detail="Worst weekend in 6 weeks · staff shortage + 56-min SLA"
        />
        <FoundCard
          tone="warning"
          kicker="Watch this"
          title="Refund complaints rising"
          metric="+0.4%"
          detail="Vadodara and Pune Kothrud, last 7 days"
        />
        <FoundCard
          tone="positive"
          kicker="Good news"
          title="Paneer wrap is selling"
          metric="+22%"
          detail="Up across 8 outlets · Swiggy featured it on homepage"
        />
      </div>

      <div className="mt-7 rounded-xl border border-line bg-surface card-shadow px-4 py-3.5">
        <div className="flex items-center gap-1.5">
          <Lightbulb className="h-3.5 w-3.5 text-accent" strokeWidth={2.25} />
          <span className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
            Want to try me? Ask any of these
          </span>
        </div>
        <div className="mt-2 space-y-1.5">
          <TrySuggestion text="Give me today's morning brief" />
          <TrySuggestion text="What should I focus on today?" />
          <TrySuggestion text="Show me performance of all outlets" />
        </div>
      </div>

      <div className="mt-8 flex flex-col items-center">
        <button
          type="button"
          onClick={onFinish}
          className="group flex items-center gap-2 rounded-xl ai-gradient px-5 py-3 text-[14px] font-semibold text-white shadow-[0_6px_22px_rgba(59,130,246,0.35)] transition-all hover:scale-[1.02]"
        >
          <span>Take me to Today</span>
          <ArrowRight
            className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
            strokeWidth={2.5}
          />
        </button>
        <p className="mt-3 flex items-center gap-1.5 text-[11.5px] text-ink-subtle">
          <Mic className="h-3 w-3" strokeWidth={2.25} />
          <span>You can ask by typing or voice anytime</span>
        </p>
      </div>
    </div>
  );
}

function Confetti() {
  // Decorative SVG-less confetti — small dots radiating around the icon
  const dots = [
    { left: -18, top: -10, color: "bg-accent", size: 1.5, delay: 0 },
    { left: 70, top: -6, color: "bg-positive", size: 1.5, delay: 80 },
    { left: -22, top: 60, color: "bg-warning", size: 1.5, delay: 160 },
    { left: 75, top: 55, color: "bg-accent", size: 1.5, delay: 240 },
    { left: 30, top: -16, color: "bg-positive", size: 1.5, delay: 60 },
    { left: 25, top: 76, color: "bg-warning", size: 1.5, delay: 200 },
  ];
  return (
    <>
      {dots.map((d, i) => (
        <span
          key={i}
          className={`absolute pulse-dot rounded-full ${d.color}`}
          style={{
            left: `${d.left}px`,
            top: `${d.top}px`,
            width: `${d.size * 4}px`,
            height: `${d.size * 4}px`,
            animationDelay: `${d.delay}ms`,
          }}
        />
      ))}
    </>
  );
}

function FoundCard({
  tone,
  kicker,
  title,
  metric,
  detail,
}: {
  tone: "negative" | "warning" | "positive";
  kicker: string;
  title: string;
  metric: string;
  detail: string;
}) {
  const tokens =
    tone === "negative"
      ? {
          iconBg: "bg-negative-soft",
          iconText: "text-negative",
          kickerText: "text-negative",
          metricText: "text-negative",
          Icon: TrendingDown,
        }
      : tone === "warning"
      ? {
          iconBg: "bg-warning-soft",
          iconText: "text-warning",
          kickerText: "text-warning",
          metricText: "text-warning",
          Icon: ShieldCheck,
        }
      : {
          iconBg: "bg-positive-soft",
          iconText: "text-positive",
          kickerText: "text-positive",
          metricText: "text-positive",
          Icon: TrendingUp,
        };

  return (
    <div className="flex items-center gap-3 rounded-xl border border-line bg-surface card-shadow px-4 py-3">
      <span
        className={`grid h-8 w-8 shrink-0 place-items-center rounded-md ${tokens.iconBg} ${tokens.iconText}`}
      >
        <tokens.Icon className="h-4 w-4" strokeWidth={2.25} />
      </span>
      <div className="min-w-0 flex-1">
        <div
          className={`text-[10px] font-semibold uppercase tracking-[0.12em] ${tokens.kickerText}`}
        >
          {kicker}
        </div>
        <div className="text-[13.5px] font-semibold text-ink leading-tight">
          {title}
        </div>
        <div className="mt-0.5 text-[12px] text-ink-muted leading-snug">
          {detail}
        </div>
      </div>
      <span
        className={`tabular text-[15px] font-semibold ${tokens.metricText}`}
      >
        {metric}
      </span>
    </div>
  );
}

function TrySuggestion({ text }: { text: string }) {
  return (
    <div className="group flex w-full items-center justify-between gap-3 rounded-lg border border-line bg-surface-muted/40 px-3 py-2 text-[12.5px] text-ink-muted">
      <span>&ldquo;{text}&rdquo;</span>
      <ArrowUpRight
        className="h-3.5 w-3.5 shrink-0 text-ink-subtle"
        strokeWidth={2.25}
      />
    </div>
  );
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
      <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-muted">
        {subtitle}
      </p>
    </div>
  );
}
