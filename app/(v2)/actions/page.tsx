"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Send,
  CalendarClock,
  CircleCheck,
  Inbox,
  ArrowUpRight,
  Mail,
  Phone,
  Truck,
  Megaphone,
  Clock,
  FileText,
} from "lucide-react";
import {
  ACTIONS,
  type ActionItem,
  type ActionStatus,
  type ActionKind,
} from "@/app/_data/actions";
import { getOutlet } from "@/app/_data/outlets";

const TABS: { key: ActionStatus; label: string }[] = [
  { key: "draft", label: "Drafts" },
  { key: "scheduled", label: "Scheduled" },
  { key: "sent", label: "Sent" },
  { key: "resolved", label: "Resolved" },
];

export default function ActionsPage() {
  const router = useRouter();
  const [tab, setTab] = useState<ActionStatus>("draft");

  const counts = useMemo(() => {
    const c: Record<ActionStatus, number> = {
      draft: 0,
      scheduled: 0,
      sent: 0,
      resolved: 0,
    };
    ACTIONS.forEach((a) => {
      c[a.status] += 1;
    });
    return c;
  }, []);

  const items = useMemo(
    () => ACTIONS.filter((a) => a.status === tab),
    [tab]
  );

  const openDraft = (a: ActionItem) => {
    if (a.investigationId === "ahmedabad") {
      router.push("/chat?q=Why did Ahmedabad Satellite drop 18% this weekend?");
    } else if (a.investigationId === "refunds") {
      router.push(
        "/chat?q=Why are refund complaints rising at Vadodara and Pune Kothrud?"
      );
    } else if (a.investigationId === "paneer") {
      router.push("/chat?q=Why is the paneer wrap selling so well this week?");
    } else {
      router.push("/chat");
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1080px] px-8 py-10">
      <div className="flex items-end justify-between gap-6 flex-wrap">
        <div>
          <h1 className="text-[28px] font-semibold tracking-[-0.02em] text-ink">
            Actions
          </h1>
          <p className="mt-1.5 text-[13px] text-ink-muted">
            Drafts you can send, follow-ups RoamIQ is watching, and what
            you&rsquo;ve already done.
          </p>
        </div>
        <div className="flex items-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-1.5">
          <Inbox className="h-3.5 w-3.5 text-accent" strokeWidth={2.25} />
          <span className="text-[12px] font-medium text-ink-muted">
            <span className="font-semibold text-ink">{counts.draft}</span>{" "}
            need&nbsp;your&nbsp;review
          </span>
        </div>
      </div>

      <nav className="mt-6 flex items-center gap-1 border-b border-line">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`relative px-4 py-3 text-[13px] font-medium transition-colors ${
              tab === t.key
                ? "text-ink"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            <span>{t.label}</span>
            <span
              className={`ml-1.5 inline-flex items-center justify-center rounded-md px-1.5 text-[10px] font-semibold tabular ${
                tab === t.key
                  ? "bg-accent-soft text-accent-ink"
                  : "bg-surface-muted text-ink-subtle"
              }`}
            >
              {counts[t.key]}
            </span>
            {tab === t.key && (
              <span className="absolute bottom-[-1px] left-0 right-0 h-0.5 bg-accent" />
            )}
          </button>
        ))}
      </nav>

      <div className="mt-5 space-y-2.5">
        {items.length === 0 && (
          <div className="rounded-xl border border-dashed border-line bg-surface px-6 py-12 text-center">
            <div className="text-[13.5px] text-ink-muted">
              Nothing here right now.
            </div>
            <div className="mt-1 text-[12px] text-ink-subtle">
              RoamIQ will add to this list as new things show up in your briefing.
            </div>
          </div>
        )}
        {items.map((a) => (
          <ActionRow key={a.id} item={a} onOpen={() => openDraft(a)} />
        ))}
      </div>

      <div className="h-16" />
    </div>
  );
}

const kindMeta: Record<
  ActionKind,
  { Icon: typeof Mail; iconBg: string; iconText: string }
> = {
  "manager-brief": {
    Icon: Mail,
    iconBg: "bg-accent-soft",
    iconText: "text-accent-ink",
  },
  "follow-up": {
    Icon: Clock,
    iconBg: "bg-accent-softer",
    iconText: "text-accent",
  },
  "promo-push": {
    Icon: Megaphone,
    iconBg: "bg-positive-soft",
    iconText: "text-positive",
  },
  "supplier-order": {
    Icon: Truck,
    iconBg: "bg-warning-soft",
    iconText: "text-warning",
  },
};

const statusMeta: Record<
  ActionStatus,
  { Icon: typeof Send; text: string; tint: string }
> = {
  draft: {
    Icon: FileText,
    text: "text-accent-ink",
    tint: "bg-accent-softer",
  },
  scheduled: {
    Icon: CalendarClock,
    text: "text-accent-ink",
    tint: "bg-accent-softer",
  },
  sent: { Icon: Send, text: "text-positive", tint: "bg-positive-soft/60" },
  resolved: {
    Icon: CircleCheck,
    text: "text-positive",
    tint: "bg-positive-soft/60",
  },
};

function ActionRow({
  item,
  onOpen,
}: {
  item: ActionItem;
  onOpen: () => void;
}) {
  const k = kindMeta[item.kind];
  const s = statusMeta[item.status];
  const outlet = item.targetOutletId ? getOutlet(item.targetOutletId) : null;

  return (
    <div className="group flex items-start gap-4 rounded-xl border border-line bg-surface px-4 py-3.5 transition-all hover:border-accent/30">
      <span
        className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${k.iconBg} ${k.iconText}`}
      >
        <k.Icon className="h-4 w-4" strokeWidth={2.25} />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="text-[13.5px] font-semibold text-ink">
            {item.title}
          </div>
          {outlet && (
            <span className="rounded-md bg-surface-muted px-1.5 py-0.5 text-[10px] font-medium text-ink-muted">
              {outlet.city}, {outlet.state}
            </span>
          )}
        </div>
        <div className="mt-0.5 text-[12px] text-ink-muted leading-snug">
          {item.detail}
        </div>

        <div className="mt-2 flex items-center gap-3 flex-wrap text-[11px] text-ink-subtle">
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" strokeWidth={2.25} />
            <span>{item.createdAt}</span>
          </span>
          {item.due && (
            <span className="flex items-center gap-1">
              <CalendarClock className="h-3 w-3" strokeWidth={2.25} />
              <span>Due {item.due}</span>
            </span>
          )}
          {item.recipient && (
            <span className="flex items-center gap-1">
              <Mail className="h-3 w-3" strokeWidth={2.25} />
              <span>{item.recipient}</span>
            </span>
          )}
          {item.channel && (
            <span className="flex items-center gap-1">
              <Phone className="h-3 w-3" strokeWidth={2.25} />
              <span>{item.channel}</span>
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-col items-end gap-2 shrink-0">
        <span
          className={`inline-flex items-center gap-1 rounded-md ${s.tint} ${s.text} px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider`}
        >
          <s.Icon className="h-2.5 w-2.5" strokeWidth={2.5} />
          {item.status === "draft"
            ? "Draft"
            : item.status === "scheduled"
            ? "Scheduled"
            : item.status === "sent"
            ? "Sent"
            : "Resolved"}
        </span>

        {item.status === "draft" && (
          <button
            type="button"
            onClick={onOpen}
            className="group/btn flex items-center gap-1 rounded-lg ai-gradient px-2.5 py-1 text-[11.5px] font-semibold text-white shadow-[0_2px_8px_rgba(96,165,250,0.25)] transition-all hover:scale-[1.02]"
          >
            <span>Open draft</span>
            <ArrowUpRight
              className="h-3 w-3 transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
              strokeWidth={2.5}
            />
          </button>
        )}
        {item.status === "scheduled" && (
          <button
            type="button"
            onClick={onOpen}
            className="group/btn flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1 text-[11.5px] font-medium text-ink transition-all hover:border-accent/30"
          >
            <span>View context</span>
            <ArrowUpRight
              className="h-3 w-3 text-ink-subtle transition-colors group-hover/btn:text-accent"
              strokeWidth={2.5}
            />
          </button>
        )}
      </div>
    </div>
  );
}
