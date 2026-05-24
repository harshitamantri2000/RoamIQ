import { OUTLETS, type Outlet, type OutletStatus } from "./outlets";

// ─── Scope type ──────────────────────────────────────────
// A scope is "what subset of outlets are we talking about right now".
// It's a first-class concept threaded through every chat turn.

export type Scope =
  | { kind: "all" }
  | { kind: "status"; status: OutletStatus }
  | { kind: "state"; state: "Gujarat" | "Maharashtra" }
  | { kind: "city"; city: string }
  | { kind: "outlets"; outletIds: string[] }; // 1+ specific outlets (single outlet or ad-hoc set)

export const ALL_SCOPE: Scope = { kind: "all" };

// ─── Resolve scope → outlets ─────────────────────────────

export function outletsForScope(scope: Scope): Outlet[] {
  switch (scope.kind) {
    case "all":
      return OUTLETS;
    case "status":
      return OUTLETS.filter((o) => o.status === scope.status);
    case "state":
      return OUTLETS.filter((o) => o.state === scope.state);
    case "city":
      return OUTLETS.filter((o) => o.city === scope.city);
    case "outlets":
      return OUTLETS.filter((o) => scope.outletIds.includes(o.id));
  }
}

export function scopeCount(scope: Scope): number {
  return outletsForScope(scope).length;
}

// Categorical shape — drives which response variant the AI uses.
// "single" → deep investigation. "compare" → side-by-side. "group" → ranked. "chain" → roll-up.
export type ScopeShape = "single" | "compare" | "group" | "chain";

export function scopeShape(scope: Scope): ScopeShape {
  const n = scopeCount(scope);
  if (n <= 1) return "single";
  if (n <= 5) return "compare";
  if (n <= 10) return "group";
  return "chain";
}

// ─── Scope labels ────────────────────────────────────────

export function scopeLabel(scope: Scope): string {
  const outlets = outletsForScope(scope);
  switch (scope.kind) {
    case "all":
      return `All ${OUTLETS.length} outlets`;
    case "status":
      return `${labelForStatus(scope.status)} (${outlets.length})`;
    case "state":
      return `${scope.state} (${outlets.length})`;
    case "city":
      return `${scope.city} (${outlets.length})`;
    case "outlets":
      if (outlets.length === 1) return outlets[0].name;
      if (outlets.length === 2) return `${outlets[0].name} + ${outlets[1].name}`;
      return `${outlets.length} outlets`;
  }
}

export function scopeShortLabel(scope: Scope): string {
  const outlets = outletsForScope(scope);
  switch (scope.kind) {
    case "all":
      return "All outlets";
    case "status":
      return labelForStatus(scope.status);
    case "state":
      return scope.state;
    case "city":
      return scope.city;
    case "outlets":
      return outlets.length === 1 ? outlets[0].name : `${outlets.length} outlets`;
  }
}

// "X of your 12 outlets" — the relationship the user wants to see.
// For all-chain, just "All 12 outlets · your chain" since there's no "of" to express.
export function scopeProportion(scope: Scope): string {
  const total = OUTLETS.length;
  const count = outletsForScope(scope).length;
  if (scope.kind === "all") return `All ${total} outlets · your chain`;
  if (count === 0) return `0 of your ${total} outlets`;
  return `${count} of your ${total} outlets`;
}

function labelForStatus(status: OutletStatus): string {
  switch (status) {
    case "critical":
      return "Critical only";
    case "watch":
      return "Watch only";
    case "healthy":
      return "Healthy only";
  }
}

// ─── Scope equality ──────────────────────────────────────

export function sameScope(a: Scope, b: Scope): boolean {
  if (a.kind !== b.kind) return false;
  if (a.kind === "all" && b.kind === "all") return true;
  if (a.kind === "status" && b.kind === "status") return a.status === b.status;
  if (a.kind === "state" && b.kind === "state") return a.state === b.state;
  if (a.kind === "city" && b.kind === "city") return a.city === b.city;
  if (a.kind === "outlets" && b.kind === "outlets") {
    if (a.outletIds.length !== b.outletIds.length) return false;
    const setA = new Set(a.outletIds);
    return b.outletIds.every((id) => setA.has(id));
  }
  return false;
}

// ─── Presets shown in the picker ─────────────────────────

export type ScopePreset = { id: string; label: string; scope: Scope; group?: string };

export function getPresets(): ScopePreset[] {
  const cities = Array.from(new Set(OUTLETS.map((o) => o.city)));
  return [
    { id: "all", label: `All ${OUTLETS.length} outlets`, scope: { kind: "all" } },
    {
      id: "critical",
      label: "Critical only",
      scope: { kind: "status", status: "critical" },
      group: "By status",
    },
    {
      id: "watch",
      label: "Watch only",
      scope: { kind: "status", status: "watch" },
      group: "By status",
    },
    {
      id: "healthy",
      label: "Healthy only",
      scope: { kind: "status", status: "healthy" },
      group: "By status",
    },
    {
      id: "gujarat",
      label: "Gujarat",
      scope: { kind: "state", state: "Gujarat" },
      group: "By state",
    },
    {
      id: "maharashtra",
      label: "Maharashtra",
      scope: { kind: "state", state: "Maharashtra" },
      group: "By state",
    },
    ...cities.map((city) => ({
      id: `city-${city.toLowerCase()}`,
      label: city,
      scope: { kind: "city" as const, city },
      group: "By city",
    })),
  ];
}

// ─── Detect scope from a freeform query ──────────────────
// Lightweight heuristic — covers the common asks. Falls back to null when ambiguous,
// in which case the caller keeps the existing scope.

export function detectScope(query: string): Scope | null {
  const q = query.toLowerCase();

  // Single outlet — direct name match wins.
  for (const o of OUTLETS) {
    const fullName = o.name.toLowerCase();
    const cityHint = `${o.city.toLowerCase()} ${o.name.toLowerCase().split(" ").slice(1).join(" ")}`;
    if (q.includes(fullName)) return { kind: "outlets", outletIds: [o.id] };
    if (cityHint.length > 0 && q.includes(cityHint)) {
      return { kind: "outlets", outletIds: [o.id] };
    }
  }

  // Ad-hoc pair — "vadodara and pune" / "vadodara vs pune"
  // Pick outlets whose city is mentioned. If 2+ cities show up, treat as ad-hoc set.
  const cities = Array.from(new Set(OUTLETS.map((o) => o.city)));
  const hitCities = cities.filter((c) => q.includes(c.toLowerCase()));
  if (hitCities.length >= 2) {
    const ids = OUTLETS.filter((o) => hitCities.includes(o.city)).map((o) => o.id);
    return { kind: "outlets", outletIds: ids };
  }
  if (hitCities.length === 1) {
    // Single city mentioned — narrow to that city's outlets
    return { kind: "city", city: hitCities[0] };
  }

  // State — "Gujarat vs Maharashtra" widens to all 12.
  const hasGuj = /\bgujarat\b/.test(q);
  const hasMah = /\bmaharashtra\b/.test(q);
  if (hasGuj && hasMah) return { kind: "all" };
  if (hasGuj) return { kind: "state", state: "Gujarat" };
  if (hasMah) return { kind: "state", state: "Maharashtra" };

  // Status
  if (/\bcritical\b|needs.{0,10}attention|urgent/.test(q))
    return { kind: "status", status: "critical" };
  if (/\bwatch(\b|list)|worth.{0,10}watching/.test(q))
    return { kind: "status", status: "watch" };
  if (/\bhealthy\b|doing.{0,10}well/.test(q))
    return { kind: "status", status: "healthy" };

  // All chain
  if (/all\s+(\d+\s+)?outlets|across.{0,10}chain|every.{0,10}outlet|chain.?wide|whole.{0,10}chain/.test(q))
    return { kind: "all" };

  return null;
}

// ─── Comparison snapshot for a scope ─────────────────────
// Used by the AI to render a side-by-side or ranked view.

export type OutletSnapshot = {
  id: string;
  name: string;
  city: string;
  state: string;
  manager: string;
  status: OutletStatus;
  weekendDelta: number; // %
  todaySales: number;
  targetSales: number;
  targetHit: number; // %
  rating: number;
  flag?: string;
};

export function snapshotForScope(scope: Scope): OutletSnapshot[] {
  return outletsForScope(scope)
    .map((o) => ({
      id: o.id,
      name: o.name,
      city: o.city,
      state: o.state,
      manager: o.manager,
      status: o.status,
      weekendDelta: o.weekendDelta,
      todaySales: o.todaySales,
      targetSales: o.targetSales,
      targetHit: Math.round((o.todaySales / o.targetSales) * 100),
      rating: o.rating,
      flag: o.flag,
    }))
    .sort((a, b) => {
      // Critical first, then watch, then sort by weekendDelta ascending (worst first)
      const order = { critical: 0, watch: 1, healthy: 2 };
      const so = order[a.status] - order[b.status];
      if (so !== 0) return so;
      return a.weekendDelta - b.weekendDelta;
    });
}

// ─── Roll-up summary for big scopes ──────────────────────

export type ScopeRollup = {
  outletsCount: number;
  totalToday: number;
  totalTarget: number;
  totalLastWeek: number;
  targetHitPct: number;
  vsLastWeekPct: number;
  critical: number;
  watch: number;
  healthy: number;
  topMover: { name: string; delta: number } | null;
  worstMover: { name: string; delta: number } | null;
};

export function rollupForScope(scope: Scope): ScopeRollup {
  const outlets = outletsForScope(scope);
  const totalToday = outlets.reduce((s, o) => s + o.todaySales, 0);
  const totalTarget = outlets.reduce((s, o) => s + o.targetSales, 0);
  const totalLastWeek = outlets.reduce((s, o) => s + o.sameDayLastWeekSales, 0);
  const targetHitPct = totalTarget > 0 ? (totalToday / totalTarget) * 100 : 0;
  const vsLastWeekPct =
    totalLastWeek > 0 ? ((totalToday - totalLastWeek) / totalLastWeek) * 100 : 0;
  const critical = outlets.filter((o) => o.status === "critical").length;
  const watch = outlets.filter((o) => o.status === "watch").length;
  const healthy = outlets.filter((o) => o.status === "healthy").length;

  const movers = outlets
    .map((o) => ({
      name: o.name,
      delta:
        ((o.todaySales - o.sameDayLastWeekSales) / o.sameDayLastWeekSales) * 100,
    }))
    .sort((a, b) => b.delta - a.delta);

  return {
    outletsCount: outlets.length,
    totalToday,
    totalTarget,
    totalLastWeek,
    targetHitPct,
    vsLastWeekPct,
    critical,
    watch,
    healthy,
    topMover: movers[0] ?? null,
    worstMover: movers.length > 0 ? movers[movers.length - 1] : null,
  };
}
