"use client";

import { useState, useEffect } from "react";
import {
  Sparkles,
  TrendingDown,
  TrendingUp,
  AlertTriangle,
  ArrowUpRight,
  CornerDownLeft,
  X,
  Send,
  CalendarClock,
  ChevronRight,
  ChevronUp,
  CircleCheck,
  CircleAlert,
  ArrowDown,
  Check,
  Lightbulb,
  ExternalLink,
  MessageCircle,
  Phone,
  Plus,
  Eye,
  Mic,
  FileText,
  RotateCcw,
  Maximize2,
  Minimize2,
} from "lucide-react";

type Signal = "negative" | "warning" | "positive";

type Anomaly = {
  signal: Signal;
  kicker: string;
  title: string;
  detail: string;
  metric: string;
  reasons: string[];
  query: string;
};

const criticalAnomaly: Anomaly = {
  signal: "negative",
  kicker: "Critical",
  title: "Ahmedabad Satellite",
  detail: "Worst weekend in 6 weeks, sales fell 18%",
  metric: "−18%",
  reasons: ["Staff shortage", "Delivery delays", "Refund spike"],
  query: "Why did Ahmedabad Satellite drop 18% this weekend?",
};

const secondaryAnomalies: Anomaly[] = [
  {
    signal: "warning",
    kicker: "Watch this",
    title: "Refund complaints rising",
    detail: "Vadodara and Pune Kothrud, last 7 days",
    metric: "+0.4%",
    reasons: ["Late deliveries", "Wrong items"],
    query: "Why are refund complaints rising at Vadodara and Pune Kothrud?",
  },
  {
    signal: "positive",
    kicker: "Good news",
    title: "Paneer wrap is selling",
    detail: "Up across 8 outlets this week",
    metric: "+22%",
    reasons: ["Featured on app", "Repeat customers"],
    query: "Why is the paneer wrap selling so well this week?",
  },
];

const SUGGESTIONS = [
  "Why did Ahmedabad drop this weekend?",
  "How did the weekend go overall?",
  "Compare my Gujarat outlets this week",
  "What is driving the paneer wrap surge?",
];

type Confidence = "high" | "medium" | "low";
type OutcomeSignal = "negative" | "positive";

type ChartBar = {
  label: string;
  value: number;
  highlight?: boolean;
};

type DrilldownData = {
  chartTitle: string;
  bars: ChartBar[];
  details?: { label: string; value: string }[];
  lastSync: string;
  followups: string[];
};

type ImpactLevel = "high" | "medium" | "low";

type ImpactNode = {
  step: string;
  metric: string;
  sources: string[];
  impact?: ImpactLevel;
  pattern?: string;
  drilldown?: DrilldownData;
};

type StepActionKind = "call" | "task" | "view" | "share";

type RecommendedStep = {
  text: string;
  actionKind: StepActionKind;
};

type BusinessImpactItem = { metric: string; note: string };

type Brief = {
  to: string;
  role: string;
  contact: string;
  channels: string[];
  subject: string;
  body: string;
  checkpoint: string;
  attachmentSummary: string;
};

type Investigation = {
  answer: string;
  confidence: Confidence;
  confidenceChecks: string[];
  sourcesNote: string;
  businessImpact: BusinessImpactItem[];
  outcomeSignal: OutcomeSignal;
  impactChain: ImpactNode[];
  forecast: string;
  recommendedSteps: RecommendedStep[];
  preventiveActions: string[];
  relatedQuestions: string[];
  brief: Brief;
};

const INVESTIGATIONS: Record<string, Investigation> = {
  ahmedabad: {
    answer:
      "Ahmedabad Satellite underperformed during Saturday dinner service (7–9 PM). Two kitchen staff were absent, prep time grew 41%, delivery SLA stretched to 56 minutes, and refunds climbed from 3% to 11%.",
    confidence: "high",
    confidenceChecks: [
      "POS synced through 8:42 am",
      "Swiggy + Zomato delivery logs available",
      "Roster verified for Saturday",
      "1,247 orders analyzed",
    ],
    sourcesNote: "POS, Swiggy, Zomato, Reviews, Roster",
    businessImpact: [
      { metric: "₹1.8L", note: "estimated revenue loss" },
      { metric: "−14%", note: "repeat customer orders" },
      { metric: "67", note: "delayed peak-hour orders" },
      { metric: "17", note: "negative reviews" },
    ],
    outcomeSignal: "negative",
    impactChain: [
      {
        step: "Saturday peak-hour staffing shortage",
        metric: "2 of 6 staff absent",
        sources: ["Roster"],
        impact: "high",
        pattern: "Recurring · Karan no-show 2nd time this month",
        drilldown: {
          chartTitle: "Saturday staff present, last 5 weeks",
          bars: [
            { label: "Wk-4", value: 6 },
            { label: "Wk-3", value: 6 },
            { label: "Wk-2", value: 5 },
            { label: "Wk-1", value: 6 },
            { label: "Sat", value: 4, highlight: true },
          ],
          details: [
            {
              label: "Karan (kitchen)",
              value: "No notice, second time this month",
            },
            { label: "Devika (front)", value: "Called sick at 11 am" },
            { label: "Peak-hour gap", value: "7–9 PM, 33% understaffed" },
          ],
          lastSync: "8:15 am from Roster",
          followups: [
            "Flag pattern for HR",
            "Compare staffing across outlets",
          ],
        },
      },
      {
        step: "Kitchen slowdown at dinner",
        metric: "Prep time +41%",
        sources: ["POS"],
        impact: "medium",
        drilldown: {
          chartTitle: "Avg prep time, Saturday by hour (min)",
          bars: [
            { label: "6pm", value: 14 },
            { label: "7pm", value: 19 },
            { label: "8pm", value: 24, highlight: true },
            { label: "9pm", value: 23, highlight: true },
            { label: "10pm", value: 17 },
          ],
          details: [
            {
              label: "Bottleneck",
              value:
                "Grill station — single operator handling wraps and bowls",
            },
          ],
          lastSync: "8:30 am from POS",
          followups: ["See kitchen bottleneck breakdown"],
        },
      },
      {
        step: "Delivery SLA stretched",
        metric: "SLA hit 56 min",
        sources: ["Swiggy", "Zomato"],
        impact: "high",
        drilldown: {
          chartTitle: "Avg delivery time, last 5 Saturdays (min)",
          bars: [
            { label: "Wk-4", value: 31 },
            { label: "Wk-3", value: 33 },
            { label: "Wk-2", value: 35 },
            { label: "Wk-1", value: 32 },
            { label: "Sat", value: 56, highlight: true },
          ],
          details: [
            { label: "Peak delay window", value: "7:15 PM to 9:00 PM" },
            {
              label: "Swiggy late-dispatch alerts",
              value: "23 over the weekend",
            },
          ],
          lastSync: "8:38 am from Swiggy + Zomato",
          followups: ["See per-platform breakdown"],
        },
      },
      {
        step: "Customer experience broke down",
        metric: "Refunds jumped to 11%",
        sources: ["Swiggy", "Reviews"],
        impact: "high",
        drilldown: {
          chartTitle: "Refund rate by day this week (%)",
          bars: [
            { label: "Mon", value: 2 },
            { label: "Tue", value: 1 },
            { label: "Wed", value: 2 },
            { label: "Thu", value: 3 },
            { label: "Fri", value: 4 },
            { label: "Sat", value: 11, highlight: true },
            { label: "Sun", value: 5 },
          ],
          details: [
            { label: "Late delivery", value: "9 of 17 negative reviews" },
            { label: "Cold food", value: "6 of 17 negative reviews" },
            { label: "Missing items", value: "4 of 17 negative reviews" },
            {
              label: "Rating impact",
              value: "8 of 11 new reviews scored 1 or 2 stars",
            },
          ],
          lastSync: "8:40 am from Swiggy + Reviews",
          followups: ["Read complaint snippets", "Track rating recovery"],
        },
      },
      {
        step: "Weekend revenue declined",
        metric: "Weekend revenue −18%",
        sources: ["POS"],
        drilldown: {
          chartTitle: "Weekend sales, last 6 weeks (₹K)",
          bars: [
            { label: "Wk-5", value: 95 },
            { label: "Wk-4", value: 98 },
            { label: "Wk-3", value: 103 },
            { label: "Wk-2", value: 97 },
            { label: "Wk-1", value: 100 },
            { label: "This", value: 82, highlight: true },
          ],
          details: [
            {
              label: "Saturday alone",
              value: "−27% vs last 5-Saturday average",
            },
            { label: "Sunday recovery", value: "−8% only, partial rebound" },
            {
              label: "Dinner service",
              value: "Contributed 72% of the total loss",
            },
          ],
          lastSync: "8:42 am from POS",
          followups: ["Forecast this week", "Compare to last quarter"],
        },
      },
    ],
    forecast:
      "If current staffing patterns continue, similar SLA breaches are likely next weekend.",
    recommendedSteps: [
      {
        text: "Call Ahmedabad Satellite manager (Priya)",
        actionKind: "call",
      },
      {
        text: "Add 2 backup staff for weekend dinner",
        actionKind: "task",
      },
      {
        text: "Investigate Swiggy dispatch delays",
        actionKind: "view",
      },
    ],
    preventiveActions: [
      "Enable staffing shortage alerts for weekend rosters",
      "Monitor SLA at 7–9 PM peak going forward",
      "Track refund spike alerts on Swiggy + Zomato",
    ],
    relatedQuestions: [
      "Did other outlets see drops this weekend?",
      "How is Karan's attendance pattern this month?",
      "What's my SLA trend across all outlets?",
    ],
    brief: {
      to: "Priya Shah",
      role: "Ahmedabad Satellite manager",
      contact: "priya.shah@chain.example",
      channels: ["Email", "WhatsApp"],
      subject: "Saturday weekend — quick look",
      body: `Hi Priya,

Saturday saw an 18% sales drop, mostly at dinner (7–9 PM). Two kitchen staff did not show (Karan, Devika), prep time grew 41%, delivery hit 56 min on Swiggy, and refunds spiked to 11%.

Two things this week:
1. Lock the Saturday-dinner roster by Friday morning.
2. Find out why Karan did not show — second time this month.

RoamIQ will check Tuesday whether SLA dropped below 35 min.

Thanks,
Harshita`,
      checkpoint:
        "RoamIQ will check Tuesday whether SLA dropped below 35 min",
      attachmentSummary: "5 chain steps · 17 reviews · POS, Swiggy, Roster",
    },
  },
  refunds: {
    answer:
      "Vadodara and Pune Kothrud are both running 30%+ over baseline delivery times. 6 of 11 refunds this week cite cold food, and the pattern points to peak-hour kitchen lag stacking with longer Swiggy dispatch.",
    confidence: "medium",
    confidenceChecks: [
      "Swiggy refund data synced",
      "Reviews scraped (6 of 11 had complaint text)",
      "Roster data partial (Pune Kothrud only)",
      "183 orders analyzed",
    ],
    sourcesNote: "Swiggy, Reviews, partial Roster",
    businessImpact: [
      { metric: "₹40K", note: "refund cost this week" },
      { metric: "+0.4%", note: "refund rate ↑ over 7 days" },
      { metric: "11", note: "tickets pending reply" },
      { metric: "23", note: "delayed orders Mon–Thu" },
    ],
    outcomeSignal: "negative",
    impactChain: [
      {
        step: "Understaffed at peak hours",
        metric: "Peak-hour roster gap",
        sources: ["Roster"],
        impact: "medium",
      },
      {
        step: "Slower kitchen prep",
        metric: "Prep time +5 min",
        sources: ["POS"],
        impact: "medium",
      },
      {
        step: "Late dispatch on Swiggy",
        metric: "SLA hit 42 min",
        sources: ["Swiggy"],
        impact: "high",
        pattern: "Trend · steady 6-week climb",
        drilldown: {
          chartTitle: "Avg delivery time by week (min)",
          bars: [
            { label: "Wk-6", value: 31 },
            { label: "Wk-5", value: 30 },
            { label: "Wk-4", value: 32 },
            { label: "Wk-3", value: 36 },
            { label: "Wk-2", value: 39, highlight: true },
            { label: "Wk-1", value: 41, highlight: true },
            { label: "Now", value: 42, highlight: true },
          ],
          details: [
            { label: "Trend pattern", value: "Steady climb, not a sudden spike" },
            { label: "Both outlets", value: "Vadodara at 43, Pune at 41" },
          ],
          lastSync: "8:35 am from Swiggy",
          followups: ["Compare with Zomato dispatch"],
        },
      },
      {
        step: "Cold food on arrival",
        metric: "6 of 11 refunds: cold food",
        sources: ["Reviews"],
        impact: "high",
      },
      {
        step: "Refund rate climbed",
        metric: "Refund rate +0.4%",
        sources: ["Swiggy"],
      },
    ],
    forecast:
      "If unaddressed, refund rate could double over the next 7 days at the current pace.",
    recommendedSteps: [
      {
        text: "Brief Mehul and Sneha together",
        actionKind: "call",
      },
      {
        text: "Add 1 peak-hour staff at both outlets",
        actionKind: "task",
      },
      {
        text: "Reply to 6 cold-food complaint reviews",
        actionKind: "view",
      },
    ],
    preventiveActions: [
      "Set refund-rate alerts at 5% threshold",
      "Track peak-hour SLA daily for both outlets",
      "Run a weekly review-themes report",
    ],
    relatedQuestions: [
      "Which item gets the most cold-food complaints?",
      "How do my ratings compare across all 12 outlets?",
      "Is there a peak-hour staffing pattern across outlets?",
    ],
    brief: {
      to: "Mehul Desai + Sneha Iyer",
      role: "Vadodara + Pune Kothrud managers",
      contact: "team@chain.example",
      channels: ["Email"],
      subject: "Refund spike this week — let's tackle it",
      body: `Hi Mehul, Sneha,

Both outlets are seeing refund complaints climb (+0.4% over 7 days). The pattern: late deliveries on Swiggy (42 min avg, up from 31), and 6 of 11 refunds cite cold food.

This week:
1. Add one peak-hour staff at both outlets.
2. Reply to the 6 cold-food complaint reviews today.
3. Audit the Swiggy dispatch process.

RoamIQ will track refund rate daily and alert at 5%.

Thanks,
Harshita`,
      checkpoint: "RoamIQ will alert if refund rate hits 5%",
      attachmentSummary: "5 chain steps · 11 refund tickets · Swiggy, Reviews",
    },
  },
  paneer: {
    answer:
      "Two things lined up. Swiggy featured the paneer wrap on Gujarat homepage from Monday morning, and the item has a 38% repeat-order rate against your menu average of 14% — strongest at Ahmedabad Bodakdev and Surat Vesu.",
    confidence: "high",
    confidenceChecks: [
      "POS data synced",
      "Swiggy feature confirmed via app monitor",
      "Repeat-order analysis ran on the full week",
      "2,894 orders analyzed",
    ],
    sourcesNote: "POS, Swiggy, Menu",
    businessImpact: [
      { metric: "+₹2.4L", note: "additional revenue this week" },
      { metric: "+22%", note: "week-on-week sales lift" },
      { metric: "38%", note: "repeat-order rate" },
      { metric: "37%", note: "first-time buyers" },
    ],
    outcomeSignal: "positive",
    impactChain: [
      {
        step: "Swiggy homepage feature went live",
        metric: "Mon–Wed Gujarat homepage",
        sources: ["Swiggy"],
        impact: "high",
      },
      {
        step: "New customer trials picked up",
        metric: "37% first-timers in 7 days",
        sources: ["POS"],
        impact: "medium",
      },
      {
        step: "Repeat orders climbed",
        metric: "38% repeat rate",
        sources: ["POS"],
        impact: "high",
        pattern: "Outlier · 2.7× your menu average",
        drilldown: {
          chartTitle: "Repeat-order rate by item this week (%)",
          bars: [
            { label: "Paneer", value: 38, highlight: true },
            { label: "Veg", value: 22 },
            { label: "Chicken", value: 19 },
            { label: "Egg", value: 14 },
            { label: "Cheese", value: 11 },
          ],
          details: [
            { label: "Menu average", value: "14% — paneer is 2.7× ahead" },
            { label: "Funnel", value: "37% first-timers → 38% return rate" },
          ],
          lastSync: "8:42 am from POS",
          followups: ["See first-timer to repeat funnel"],
        },
      },
      {
        step: "Lift concentrated in 2 outlets",
        metric: "Bodakdev +28%, Surat +26%",
        sources: ["POS"],
        impact: "medium",
      },
      {
        step: "Sales jumped",
        metric: "+22% week-on-week",
        sources: ["POS"],
      },
    ],
    forecast:
      "Lift could plateau by end of week as feature exposure drops. Worth pushing promo to the 4 lagging outlets while momentum holds.",
    recommendedSteps: [
      {
        text: "Brief ops team to push promo to 4 outlets",
        actionKind: "call",
      },
      {
        text: "Lock paneer supply through next Tuesday",
        actionKind: "task",
      },
      {
        text: "Send Zomato a feature pitch with this data",
        actionKind: "view",
      },
    ],
    preventiveActions: [
      "Set inventory runout alerts for paneer at all outlets",
      "Track repeat-order rate weekly for all menu items",
      "Watch competitor menus for paneer wrap launches",
    ],
    relatedQuestions: [
      "What other items could we feature next?",
      "Which outlets should I prioritize for the promo?",
      "How long should the promo run?",
    ],
    brief: {
      to: "Ops team",
      role: "Operations team",
      contact: "ops@chain.example",
      channels: ["Email"],
      subject: "Paneer wrap is working — let's push it wider",
      body: `Team,

The paneer wrap is up 22% w/w (+₹2.4L this week). Swiggy featured it on Gujarat homepage Mon–Wed, and repeat-order rate is 38% vs menu average of 14%. Strongest at Bodakdev (+28%) and Surat Vesu (+26%).

This week:
1. Push the paneer promo to the 4 lagging outlets.
2. Lock paneer supply through next Tuesday — do not stock out.
3. Send Zomato a feature pitch with this data.

Thanks,
Harshita`,
      checkpoint:
        "RoamIQ will track promo adoption and inventory daily",
      attachmentSummary: "5 chain steps · 2,894 orders · POS, Swiggy",
    },
  },
};

const DEFAULT_INVESTIGATION: Investigation = INVESTIGATIONS.ahmedabad;

function getInvestigation(query: string): Investigation {
  const q = query.toLowerCase();
  if (q.includes("ahmedabad") || q.includes("karan") || q.includes("sla"))
    return INVESTIGATIONS.ahmedabad;
  if (q.includes("refund") || q.includes("cold food") || q.includes("rating"))
    return INVESTIGATIONS.refunds;
  if (q.includes("paneer") || q.includes("promo") || q.includes("feature"))
    return INVESTIGATIONS.paneer;
  return DEFAULT_INVESTIGATION;
}

const THINKING_STEPS = [
  "Pulling Saturday roster from your scheduling system",
  "Comparing weekend SLA against 4-week baseline",
  "Reading 47 reviews from Saturday and Sunday",
  "Cross-checking against your other Gujarat outlets",
];

const CORRECTION_REPLIES = [
  "We had a festival Saturday",
  "Staff issue was planned",
  "Something else",
];

export default function Home() {
  const [copilotOpen, setCopilotOpen] = useState(false);
  const [copilotExpanded, setCopilotExpanded] = useState(false);
  const [copilotQuery, setCopilotQuery] = useState<string | null>(null);

  const openCopilot = (query?: string) => {
    if (query !== undefined) setCopilotQuery(query);
    setCopilotOpen(true);
  };

  const marginClass = !copilotOpen
    ? "mr-0"
    : copilotExpanded
      ? "mr-[920px]"
      : "mr-[540px]";

  return (
    <>
      <div
        className={`flex flex-1 flex-col min-h-0 transition-[margin-right] duration-300 ease-out ${marginClass}`}
      >
        <SiteHeader />

        <main className="flex-1 overflow-hidden">
          <div className="mx-auto w-full max-w-3xl px-6 pt-6 pb-24">
            <a
              href="/today"
              className="group mb-6 flex items-center justify-between gap-3 rounded-xl border border-accent/30 bg-accent-softer px-4 py-2.5 transition-all hover:border-accent/50"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="rounded-md bg-surface px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  Legacy view
                </span>
                <span className="text-[12.5px] text-ink truncate">
                  You&rsquo;re looking at the previous design.{" "}
                  <span className="font-semibold">Open the new RoamIQ →</span>
                </span>
              </div>
              <Sparkles
                className="h-3.5 w-3.5 shrink-0 text-accent transition-transform group-hover:scale-110"
                strokeWidth={2.5}
              />
            </a>

            <section className="mb-8">
              <h1 className="text-[34px] font-semibold tracking-[-0.02em] leading-[1.05] text-ink">
                Good morning, Harshita
              </h1>
              <p className="mt-2.5 text-[13px] text-ink-muted tabular">
                Monday, 21 May · 12 outlets across Gujarat &amp; Maharashtra · synced 8:42 am
              </p>
              <div className="mt-5 flex items-center gap-2 flex-wrap">
                <Sparkles
                  className="h-3.5 w-3.5 text-accent shrink-0"
                  strokeWidth={2.25}
                />
                <p className="text-[13px] text-ink">
                  <span className="font-semibold">3 things to look at</span>{" "}
                  this morning · 9 outlets running healthy
                </p>
              </div>
            </section>

            <section className="space-y-3">
              <CriticalCard
                {...criticalAnomaly}
                onInvestigate={() => openCopilot(criticalAnomaly.query)}
              />
              <div className="grid grid-cols-2 gap-3">
                {secondaryAnomalies.map((a) => (
                  <AnomalyCard key={a.query} {...a} />
                ))}
              </div>
            </section>
          </div>
        </main>
      </div>

      <FloatingCopilotButton
        isOpen={copilotOpen}
        onClick={() => openCopilot()}
      />
      <CopilotPanel
        open={copilotOpen}
        expanded={copilotExpanded}
        onToggleExpanded={() => setCopilotExpanded((s) => !s)}
        currentQuery={copilotQuery}
        setCurrentQuery={setCopilotQuery}
        onClose={() => setCopilotOpen(false)}
      />
    </>
  );
}

function SiteHeader() {
  return (
    <header className="shrink-0 border-b border-line bg-canvas/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
        <div className="flex items-center gap-2">
          <span className="grid h-6 w-6 place-items-center rounded-md border border-line bg-surface">
            <Sparkles className="h-3.5 w-3.5 text-accent" strokeWidth={2.5} />
          </span>
          <span className="font-semibold tracking-tight text-ink text-[15px]">
            RoamIQ
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="flex items-center gap-1 rounded-full border border-line bg-surface px-2.5 py-1 text-[11.5px] font-medium text-ink-muted transition-colors hover:border-accent/30 hover:text-ink"
            aria-label="Change language"
          >
            <span>EN</span>
            <ChevronRight className="h-3 w-3 rotate-90" strokeWidth={2.25} />
          </button>
          <a
            href="/today"
            className="flex items-center gap-1.5 rounded-full ai-gradient px-2.5 py-1 text-[11.5px] font-semibold text-white shadow-[0_2px_8px_rgba(59,130,246,0.25)] transition-all hover:scale-[1.03]"
            aria-label="Try the new design"
          >
            <Sparkles className="h-3 w-3" strokeWidth={2.5} />
            <span>Try the new design</span>
          </a>
          <a
            href="/onboarding"
            className="flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 text-[11.5px] font-medium text-ink-muted transition-colors hover:border-accent/30 hover:text-ink"
            aria-label="Restart onboarding"
          >
            <span>Restart setup</span>
          </a>
          <span className="text-[13px] font-medium text-ink">Harshita Shah</span>
          <div className="grid h-8 w-8 place-items-center rounded-full bg-accent-soft text-[11px] font-semibold text-accent-ink">
            HS
          </div>
        </div>
      </div>
    </header>
  );
}

const signalTokens: Record<
  Signal,
  {
    iconBg: string;
    iconText: string;
    kickerText: string;
    metricText: string;
    Icon: typeof TrendingDown;
  }
> = {
  negative: {
    iconBg: "bg-negative-soft",
    iconText: "text-negative",
    kickerText: "text-negative",
    metricText: "text-negative",
    Icon: TrendingDown,
  },
  warning: {
    iconBg: "bg-warning-soft",
    iconText: "text-warning",
    kickerText: "text-warning",
    metricText: "text-warning",
    Icon: AlertTriangle,
  },
  positive: {
    iconBg: "bg-positive-soft",
    iconText: "text-positive",
    kickerText: "text-positive",
    metricText: "text-positive",
    Icon: TrendingUp,
  },
};

function CriticalCard({
  kicker,
  title,
  detail,
  metric,
  reasons,
  onInvestigate,
}: Anomaly & { onInvestigate: () => void }) {
  return (
    <button
      type="button"
      onClick={onInvestigate}
      className="group relative w-full text-left overflow-hidden rounded-xl border border-negative/30 bg-surface card-shadow pl-5 pr-5 py-4 transition-all hover:shadow-[0_4px_16px_rgba(15,23,42,0.06)]"
    >
      <div className="flex items-start gap-4">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-negative-soft text-negative">
          <TrendingDown className="h-5 w-5" strokeWidth={2.25} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-negative">
                {kicker}
              </span>
              <span className="pulse-dot inline-block h-1.5 w-1.5 rounded-full bg-negative" />
            </div>
            <span className="tabular text-[18px] font-semibold text-negative">
              {metric}
            </span>
          </div>

          <div className="mt-1 text-[17px] font-semibold leading-snug text-ink">
            {title}
          </div>
          <div className="mt-0.5 text-[13.5px] leading-snug text-ink-muted">
            {detail}
          </div>

          <div className="mt-3 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              {reasons.map((r) => (
                <span
                  key={r}
                  className="rounded-md border border-line bg-surface px-1.5 py-0.5 text-[10.5px] font-medium text-ink-muted"
                >
                  {r}
                </span>
              ))}
            </div>
            <span className="flex items-center gap-1 text-[12.5px] font-semibold text-negative">
              Investigate
              <ArrowUpRight
                className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                strokeWidth={2.5}
              />
            </span>
          </div>
        </div>
      </div>
    </button>
  );
}

function AnomalyCard({
  signal,
  kicker,
  title,
  detail,
  metric,
  reasons,
  onInvestigate,
}: Anomaly & { onInvestigate?: () => void }) {
  const t = signalTokens[signal];
  const interactive = !!onInvestigate;

  const body = (
    <>
      <div className="mb-2.5 flex items-start justify-between">
        <div
          className={`grid h-7 w-7 place-items-center rounded-md ${t.iconBg} ${t.iconText}`}
        >
          <t.Icon className="h-3.5 w-3.5" strokeWidth={2.5} />
        </div>
        <span className={`tabular text-[13px] font-semibold ${t.metricText}`}>
          {metric}
        </span>
      </div>

      <div
        className={`mb-1 text-[10px] font-semibold uppercase tracking-[0.1em] ${t.kickerText}`}
      >
        {kicker}
      </div>
      <div className="text-[14px] font-medium leading-snug text-ink">
        {title}
      </div>
      <div className="mt-0.5 text-[12.5px] leading-snug text-ink-muted">
        {detail}
      </div>

      <div className="mt-3 flex items-center justify-between">
        <div className="flex items-center gap-1">
          {reasons.map((r) => (
            <span
              key={r}
              className="rounded-md border border-line bg-surface px-1.5 py-0.5 text-[10px] font-medium text-ink-muted"
            >
              {r}
            </span>
          ))}
        </div>
        {interactive && (
          <ArrowUpRight
            className="h-3.5 w-3.5 shrink-0 text-ink-subtle transition-all group-hover:text-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            strokeWidth={2.25}
          />
        )}
      </div>
    </>
  );

  if (interactive) {
    return (
      <button
        type="button"
        onClick={onInvestigate}
        className="group flex w-full flex-col text-left rounded-xl border border-line bg-surface p-4 transition-all hover:border-accent/30 hover:shadow-[0_2px_12px_rgba(59,130,246,0.06)]"
      >
        {body}
      </button>
    );
  }

  return (
    <div
      aria-disabled="true"
      className="flex w-full flex-col text-left rounded-xl border border-line bg-surface p-4"
    >
      {body}
    </div>
  );
}

function FloatingCopilotButton({
  isOpen,
  onClick,
}: {
  isOpen: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      aria-label="Ask RoamIQ"
      className={`fixed bottom-6 right-6 z-10 grid h-14 w-14 place-items-center rounded-full ai-gradient text-white shadow-[0_10px_28px_rgba(59,130,246,0.35)] transition-all duration-300 hover:scale-105 hover:shadow-[0_12px_36px_rgba(59,130,246,0.45)] ${
        isOpen
          ? "translate-y-3 scale-75 opacity-0 pointer-events-none"
          : "translate-y-0 scale-100 opacity-100"
      }`}
    >
      <Sparkles className="h-5 w-5" strokeWidth={2.5} />
    </button>
  );
}

type PanelView = "conversation" | "brief" | "sent";

function CopilotPanel({
  open,
  expanded,
  onToggleExpanded,
  currentQuery,
  setCurrentQuery,
  onClose,
}: {
  open: boolean;
  expanded: boolean;
  onToggleExpanded: () => void;
  currentQuery: string | null;
  setCurrentQuery: (q: string | null) => void;
  onClose: () => void;
}) {
  const [view, setView] = useState<PanelView>("conversation");

  useEffect(() => {
    setView("conversation");
  }, [currentQuery]);

  const investigation = currentQuery ? getInvestigation(currentQuery) : null;

  return (
    <aside
      className={`fixed right-0 top-0 z-30 flex h-full flex-col border-l border-line bg-canvas transition-[transform,width] duration-300 ease-out ${
        expanded ? "w-[920px]" : "w-[540px]"
      } ${open ? "translate-x-0" : "translate-x-full"}`}
    >
      <div className="shrink-0 flex items-center justify-between border-b border-line px-5 py-3.5">
        <div className="flex items-center gap-2">
          <span className="grid h-6 w-6 place-items-center rounded-md border border-line bg-surface">
            <Sparkles className="h-3.5 w-3.5 text-accent" strokeWidth={2.5} />
          </span>
          <span className="font-semibold tracking-tight text-ink text-[14px]">
            RoamIQ Copilot
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={onToggleExpanded}
            className="grid h-8 w-8 place-items-center rounded-lg text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
            aria-label={expanded ? "Collapse panel" : "Expand panel"}
            title={expanded ? "Collapse panel" : "Expand panel"}
          >
            {expanded ? (
              <Minimize2 className="h-4 w-4" strokeWidth={2.25} />
            ) : (
              <Maximize2 className="h-4 w-4" strokeWidth={2.25} />
            )}
          </button>
          <button
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-lg text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
            aria-label="Close"
          >
            <X className="h-4 w-4" strokeWidth={2.25} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className={`mx-auto w-full px-6 py-6 transition-[max-width] duration-300 ${expanded ? "max-w-[760px]" : "max-w-none"}`}>
          {!currentQuery && <EmptyState onPick={setCurrentQuery} />}

          {currentQuery && view === "conversation" && (
            <ActiveConversation
              query={currentQuery}
              onAskFollowUp={setCurrentQuery}
              onOpenBrief={() => setView("brief")}
            />
          )}

          {currentQuery && investigation && view === "brief" && (
            <BriefView
              investigation={investigation}
              onBack={() => setView("conversation")}
              onSend={() => setView("sent")}
            />
          )}

          {currentQuery && investigation && view === "sent" && (
            <SentConfirmation
              investigation={investigation}
              onBack={() => setView("conversation")}
            />
          )}
        </div>
      </div>

      {view === "conversation" && (
        <FollowUpInput onSend={(q) => setCurrentQuery(q)} />
      )}
    </aside>
  );
}

function FollowUpInput({ onSend }: { onSend: (q: string) => void }) {
  const [value, setValue] = useState("");

  const send = () => {
    const trimmed = value.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setValue("");
  };

  return (
    <div className="shrink-0 border-t border-line px-5 py-4">
      <div className="w-full">
        <div className="group flex items-center gap-3 rounded-xl border border-line bg-surface pl-4 pr-2 py-2.5 shadow-[0_1px_2px_rgba(20,22,28,0.03)] transition-all focus-within:border-accent/40 focus-within:shadow-[0_0_0_4px_rgba(59,130,246,0.08)]">
          <Sparkles
            className="h-4 w-4 shrink-0 text-accent"
            strokeWidth={2.25}
          />
          <input
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                send();
              }
            }}
            placeholder="Ask a follow-up..."
            className="flex-1 bg-transparent text-[14.5px] text-ink placeholder:text-ink-subtle focus:outline-none"
          />
          <button
            type="button"
            className="grid h-8 w-8 place-items-center rounded-lg text-ink-subtle transition-colors hover:bg-surface-muted hover:text-accent"
            aria-label="Voice input"
            title="Voice input"
          >
            <Mic className="h-4 w-4" strokeWidth={2.25} />
          </button>
          <button
            type="button"
            onClick={send}
            className="grid h-8 w-8 place-items-center rounded-lg bg-surface-muted text-ink-subtle transition-colors hover:bg-accent hover:text-white"
            aria-label="Send"
          >
            <CornerDownLeft className="h-4 w-4" strokeWidth={2.25} />
          </button>
        </div>
      </div>
    </div>
  );
}

function EmptyState({ onPick }: { onPick: (q: string) => void }) {
  return (
    <div className="shimmer-in">
      <h3 className="text-[15px] font-semibold text-ink">Try asking</h3>
      <p className="mt-1 text-[12.5px] text-ink-muted">
        Plain English. Numbers, comparisons, anything across your outlets.
      </p>
      <div className="mt-4 space-y-2">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            onClick={() => onPick(s)}
            className="group/sugg flex w-full items-center justify-between gap-3 rounded-lg border border-line bg-surface px-4 py-2.5 text-left text-[14px] text-ink transition-all hover:border-accent/30 hover:bg-accent-softer"
          >
            <span>{s}</span>
            <ArrowUpRight
              className="h-3.5 w-3.5 shrink-0 text-ink-subtle transition-all group-hover/sugg:text-accent group-hover/sugg:translate-x-0.5 group-hover/sugg:-translate-y-0.5"
              strokeWidth={2.25}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

type Phase = "thinking" | "answer" | "chain" | "complete";

function ActiveConversation({
  query,
  onAskFollowUp,
  onOpenBrief,
}: {
  query: string;
  onAskFollowUp: (q: string) => void;
  onOpenBrief: () => void;
}) {
  const [phase, setPhase] = useState<Phase>("thinking");
  const [thinkingStep, setThinkingStep] = useState(0);
  const [correctionOpen, setCorrectionOpen] = useState(false);
  const [correctionPicked, setCorrectionPicked] = useState<string | null>(null);
  const [expandedNode, setExpandedNode] = useState<number | null>(null);

  const investigation = getInvestigation(query);

  useEffect(() => {
    setPhase("thinking");
    setThinkingStep(0);
    setCorrectionOpen(false);
    setCorrectionPicked(null);
    setExpandedNode(null);

    const timers: ReturnType<typeof setTimeout>[] = [];
    timers.push(setTimeout(() => setThinkingStep(1), 500));
    timers.push(setTimeout(() => setThinkingStep(2), 1100));
    timers.push(setTimeout(() => setThinkingStep(3), 1700));
    timers.push(setTimeout(() => setPhase("answer"), 2200));
    timers.push(setTimeout(() => setPhase("chain"), 2900));
    timers.push(setTimeout(() => setPhase("complete"), 3600));

    return () => timers.forEach(clearTimeout);
  }, [query]);

  const showAnswer = phase !== "thinking";
  const showChain = ["chain", "complete"].includes(phase);
  const showComplete = phase === "complete";

  return (
    <div>
      <div className="mb-5 flex justify-end shimmer-in">
        <div className="max-w-[88%] rounded-2xl rounded-tr-md bg-accent-soft px-4 py-2.5 text-[14.5px] text-accent-ink">
          {query}
        </div>
      </div>

      <div className="flex items-start gap-2.5">
        <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md border border-line bg-surface">
          <Sparkles className="h-3 w-3 text-accent" strokeWidth={2.5} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
            RoamIQ
          </div>

          {phase === "thinking" ? (
            <ThinkingStatus step={thinkingStep} />
          ) : (
            <>
              {showAnswer && (
                <>
                  <p className="text-[15px] leading-[1.6] text-ink shimmer-in">
                    {investigation.answer}
                  </p>

                  <div
                    className="mt-4 shimmer-in"
                    style={{ animationDelay: "120ms" }}
                  >
                    <BusinessImpactGrid
                      items={investigation.businessImpact}
                      outcome={investigation.outcomeSignal}
                    />
                  </div>

                  <div
                    className="mt-3 shimmer-in"
                    style={{ animationDelay: "240ms" }}
                  >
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
                  <SectionLabel>Top contributing factors</SectionLabel>
                  <div className="mt-3">
                    <ImpactChain
                      nodes={investigation.impactChain}
                      outcome={investigation.outcomeSignal}
                      expandedIndex={expandedNode}
                      onToggle={(i) =>
                        setExpandedNode((prev) => (prev === i ? null : i))
                      }
                    />
                  </div>
                  <div
                    className="mt-3 shimmer-in"
                    style={{ animationDelay: "200ms" }}
                  >
                    <ForecastLine text={investigation.forecast} />
                  </div>
                </div>
              )}

              {showComplete && (
                <>
                  <div className="mt-6 shimmer-in">
                    <div className="flex items-center gap-1.5">
                      <Lightbulb
                        className="h-3.5 w-3.5 text-accent"
                        strokeWidth={2.25}
                      />
                      <SectionLabel>Recommended next steps</SectionLabel>
                    </div>
                    <div className="mt-2.5 space-y-2">
                      {investigation.recommendedSteps.map((step, i) => (
                        <div
                          key={step.text}
                          className="shimmer-in"
                          style={{ animationDelay: `${i * 70}ms` }}
                        >
                          <RecommendedStepRow
                            step={step}
                            onAction={
                              step.actionKind === "call"
                                ? onOpenBrief
                                : undefined
                            }
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 shimmer-in" style={{ animationDelay: "200ms" }}>
                    <details className="group">
                      <summary className="flex cursor-pointer items-center gap-1.5 list-none">
                        <ChevronRight className="h-3 w-3 text-ink-subtle transition-transform group-open:rotate-90" strokeWidth={2.25} />
                        <SectionLabel>Preventive · going forward</SectionLabel>
                      </summary>
                      <div className="mt-2.5 space-y-1.5">
                        {investigation.preventiveActions.map((r) => (
                          <RecommendationRow key={r} text={r} />
                        ))}
                      </div>
                    </details>
                  </div>

                  <div
                    className="mt-5 shimmer-in"
                    style={{ animationDelay: "280ms" }}
                  >
                    <ViewFullReportButton onClick={onOpenBrief} />
                  </div>

                  <div
                    className="mt-5 shimmer-in"
                    style={{ animationDelay: "320ms" }}
                  >
                    <div className="mb-2 flex items-center gap-1.5">
                      <MessageCircle
                        className="h-3.5 w-3.5 text-ink-subtle"
                        strokeWidth={2.25}
                      />
                      <SectionLabel>Want to dig deeper? Try asking</SectionLabel>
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

                  <div className="mt-5 shimmer-in" style={{ animationDelay: "360ms" }}>
                    <CorrectionPrompt
                      open={correctionOpen}
                      picked={correctionPicked}
                      onToggle={() => setCorrectionOpen((s) => !s)}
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
      </div>
    </div>
  );
}

const stepActionMeta: Record<
  StepActionKind,
  { label: string; Icon: typeof Send }
> = {
  call: { label: "Brief", Icon: Phone },
  task: { label: "Create task", Icon: Plus },
  view: { label: "View details", Icon: Eye },
  share: { label: "Share", Icon: Send },
};

function RecommendedStepRow({
  step,
  onAction,
}: {
  step: RecommendedStep;
  onAction?: () => void;
}) {
  const meta = stepActionMeta[step.actionKind];
  return (
    <div className="group flex items-center gap-3 rounded-xl border border-line bg-surface px-3.5 py-2.5 transition-all hover:border-accent/20">
      <span className="grid h-4 w-4 shrink-0 place-items-center rounded border border-line-strong" />
      <span className="flex-1 text-[13.5px] text-ink">{step.text}</span>
      <button
        type="button"
        onClick={onAction}
        className="group/btn flex items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-[12px] font-medium text-ink transition-all hover:border-accent/40 hover:bg-accent-softer hover:text-accent-ink"
      >
        <meta.Icon className="h-3.5 w-3.5" strokeWidth={2.25} />
        <span>{meta.label}</span>
      </button>
    </div>
  );
}

function ViewFullReportButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full items-center justify-between gap-3 rounded-xl border border-line bg-surface-muted/40 px-3.5 py-3 text-left transition-all hover:border-accent/30 hover:bg-accent-softer"
    >
      <div className="flex items-center gap-2.5">
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-accent-soft text-accent-ink">
          <FileText className="h-3.5 w-3.5" strokeWidth={2.25} />
        </span>
        <div>
          <div className="text-[13.5px] font-semibold text-ink">
            View full report
          </div>
          <div className="text-[11.5px] text-ink-muted">
            Preview, edit, then share with your team
          </div>
        </div>
      </div>
      <ArrowUpRight
        className="h-4 w-4 text-ink-subtle transition-all group-hover:text-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        strokeWidth={2.25}
      />
    </button>
  );
}

function ThinkingStatus({ step }: { step: number }) {
  const label = THINKING_STEPS[step] ?? THINKING_STEPS[THINKING_STEPS.length - 1];
  return (
    <div className="flex items-center gap-2 text-[13.5px] text-ink-muted">
      <span className="pulse-dot inline-block h-1.5 w-1.5 rounded-full bg-accent" />
      <span key={step} className="shimmer-in">
        {label}…
      </span>
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
      {children}
    </div>
  );
}

const confidenceTokens: Record<
  Confidence,
  { dot: string; label: string; text: string }
> = {
  high: {
    dot: "bg-positive",
    label: "High confidence",
    text: "text-positive",
  },
  medium: {
    dot: "bg-warning",
    label: "Some uncertainty",
    text: "text-warning",
  },
  low: {
    dot: "bg-ink-subtle",
    label: "Limited data",
    text: "text-ink-muted",
  },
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
  const sampleNote = checks.find((c) => /\d/.test(c)) ?? `${checks.length} checks`;

  return (
    <div className="rounded-lg border border-line bg-surface-muted/40 overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded((s) => !s)}
        className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left transition-colors hover:bg-surface-muted/70"
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className={`inline-block h-1.5 w-1.5 shrink-0 rounded-full ${t.dot}`} />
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

function BusinessImpactGrid({
  items,
  outcome,
}: {
  items: BusinessImpactItem[];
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
      <div className="grid grid-cols-2 gap-2">
        {items.map((item) => (
          <div
            key={item.note}
            className="rounded-lg border border-line bg-surface-muted/40 px-3 py-2.5"
          >
            <div
              className={`tabular text-[17px] font-semibold leading-none ${metricColor}`}
            >
              {item.metric}
            </div>
            <div className="mt-1.5 text-[11.5px] leading-snug text-ink-muted">
              {item.note}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ForecastLine({ text }: { text: string }) {
  return (
    <div className="rounded-lg border-l-2 border-accent bg-accent-softer px-3.5 py-2.5">
      <div className="mb-0.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-accent-ink">
        Looking ahead
      </div>
      <p className="text-[13px] leading-snug text-ink">{text}</p>
    </div>
  );
}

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
      ? { container: "border-negative/30 bg-negative-soft/40", badge: "bg-negative text-white" }
      : { container: "border-positive/30 bg-positive-soft/50", badge: "bg-positive text-white" };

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
              } ${isExpanded ? "border-accent/40 shadow-[0_2px_8px_rgba(59,130,246,0.06)]" : ""}`}
            >
              <span
                className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-bold tabular ${
                  isLast ? outcomeClasses.badge : "bg-accent-soft text-accent-ink"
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
                <NodeDrilldown data={node.drilldown} onClose={() => onToggle(i)} />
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

      {data.followups.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {data.followups.map((f) => (
            <button
              key={f}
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
      )}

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
                  b.highlight ? "bg-negative" : "bg-accent-soft"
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

function RecommendationRow({ text }: { text: string }) {
  return (
    <div className="group flex items-start gap-2 rounded-lg px-2 py-1.5 transition-colors hover:bg-surface-muted/50">
      <span className="mt-1.5 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
      <span className="flex-1 text-[13.5px] leading-snug text-ink">{text}</span>
    </div>
  );
}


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
  const [attachEvidence, setAttachEvidence] = useState(true);

  return (
    <div className="shimmer-in">
      <button
        type="button"
        onClick={onBack}
        className="group flex items-center gap-1 text-[12px] text-ink-subtle transition-colors hover:text-ink"
      >
        <ChevronRight className="h-3.5 w-3.5 rotate-180" strokeWidth={2.25} />
        <span>Back to investigation</span>
      </button>

      <div className="mt-4 flex items-center gap-2">
        <span className="ai-gradient grid h-6 w-6 place-items-center rounded-md">
          <Send className="h-3 w-3 text-white" strokeWidth={2.5} />
        </span>
        <div>
          <div className="text-[15px] font-semibold text-ink leading-tight">
            Draft manager brief
          </div>
          <div className="text-[11.5px] text-ink-muted">
            RoamIQ wrote this based on the investigation. Edit anything before
            sending.
          </div>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        <div>
          <div className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
            To
          </div>
          <div className="rounded-xl border border-line bg-surface px-3.5 py-2.5">
            <div className="text-[13.5px] font-semibold text-ink">
              {investigation.brief.to}
            </div>
            <div className="text-[12px] text-ink-muted">
              {investigation.brief.role}
            </div>
            <div className="mt-1 text-[11.5px] text-ink-subtle">
              {investigation.brief.contact}
            </div>
            <div className="mt-2 flex items-center gap-1.5">
              {investigation.brief.channels.map((c) => (
                <span
                  key={c}
                  className="rounded-md bg-accent-softer px-1.5 py-0.5 text-[10px] font-medium text-accent-ink"
                >
                  {c}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div>
          <div className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
            Subject
          </div>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-[14px] text-ink transition-all focus:border-accent/40 focus:outline-none focus:shadow-[0_0_0_4px_rgba(59,130,246,0.08)]"
          />
        </div>

        <div>
          <div className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
            Message
          </div>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={11}
            className="w-full resize-none rounded-xl border border-line bg-surface px-3.5 py-2.5 text-[13.5px] leading-[1.55] text-ink transition-all focus:border-accent/40 focus:outline-none focus:shadow-[0_0_0_4px_rgba(59,130,246,0.08)]"
          />
        </div>

        <label className="flex items-start gap-2.5 rounded-xl border border-line bg-surface-muted/40 px-3.5 py-2.5 cursor-pointer">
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
            onClick={onSend}
            className="group flex items-center gap-1.5 rounded-xl ai-gradient px-4 py-2 text-[13.5px] font-semibold text-white shadow-[0_4px_14px_rgba(59,130,246,0.25)] transition-all hover:scale-[1.02]"
          >
            <Send className="h-3.5 w-3.5" strokeWidth={2.5} />
            Send brief
          </button>
        </div>
      </div>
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
    <div className="shimmer-in flex flex-col items-center py-8 text-center">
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

      <div className="mt-5 w-full rounded-xl border border-line bg-surface px-4 py-3 text-left">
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
        <ChevronRight className="h-3.5 w-3.5 rotate-180" strokeWidth={2.25} />
        <span>Back to investigation</span>
      </button>
    </div>
  );
}
