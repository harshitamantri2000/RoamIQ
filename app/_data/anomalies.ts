export type Severity = "critical" | "watch" | "good";

export type Anomaly = {
  id: string;
  severity: Severity;
  kicker: string;
  title: string;
  detail: string;
  metric: string;
  reasons: string[];
  outletIds: string[];
  query: string;
};

export const ANOMALIES: Anomaly[] = [
  {
    id: "ahmedabad-weekend",
    severity: "critical",
    kicker: "Critical",
    title: "Ahmedabad Satellite",
    detail: "Worst weekend in 6 weeks, sales fell 18%",
    metric: "−18%",
    reasons: ["Staff shortage", "Delivery delays", "Refund spike"],
    outletIds: ["ahmedabad-satellite"],
    query: "Why did Ahmedabad Satellite drop 18% this weekend?",
  },
  {
    id: "refunds-rising",
    severity: "watch",
    kicker: "Watch this",
    title: "Refund complaints rising",
    detail: "Vadodara and Pune Kothrud, last 7 days",
    metric: "+0.4%",
    reasons: ["Late deliveries", "Wrong items"],
    outletIds: ["vadodara-alkapuri", "pune-kothrud"],
    query: "Why are refund complaints rising at Vadodara and Pune Kothrud?",
  },
  {
    id: "paneer-surge",
    severity: "good",
    kicker: "Good news",
    title: "Paneer wrap is selling",
    detail: "Up across 8 outlets this week",
    metric: "+22%",
    reasons: ["Featured on app", "Repeat customers"],
    outletIds: [
      "ahmedabad-bodakdev",
      "surat-vesu",
      "surat-adajan",
      "pune-baner",
    ],
    query: "Why is the paneer wrap selling so well this week?",
  },
];

export const TOP_ITEM = {
  name: "Paneer wrap",
  metric: "+22% w/w",
  detail: "Strongest at Ahmedabad Bodakdev and Surat Vesu",
};
