"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  TrendingUp,
  TrendingDown,
  Search,
  AlertTriangle,
  Star,
  ArrowUpRight,
  MapPin,
} from "lucide-react";
import { OUTLETS, type Outlet, type OutletStatus } from "@/app/_data/outlets";

type StatusFilter = "all" | OutletStatus;
type RegionFilter = "all" | "Gujarat" | "Maharashtra";

export default function OutletsPage() {
  const router = useRouter();
  const [status, setStatus] = useState<StatusFilter>("all");
  const [region, setRegion] = useState<RegionFilter>("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    return OUTLETS.filter((o) => {
      if (status !== "all" && o.status !== status) return false;
      if (region !== "all" && o.state !== region) return false;
      if (query.trim().length > 0) {
        const q = query.trim().toLowerCase();
        return (
          o.name.toLowerCase().includes(q) ||
          o.manager.toLowerCase().includes(q) ||
          o.city.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [status, region, query]);

  const counts = useMemo(() => {
    return {
      all: OUTLETS.length,
      critical: OUTLETS.filter((o) => o.status === "critical").length,
      watch: OUTLETS.filter((o) => o.status === "watch").length,
      healthy: OUTLETS.filter((o) => o.status === "healthy").length,
    };
  }, []);

  const askChat = (q: string) => {
    router.push(`/chat?q=${encodeURIComponent(q)}`);
  };

  return (
    <div className="mx-auto w-full max-w-[1180px] px-8 py-10">
      <div className="flex items-end justify-between gap-6 flex-wrap">
        <div>
          <h1 className="text-[28px] font-semibold tracking-[-0.02em] text-ink">
            Outlets
          </h1>
          <p className="mt-1.5 text-[13px] text-ink-muted">
            12 outlets · Gujarat &amp; Maharashtra · live from POS, Swiggy,
            Zomato, Roster
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            askChat("Compare my Gujarat outlets vs Maharashtra this week")
          }
          className="group flex items-center gap-1.5 rounded-xl border border-line bg-surface px-3.5 py-2 text-[12.5px] font-medium text-ink transition-all hover:border-accent/30 hover:bg-accent-softer hover:text-accent-ink"
        >
          <Sparkles className="h-3.5 w-3.5 text-accent" strokeWidth={2.5} />
          <span>Compare regions in chat</span>
        </button>
      </div>

      <div className="mt-5 flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-1 rounded-xl border border-line bg-surface p-1">
          <FilterChip
            label={`All · ${counts.all}`}
            active={status === "all"}
            onClick={() => setStatus("all")}
          />
          <FilterChip
            label={`Critical · ${counts.critical}`}
            active={status === "critical"}
            tone="negative"
            onClick={() => setStatus("critical")}
          />
          <FilterChip
            label={`Watch · ${counts.watch}`}
            active={status === "watch"}
            tone="warning"
            onClick={() => setStatus("watch")}
          />
          <FilterChip
            label={`Healthy · ${counts.healthy}`}
            active={status === "healthy"}
            tone="positive"
            onClick={() => setStatus("healthy")}
          />
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-line bg-surface p-1">
          <FilterChip
            label="All regions"
            active={region === "all"}
            onClick={() => setRegion("all")}
          />
          <FilterChip
            label="Gujarat"
            active={region === "Gujarat"}
            onClick={() => setRegion("Gujarat")}
          />
          <FilterChip
            label="Maharashtra"
            active={region === "Maharashtra"}
            onClick={() => setRegion("Maharashtra")}
          />
        </div>

        <div className="ml-auto flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2 min-w-[220px]">
          <Search className="h-3.5 w-3.5 text-ink-subtle" strokeWidth={2.25} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search outlets or managers"
            className="flex-1 bg-transparent text-[12.5px] text-ink placeholder:text-ink-subtle focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-3">
        {filtered.map((o) => (
          <OutletCard key={o.id} outlet={o} onAsk={askChat} />
        ))}
        {filtered.length === 0 && (
          <div className="col-span-3 rounded-xl border border-dashed border-line bg-surface px-6 py-10 text-center">
            <div className="text-[13.5px] text-ink-muted">
              No outlets match this filter.
            </div>
            <button
              type="button"
              onClick={() => {
                setStatus("all");
                setRegion("all");
                setQuery("");
              }}
              className="mt-2 text-[12px] font-medium text-accent transition-colors hover:text-accent-hover"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>

      <div className="h-16" />
    </div>
  );
}

function FilterChip({
  label,
  active,
  tone,
  onClick,
}: {
  label: string;
  active: boolean;
  tone?: "negative" | "warning" | "positive";
  onClick: () => void;
}) {
  const toneClasses = tone
    ? tone === "negative"
      ? "data-[active=true]:bg-negative-soft data-[active=true]:text-negative"
      : tone === "warning"
      ? "data-[active=true]:bg-warning-soft data-[active=true]:text-warning"
      : "data-[active=true]:bg-positive-soft data-[active=true]:text-positive"
    : "data-[active=true]:bg-accent-soft data-[active=true]:text-accent-ink";

  return (
    <button
      type="button"
      onClick={onClick}
      data-active={active}
      className={`rounded-lg px-2.5 py-1.5 text-[12px] font-medium text-ink-muted transition-all hover:text-ink ${toneClasses}`}
    >
      {label}
    </button>
  );
}

function OutletCard({
  outlet,
  onAsk,
}: {
  outlet: Outlet;
  onAsk: (q: string) => void;
}) {
  const tokens =
    outlet.status === "critical"
      ? {
          border: "border-negative/40",
          stripe: "bg-negative",
          dot: "bg-negative",
          tag: "bg-negative-soft text-negative",
          label: "Critical",
        }
      : outlet.status === "watch"
      ? {
          border: "border-warning/40",
          stripe: "bg-warning",
          dot: "bg-warning",
          tag: "bg-warning-soft text-warning",
          label: "Watch",
        }
      : {
          border: "border-line",
          stripe: "bg-positive/60",
          dot: "bg-positive",
          tag: "bg-positive-soft text-positive",
          label: "Healthy",
        };

  const lastWeekDelta =
    ((outlet.todaySales - outlet.sameDayLastWeekSales) /
      outlet.sameDayLastWeekSales) *
    100;
  const yestDelta =
    ((outlet.todaySales - outlet.yesterdaySales) / outlet.yesterdaySales) * 100;

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border ${tokens.border} bg-surface p-5 transition-all hover:shadow-[0_2px_16px_rgba(20,22,28,0.05)]`}
    >
      <span className={`absolute left-0 top-0 h-full w-[3px] ${tokens.stripe}`} />

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1 rounded-md ${tokens.tag} px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider`}
            >
              <span className={`inline-block h-1 w-1 rounded-full ${tokens.dot}`} />
              {tokens.label}
            </span>
          </div>
          <div className="mt-1 text-[15px] font-semibold text-ink leading-tight truncate">
            {outlet.name}
          </div>
          <div className="mt-0.5 flex items-center gap-1 text-[11.5px] text-ink-muted">
            <MapPin className="h-3 w-3" strokeWidth={2.25} />
            <span>
              {outlet.city}, {outlet.state}
            </span>
          </div>
        </div>

        <div className="flex flex-col items-end shrink-0">
          <div className="tabular text-[18px] font-semibold text-ink leading-none">
            {formatRupees(outlet.todaySales)}
          </div>
          <div className="mt-1 text-[10.5px] text-ink-subtle">today</div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        <Stat
          label="vs last wk"
          value={`${lastWeekDelta >= 0 ? "+" : ""}${lastWeekDelta.toFixed(0)}%`}
          positive={lastWeekDelta >= 0}
        />
        <Stat
          label="vs yest."
          value={`${yestDelta >= 0 ? "+" : ""}${yestDelta.toFixed(0)}%`}
          positive={yestDelta >= 0}
        />
        <Stat label="rating" value={outlet.rating.toFixed(1)} positive={outlet.rating >= 4.3} starred />
      </div>

      {outlet.flag && (
        <div className={`mt-3 flex items-start gap-1.5 rounded-lg ${
          outlet.status === "critical" ? "bg-negative-tint" : "bg-warning-soft/40"
        } px-2.5 py-2`}>
          <AlertTriangle
            className={`mt-0.5 h-3 w-3 shrink-0 ${
              outlet.status === "critical" ? "text-negative" : "text-warning"
            }`}
            strokeWidth={2.5}
          />
          <div className="text-[11.5px] text-ink leading-snug">{outlet.flag}</div>
        </div>
      )}

      <div className="mt-3 flex items-center justify-between border-t border-line/70 pt-3">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent-soft text-[10px] font-semibold text-accent-ink">
            {outlet.managerInitials}
          </span>
          <span className="text-[11.5px] text-ink-muted truncate">
            {outlet.manager}
          </span>
        </div>
        <button
          type="button"
          onClick={() => onAsk(`Deep dive on ${outlet.name}`)}
          className="group flex items-center gap-1 text-[11.5px] font-medium text-accent transition-colors hover:text-accent-hover"
        >
          <span>Deep dive</span>
          <ArrowUpRight
            className="h-3 w-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            strokeWidth={2.5}
          />
        </button>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  positive,
  starred,
}: {
  label: string;
  value: string;
  positive: boolean;
  starred?: boolean;
}) {
  return (
    <div className="rounded-lg border border-line bg-surface-muted/30 px-2 py-1.5">
      <div className="text-[9.5px] font-semibold uppercase tracking-wider text-ink-subtle">
        {label}
      </div>
      <div className="mt-0.5 flex items-center gap-1">
        {starred ? (
          <>
            <Star
              className={`h-3 w-3 ${positive ? "text-positive" : "text-warning"}`}
              strokeWidth={2.5}
            />
            <span
              className={`tabular text-[13px] font-semibold ${
                positive ? "text-ink" : "text-warning"
              }`}
            >
              {value}
            </span>
          </>
        ) : (
          <>
            <span
              className={`tabular text-[13px] font-semibold ${
                positive ? "text-positive" : "text-warning"
              }`}
            >
              {value}
            </span>
            {positive ? (
              <TrendingUp className="h-3 w-3 text-positive" strokeWidth={2.5} />
            ) : (
              <TrendingDown className="h-3 w-3 text-warning" strokeWidth={2.5} />
            )}
          </>
        )}
      </div>
    </div>
  );
}

function formatRupees(amount: number): string {
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(0)}K`;
  return `₹${amount}`;
}
