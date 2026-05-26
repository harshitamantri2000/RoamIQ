import { INVESTIGATIONS, matchInvestigation, type Investigation } from "@/app/_data/investigations";
import {
  ALL_SCOPE,
  detectScope,
  outletsForScope,
  rollupForScope,
  sameScope,
  scopeLabel,
  scopeShape,
  snapshotForScope,
  type OutletSnapshot,
  type Scope,
  type ScopeRollup,
  type ScopeShape,
} from "@/app/_data/scope";

export type ChatMode = "day1" | "day15";

export type Intent =
  | "summary"
  | "why"
  | "impact"
  | "action"
  | "sources"
  | "recurring"
  | "preventive"
  | "freeform"
  | "compare"
  | "chain-summary"
  | { kind: "act"; optionId: string }
  | { kind: "correction"; key: string }
  | { kind: "narrow"; outletId: string }
  | { kind: "set-scope"; scope: Scope };

export type OptionIcon =
  | "search"
  | "banknote"
  | "lightbulb"
  | "database"
  | "history"
  | "shield"
  | "alert"
  | "mail"
  | "check"
  | "trend"
  | "scope-narrow"
  | "scope-widen"
  | "scope-compare";

export type ConversationOption = {
  label: string;
  icon: OptionIcon;
  intent: Intent;
};

export type RevealedSection =
  | { kind: "decision-options"; options: Investigation["options"] }
  | { kind: "act-confirmation"; option: Investigation["options"][number] }
  | { kind: "comparison"; rows: OutletSnapshot[]; metric: ComparisonMetric }
  | { kind: "chain-rollup"; rollup: ScopeRollup };

export type ComparisonMetric = "weekend" | "target" | "today";

export type AIResponse = {
  text: string;
  bullets?: string[];
  recurringFlag?: string;
  caveat?: string;
  sourcesLine?: string;
  reveal?: RevealedSection;
  options: ConversationOption[];
  showDraftCTA?: boolean;
  // Scope this answer was computed against. Pinned at the moment of response so the chip
  // can show "this answer was about these outlets" even after scope changes later.
  scope?: Scope;
  // If this response itself shifts the scope (e.g. compare-Gujarat), set the next scope here.
  // The caller should commit this to state when rendering the turn.
  scopeShift?: Scope;
};

// ─── Corrections ─────────────────────────────────────────

type Correction = {
  key: string;
  label: string;
  ack: string;
  preventiveBullets?: string[];
};

const CORRECTIONS: Record<string, Correction[]> = {
  ahmedabad: [
    {
      key: "staff-aware",
      label: "I knew about the staff shortage",
      ack: "Saved — I'll remember that for the next read. Taking the planned absence out, the deeper question becomes: why wasn't a backup planned for a known shortage?",
      preventiveBullets: [
        "Saturday roster had no buffer for a known no-show",
        "Karan is recurring — 3rd time this quarter — yet still on the peak shift",
        "No 'on-call' substitute defined for the 7–9 PM dinner window",
      ],
    },
    {
      key: "festival",
      label: "We had a local festival Saturday",
      ack: "Saved that context. A festival explains some of the dip — but the refund spike (11%) and 56-min delivery aren't typical of a festival slowdown. Kitchen-side issues seem to stack on top.",
      preventiveBullets: [
        "Festival weekends usually slow sales, not refunds",
        "Refund pattern points at delivery + cold food, not crowd",
      ],
    },
    {
      key: "not-urgent",
      label: "Not the most urgent thing today",
      ack: "Noted — I'll snooze this and only resurface if Saturday repeats next week.",
    },
  ],
  refunds: [
    {
      key: "in-flight",
      label: "Mehul is already on it",
      ack: "Good — saved that. I'll back off the day-to-day. One thing worth flagging: this isn't just this week. Swiggy delivery has been climbing for 6 weeks straight. Want me to alert if it crosses a threshold?",
      preventiveBullets: [
        "6-week trend: 31 → 42 min on Swiggy",
        "Not a one-week blip",
      ],
    },
    {
      key: "thin-roster",
      label: "Roster data is too thin to trust",
      ack: "Fair — Pune Kothrud is the only outlet with full roster sync. I'll lean on the Swiggy delivery trend instead, which is reliable.",
      preventiveBullets: [
        "Vadodara roster sync is partial",
        "Swiggy delivery-time signal is the most reliable here",
      ],
    },
    {
      key: "not-cold-food",
      label: "It's not actually cold food",
      ack: "Saved — re-reading the 11 refund tickets. 6 cite cold food, 4 are 'wrong items', 1 is unclear. Which angle do you want me to dig into?",
    },
  ],
  paneer: [
    {
      key: "already-pushing",
      label: "Already pushing this promo",
      ack: "Great — priority shifts to locking paneer supply through Tuesday. Stockout risk is real at +22% weekly demand.",
      preventiveBullets: [
        "Inventory alert at 2 days remaining (all outlets)",
        "Watch competitor menus for paneer-wrap launches",
      ],
    },
    {
      key: "not-priority",
      label: "Surface wins at end of day, not morning",
      ack: "Understood — I'll surface positive signals at end of day instead of morning briefings.",
    },
    {
      key: "show-slipping",
      label: "Show me items that are slipping",
      ack: "Last week's underperformers: chicken roll (−8%) and masala dosa (−5%). Want me to investigate either?",
    },
  ],
};

// ─── Prose per investigation × intent × mode ─────────────

type Prose = Record<Investigation["id"], Record<ChatMode, string>>;

const SUMMARY_HEADLINE: Prose = {
  ahmedabad: {
    day15: "Ahmedabad Satellite dropped 18% Saturday — dinner broke down.",
    day1: "Saturday at Ahmedabad Satellite was off — here's what the data shows.",
  },
  refunds: {
    day15: "Refunds are climbing at Vadodara and Pune Kothrud — same root cause.",
    day1: "Two outlets are showing more refunds than usual this week.",
  },
  paneer: {
    day15: "Paneer wrap is your win this week — Swiggy feature + sticky repeat rate.",
    day1: "Paneer wrap is up 22% this week — Swiggy featured it Monday.",
  },
};

const WHY_HEADLINE: Prose = {
  ahmedabad: {
    day15: "Two kitchen staff didn't show — that's where it started.",
    day1: "Your logs show 2 of 6 staff absent Saturday, with a cascade after.",
  },
  refunds: {
    day15: "Peak-hour kitchen lag stacking with longer Swiggy dispatch.",
    day1: "Both outlets show longer delivery times than your other 10 this week.",
  },
  paneer: {
    day15: "Two things lined up — a Swiggy feature and a sticky-good item.",
    day1: "Swiggy feature went live Monday; orders up 22% this week.",
  },
};

const IMPACT_HEADLINE: Prose = {
  ahmedabad: {
    day15: "About ₹1.8L gone — mostly Saturday dinner.",
    day1: "Raw numbers from your POS + Swiggy this week.",
  },
  refunds: {
    day15: "₹40K in refunds and 11 open tickets this week.",
    day1: "What Swiggy + POS show for the week.",
  },
  paneer: {
    day15: "About ₹2.4L extra this week — and rising.",
    day1: "What your POS shows for the paneer lift.",
  },
};

const SOURCES_PROSE: Prose = {
  ahmedabad: {
    day15:
      "Reading from POS, Swiggy, Zomato, Reviews, and Roster across 1,247 orders. Sources line up — high confidence on this one.",
    day1:
      "Reading from your POS and Swiggy logs (1,247 orders this week), 17 weekend reviews, and the Roster file — every number above traces back to one of those. The story is consistent across all four sources.",
  },
  refunds: {
    day15:
      "Pulling from Swiggy refund tickets, customer reviews, and partial roster data (Pune Kothrud only). Medium confidence — Vadodara roster sync is incomplete.",
    day1:
      "Reading 183 orders this week — Swiggy refund tickets and reviews give me the clearest picture. The pattern is visible in the data; I&rsquo;ll sharpen the explanation as more of your roster syncs in.",
  },
  paneer: {
    day15:
      "2,894 orders analyzed. POS, Swiggy (feature confirmed via app monitor), and Menu data all aligned. High confidence on the lift and its cause.",
    day1:
      "Reading 2,894 paneer wrap orders from your POS this week — and the Swiggy feature went live Monday (confirmed via the app monitor). Both data points point the same direction.",
  },
};

const RECURRING_PROSE: Prose = {
  ahmedabad: {
    day15:
      "Third time Karan has no-showed on a Saturday this quarter. The pattern is the bigger issue, not just this one weekend.",
    day1:
      "This is the first weekend I&rsquo;ve seen for you — I&rsquo;ve marked it so I can compare next Saturday against it.",
  },
  refunds: {
    day15:
      "Yes — Swiggy delivery time at both outlets has been climbing for 6 weeks straight (31 → 42 min). Not a one-off.",
    day1:
      "First week of refund data I&rsquo;m seeing — I&rsquo;ll flag it the moment a second week shows the same shape.",
  },
  paneer: {
    day15:
      "The 38% repeat-order rate is the outlier — that's 2.7× your menu average. The +22% lift is partly the Swiggy feature, but the repeat rate is what'll keep it going.",
    day1:
      "I can confirm the +22% lift this week, but I haven't seen prior weeks to know if paneer typically performs this way.",
  },
};

const PREVENTIVE_PROSE: Prose = {
  ahmedabad: {
    day15:
      "Going forward I'll flag weekend staffing shortages early, monitor SLA at 7–9 PM peak, and alert on Swiggy + Zomato refund spikes.",
    day1:
      "From now on I&rsquo;ll watch your roster for weekend gaps, track delivery SLA at 7–9 PM, and flag refund spikes the moment they show up.",
  },
  refunds: {
    day15:
      "I'll set refund-rate alerts at 5%, track peak-hour SLA daily for both outlets, and run a weekly review-themes report.",
    day1:
      "Starting today I&rsquo;ll track refund rate at both outlets and watch peak-hour SLA. I&rsquo;ll calibrate the alert threshold as your normal range becomes clear.",
  },
  paneer: {
    day15:
      "I'll watch paneer inventory at all outlets, track repeat-order rate weekly for your full menu, and flag if competitors launch a similar item.",
    day1:
      "From now on I&rsquo;ll watch paneer inventory across all 12 outlets and track repeat-order rates as your menu cycles in.",
  },
};

// ─── Option lists per intent (tight, max 3) ──────────────

function summaryOptions(mode: ChatMode): ConversationOption[] {
  if (mode === "day1") {
    return [
      { icon: "search", label: "Why did this happen?", intent: "why" },
      { icon: "banknote", label: "How much did this cost?", intent: "impact" },
      { icon: "database", label: "Show the source data", intent: "sources" },
    ];
  }
  return [
    { icon: "search", label: "Why did this happen?", intent: "why" },
    { icon: "banknote", label: "Business impact?", intent: "impact" },
    { icon: "lightbulb", label: "What should I do?", intent: "action" },
  ];
}

function whyOptions(mode: ChatMode): ConversationOption[] {
  if (mode === "day1") {
    return [
      { icon: "banknote", label: "How much did this cost?", intent: "impact" },
      { icon: "database", label: "Show the source data", intent: "sources" },
    ];
  }
  return [
    { icon: "lightbulb", label: "What should I do?", intent: "action" },
    { icon: "history", label: "Has this happened before?", intent: "recurring" },
  ];
}

function impactOptions(mode: ChatMode): ConversationOption[] {
  if (mode === "day1") {
    return [
      { icon: "search", label: "Why did this happen?", intent: "why" },
      { icon: "database", label: "Show the source data", intent: "sources" },
    ];
  }
  return [
    { icon: "lightbulb", label: "What should I do?", intent: "action" },
    { icon: "history", label: "Has this happened before?", intent: "recurring" },
    { icon: "search", label: "Walk me through it", intent: "why" },
  ];
}

function sourcesOptions(mode: ChatMode): ConversationOption[] {
  if (mode === "day1") {
    return [
      { icon: "search", label: "Why did this happen?", intent: "why" },
      { icon: "banknote", label: "How much did this cost?", intent: "impact" },
    ];
  }
  return [
    { icon: "search", label: "Walk me through it", intent: "why" },
    { icon: "lightbulb", label: "What should I do?", intent: "action" },
  ];
}

function recurringOptions(): ConversationOption[] {
  return [
    { icon: "lightbulb", label: "What should I do?", intent: "action" },
    { icon: "search", label: "What caused it this time?", intent: "why" },
  ];
}

function preventiveOptions(mode: ChatMode): ConversationOption[] {
  if (mode === "day1") {
    return [
      { icon: "search", label: "Why did this happen now?", intent: "why" },
      { icon: "database", label: "Show the source data", intent: "sources" },
    ];
  }
  return [
    { icon: "lightbulb", label: "What should I do right now?", intent: "action" },
    { icon: "search", label: "Walk me through the cause", intent: "why" },
  ];
}

function correctionOptions(mode: ChatMode): ConversationOption[] {
  if (mode === "day1") {
    return [
      { icon: "shield", label: "How do we prevent this next time?", intent: "preventive" },
      { icon: "search", label: "Show the rest of the why", intent: "why" },
    ];
  }
  return [
    { icon: "shield", label: "How do we prevent this next time?", intent: "preventive" },
    { icon: "lightbulb", label: "What should I do right now?", intent: "action" },
  ];
}

// ─── Scope-shift options ─────────────────────────────────
// What "where could I go from here" looks like depends on the current scope.

function scopeShiftOptions(scope: Scope, investigation: Investigation): ConversationOption[] {
  const shape = scopeShape(scope);
  const options: ConversationOption[] = [];

  // From single outlet → offer widening
  if (shape === "single") {
    const outlet = outletsForScope(scope)[0];
    if (outlet) {
      options.push({
        icon: "scope-widen",
        label: `Compare across ${outlet.state}`,
        intent: { kind: "set-scope", scope: { kind: "state", state: outlet.state } },
      });
      options.push({
        icon: "scope-compare",
        label: "Compare against all 12",
        intent: { kind: "set-scope", scope: { kind: "all" } },
      });
    }
  }

  // From compare/group → offer narrowing into the outlier
  if (shape === "compare" || shape === "group") {
    const rows = snapshotForScope(scope);
    const outlier = rows.find((r) => r.status === "critical") ?? rows[0];
    if (outlier) {
      options.push({
        icon: "scope-narrow",
        label: `Dig into ${outlier.name}`,
        intent: { kind: "narrow", outletId: outlier.id },
      });
    }
    // Widen if not already at all
    if (scope.kind !== "all") {
      options.push({
        icon: "scope-widen",
        label: "Widen to all 12 outlets",
        intent: { kind: "set-scope", scope: { kind: "all" } },
      });
    }
  }

  // From chain → offer narrowing into the critical bucket
  if (shape === "chain") {
    options.push({
      icon: "scope-narrow",
      label: "Show me critical outlets",
      intent: { kind: "set-scope", scope: { kind: "status", status: "critical" } },
    });
    options.push({
      icon: "scope-narrow",
      label: "Show me watch outlets",
      intent: { kind: "set-scope", scope: { kind: "status", status: "watch" } },
    });
  }

  // Silence unused-investigation warning until we add per-topic options
  void investigation;
  return options;
}

// ─── Response generator ──────────────────────────────────

export function initialResponse(
  query: string,
  mode: ChatMode,
  startingScope: Scope = ALL_SCOPE
): { investigation: Investigation; response: AIResponse; scope: Scope } {
  const detected = detectScope(query);
  const scope = detected ?? startingScope;

  // If the query is general (chain-level) and not topic-specific, return chain summary.
  if (isChainQuery(query) && scope.kind === "all") {
    const investigation = matchInvestigation(query);
    const response = chainSummaryResponse(scope, mode);
    return { investigation, response, scope };
  }

  // If scope is multi-outlet without a single specific topic match, return comparison.
  const investigation = matchInvestigation(query);
  const shape = scopeShape(scope);

  // For multi-outlet scopes when the query is a comparison ask
  if ((shape === "compare" || shape === "group") && isCompareQuery(query)) {
    const response = comparisonResponse(scope, investigation, mode);
    return { investigation, response, scope };
  }

  // Default: topic-driven summary, with scope attached
  const response = { ...respondTo(investigation, "summary", mode, scope) };
  return { investigation, response, scope };
}

function isChainQuery(q: string): boolean {
  const t = q.toLowerCase();
  return /how.{0,10}(is|are|did).{0,15}(chain|business|outlets|today|monday|weekend|going)/.test(
    t
  ) || /chain.?wide|across.{0,10}chain|overall|all\s+(12\s+)?outlets/.test(t);
}

function isCompareQuery(q: string): boolean {
  const t = q.toLowerCase();
  return /compare|comparison|across|vs|versus|side.?by.?side|which.{0,10}outlet|ranked?/.test(
    t
  );
}

function matchCorrection(text: string, invId: string): string | null {
  const t = text.toLowerCase();
  if (invId === "ahmedabad") {
    const knewStaff =
      /(knew|aware|already.+know|already.+aware|told.+me|planned|expected)/.test(
        t
      ) && /(staff|shortage|absent|karan|devika|short.?staffed|roster)/.test(t);
    if (knewStaff) return "staff-aware";
    if (/festival|event|holiday|wedding|navratri|diwali/.test(t)) return "festival";
    if (/not.+urgent|skip.+this|not.+priority|lower.+priority|come.+back/.test(t))
      return "not-urgent";
  }
  if (invId === "refunds") {
    if (
      /mehul|already.+on|in.+flight|working.+on|on.+it|handling/.test(t) ||
      /sneha.+on/.test(t)
    )
      return "in-flight";
    if (
      /(roster|data).+(thin|incomplete|partial|not.+enough)|too.+thin|not.+enough.+data/.test(
        t
      )
    )
      return "thin-roster";
    if (/not.+cold|isn[' ]?t.+cold|wrong.+items/.test(t)) return "not-cold-food";
  }
  if (invId === "paneer") {
    if (/already.+pushing|doing.+this|already.+on|already.+promot/.test(t))
      return "already-pushing";
    if (
      /(wins|positive).+(end|later)|not.+morning|concerns.+first|negatives.+first/.test(
        t
      )
    )
      return "not-priority";
    if (/slipping|dropping|under-?performing|losing|going.+down|worst/.test(t))
      return "show-slipping";
  }
  return null;
}

export function matchUserInput(
  text: string,
  activeInv: Investigation | null,
  mode: ChatMode,
  currentScope: Scope
): { investigation: Investigation; response: AIResponse; scope: Scope } {
  // 1. Correction to current investigation?
  if (activeInv) {
    const key = matchCorrection(text, activeInv.id);
    if (key) {
      return {
        investigation: activeInv,
        response: respondTo(activeInv, { kind: "correction", key }, mode, currentScope),
        scope: currentScope,
      };
    }
  }

  // 2. Did the user shift scope?
  const detected = detectScope(text);
  const nextScope = detected ?? currentScope;
  const scopeChanged = !sameScope(nextScope, currentScope);

  // 3. Chain summary?
  if (isChainQuery(text) && nextScope.kind === "all") {
    const investigation = matchInvestigation(text);
    return {
      investigation,
      response: chainSummaryResponse(nextScope, mode),
      scope: nextScope,
    };
  }

  // 4. Compare query at a multi-outlet scope?
  const shape = scopeShape(nextScope);
  if ((shape === "compare" || shape === "group") && (isCompareQuery(text) || scopeChanged)) {
    const investigation = matchInvestigation(text);
    return {
      investigation,
      response: comparisonResponse(nextScope, investigation, mode),
      scope: nextScope,
    };
  }

  // 5. Topic-driven
  const investigation = matchInvestigation(text);
  return {
    investigation,
    response: respondTo(investigation, "summary", mode, nextScope),
    scope: nextScope,
  };
}

export function respondTo(
  investigation: Investigation,
  intent: Intent,
  mode: ChatMode,
  scope: Scope = ALL_SCOPE
): AIResponse {
  const inv = investigation;
  const invId = inv.id;
  const baseScope = scope;

  // Short-circuit for the no-data stub — its id ("no-data") isn't in the prose tables,
  // so we return a clean "no mocked data" response instead of crashing on the lookup.
  if (invId === "no-data") {
    return {
      text: inv.answer,
      bullets: [],
      sourcesLine: undefined,
      options: [],
      scope: baseScope,
    };
  }

  if (intent === "summary") {
    const text = SUMMARY_HEADLINE[invId as keyof typeof SUMMARY_HEADLINE][mode];
    const bullets = inv.businessImpact
      .slice(0, 3)
      .map((b) => `${b.metric} ${b.note}`);
    return {
      text,
      bullets,
      recurringFlag: mode === "day15" ? inv.recurringFlag : undefined,
      caveat: mode === "day1" ? inv.day1.caveat : undefined,
      sourcesLine: inv.sourcesNote,
      options: [
        ...summaryOptions(mode),
        ...scopeShiftOptions(baseScope, inv),
      ],
      scope: baseScope,
    };
  }

  if (intent === "why") {
    const chainSteps = inv.impactChain.slice(0, -1);
    // Day 1: top 2 direct causes only — Day 1 RoamIQ hasn't earned the full
    // multi-step causal chain. Day 15: the whole cascade with pattern annotations.
    const bullets =
      mode === "day1"
        ? chainSteps
            .slice(0, 2)
            .map((n) => `${n.step} — ${n.metric.toLowerCase()}`)
        : chainSteps.map((n) => {
            const base = `${n.step} — ${n.metric.toLowerCase()}`;
            return n.pattern ? `${base} · ${n.pattern}` : base;
          });
    return {
      text: WHY_HEADLINE[invId as keyof typeof WHY_HEADLINE][mode],
      bullets,
      sourcesLine: inv.sourcesNote,
      options: whyOptions(mode),
      showDraftCTA: mode === "day15",
      scope: baseScope,
    };
  }

  if (intent === "impact") {
    const bullets = inv.businessImpact.map((b) => `${b.metric} ${b.note}`);
    return {
      text: IMPACT_HEADLINE[invId as keyof typeof IMPACT_HEADLINE][mode],
      bullets,
      sourcesLine: inv.sourcesNote,
      options: impactOptions(mode),
      showDraftCTA: mode === "day15",
      scope: baseScope,
    };
  }

  if (intent === "sources") {
    return {
      text: SOURCES_PROSE[invId as keyof typeof SOURCES_PROSE][mode],
      sourcesLine: `Sources · ${inv.sourcesNote}`,
      options: sourcesOptions(mode),
      scope: baseScope,
    };
  }

  if (intent === "recurring") {
    return {
      text: RECURRING_PROSE[invId as keyof typeof RECURRING_PROSE][mode],
      options: recurringOptions(),
      showDraftCTA: mode === "day15",
      scope: baseScope,
    };
  }

  if (intent === "preventive") {
    return {
      text: PREVENTIVE_PROSE[invId as keyof typeof PREVENTIVE_PROSE][mode],
      options: preventiveOptions(mode),
      showDraftCTA: mode === "day15",
      scope: baseScope,
    };
  }

  if (intent === "action") {
    // Day 1: RoamIQ hasn't earned drafting actions yet. Redirect to walking
    // through the cause / showing the data instead of revealing decision options.
    if (mode === "day1") {
      return {
        text: "On Day 1 I&rsquo;d rather show you what your data points to than tell you what to do. Want me to walk through the cause first?",
        options: [
          { icon: "search", label: "Walk me through the cause", intent: "why" },
          { icon: "database", label: "Show me the source data", intent: "sources" },
        ],
        scope: baseScope,
      };
    }
    return {
      text: "Three options, easiest first. The first is what I'd do — it's where the recurring fix has to start.",
      reveal: { kind: "decision-options", options: inv.options },
      options: [
        { icon: "shield", label: "Preventive plans going forward", intent: "preventive" },
      ],
      showDraftCTA: true,
      scope: baseScope,
    };
  }

  if (intent === "compare") {
    return comparisonResponse(baseScope, inv, mode);
  }

  if (intent === "chain-summary") {
    return chainSummaryResponse(baseScope, mode);
  }

  if (typeof intent === "object" && intent.kind === "act") {
    const opt = inv.options.find((o) => o.id === intent.optionId);
    if (!opt) {
      return {
        text: "I couldn't find that option — try one of these.",
        options: [],
        scope: baseScope,
      };
    }
    const text =
      opt.id === "brief-manager" || opt.id === "joint-brief"
        ? `Drafting the note for ${inv.brief.to} — you can edit before sending.`
        : `Locking that in. ${opt.projectedImpact}. RoamIQ will track and report back.`;
    return {
      text,
      reveal: { kind: "act-confirmation", option: opt },
      options: [
        { icon: "shield", label: "Preventive plans going forward", intent: "preventive" },
      ],
      showDraftCTA: true,
      scope: baseScope,
    };
  }

  if (typeof intent === "object" && intent.kind === "correction") {
    const correction = CORRECTIONS[invId]?.find((c) => c.key === intent.key);
    if (!correction) {
      return {
        text: "Got it — what would you like to look at instead?",
        options: summaryOptions(mode),
        scope: baseScope,
      };
    }
    return {
      text: correction.ack,
      bullets: correction.preventiveBullets,
      options: correctionOptions(mode),
      showDraftCTA: mode === "day15",
      scope: baseScope,
    };
  }

  if (typeof intent === "object" && intent.kind === "narrow") {
    // Caller should also commit the scope change. We surface scopeShift so the UI can react.
    const newScope: Scope = { kind: "outlets", outletIds: [intent.outletId] };
    // Pick the most relevant investigation for that outlet
    const investigationForOutlet = investigationForOutletId(intent.outletId) ?? inv;
    return {
      ...respondTo(investigationForOutlet, "summary", mode, newScope),
      scopeShift: newScope,
    };
  }

  if (typeof intent === "object" && intent.kind === "set-scope") {
    const newScope = intent.scope;
    const shape = scopeShape(newScope);
    if (shape === "chain") {
      return { ...chainSummaryResponse(newScope, mode), scopeShift: newScope };
    }
    if (shape === "compare" || shape === "group") {
      return { ...comparisonResponse(newScope, inv, mode), scopeShift: newScope };
    }
    // single outlet — resolve regardless of scope.kind (e.g. status=critical → 1 outlet)
    const onlyOutlet = outletsForScope(newScope)[0];
    if (onlyOutlet) {
      const investigationForOutlet =
        investigationForOutletId(onlyOutlet.id) ?? inv;
      return {
        ...respondTo(investigationForOutlet, "summary", mode, newScope),
        scopeShift: newScope,
      };
    }
    return { ...respondTo(inv, "summary", mode, newScope), scopeShift: newScope };
  }

  return {
    text: "Not sure how to answer that yet — try one of these:",
    options: summaryOptions(mode),
    scope: baseScope,
  };
}

// Pick the most likely investigation for an outlet (so "dig into Pune Kothrud" lands on refunds).
export function investigationForOutletId(outletId: string): Investigation | null {
  if (outletId === "ahmedabad-satellite") return INVESTIGATIONS.ahmedabad;
  if (outletId === "vadodara-alkapuri" || outletId === "pune-kothrud")
    return INVESTIGATIONS.refunds;
  if (outletId === "ahmedabad-bodakdev" || outletId === "surat-vesu")
    return INVESTIGATIONS.paneer;
  return null;
}

// ─── Comparison + chain summary response builders ────────

function comparisonResponse(
  scope: Scope,
  investigation: Investigation,
  mode: ChatMode
): AIResponse {
  const rows = snapshotForScope(scope);
  const outliers = rows.filter((r) => r.status !== "healthy");
  const label = scopeLabel(scope);

  let text: string;
  if (rows.length === 0) {
    text = `No outlets match that scope.`;
  } else if (outliers.length === 0) {
    text = `Across ${label}, all ${rows.length} outlets are healthy this weekend.`;
  } else if (outliers.length === 1) {
    const o = outliers[0];
    text = `Across ${label}, ${o.name} is the one that needs you${
      o.weekendDelta < 0 ? ` — down ${Math.abs(o.weekendDelta)}% this weekend` : ""
    }. The other ${rows.length - 1} held steady.`;
  } else {
    const worst = outliers.reduce((a, b) =>
      a.weekendDelta < b.weekendDelta ? a : b
    );
    text = `Across ${label}, ${outliers.length} outlets need attention. ${worst.name} is the worst — ${
      worst.weekendDelta < 0
        ? `${Math.abs(worst.weekendDelta)}% down`
        : `${worst.weekendDelta}% off pattern`
    }.`;
  }

  // Day-1 caveat for unfamiliar comparisons
  const caveat =
    mode === "day1"
      ? "I'm comparing this week's numbers without a long baseline yet. Use this as a snapshot, not a trend."
      : undefined;

  const options: ConversationOption[] = [];

  // Suggest digging into top outlier
  if (outliers.length > 0) {
    const top = outliers[0];
    options.push({
      icon: "scope-narrow",
      label: `Dig into ${top.name}`,
      intent: { kind: "narrow", outletId: top.id },
    });
  }

  // Widen / narrow
  if (scope.kind !== "all") {
    options.push({
      icon: "scope-widen",
      label: "Widen to all 12 outlets",
      intent: { kind: "set-scope", scope: { kind: "all" } },
    });
  }

  // Allow joint brief if multiple watch/critical outlets
  if (outliers.length >= 2 && mode === "day15") {
    options.push({
      icon: "mail",
      label: `Draft a joint note for ${outliers.length} managers`,
      intent: { kind: "act", optionId: "joint-brief" },
    });
  }

  return {
    text,
    reveal: { kind: "comparison", rows, metric: "weekend" },
    caveat,
    sourcesLine: "POS · Swiggy across " + rows.length + " outlets",
    options,
    scope,
    // intentionally do not set scopeShift — caller commits the scope on send
    showDraftCTA: false,
  };
}

function chainSummaryResponse(scope: Scope, mode: ChatMode): AIResponse {
  const rollup = rollupForScope(scope);
  const label = scopeLabel(scope);

  const targetPct = Math.round(rollup.targetHitPct);
  const vsLast = rollup.vsLastWeekPct;
  const direction = vsLast >= 0 ? "ahead of" : "behind";
  const text =
    rollup.outletsCount === 0
      ? `No outlets match that scope.`
      : `Across ${label}: ${formatRupees(rollup.totalToday)} today, ${targetPct}% of target, and you're ${Math.abs(
          vsLast
        ).toFixed(1)}% ${direction} last ${dayLabel()}.`;

  const bullets: string[] = [];
  if (rollup.critical > 0)
    bullets.push(`${rollup.critical} critical · needs you today`);
  if (rollup.watch > 0) bullets.push(`${rollup.watch} on watch this week`);
  if (rollup.healthy > 0) bullets.push(`${rollup.healthy} healthy and on pattern`);

  const options: ConversationOption[] = [];
  if (rollup.critical > 0) {
    options.push({
      icon: "scope-narrow",
      label: `Show me the ${rollup.critical === 1 ? "1 critical outlet" : `${rollup.critical} critical outlets`}`,
      intent: { kind: "set-scope", scope: { kind: "status", status: "critical" } },
    });
  }
  if (rollup.watch > 0) {
    options.push({
      icon: "scope-narrow",
      label: `Show me the ${rollup.watch === 1 ? "1 watch outlet" : `${rollup.watch} watch outlets`}`,
      intent: { kind: "set-scope", scope: { kind: "status", status: "watch" } },
    });
  }
  options.push({
    icon: "scope-compare",
    label: "Compare Gujarat vs Maharashtra",
    intent: { kind: "set-scope", scope: { kind: "state", state: "Gujarat" } },
  });

  // Silence unused-mode warning (kept for future variation)
  void mode;

  return {
    text,
    bullets,
    reveal: { kind: "chain-rollup", rollup },
    sourcesLine: `POS across ${rollup.outletsCount} outlets`,
    options,
    scope,
    showDraftCTA: false,
  };
}

function dayLabel(): string {
  // Demo data is keyed to Monday — keep the headline aligned with the briefing.
  return "Monday";
}

function formatRupees(amount: number): string {
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(0)}K`;
  return `₹${amount}`;
}

export { INVESTIGATIONS };
export type { ScopeShape };
