"use client";

import {
  ArrowDownRight,
  ArrowUpRight,
  TrendingUp,
  TrendingDown,
  Target,
  AlertCircle,
  Eye,
  CircleCheck,
  ArrowRight,
} from "lucide-react";
import type { OutletSnapshot, ScopeRollup } from "@/app/_data/scope";

// ─── Comparison table ────────────────────────────────────
// Used when scope shape is "compare" (2–5) or "group" (6–10).
// Each row has a sparkbar of weekend Δ, status dot, % target hit, and a "dig in" chevron.

export function ComparisonTable({
  rows,
  onDrill,
}: {
  rows: OutletSnapshot[];
  onDrill: (outletId: string) => void;
}) {
  if (rows.length === 0) {
    return (
      <div className="rounded-xl border border-line bg-surface px-4 py-6 text-center text-[12.5px] text-ink-muted">
        No outlets in this scope.
      </div>
    );
  }

  // Symmetric scale around zero — the worst absolute Δ defines the bar extent.
  const maxAbs = Math.max(
    8, // min scale so small Δs don't fill the bar
    ...rows.map((r) => Math.abs(r.weekendDelta))
  );

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-surface">
      <div className="grid grid-cols-[1.5fr_1.6fr_0.9fr_0.5fr] items-center gap-3 border-b border-line bg-surface-muted/40 px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
        <div>Outlet</div>
        <div>Weekend Δ vs prior</div>
        <div className="text-right">Today vs target</div>
        <div />
      </div>
      <div>
        {rows.map((r, i) => (
          <button
            type="button"
            key={r.id}
            onClick={() => onDrill(r.id)}
            className={`group grid w-full grid-cols-[1.5fr_1.6fr_0.9fr_0.5fr] items-center gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-accent-softer/40 ${
              i > 0 ? "border-t border-line/60" : ""
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <StatusDot status={r.status} />
              <div className="min-w-0">
                <div className="truncate text-[13px] font-semibold text-ink leading-tight">
                  {r.name}
                </div>
                <div className="truncate text-[11px] text-ink-muted leading-tight">
                  {r.manager}
                </div>
              </div>
            </div>

            <DeltaBar value={r.weekendDelta} maxAbs={maxAbs} status={r.status} />

            <TargetHit pct={r.targetHit} />

            <div className="flex items-center justify-end">
              <ArrowRight
                className="h-3.5 w-3.5 text-ink-subtle/60 transition-all group-hover:translate-x-0.5 group-hover:text-accent"
                strokeWidth={2.25}
              />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function StatusDot({ status }: { status: "critical" | "watch" | "healthy" }) {
  const cls =
    status === "critical"
      ? "bg-negative"
      : status === "watch"
      ? "bg-warning"
      : "bg-positive";
  return (
    <span className={`inline-block h-2 w-2 shrink-0 rounded-full ${cls}`} />
  );
}

function DeltaBar({
  value,
  maxAbs,
  status,
}: {
  value: number;
  maxAbs: number;
  status: "critical" | "watch" | "healthy";
}) {
  const pct = Math.min(Math.abs(value) / maxAbs, 1) * 50; // % of half-width
  const positive = value >= 0;
  const fillCls = positive
    ? "bg-positive/70"
    : status === "critical"
    ? "bg-negative/80"
    : "bg-warning/80";

  return (
    <div className="flex items-center gap-2">
      <div className="relative h-4 flex-1 rounded-md bg-surface-muted/70">
        <div className="absolute inset-y-0 left-1/2 w-px bg-line" />
        <div
          className={`absolute top-0.5 bottom-0.5 ${fillCls} rounded-sm transition-all`}
          style={
            positive
              ? { left: "50%", width: `${pct}%` }
              : { right: "50%", width: `${pct}%` }
          }
        />
      </div>
      <div className="w-12 shrink-0 text-right">
        <span
          className={`tabular text-[12px] font-semibold ${
            positive
              ? "text-positive"
              : status === "critical"
              ? "text-negative"
              : "text-warning"
          }`}
        >
          {positive ? "+" : ""}
          {value}%
        </span>
      </div>
    </div>
  );
}

function TargetHit({ pct }: { pct: number }) {
  const tone =
    pct >= 100 ? "text-positive" : pct >= 90 ? "text-ink" : "text-warning";
  const Icon = pct >= 100 ? TrendingUp : pct >= 90 ? Target : TrendingDown;
  return (
    <div className="flex items-center justify-end gap-1">
      <Icon className={`h-3 w-3 ${tone}`} strokeWidth={2.25} />
      <span className={`tabular text-[12px] font-semibold ${tone}`}>{pct}%</span>
    </div>
  );
}

// ─── Chain rollup ────────────────────────────────────────

export function ChainRollupView({ rollup }: { rollup: ScopeRollup }) {
  const target = Math.round(rollup.targetHitPct);
  const vsLast = rollup.vsLastWeekPct;
  const positive = vsLast >= 0;
  return (
    <div className="rounded-xl border border-line bg-surface p-4">
      <div className="grid grid-cols-3 gap-4">
        <Stat label="Today" value={formatRupees(rollup.totalToday)} secondary={`of ${formatRupees(rollup.totalTarget)}`} />
        <Stat
          label="of target"
          value={`${target}%`}
          tone={target >= 100 ? "positive" : target >= 90 ? "neutral" : "warning"}
        />
        <Stat
          label="vs last Mon"
          value={`${positive ? "+" : ""}${vsLast.toFixed(1)}%`}
          tone={positive ? "positive" : "warning"}
        />
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        <HealthBucket
          tone="critical"
          count={rollup.critical}
          label={rollup.critical === 1 ? "critical" : "critical"}
        />
        <HealthBucket
          tone="watch"
          count={rollup.watch}
          label={rollup.watch === 1 ? "on watch" : "on watch"}
        />
        <HealthBucket
          tone="healthy"
          count={rollup.healthy}
          label={rollup.healthy === 1 ? "healthy" : "healthy"}
        />
      </div>

      {(rollup.topMover || rollup.worstMover) && (
        <div className="mt-4 grid grid-cols-2 gap-2">
          {rollup.topMover && (
            <MoverCard
              tone="positive"
              label="Top mover"
              name={rollup.topMover.name}
              delta={rollup.topMover.delta}
            />
          )}
          {rollup.worstMover && (
            <MoverCard
              tone="negative"
              label="Worst mover"
              name={rollup.worstMover.name}
              delta={rollup.worstMover.delta}
            />
          )}
        </div>
      )}
    </div>
  );
}

function Stat({
  label,
  value,
  secondary,
  tone,
}: {
  label: string;
  value: string;
  secondary?: string;
  tone?: "positive" | "warning" | "neutral";
}) {
  const valueCls =
    tone === "positive"
      ? "text-positive"
      : tone === "warning"
      ? "text-warning"
      : "text-ink";
  return (
    <div>
      <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
        {label}
      </div>
      <div className="mt-1 flex items-baseline gap-1.5">
        <span className={`tabular text-[20px] font-semibold leading-none ${valueCls}`}>
          {value}
        </span>
      </div>
      {secondary && (
        <div className="mt-0.5 text-[11px] tabular text-ink-muted leading-tight">
          {secondary}
        </div>
      )}
    </div>
  );
}

function HealthBucket({
  tone,
  count,
  label,
}: {
  tone: "critical" | "watch" | "healthy";
  count: number;
  label: string;
}) {
  const tokens =
    tone === "critical"
      ? { bg: "bg-negative-tint/60", text: "text-negative", Icon: AlertCircle }
      : tone === "watch"
      ? { bg: "bg-warning-soft/70", text: "text-warning", Icon: Eye }
      : { bg: "bg-positive-soft/60", text: "text-positive", Icon: CircleCheck };
  const dim = count === 0;
  return (
    <div
      className={`rounded-lg px-2.5 py-2 ${tokens.bg} ${dim ? "opacity-50" : ""}`}
    >
      <div className="flex items-center gap-1.5">
        <tokens.Icon className={`h-3 w-3 ${tokens.text}`} strokeWidth={2.5} />
        <span className={`tabular text-[15px] font-semibold ${tokens.text}`}>
          {count}
        </span>
      </div>
      <div className="mt-0.5 text-[10.5px] font-medium text-ink-muted leading-tight">
        {label}
      </div>
    </div>
  );
}

function MoverCard({
  tone,
  label,
  name,
  delta,
}: {
  tone: "positive" | "negative";
  label: string;
  name: string;
  delta: number;
}) {
  const positive = tone === "positive";
  const Icon = positive ? ArrowUpRight : ArrowDownRight;
  const text = positive ? "text-positive" : "text-negative";
  return (
    <div className="rounded-lg border border-line/70 bg-surface px-2.5 py-2">
      <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
        {label}
      </div>
      <div className="mt-1 truncate text-[12.5px] font-semibold text-ink leading-tight">
        {name}
      </div>
      <div className={`mt-0.5 flex items-center gap-0.5 ${text}`}>
        <Icon className="h-3 w-3" strokeWidth={2.5} />
        <span className="tabular text-[11.5px] font-semibold">
          {positive ? "+" : ""}
          {delta.toFixed(1)}% vs last week
        </span>
      </div>
    </div>
  );
}

function formatRupees(amount: number): string {
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(0)}K`;
  return `₹${amount}`;
}
