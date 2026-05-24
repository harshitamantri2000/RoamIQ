export type ActionStatus = "draft" | "scheduled" | "sent" | "resolved";

export type ActionKind = "manager-brief" | "follow-up" | "promo-push" | "supplier-order";

export type ActionItem = {
  id: string;
  kind: ActionKind;
  status: ActionStatus;
  title: string;
  detail: string;
  targetOutletId?: string;
  recipient?: string;
  channel?: string;
  createdAt: string; // human label, e.g., "Today · 8:42 am"
  due?: string; // for scheduled
  investigationId?: string;
};

export const ACTIONS: ActionItem[] = [
  // Drafts
  {
    id: "draft-priya",
    kind: "manager-brief",
    status: "draft",
    title: "Brief Priya — Ahmedabad Satellite weekend",
    detail: "Draft ready · 18% weekend drop · evidence attached",
    targetOutletId: "ahmedabad-satellite",
    recipient: "Priya Shah",
    channel: "Email + WhatsApp",
    createdAt: "Today · 8:42 am",
    investigationId: "ahmedabad",
  },
  {
    id: "draft-mehul-sneha",
    kind: "manager-brief",
    status: "draft",
    title: "Joint brief — Mehul + Sneha (refund spike)",
    detail: "Vadodara + Pune Kothrud · 11 refund tickets · cold food",
    recipient: "Mehul Desai + Sneha Iyer",
    channel: "Email + WhatsApp",
    createdAt: "Today · 8:44 am",
    investigationId: "refunds",
  },
  {
    id: "draft-promo-paneer",
    kind: "promo-push",
    status: "draft",
    title: "Push paneer promo to 4 outlets",
    detail: "Mumbai Andheri, Bandra, Pune Baner, Nashik · Swiggy creative ready",
    createdAt: "Today · 8:45 am",
    investigationId: "paneer",
  },

  // Scheduled
  {
    id: "sched-sla",
    kind: "follow-up",
    status: "scheduled",
    title: "Check Ahmedabad SLA",
    detail: "If Saturday SLA stays above 35 min · resurface in Tuesday briefing",
    targetOutletId: "ahmedabad-satellite",
    createdAt: "Scheduled · last Friday",
    due: "Tomorrow · 9:00 am",
    investigationId: "ahmedabad",
  },
  {
    id: "sched-refund-alert",
    kind: "follow-up",
    status: "scheduled",
    title: "Refund-rate alert at 5%",
    detail: "Vadodara + Pune Kothrud · alert if either crosses 5%",
    createdAt: "Scheduled · today",
    due: "Continuous",
    investigationId: "refunds",
  },
  {
    id: "sched-paneer-stock",
    kind: "follow-up",
    status: "scheduled",
    title: "Track paneer stock daily",
    detail: "Inventory alert at 2 days remaining · all outlets",
    createdAt: "Scheduled · today",
    due: "Continuous",
    investigationId: "paneer",
  },

  // Sent
  {
    id: "sent-karan",
    kind: "manager-brief",
    status: "sent",
    title: "HR flag — Karan attendance",
    detail: "Sent Friday · 2nd no-show this month",
    targetOutletId: "ahmedabad-satellite",
    recipient: "HR (Vikram)",
    channel: "Email",
    createdAt: "Friday · 4:18 pm",
  },
  {
    id: "sent-supplier",
    kind: "supplier-order",
    status: "sent",
    title: "Paneer pre-order — next Tuesday",
    detail: "120 kg locked · supplier confirmed",
    channel: "WhatsApp",
    createdAt: "Saturday · 11:02 am",
  },

  // Resolved
  {
    id: "resolved-mumbai-stock",
    kind: "supplier-order",
    status: "resolved",
    title: "Mumbai Andheri cheese stockout",
    detail: "Resolved Thursday · supplier delivered overnight",
    targetOutletId: "mumbai-andheri",
    createdAt: "Resolved · last Thu",
  },
];

export function actionsByStatus(status: ActionStatus) {
  return ACTIONS.filter((a) => a.status === status);
}
