"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronDown,
  Globe2,
  MapPin,
  Building2,
  AlertCircle,
  Eye,
  Sparkles,
  Check,
  X,
  ArrowLeft,
  Users,
} from "lucide-react";
import {
  ALL_SCOPE,
  getPresets,
  outletsForScope,
  sameScope,
  scopeLabel,
  scopeProportion,
  scopeShape,
  type Scope,
} from "@/app/_data/scope";
import { OUTLETS } from "@/app/_data/outlets";

// ─── ScopeBar ────────────────────────────────────────────
// Persistent chip above the conversation. Tells the user "what we're talking about"
// and is the entry point to change scope.

export function ScopeBar({
  scope,
  onChange,
}: {
  scope: Scope;
  onChange: (next: Scope) => void;
}) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const shape = scopeShape(scope);
  const outlets = outletsForScope(scope);

  const shapeBadge = SHAPE_BADGE[shape];

  return (
    <>
      <div className="shrink-0 border-b border-line bg-canvas/60 backdrop-blur">
        <div className="mx-auto w-full max-w-[760px] px-6 py-2.5">
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="group flex w-full items-center gap-2.5 rounded-xl border border-line bg-surface px-3.5 py-2 text-left transition-all hover:border-accent/30 hover:bg-accent-softer/40"
            aria-label="Change scope"
            title="This is what the next answer will be about — change anytime"
          >
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-accent-soft text-accent-ink">
              <ScopeIcon scope={scope} className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
                  This answer is about
                </span>
              </div>
              <div className="mt-0.5 flex items-center gap-2 min-w-0">
                <span className="truncate text-[13.5px] font-semibold text-ink">
                  {scopeLabel(scope)}
                </span>
                <span
                  className={`shrink-0 rounded-full px-1.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.1em] ${shapeBadge.bg} ${shapeBadge.text}`}
                >
                  {shapeBadge.label}
                </span>
              </div>
              <div className="mt-0.5 text-[11px] text-ink-muted leading-tight">
                {scopeProportion(scope)}
              </div>
            </div>
            {outlets.length > 1 && outlets.length <= 4 && (
              <div className="hidden min-w-0 shrink items-center gap-1 lg:flex">
                {outlets.slice(0, 4).map((o) => (
                  <span
                    key={o.id}
                    className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[9.5px] font-semibold ${dotForStatus(o.status)}`}
                    title={o.name}
                  >
                    {o.managerInitials}
                  </span>
                ))}
              </div>
            )}
            <span className="flex items-center gap-1 text-[11.5px] font-medium text-ink-muted transition-colors group-hover:text-accent">
              <span>Change</span>
              <ChevronDown
                className="h-3 w-3 transition-transform group-hover:translate-y-0.5"
                strokeWidth={2.5}
              />
            </span>
          </button>
        </div>
      </div>

      {pickerOpen && (
        <ScopePicker
          scope={scope}
          onClose={() => setPickerOpen(false)}
          onApply={(s) => {
            onChange(s);
            setPickerOpen(false);
          }}
        />
      )}
    </>
  );
}

// ─── ScopePicker ─────────────────────────────────────────

function ScopePicker({
  scope,
  onClose,
  onApply,
}: {
  scope: Scope;
  onClose: () => void;
  onApply: (s: Scope) => void;
}) {
  const [mode, setMode] = useState<"preset" | "custom">("preset");
  const [selectedIds, setSelectedIds] = useState<string[]>(() => {
    return outletsForScope(scope).map((o) => o.id);
  });
  const presets = useMemo(() => getPresets(), []);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    // Lock body scroll while open
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const grouped = useMemo(() => {
    const map = new Map<string, typeof presets>();
    for (const p of presets) {
      const key = p.group ?? "Quick";
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(p);
    }
    return Array.from(map.entries());
  }, [presets]);

  const toggleId = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const applyCustom = () => {
    if (selectedIds.length === 0) return;
    if (selectedIds.length === OUTLETS.length) {
      onApply(ALL_SCOPE);
      return;
    }
    onApply({ kind: "outlets", outletIds: selectedIds });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-end bg-ink/30 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        ref={ref}
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-[440px] flex-col border-l border-line bg-canvas shadow-2xl shimmer-in"
      >
        <div className="shrink-0 flex items-center justify-between border-b border-line px-5 py-3.5">
          <div className="flex items-center gap-2">
            {mode === "custom" && (
              <button
                type="button"
                onClick={() => setMode("preset")}
                className="grid h-7 w-7 place-items-center rounded-lg text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
                aria-label="Back"
              >
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2.25} />
              </button>
            )}
            <div>
              <div className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
                Scope
              </div>
              <h2 className="text-[15px] font-semibold tracking-tight text-ink">
                {mode === "preset" ? "Change what we're looking at" : "Pick specific outlets"}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-lg text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
            aria-label="Close"
          >
            <X className="h-4 w-4" strokeWidth={2.25} />
          </button>
        </div>

        {mode === "preset" ? (
          <div className="flex-1 overflow-y-auto px-5 py-4">
            <p className="text-[12.5px] leading-snug text-ink-muted">
              Picking a scope changes how RoamIQ answers — a single outlet gets a deep
              investigation, a region gets a comparison, the chain gets a roll-up.
            </p>

            <div className="mt-5 space-y-5">
              {grouped.map(([group, items]) => (
                <div key={group}>
                  <div className="mb-2 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
                    {group === "Quick" ? "Whole chain" : group}
                  </div>
                  <div className="space-y-1.5">
                    {items.map((p) => {
                      const active = sameScope(p.scope, scope);
                      const count = outletsForScope(p.scope).length;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => onApply(p.scope)}
                          className={`group flex w-full items-center gap-2.5 rounded-lg border px-3 py-2 text-left transition-all ${
                            active
                              ? "border-accent bg-accent-softer text-accent-ink"
                              : "border-line bg-surface hover:border-accent/30 hover:bg-accent-softer/40"
                          }`}
                        >
                          <span
                            className={`grid h-7 w-7 shrink-0 place-items-center rounded-md ${
                              active
                                ? "bg-accent text-white"
                                : "bg-surface-muted text-ink-muted"
                            }`}
                          >
                            <ScopeIcon scope={p.scope} className="h-3.5 w-3.5" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="text-[13px] font-semibold leading-tight text-ink">
                              {p.label}
                            </div>
                            <div className="text-[11px] leading-tight text-ink-muted">
                              {count} {count === 1 ? "outlet" : "outlets"}
                              {responseShapeHint(count)}
                            </div>
                          </div>
                          {active && (
                            <Check className="h-4 w-4 shrink-0 text-accent" strokeWidth={2.5} />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              <div>
                <div className="mb-2 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
                  Custom
                </div>
                <button
                  type="button"
                  onClick={() => setMode("custom")}
                  className="group flex w-full items-center gap-2.5 rounded-lg border border-line bg-surface px-3 py-2 text-left transition-all hover:border-accent/30 hover:bg-accent-softer/40"
                >
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-surface-muted text-ink-muted">
                    <Users className="h-3.5 w-3.5" strokeWidth={2.25} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-semibold leading-tight text-ink">
                      Pick specific outlets
                    </div>
                    <div className="text-[11px] leading-tight text-ink-muted">
                      Hand-select 1–12 outlets
                    </div>
                  </div>
                  <ChevronDown
                    className="h-4 w-4 -rotate-90 text-ink-subtle"
                    strokeWidth={2.25}
                  />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-[12.5px] text-ink-muted">
                  {selectedIds.length} of {OUTLETS.length} selected
                </p>
                <div className="flex items-center gap-2 text-[11.5px]">
                  <button
                    type="button"
                    onClick={() => setSelectedIds(OUTLETS.map((o) => o.id))}
                    className="text-accent transition-colors hover:text-accent-hover"
                  >
                    Select all
                  </button>
                  <span className="text-ink-subtle">·</span>
                  <button
                    type="button"
                    onClick={() => setSelectedIds([])}
                    className="text-accent transition-colors hover:text-accent-hover"
                  >
                    Clear
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                {OUTLETS.map((o) => {
                  const checked = selectedIds.includes(o.id);
                  return (
                    <label
                      key={o.id}
                      className={`group flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 transition-all ${
                        checked
                          ? "border-accent/40 bg-accent-softer/50"
                          : "border-line bg-surface hover:border-accent/30"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleId(o.id)}
                        className="h-3.5 w-3.5 accent-accent"
                      />
                      <span
                        className={`inline-block h-1.5 w-1.5 shrink-0 rounded-full ${dotBg(o.status)}`}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[13px] font-semibold text-ink leading-tight">
                          {o.name}
                        </div>
                        <div className="truncate text-[11px] text-ink-muted leading-tight">
                          {o.manager} · {o.city}, {o.state}
                        </div>
                      </div>
                      {o.flag && (
                        <span className="hidden shrink-0 rounded-full bg-warning-soft px-2 py-0.5 text-[9.5px] font-medium text-warning sm:inline">
                          {o.flag}
                        </span>
                      )}
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="shrink-0 border-t border-line bg-surface px-5 py-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[11.5px] text-ink-muted">
                  {selectedIds.length === 0
                    ? "Pick at least one"
                    : `${selectedIds.length} selected`}
                </span>
                <button
                  type="button"
                  onClick={applyCustom}
                  disabled={selectedIds.length === 0}
                  className="flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-2 text-[13px] font-semibold text-white shadow-[0_2px_8px_rgba(59,130,246,0.25)] transition-all hover:bg-accent-hover disabled:opacity-40 disabled:shadow-none"
                >
                  Apply scope
                  <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Helpers ─────────────────────────────────────────────

function ScopeIcon({
  scope,
  className,
}: {
  scope: Scope;
  className?: string;
}) {
  const cls = className ?? "h-3.5 w-3.5";
  switch (scope.kind) {
    case "all":
      return <Globe2 className={cls} strokeWidth={2.25} />;
    case "status":
      if (scope.status === "critical")
        return <AlertCircle className={cls} strokeWidth={2.25} />;
      if (scope.status === "watch")
        return <Eye className={cls} strokeWidth={2.25} />;
      return <Sparkles className={cls} strokeWidth={2.25} />;
    case "state":
      return <MapPin className={cls} strokeWidth={2.25} />;
    case "city":
      return <MapPin className={cls} strokeWidth={2.25} />;
    case "outlets":
      return <Building2 className={cls} strokeWidth={2.25} />;
  }
}

const SHAPE_BADGE: Record<
  ReturnType<typeof scopeShape>,
  { label: string; bg: string; text: string }
> = {
  single: { label: "Deep dive", bg: "bg-accent-softer", text: "text-accent-ink" },
  compare: { label: "Side-by-side", bg: "bg-warning-soft", text: "text-warning" },
  group: { label: "Ranked", bg: "bg-warning-soft", text: "text-warning" },
  chain: { label: "Roll-up", bg: "bg-positive-soft", text: "text-positive" },
};

function responseShapeHint(count: number): string {
  if (count === 1) return " · Deep dive";
  if (count <= 5) return " · Side-by-side";
  if (count <= 10) return " · Ranked";
  return " · Roll-up";
}

function dotForStatus(status: "critical" | "watch" | "healthy"): string {
  if (status === "critical") return "bg-negative/15 text-negative";
  if (status === "watch") return "bg-warning-soft text-warning";
  return "bg-positive-soft text-positive";
}

function dotBg(status: "critical" | "watch" | "healthy"): string {
  if (status === "critical") return "bg-negative";
  if (status === "watch") return "bg-warning";
  return "bg-positive";
}
