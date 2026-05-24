# RoamIQ — Mock Data Reference

All seed data the prototype runs on, organised by source.
Demo "current day" in the data is **Monday, 21 May**.

---

## Persona

**Harshita Shah** — owner, FrankieExpress (placeholder QSR chain).
- 12 outlets across Gujarat & Maharashtra
- Email: `harshita@frankieexpress.example`
- Not technical · time-poor · uses RoamIQ daily before lunch rush

---

## Outlets (12)

Source: [`app/_data/outlets.ts`](app/_data/outlets.ts)

| # | Outlet | City | State | Manager | Initials | Opened | Status | Today (₹) | Yesterday (₹) | Same day last week (₹) | Target (₹) | Weekend Δ | Rating | Staff | Flag |
|---|---|---|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| 1 | Ahmedabad Satellite | Ahmedabad | Gujarat | Priya Shah | PS | 2022 | **critical** | 28,000 | 33,000 | 34,000 | 48,000 | −18% | 3.9 | 4 | Saturday sales −18% · 56-min SLA |
| 2 | Ahmedabad Bodakdev | Ahmedabad | Gujarat | Amit Patel | AP | 2021 | healthy | 51,000 | 47,000 | 48,000 | 48,000 | +2% | 4.5 | 6 | — |
| 3 | Ahmedabad CG Road | Ahmedabad | Gujarat | Neha Joshi | NJ | 2020 | healthy | 46,000 | 49,000 | 47,000 | 50,000 | −1% | 4.4 | 6 | — |
| 4 | Surat Adajan | Surat | Gujarat | Kiran Mehta | KM | 2022 | healthy | 44,000 | 41,000 | 42,000 | 42,000 | +3% | 4.6 | 5 | — |
| 5 | Surat Vesu | Surat | Gujarat | Rohit Kapadia | RK | 2023 | healthy | 39,000 | 37,000 | 38,000 | 38,000 | +1% | 4.5 | 5 | — |
| 6 | Vadodara Alkapuri | Vadodara | Gujarat | Mehul Desai | MD | 2021 | **watch** | 36,000 | 38,000 | 38,000 | 42,000 | −2% | 4.2 | 5 | Refund rate trending up |
| 7 | Rajkot Race Course | Rajkot | Gujarat | Hetal Vyas | HV | 2022 | healthy | 41,000 | 40,000 | 40,000 | 40,000 | 0% | 4.5 | 5 | — |
| 8 | Pune Kothrud | Pune | Maharashtra | Sneha Iyer | SI | 2022 | **watch** | 38,000 | 40,000 | 40,000 | 44,000 | −3% | 4.1 | 5 | Cold food complaints · 41-min SLA |
| 9 | Pune Baner | Pune | Maharashtra | Arjun Deshmukh | AD | 2023 | healthy | 47,000 | 44,000 | 45,000 | 45,000 | +1% | 4.5 | 5 | — |
| 10 | Mumbai Andheri | Mumbai | Maharashtra | Karan Singh | KS | 2020 | healthy | 58,000 | 53,000 | 54,000 | 55,000 | +2% | 4.6 | 7 | — |
| 11 | Mumbai Bandra | Mumbai | Maharashtra | Devika Rao | DR | 2021 | healthy | 53,000 | 50,000 | 51,000 | 52,000 | +1% | 4.7 | 6 | — |
| 12 | Nashik College Road | Nashik | Maharashtra | Ravi Pawar | RP | 2023 | healthy | 35,000 | 34,000 | 34,000 | 36,000 | 0% | 4.4 | 4 | — |

**Roll-ups (used on Today dashboard)**
- Total today: **₹5.16L** (sum)
- Total same day last week: **₹5.11L** — chain Δ +1.0%
- Total yesterday: **₹5.06L** — Δ +2.0%
- Status counts: **1 critical · 2 watch · 9 healthy**

---

## Anomalies — Monday's signal map

Source: [`app/_data/anomalies.ts`](app/_data/anomalies.ts)

| Severity | Kicker | Title | Metric | Detail | Reasons | Outlets | Seeded query |
|---|---|---|---:|---|---|---|---|
| **critical** | Critical | Ahmedabad Satellite | −18% | Worst weekend in 6 weeks, sales fell 18% | Staff shortage · Delivery delays · Refund spike | Ahmedabad Satellite | "Why did Ahmedabad Satellite drop 18% this weekend?" |
| **watch** | Watch this | Refund complaints rising | +0.4% | Vadodara and Pune Kothrud, last 7 days | Late deliveries · Wrong items | Vadodara Alkapuri, Pune Kothrud | "Why are refund complaints rising at Vadodara and Pune Kothrud?" |
| **good** | Good news | Paneer wrap is selling | +22% | Up across 8 outlets this week | Featured on app · Repeat customers | Ahmedabad Bodakdev, Surat Vesu, Surat Adajan, Pune Baner | "Why is the paneer wrap selling so well this week?" |

**Top item this week**
- Name: **Paneer wrap**
- Metric: **+22% w/w**
- Detail: *Strongest at Ahmedabad Bodakdev and Surat Vesu*

---

## Investigations

Source: [`app/_data/investigations.ts`](app/_data/investigations.ts)

Three complete investigations live in the data layer. Each has answer, spoken summary, confidence checks, business impact, impact chain (5 nodes), forecast, decision options, preventive actions, related questions, and a manager brief.

### 1. Ahmedabad Satellite — weekend collapse

- **Answer:** Ahmedabad Satellite underperformed during Saturday dinner service (7–9 PM). Two kitchen staff were absent, prep time grew 41%, delivery SLA stretched to 56 minutes, and refunds climbed from 3% to 11%.
- **Spoken summary:** Outlet 1 needs attention. Saturday dinner broke down — two staff absent, kitchen slowed, delivery hit 56 minutes, refunds at 11%. Recommend briefing Priya and locking the weekend roster.
- **Confidence:** High
- **Sources:** POS, Swiggy, Zomato, Reviews, Roster

**Confidence checks**
- POS synced through 8:42 am
- Swiggy + Zomato delivery logs available
- Roster verified for Saturday
- 1,247 orders analyzed

**Business impact**
| Metric | Note |
|---|---|
| ₹1.8L | estimated revenue loss |
| −14% | repeat customer orders |
| 67 | delayed peak-hour orders |
| 17 | negative reviews |

**Impact chain**

| # | Step | Metric | Sources | Impact | Pattern |
|---|---|---|---|---|---|
| 1 | Saturday peak-hour staffing shortage | 2 of 6 staff absent | Roster | high | Recurring · Karan no-show 2nd time this month |
| 2 | Kitchen slowdown at dinner | Prep time +41% | POS | medium | — |
| 3 | Delivery SLA stretched | SLA hit 56 min | Swiggy, Zomato | high | — |
| 4 | Customer experience broke down | Refunds jumped to 11% | Swiggy, Reviews | high | — |
| 5 | Weekend revenue declined | Weekend revenue −18% | POS | — | — |

**Drilldowns (per impact node)**

| Node | Chart title | Bars | Details |
|---|---|---|---|
| 1 | Saturday staff present, last 5 weeks | Wk-4: 6, Wk-3: 6, Wk-2: 5, Wk-1: 6, **Sat: 4** | Karan no notice, 2nd time / Devika called sick 11am / Peak-hour gap 7–9 PM, 33% understaffed |
| 2 | Avg prep time, Saturday by hour (min) | 6pm: 14, 7pm: 19, **8pm: 24**, **9pm: 23**, 10pm: 17 | Bottleneck: Grill station — single operator |
| 3 | Avg delivery time, last 5 Saturdays (min) | Wk-4: 31, Wk-3: 33, Wk-2: 35, Wk-1: 32, **Sat: 56** | Peak delay 7:15–9:00 PM / 23 Swiggy late-dispatch alerts |
| 4 | Refund rate by day this week (%) | Mon 2, Tue 1, Wed 2, Thu 3, Fri 4, **Sat 11**, Sun 5 | Late delivery 9 of 17 / Cold food 6 of 17 / Missing items 4 of 17 |
| 5 | Weekend sales, last 6 weeks (₹K) | Wk-5: 95, Wk-4: 98, Wk-3: 103, Wk-2: 97, Wk-1: 100, **This: 82** | Saturday alone −27% / Sunday recovery −8% |

**Forecast:** If current staffing patterns continue, similar SLA breaches are likely next weekend.

**Decision options (Trigger → Diagnosis → Options → Simulation)**

| Option | Difficulty | Projected impact | Detail |
|---|---|---|---|
| Brief Priya + lock weekend roster | easy | +₹1.2L weekend rebound · in 1 week | Send Priya a manager note with evidence. Lock Saturday roster by Friday. |
| Audit Swiggy dispatch window | medium | SLA back to 35 min · in 2 weeks | Investigate why dispatch jumped to 56 min. Talk to Swiggy partner ops. |
| Add a second grill operator at peak | hard | +₹45K/mo capacity · ongoing | Move one staff to dinner-only grill duty. Costs ₹18K/month. |

**Preventive going forward**
- Enable staffing shortage alerts for weekend rosters
- Monitor SLA at 7–9 PM peak going forward
- Track refund spike alerts on Swiggy + Zomato

**Related questions**
- Did other outlets see drops this weekend?
- How is Karan's attendance pattern this month?
- What's my SLA trend across all outlets?

**Manager brief (auto-drafted)**

> **To:** Priya Shah · Ahmedabad Satellite manager
> **Contact:** priya.shah@chain.example
> **Channels:** Email, WhatsApp
> **Subject:** Saturday weekend — quick look
>
> Hi Priya,
>
> Saturday saw an 18% sales drop, mostly at dinner (7–9 PM). Two kitchen staff did not show (Karan, Devika), prep time grew 41%, delivery hit 56 min on Swiggy, and refunds spiked to 11%.
>
> Two things this week:
> 1. Lock the Saturday-dinner roster by Friday morning.
> 2. Find out why Karan did not show — second time this month.
>
> RoamIQ will check Tuesday whether SLA dropped below 35 min.
>
> Thanks,
> Harshita

**Checkpoint scheduled:** RoamIQ will check Tuesday whether SLA dropped below 35 min
**Attachment summary:** 5 chain steps · 17 reviews · POS, Swiggy, Roster

---

### 2. Refunds rising — Vadodara + Pune Kothrud

- **Answer:** Vadodara and Pune Kothrud are both running 30%+ over baseline delivery times. 6 of 11 refunds this week cite cold food, and the pattern points to peak-hour kitchen lag stacking with longer Swiggy dispatch.
- **Spoken summary:** Two outlets are seeing the same pattern — delivery times stretching, cold-food complaints climbing. Recommend a joint brief and one extra peak-hour staff at each outlet.
- **Confidence:** Medium (some uncertainty)
- **Sources:** Swiggy, Reviews, partial Roster

**Confidence checks**
- Swiggy refund data synced
- Reviews scraped (6 of 11 had complaint text)
- Roster data partial (Pune Kothrud only)
- 183 orders analyzed

**Business impact**
| Metric | Note |
|---|---|
| ₹40K | refund cost this week |
| +0.4% | refund rate ↑ over 7 days |
| 11 | tickets pending reply |
| 23 | delayed orders Mon–Thu |

**Impact chain**

| # | Step | Metric | Sources | Impact | Pattern |
|---|---|---|---|---|---|
| 1 | Understaffed at peak hours | Peak-hour roster gap | Roster | medium | — |
| 2 | Slower kitchen prep | Prep time +5 min | POS | medium | — |
| 3 | Late dispatch on Swiggy | SLA hit 42 min | Swiggy | high | Trend · steady 6-week climb |
| 4 | Cold food on arrival | 6 of 11 refunds: cold food | Reviews | high | — |
| 5 | Refund rate climbed | Refund rate +0.4% | Swiggy | — | — |

**Drilldown (node 3 — delivery time trend)**

| Chart bars (Avg delivery time by week, min) | Details |
|---|---|
| Wk-6: 31, Wk-5: 30, Wk-4: 32, Wk-3: 36, **Wk-2: 39**, **Wk-1: 41**, **Now: 42** | Trend pattern: Steady climb, not a sudden spike / Both outlets: Vadodara at 43, Pune at 41 |

**Forecast:** If unaddressed, refund rate could double over the next 7 days at the current pace.

**Decision options**

| Option | Difficulty | Projected impact | Detail |
|---|---|---|---|
| Joint brief — Mehul + Sneha | easy | −2 refund tickets/day · in 1 week | One shared note with evidence. Both outlets see the same pattern. |
| Add 1 peak-hour staff at both outlets | medium | SLA back to 34 min · in 2 weeks | Costs ₹24K/month combined, restores capacity at 1pm and 8pm. |
| Reply to 6 cold-food reviews today | easy | +0.2 rating · in 1 week | Personal apology + refund. Lifts visible rating fast. |

**Preventive**
- Set refund-rate alerts at 5% threshold
- Track peak-hour SLA daily for both outlets
- Run a weekly review-themes report

**Manager brief**

> **To:** Mehul Desai + Sneha Iyer · Vadodara + Pune Kothrud managers
> **Contact:** team@chain.example
> **Channels:** Email
> **Subject:** Refund spike this week — let's tackle it
>
> Hi Mehul, Sneha,
>
> Both outlets are seeing refund complaints climb (+0.4% over 7 days). The pattern: late deliveries on Swiggy (42 min avg, up from 31), and 6 of 11 refunds cite cold food.
>
> This week:
> 1. Add one peak-hour staff at both outlets.
> 2. Reply to the 6 cold-food complaint reviews today.
> 3. Audit the Swiggy dispatch process.
>
> RoamIQ will track refund rate daily and alert at 5%.
>
> Thanks,
> Harshita

**Checkpoint:** RoamIQ will alert if refund rate hits 5%
**Attachment summary:** 5 chain steps · 11 refund tickets · Swiggy, Reviews

---

### 3. Paneer wrap surge — positive

- **Answer:** Two things lined up. Swiggy featured the paneer wrap on Gujarat homepage from Monday morning, and the item has a 38% repeat-order rate against your menu average of 14% — strongest at Ahmedabad Bodakdev and Surat Vesu.
- **Spoken summary:** Paneer wrap is the win of the week — up 22%, with a 38% repeat rate. Worth pushing the promo to your 4 lagging outlets while Swiggy still features it.
- **Confidence:** High
- **Sources:** POS, Swiggy, Menu

**Confidence checks**
- POS data synced
- Swiggy feature confirmed via app monitor
- Repeat-order analysis ran on the full week
- 2,894 orders analyzed

**Business impact**
| Metric | Note |
|---|---|
| +₹2.4L | additional revenue this week |
| +22% | week-on-week sales lift |
| 38% | repeat-order rate |
| 37% | first-time buyers |

**Impact chain**

| # | Step | Metric | Sources | Impact | Pattern |
|---|---|---|---|---|---|
| 1 | Swiggy homepage feature went live | Mon–Wed Gujarat homepage | Swiggy | high | — |
| 2 | New customer trials picked up | 37% first-timers in 7 days | POS | medium | — |
| 3 | Repeat orders climbed | 38% repeat rate | POS | high | Outlier · 2.7× your menu average |
| 4 | Lift concentrated in 2 outlets | Bodakdev +28%, Surat +26% | POS | medium | — |
| 5 | Sales jumped | +22% week-on-week | POS | — | — |

**Forecast:** Lift could plateau by end of week as feature exposure drops. Worth pushing promo to the 4 lagging outlets while momentum holds.

**Decision options**

| Option | Difficulty | Projected impact | Detail |
|---|---|---|---|
| Push paneer promo to 4 outlets | easy | +₹65K/week · in 1 week | Mumbai Andheri, Bandra, Pune Baner, Nashik. Use the same Swiggy creative. |
| Lock paneer supply through next Tuesday | medium | Prevents ₹40K stockout loss | Pre-order with supplier. Avoid stockout risk while demand spikes. |
| Send Zomato a feature pitch | hard | +₹2L if Zomato features · in 3 weeks | Share the 38% repeat data. Ask for a similar homepage tile. |

**Preventive**
- Set inventory runout alerts for paneer at all outlets
- Track repeat-order rate weekly for all menu items
- Watch competitor menus for paneer wrap launches

**Manager brief**

> **To:** Ops team
> **Channels:** Email
> **Subject:** Paneer wrap is working — let's push it wider
>
> Team,
>
> The paneer wrap is up 22% w/w (+₹2.4L this week). Swiggy featured it on Gujarat homepage Mon–Wed, and repeat-order rate is 38% vs menu average of 14%. Strongest at Bodakdev (+28%) and Surat Vesu (+26%).
>
> This week:
> 1. Push the paneer promo to the 4 lagging outlets.
> 2. Lock paneer supply through next Tuesday — do not stock out.
> 3. Send Zomato a feature pitch with this data.
>
> Thanks,
> Harshita

**Checkpoint:** RoamIQ will track promo adoption and inventory daily
**Attachment summary:** 5 chain steps · 2,894 orders · POS, Swiggy

---

## Actions Centre (9 items)

Source: [`app/_data/actions.ts`](app/_data/actions.ts)

| # | Status | Kind | Title | Detail | Outlet / Recipient | Channel | Created | Due |
|---|---|---|---|---|---|---|---|---|
| 1 | **draft** | manager-brief | Brief Priya — Ahmedabad Satellite weekend | Draft ready · 18% weekend drop · evidence attached | Priya Shah (Ahmedabad Satellite) | Email + WhatsApp | Today · 8:42 am | — |
| 2 | **draft** | manager-brief | Joint brief — Mehul + Sneha (refund spike) | Vadodara + Pune Kothrud · 11 refund tickets · cold food | Mehul Desai + Sneha Iyer | Email | Today · 8:44 am | — |
| 3 | **draft** | promo-push | Push paneer promo to 4 outlets | Mumbai Andheri, Bandra, Pune Baner, Nashik · Swiggy creative ready | — | — | Today · 8:45 am | — |
| 4 | **scheduled** | follow-up | Check Ahmedabad SLA | If Saturday SLA stays above 35 min · resurface in Tuesday briefing | Ahmedabad Satellite | — | Scheduled · last Friday | Tomorrow · 9:00 am |
| 5 | **scheduled** | follow-up | Refund-rate alert at 5% | Vadodara + Pune Kothrud · alert if either crosses 5% | — | — | Scheduled · today | Continuous |
| 6 | **scheduled** | follow-up | Track paneer stock daily | Inventory alert at 2 days remaining · all outlets | — | — | Scheduled · today | Continuous |
| 7 | sent | manager-brief | HR flag — Karan attendance | Sent Friday · 2nd no-show this month | HR (Vikram) | Email | Friday · 4:18 pm | — |
| 8 | sent | supplier-order | Paneer pre-order — next Tuesday | 120 kg locked · supplier confirmed | — | WhatsApp | Saturday · 11:02 am | — |
| 9 | resolved | supplier-order | Mumbai Andheri cheese stockout | Resolved Thursday · supplier delivered overnight | Mumbai Andheri | — | Resolved · last Thu | — |

**Tab counts:** Drafts 3 · Scheduled 3 · Sent 2 · Resolved 1

---

## Onboarding flow data

Source: [`app/onboarding/page.tsx`](app/onboarding/page.tsx)

### Step 2 — "What's the biggest challenge?"

| Key | Label |
|---|---|
| sales | Sales dropping at some outlets |
| staff | Staff turnover & no-shows |
| refunds | Refunds & bad ratings |
| delivery | Delivery times slowing down |
| food-cost | Food cost creeping up |
| inventory | Stock running out at peak |
| growth | Getting more first-time customers |

Default pre-selected: sales, refunds, staff (max 3)

### Step 3 — Connectable data sources

| Key | Label | Description | Brand examples | Synced note (after connect) |
|---|---|---|---|---|
| pos | POS | Sales, items, order timing | Petpooja, Rista, Square, Toast | 8,247 orders · last 7 days |
| delivery | Delivery platforms | Dispatch times, refunds, SLA | Swiggy, Zomato, Uber Eats | 4,118 deliveries · 12 outlets |
| reviews | Reviews | Ratings & customer comments | Google, Swiggy, Zomato, Yelp | 1,247 reviews · last 30 days |
| roster | Roster | Shifts, attendance, no-shows | Bizom, Schedule, Deputy | 78 staff · 12 outlets |
| inventory | Inventory | Stock levels, supplier orders, waste | Petpooja, UrbanPiper, in-house | Stock + suppliers synced |

**Trust banner copy:** *We only read your data. Nothing changes without your permission. Takes 30–45 sec · Bank-level encryption · Disconnect anytime*

### Step 4 — Analyzing insights (cadence: 700ms per row)

| # | Line | Highlight |
|---|---|---|
| 1 | Reading 8,247 orders from your last 30 days | — |
| 2 | Found 12 outlets across Gujarat & Maharashtra | — |
| 3 | Spotted a refund spike at Ahmedabad Satellite this weekend | **yes** |
| 4 | Mumbai outlets are your strongest region — 4 of 4 healthy | — |
| 5 | Paneer wrap is up 22% — your top performer | **yes** |
| 6 | Cross-checked staff roster against weekend SLA | — |

End-of-analysis pill: *I've already found 3 useful insights for you*

### Step 5 — All set, starter prompts

- "Give me today's morning brief"
- "What should I focus on today?"
- "Show me performance of all outlets"

---

## Today dashboard data

Source: [`app/(v2)/today/page.tsx`](app/(v2)/today/page.tsx)

### Brief player rotating phrases (cadence: ~2s each, total ~8s)

1. *Quick read across all 12 outlets… Monday looks calm overall.*
2. *Ahmedabad Satellite needs attention — Saturday revenue dropped 18%.*
3. *Vadodara and Pune Kothrud showing refund creep this week.*
4. *Good news: paneer wrap is up 22% across 8 outlets.*

### 14-day sales sparkline (in ₹L)

```
4.6, 4.8, 4.5, 4.9, 5.1, 5.4, 5.2, 4.8, 4.9, 5.0, 5.3, 5.1, 4.9, 5.16
```

Last point (5.16) = today's total. Soft 8% blue area fill, 1.75px line, end-point dot.

### Smart suggestion chips

- "Why are refunds rising?"
- "How is the paneer wrap performing?"
- "Staff attendance today"
- "Compare Gujarat vs Maharashtra"
- "Which outlet needs me next?"

### Your 2 priorities today

| # | Title | Difficulty | Projected | ETA | Detail | Query when clicked |
|---|---|---|---|---|---|---|
| 1 | Brief Priya about Ahmedabad Satellite | Easy | Prevents repeat next weekend | ~3 min | Lock Saturday roster · escalate Karan no-show · evidence attached | "Brief Priya about Ahmedabad Satellite this weekend" |
| 2 | Push paneer wrap promo to 4 outlets | Easy | +₹65K/week projected | ~5 min | Mumbai Andheri, Bandra, Pune Baner, Nashik · Swiggy creative ready | "Push the paneer wrap promo to the 4 lagging outlets" |

### Top Movers (computed from outlet data)

Sorted by `|todaySales − sameDayLastWeekSales| / sameDayLastWeekSales` descending, top 6:

| Rank | Outlet | Δ vs last Mon |
|---|---|---:|
| 1 | Ahmedabad Satellite | **−18%** |
| 2 | Mumbai Andheri | +7% |
| 3 | Ahmedabad Bodakdev | +6% |
| 4 | Surat Adajan | +5% |
| 5 | Vadodara Alkapuri | −5% |
| 5 | Pune Kothrud | −5% |

---

## Chat surface — supporting data

Source: [`app/(v2)/chat/page.tsx`](app/(v2)/chat/page.tsx)

### Empty-state suggestions (4)

- "Why did Ahmedabad drop this weekend?"
- "Compare my Gujarat outlets this week"
- "What is driving the paneer wrap surge?"
- "How did the weekend go overall?"

### Thinking phase ticker (~500ms rotation)

1. *Pulling Saturday roster from your scheduling system*
2. *Comparing weekend SLA against 4-week baseline*
3. *Reading 47 reviews from Saturday and Sunday*
4. *Cross-checking against your other Gujarat outlets*

### Streaming phase cadence (single turn)

| Phase | T+ (ms) | Visible |
|---|---|---|
| Thinking | 0 | Animated ticker |
| Answer | 2200 | Plain-English 2–3 sentence answer + spoken summary + business impact + confidence |
| Chain | 2900 | Diagnosis chain (5 nodes with bar-chart drilldowns) + forecast line |
| Options | 3600 | 3 decision options (difficulty + projected impact) |
| Complete | 4300 | Preventive accordion · related questions · correction prompt |

### Correction quick-replies (after "Does this not feel right?")

- "We had a festival Saturday"
- "Staff issue was planned"
- "Something else"

---

## Voice modal — page-aware context

Source: [`app/(v2)/layout.tsx`](app/(v2)/layout.tsx) → `getVoiceContext()`

| Pathname starts with | Default query (auto-transcribes) | "Try saying" chips (3) |
|---|---|---|
| `/chat` | Show me something I haven't seen yet | What changed since yesterday? · Compare my outlets this week · Which outlets are healthy? |
| `/outlets` | Which outlet needs me next? | Tell me about Mumbai Andheri · Compare Gujarat vs Maharashtra · Where is staff attendance low? |
| `/actions` | Walk me through my pending drafts | What still needs to be sent? · Any follow-ups due today? · Read me the brief for Priya |
| `/more` | Generate this week's review | Brief me on this morning · What needs my attention? · Disconnect Swiggy |
| `/today` (default) | Tell me more about the critical alert | Why is Ahmedabad down? · Give me 2 actions for today · How is the paneer wrap performing? |

---

## More page — connected systems + preferences

Source: [`app/(v2)/more/page.tsx`](app/(v2)/more/page.tsx)

### Connected systems (all "Synced")

| Source | Note |
|---|---|
| POS | 8,247 orders synced · 8:42 am |
| Delivery (Swiggy + Zomato) | 4,118 deliveries · live |
| Reviews | 1,247 reviews · last 30 days |
| Roster | 78 staff across 12 outlets |
| Inventory | Stock + suppliers · 8:30 am |

### Preferences (decorative — not actually editable)

- **Weekly review** — Sunday 8 pm · voice + visual summary, 2–3 minutes
- **Morning briefing** — Weekdays 8:30 am · email + in-app
- **Alert thresholds** — Refund rate 5% · SLA 35 min · staffing 80%

---

## Where to find each piece in code

| Module | What's in it |
|---|---|
| [`app/_data/outlets.ts`](app/_data/outlets.ts) | 12-outlet array + roll-up helpers (`totalToday`, `totalYesterday`, `totalSameDayLastWeek`, `outletsByStatus`, `getOutlet`) |
| [`app/_data/anomalies.ts`](app/_data/anomalies.ts) | 3 anomalies + `TOP_ITEM` |
| [`app/_data/investigations.ts`](app/_data/investigations.ts) | 3 full investigations + `matchInvestigation(query)` router |
| [`app/_data/actions.ts`](app/_data/actions.ts) | 9 action items + `actionsByStatus(status)` |
| [`app/(v2)/today/page.tsx`](app/(v2)/today/page.tsx) | Brief phrases, sparkline data, suggestion chips, priorities |
| [`app/onboarding/page.tsx`](app/onboarding/page.tsx) | Challenges, source brands, analyze insights |
| [`app/(v2)/layout.tsx`](app/(v2)/layout.tsx) | Page-aware voice context |
| [`app/(v2)/chat/page.tsx`](app/(v2)/chat/page.tsx) | Thinking ticker, correction replies, streaming cadence |
