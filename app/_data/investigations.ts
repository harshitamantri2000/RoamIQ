export type Confidence = "high" | "medium" | "low";
export type OutcomeSignal = "negative" | "positive";

export type BusinessImpactItem = { metric: string; note: string };

export type ChartBar = {
  label: string;
  value: number;
  highlight?: boolean;
};

export type DrilldownData = {
  chartTitle: string;
  bars: ChartBar[];
  details?: { label: string; value: string }[];
  lastSync: string;
  followups: string[];
};

export type ImpactLevel = "high" | "medium" | "low";

export type ImpactNode = {
  step: string;
  metric: string;
  sources: string[];
  impact?: ImpactLevel;
  pattern?: string;
  drilldown?: DrilldownData;
};

export type ActionDifficulty = "easy" | "medium" | "hard";

export type DecisionOption = {
  id: string;
  title: string;
  detail: string;
  difficulty: ActionDifficulty;
  projectedImpact: string;
};

export type Brief = {
  to: string;
  role: string;
  contact: string;
  channels: string[];
  subject: string;
  body: string;
  checkpoint: string;
  attachmentSummary: string;
};

export type Day1Framing = {
  answer: string;
  spokenSummary: string;
  confidence: Confidence;
  caveat: string;
};

export type Investigation = {
  id: string;
  answer: string;
  spokenSummary: string;
  confidence: Confidence;
  confidenceChecks: string[];
  sourcesNote: string;
  businessImpact: BusinessImpactItem[];
  outcomeSignal: OutcomeSignal;
  impactChain: ImpactNode[];
  forecast: string;
  options: DecisionOption[];
  preventiveActions: string[];
  relatedQuestions: string[];
  brief: Brief;
  recurringFlag?: string;
  day1: Day1Framing;
};

export const INVESTIGATIONS: Record<string, Investigation> = {
  ahmedabad: {
    id: "ahmedabad",
    answer:
      "Ahmedabad Satellite underperformed during Saturday dinner service (7–9 PM). Two kitchen staff were absent, prep time grew 41%, delivery SLA stretched to 56 minutes, and refunds climbed from 3% to 11%.",
    spokenSummary:
      "Outlet 1 needs attention. Saturday dinner broke down — two staff absent, kitchen slowed, delivery hit 56 minutes, refunds at 11%. Recommend briefing Priya and locking the weekend roster.",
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
            { label: "Karan (kitchen)", value: "No notice, 2nd time this month" },
            { label: "Devika (front)", value: "Called sick at 11 am" },
            { label: "Peak-hour gap", value: "7–9 PM, 33% understaffed" },
          ],
          lastSync: "8:15 am from Roster",
          followups: ["Flag pattern for HR", "Compare staffing across outlets"],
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
            { label: "Bottleneck", value: "Grill station — single operator" },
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
            { label: "Swiggy late-dispatch alerts", value: "23 over the weekend" },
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
            { label: "Saturday alone", value: "−27% vs last 5-Saturday average" },
            { label: "Sunday recovery", value: "−8% only, partial rebound" },
          ],
          lastSync: "8:42 am from POS",
          followups: ["Forecast this week", "Compare to last quarter"],
        },
      },
    ],
    forecast:
      "If current staffing patterns continue, similar SLA breaches are likely next weekend.",
    options: [
      {
        id: "brief-manager",
        title: "Brief Priya + lock weekend roster",
        detail: "Send Priya a manager note with evidence. Lock Saturday roster by Friday.",
        difficulty: "easy",
        projectedImpact: "+₹1.2L weekend rebound · in 1 week",
      },
      {
        id: "swiggy-audit",
        title: "Audit Swiggy dispatch window",
        detail: "Investigate why dispatch jumped to 56 min. Talk to Swiggy partner ops.",
        difficulty: "medium",
        projectedImpact: "SLA back to 35 min · in 2 weeks",
      },
      {
        id: "kitchen-redesign",
        title: "Add a second grill operator at peak",
        detail: "Move one staff to dinner-only grill duty. Costs ₹18K/month, recovers prep time.",
        difficulty: "hard",
        projectedImpact: "+₹45K/mo capacity · ongoing",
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
      checkpoint: "RoamIQ will check Tuesday whether SLA dropped below 35 min",
      attachmentSummary: "5 chain steps · 17 reviews · POS, Swiggy, Roster",
    },
    recurringFlag: "Recurring · 3rd time Karan no-showed on a Saturday this quarter",
    day1: {
      answer:
        "Your Swiggy and POS logs show Ahmedabad Satellite had a rough Saturday — sales were 18% below the weekday average and refunds spiked. I'm still learning what's typical for this outlet, so I'm reading from the raw source data here.",
      spokenSummary:
        "Saturday at Ahmedabad Satellite looks off — 18% below average. I'm reading from your Swiggy and POS logs, but don't have enough history yet to call it a pattern.",
      confidence: "medium",
      caveat:
        "I've only seen 2 days of your data. The numbers are real, but I can't yet tell what's normal for your weekend at this outlet.",
    },
  },
  refunds: {
    id: "refunds",
    answer:
      "Vadodara and Pune Kothrud are both running 30%+ over baseline delivery times. 6 of 11 refunds this week cite cold food, and the pattern points to peak-hour kitchen lag stacking with longer Swiggy dispatch.",
    spokenSummary:
      "Two outlets are seeing the same pattern — delivery times stretching, cold-food complaints climbing. Recommend a joint brief and one extra peak-hour staff at each outlet.",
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
    options: [
      {
        id: "joint-brief",
        title: "Joint brief — Mehul + Sneha",
        detail: "One shared note with evidence. Both outlets see the same pattern.",
        difficulty: "easy",
        projectedImpact: "−2 refund tickets/day · in 1 week",
      },
      {
        id: "peak-staff",
        title: "Add 1 peak-hour staff at both outlets",
        detail: "Costs ₹24K/month combined, restores capacity at 1pm and 8pm.",
        difficulty: "medium",
        projectedImpact: "SLA back to 34 min · in 2 weeks",
      },
      {
        id: "reply-reviews",
        title: "Reply to 6 cold-food reviews today",
        detail: "Personal apology + refund. Lifts visible rating fast.",
        difficulty: "easy",
        projectedImpact: "+0.2 rating · in 1 week",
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
      channels: ["Email", "WhatsApp"],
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
    recurringFlag: "Trend · 6-week steady climb on Swiggy delivery time",
    day1: {
      answer:
        "Looking at this week's Swiggy data, Vadodara and Pune Kothrud both have longer delivery times than your other 10 outlets, and 6 refunds cite cold food. I don't have enough history yet to call this a trend — just what the raw logs show.",
      spokenSummary:
        "Two outlets show similar refund patterns this week — delivery delays and cold-food complaints. Too early to confirm a trend.",
      confidence: "low",
      caveat:
        "Refund tickets only go back 1 week in my window. I can see the spike but can't compare to your normal baseline yet.",
    },
  },
  paneer: {
    id: "paneer",
    answer:
      "Two things lined up. Swiggy featured the paneer wrap on Gujarat homepage from Monday morning, and the item has a 38% repeat-order rate against your menu average of 14% — strongest at Ahmedabad Bodakdev and Surat Vesu.",
    spokenSummary:
      "Paneer wrap is the win of the week — up 22%, with a 38% repeat rate. Worth pushing the promo to your 4 lagging outlets while Swiggy still features it.",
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
    options: [
      {
        id: "push-promo",
        title: "Push paneer promo to 4 outlets",
        detail: "Mumbai Andheri, Bandra, Pune Baner, Nashik. Use the same Swiggy creative.",
        difficulty: "easy",
        projectedImpact: "+₹65K/week · in 1 week",
      },
      {
        id: "lock-supply",
        title: "Lock paneer supply through next Tuesday",
        detail: "Pre-order with supplier. Avoid stockout risk while demand spikes.",
        difficulty: "medium",
        projectedImpact: "Prevents ₹40K stockout loss",
      },
      {
        id: "pitch-zomato",
        title: "Send Zomato a feature pitch",
        detail: "Share the 38% repeat data. Ask for a similar homepage tile.",
        difficulty: "hard",
        projectedImpact: "+₹2L if Zomato features · in 3 weeks",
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
      channels: ["Email", "WhatsApp"],
      subject: "Paneer wrap is working — let's push it wider",
      body: `Team,

The paneer wrap is up 22% w/w (+₹2.4L this week). Swiggy featured it on Gujarat homepage Mon–Wed, and repeat-order rate is 38% vs menu average of 14%. Strongest at Bodakdev (+28%) and Surat Vesu (+26%).

This week:
1. Push the paneer promo to the 4 lagging outlets.
2. Lock paneer supply through next Tuesday — do not stock out.
3. Send Zomato a feature pitch with this data.

Thanks,
Harshita`,
      checkpoint: "RoamIQ will track promo adoption and inventory daily",
      attachmentSummary: "5 chain steps · 2,894 orders · POS, Swiggy",
    },
    recurringFlag: "Outlier · 2.7× your menu's average repeat rate",
    day1: {
      answer:
        "Your POS shows paneer wrap orders are up 22% this week vs last week. Swiggy logs confirm a Gujarat homepage feature went live Monday morning. I can see the lift but haven't tracked your menu long enough to compare it to your other top sellers.",
      spokenSummary:
        "Paneer wrap is up 22% this week. Your Swiggy feature went live Monday — that's the most likely driver.",
      confidence: "medium",
      caveat:
        "I've seen 2 days of menu data. I can tell you what jumped, but I can't yet tell you if 22% is unusual for this item or routine.",
    },
  },
};

// ─── No-data fallback ─────────────────────────────────────
// Used when the user asks about an outlet or topic that has no mocked investigation
// behind it. Better to be honest than to pretend the question maps to Ahmedabad.
export const NO_DATA_INVESTIGATION: Investigation = {
  id: "no-data",
  answer:
    "I don't have mocked data for this outlet or question yet. In this prototype, the detailed investigations live for Ahmedabad Satellite, refund trends at Vadodara + Pune Kothrud, and the paneer wrap surge.",
  spokenSummary:
    "No mocked data for that one in this prototype — try Ahmedabad Satellite, the refund trend, or the paneer wrap.",
  confidence: "low",
  confidenceChecks: ["This prototype ships with 3 seeded investigations only"],
  sourcesNote: "No sources — this is a placeholder response.",
  businessImpact: [],
  outcomeSignal: "negative",
  impactChain: [],
  forecast: "",
  options: [],
  preventiveActions: [],
  relatedQuestions: [
    "Why did Ahmedabad Satellite drop 18% this weekend?",
    "Why are refund complaints rising at Vadodara and Pune Kothrud?",
    "Why is the paneer wrap selling so well this week?",
  ],
  brief: {
    to: "",
    role: "",
    contact: "",
    channels: [],
    subject: "",
    body: "",
    checkpoint: "",
    attachmentSummary: "",
  },
  day1: {
    answer:
      "I don't have mocked data for this outlet in the prototype dataset yet.",
    spokenSummary: "No mocked data for this one in the prototype.",
    confidence: "low",
    caveat: "Prototype only seeds three investigations.",
  },
};

export function matchInvestigation(query: string): Investigation {
  const q = query.toLowerCase();
  if (q.includes("ahmedabad") || q.includes("karan") || q.includes("sla"))
    return INVESTIGATIONS.ahmedabad;
  if (q.includes("refund") || q.includes("cold food") || q.includes("rating"))
    return INVESTIGATIONS.refunds;
  if (q.includes("paneer") || q.includes("promo") || q.includes("feature"))
    return INVESTIGATIONS.paneer;
  return NO_DATA_INVESTIGATION;
}
