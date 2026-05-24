import { INVESTIGATIONS, matchInvestigation, type Investigation } from "@/app/_data/investigations";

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
  | { kind: "act"; optionId: string }
  | { kind: "correction"; key: string };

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
  | "trend";

export type ConversationOption = {
  label: string;
  icon: OptionIcon;
  intent: Intent;
};

export type RevealedSection =
  | { kind: "decision-options"; options: Investigation["options"] }
  | { kind: "act-confirmation"; option: Investigation["options"][number] };

export type AIResponse = {
  text: string;              // Short headline (1 sentence)
  bullets?: string[];        // Scannable supporting facts
  recurringFlag?: string;
  caveat?: string;
  sourcesLine?: string;      // "POS · Swiggy · Roster" style
  reveal?: RevealedSection;
  options: ConversationOption[];
  showDraftCTA?: boolean;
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

// Short headlines — bullets come from investigation.impactChain / .businessImpact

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
      "Right now I'm reading directly from your POS and Swiggy logs (1,247 orders), 17 weekend reviews, and the Roster file. I've only seen 2 days of your data so I can't yet baseline what 'normal' looks like for you.",
  },
  refunds: {
    day15:
      "Pulling from Swiggy refund tickets, customer reviews, and partial roster data (Pune Kothrud only). Medium confidence — Vadodara roster sync is incomplete.",
    day1:
      "183 orders analyzed this week — Swiggy refund tickets and reviews are clean, but Roster is only synced for Pune Kothrud. I can read the spike but can't fully explain it yet.",
  },
  paneer: {
    day15:
      "2,894 orders analyzed. POS, Swiggy (feature confirmed via app monitor), and Menu data all aligned. High confidence on the lift and its cause.",
    day1:
      "Your POS shows 2,894 paneer wrap orders this week. I confirmed the Swiggy feature went live Monday via the app monitor. Confidence is mid — I haven't tracked your menu long enough to know how unusual a 22% lift is.",
  },
};

const RECURRING_PROSE: Prose = {
  ahmedabad: {
    day15:
      "Third time Karan has no-showed on a Saturday this quarter. The pattern is the bigger issue, not just this one weekend.",
    day1:
      "I don't have enough history yet to call this recurring. 2 days of data isn't a pattern.",
  },
  refunds: {
    day15:
      "Yes — Swiggy delivery time at both outlets has been climbing for 6 weeks straight (31 → 42 min). Not a one-off.",
    day1:
      "Only 1 week of data so I can't yet confirm a trend. Worth watching over the next 2 weeks.",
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
      "I can start watching for staffing gaps and SLA spikes once I have a few weeks of baseline data.",
  },
  refunds: {
    day15:
      "I'll set refund-rate alerts at 5%, track peak-hour SLA daily for both outlets, and run a weekly review-themes report.",
    day1:
      "Once I have 3–4 weeks of refund data, I can set sensible thresholds and start alerting. For now I'll just track.",
  },
  paneer: {
    day15:
      "I'll watch paneer inventory at all outlets, track repeat-order rate weekly for your full menu, and flag if competitors launch a similar item.",
    day1:
      "I can start tracking inventory and repeat rates once I've seen a full menu cycle.",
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

function actionOptions(investigation: Investigation): ConversationOption[] {
  // Show the 3 decision options + preventive
  return [
    ...investigation.options.slice(0, 3).map((opt) => ({
      icon: "check" as OptionIcon,
      label: opt.title,
      intent: { kind: "act" as const, optionId: opt.id },
    })),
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

// ─── Response generator ──────────────────────────────────

export function initialResponse(
  query: string,
  mode: ChatMode
): { investigation: Investigation; response: AIResponse } {
  const investigation = matchInvestigation(query);
  const response = respondTo(investigation, "summary", mode);
  return { investigation, response };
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
  mode: ChatMode
): { investigation: Investigation; response: AIResponse } {
  // First, if there's an active investigation, see if this is a correction to it
  if (activeInv) {
    const key = matchCorrection(text, activeInv.id);
    if (key) {
      return {
        investigation: activeInv,
        response: respondTo(
          activeInv,
          { kind: "correction", key },
          mode
        ),
      };
    }
  }
  // Otherwise, treat as a new investigation query
  const inv = matchInvestigation(text);
  return { investigation: inv, response: respondTo(inv, "summary", mode) };
}

export function respondTo(
  investigation: Investigation,
  intent: Intent,
  mode: ChatMode
): AIResponse {
  const inv = investigation;
  const invId = inv.id;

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
      options: summaryOptions(mode),
    };
  }

  if (intent === "why") {
    const bullets = inv.impactChain.slice(0, -1).map((n) => {
      const base = `${n.step} — ${n.metric.toLowerCase()}`;
      return n.pattern && mode === "day15" ? `${base} · ${n.pattern}` : base;
    });
    return {
      text: WHY_HEADLINE[invId as keyof typeof WHY_HEADLINE][mode],
      bullets,
      sourcesLine: inv.sourcesNote,
      options: whyOptions(mode),
      showDraftCTA: mode === "day15",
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
    };
  }

  if (intent === "sources") {
    return {
      text: SOURCES_PROSE[invId as keyof typeof SOURCES_PROSE][mode],
      sourcesLine: `Sources · ${inv.sourcesNote}`,
      options: sourcesOptions(mode),
    };
  }

  if (intent === "recurring") {
    return {
      text: RECURRING_PROSE[invId as keyof typeof RECURRING_PROSE][mode],
      options: recurringOptions(),
      showDraftCTA: mode === "day15",
    };
  }

  if (intent === "preventive") {
    return {
      text: PREVENTIVE_PROSE[invId as keyof typeof PREVENTIVE_PROSE][mode],
      options: preventiveOptions(mode),
      showDraftCTA: mode === "day15",
    };
  }

  if (intent === "action") {
    const text =
      mode === "day1"
        ? "Three directions based on what your sources show. I haven't seen what's worked for you before, so pick what fits."
        : "Three options, easiest first. The first is what I'd do — it's where the recurring fix has to start.";
    return {
      text,
      reveal: { kind: "decision-options", options: inv.options },
      options: [
        { icon: "shield", label: "Preventive plans going forward", intent: "preventive" },
      ],
      showDraftCTA: true,
    };
  }

  if (typeof intent === "object" && intent.kind === "act") {
    const opt = inv.options.find((o) => o.id === intent.optionId);
    if (!opt) {
      return {
        text: "I couldn't find that option — try one of these.",
        options: actionOptions(inv),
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
    };
  }

  if (typeof intent === "object" && intent.kind === "correction") {
    const correction = CORRECTIONS[invId]?.find((c) => c.key === intent.key);
    if (!correction) {
      return {
        text: "Got it — what would you like to look at instead?",
        options: summaryOptions(mode),
      };
    }
    return {
      text: correction.ack,
      bullets: correction.preventiveBullets,
      options: correctionOptions(mode),
      showDraftCTA: mode === "day15",
    };
  }

  return {
    text: "Not sure how to answer that yet — try one of these:",
    options: summaryOptions(mode),
  };
}

export { INVESTIGATIONS };
