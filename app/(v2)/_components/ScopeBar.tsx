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
  Search,
} from "lucide-react";
import {
  getPresets,
  outletsForScope,
  sameScope,
  scopeLabel,
  scopeProportion,
  type Scope,
} from "@/app/_data/scope";
import { OUTLETS } from "@/app/_data/outlets";

// ─── ScopeBar ────────────────────────────────────────────
// Persistent chip above the conversation. Tells the user "what we're talking
// about" and opens a compact anchored dropdown when Change is clicked.

export function ScopeBar({
  scope,
  onChange,
}: {
  scope: Scope;
  onChange: (next: Scope) => void;
}) {
  const [pickerOpen, setPickerOpen] = useState(false);

  return (
    <div className="shrink-0 relative border-b border-line/60 bg-surface">
      <div className="mx-auto w-full max-w-[760px] px-6 py-2">
        <button
          type="button"
          onClick={() => setPickerOpen((s) => !s)}
          aria-expanded={pickerOpen}
          className="group flex w-full items-center gap-2 text-left"
          aria-label="Change scope"
          title="This is what the next answer will be about — change anytime"
        >
          <ScopeIcon scope={scope} className="h-3.5 w-3.5 shrink-0 text-ink-subtle" />
          <span className="min-w-0 flex-1 truncate text-[13px]">
            <span className="font-medium text-ink">{scopeLabel(scope)}</span>
            <span className="text-ink-subtle"> · {scopeProportion(scope)}</span>
          </span>
          <span className="flex shrink-0 items-center gap-0.5 text-[11px] font-medium text-accent transition-colors group-hover:text-accent-hover">
            <span>Change</span>
            <ChevronDown
              className={`h-3 w-3 transition-transform ${pickerOpen ? "rotate-180" : ""}`}
              strokeWidth={2.5}
            />
          </span>
        </button>
      </div>

      {pickerOpen && (
        <ScopeDropdown
          scope={scope}
          onClose={() => setPickerOpen(false)}
          onApply={(s) => {
            onChange(s);
            setPickerOpen(false);
          }}
        />
      )}
    </div>
  );
}

// ─── ScopeDropdown — compact anchored picker ─────────────

function ScopeDropdown({
  scope,
  onClose,
  onApply,
}: {
  scope: Scope;
  onClose: () => void;
  onApply: (s: Scope) => void;
}) {
  const presets = useMemo(() => getPresets(), []);
  const ref = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");

  // Escape to close
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Click outside to close
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const id = window.setTimeout(() => {
      document.addEventListener("mousedown", onDown);
    }, 0);
    return () => {
      window.clearTimeout(id);
      document.removeEventListener("mousedown", onDown);
    };
  }, [onClose]);

  const q = query.trim().toLowerCase();
  const matches = (text: string) => text.toLowerCase().includes(q);

  const grouped = useMemo(() => {
    const map = new Map<string, typeof presets>();
    for (const p of presets) {
      const key = p.group ?? "Quick";
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(p);
    }
    if (!q) return Array.from(map.entries());
    // Filter presets by label or group name
    return Array.from(map.entries())
      .map(([group, items]) => [
        group,
        items.filter((p) => matches(p.label) || matches(group)),
      ] as const)
      .filter(([, items]) => items.length > 0);
  }, [presets, q]);

  const filteredOutlets = useMemo(() => {
    if (!q) return OUTLETS;
    return OUTLETS.filter(
      (o) =>
        matches(o.name) ||
        matches(o.city) ||
        matches(o.state) ||
        matches(o.manager),
    );
  }, [q]);

  const presetCount = grouped.reduce((sum, [, items]) => sum + items.length, 0);
  const showEmpty = q && presetCount === 0 && filteredOutlets.length === 0;

  return (
    <div
      ref={ref}
      className="absolute right-6 top-full z-40 mt-1 flex w-[340px] max-h-[420px] flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-[0_12px_32px_rgba(15,23,42,0.12)] shimmer-in"
    >
      <div className="shrink-0 flex items-center gap-2 border-b border-line/70 px-3 py-2">
        <Search className="h-3.5 w-3.5 text-ink-subtle" strokeWidth={2.25} />
        <input
          autoFocus
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search outlets, regions, managers…"
          className="w-full bg-transparent text-[13px] text-ink placeholder:text-ink-subtle focus:outline-none"
        />
      </div>

      <div className="flex-1 overflow-y-auto p-1.5">
        {/* Groups (presets) */}
        {grouped.map(([group, items], gi) => (
          <div key={group} className={gi > 0 ? "mt-1.5" : ""}>
            <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
              {group === "Quick" ? "Whole chain" : group}
            </div>
            {items.map((p) => {
              const active = sameScope(p.scope, scope);
              const count = outletsForScope(p.scope).length;
              return (
                <ScopeOption
                  key={p.id}
                  scope={p.scope}
                  label={p.label}
                  detail={`${count} ${count === 1 ? "outlet" : "outlets"}`}
                  active={active}
                  onClick={() => onApply(p.scope)}
                />
              );
            })}
          </div>
        ))}

        {/* Individual outlets */}
        {filteredOutlets.length > 0 && (
          <div
            className={`${
              presetCount > 0 ? "mt-1.5 border-t border-line/70 pt-1.5" : ""
            }`}
          >
            <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
              Outlets
            </div>
            {filteredOutlets.map((o) => {
              const outletScope: Scope = {
                kind: "outlets",
                outletIds: [o.id],
              };
              const active = sameScope(outletScope, scope);
              return (
                <ScopeOption
                  key={o.id}
                  scope={outletScope}
                  label={o.name}
                  detail={o.state}
                  active={active}
                  onClick={() => onApply(outletScope)}
                />
              );
            })}
          </div>
        )}

        {showEmpty && (
          <div className="px-3 py-6 text-center text-[12px] text-ink-subtle">
            No matches for &ldquo;{query}&rdquo;
          </div>
        )}
      </div>
    </div>
  );
}

function ScopeOption({
  scope,
  label,
  detail,
  active,
  onClick,
}: {
  scope: Scope;
  label: string;
  detail: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left transition-colors ${
        active ? "bg-accent-softer" : "hover:bg-surface-muted"
      }`}
    >
      <ScopeIcon
        scope={scope}
        className={`h-3 w-3 shrink-0 ${active ? "text-accent" : "text-ink-subtle"}`}
      />
      <span
        className={`flex-1 truncate text-[12.5px] ${
          active ? "font-semibold text-accent-ink" : "text-ink"
        }`}
      >
        {label}
      </span>
      <span className="text-[10.5px] text-ink-subtle">{detail}</span>
      {active && <Check className="h-3 w-3 text-accent" strokeWidth={2.75} />}
    </button>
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
