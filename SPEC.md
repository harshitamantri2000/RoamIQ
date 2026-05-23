# RoamIQ Prototype — Spec

Single source of truth for mock data + information architecture. We freeze this before building more pages.

---

## Persona

**Rajiv Mehta** — owner. 12 quick-service outlets across Gujarat + Maharashtra. Week 8 of using RoamIQ. Not technical. Opens the laptop at 8:42 am on Monday before the lunch-prep rush.

---

## Brand
Unnamed for now. Could be "FrankieExpress" or similar QSR chain. Brand-neutral copy.

---

## Mock data

### Outlets (12)

| # | Outlet | Manager | State | Opened | Mon status |
|---|---|---|---|---|---|
| 1 | Ahmedabad Satellite | Priya Shah | Gujarat | Feb 2022 | **Critical** |
| 2 | Ahmedabad Bodakdev | Amit Patel | Gujarat | Aug 2021 | Healthy |
| 3 | Ahmedabad CG Road | Neha Joshi | Gujarat | Mar 2020 | Healthy |
| 4 | Surat Adajan | Kiran Mehta | Gujarat | Jun 2022 | Healthy |
| 5 | Surat Vesu | Rohit Kapadia | Gujarat | Nov 2023 | Healthy |
| 6 | Vadodara Alkapuri | Mehul Desai | Gujarat | Oct 2021 | **Watch** |
| 7 | Rajkot Race Course | Hetal Vyas | Gujarat | Apr 2022 | Healthy |
| 8 | Pune Kothrud | Sneha Iyer | Maharashtra | May 2022 | **Watch** |
| 9 | Pune Baner | Arjun Deshmukh | Maharashtra | Sep 2023 | Healthy |
| 10 | Mumbai Andheri | Karan Singh | Maharashtra | Jan 2020 | Healthy |
| 11 | Mumbai Bandra | Devika Rao | Maharashtra | Jul 2021 | Healthy |
| 12 | Nashik College Road | Ravi Pawar | Maharashtra | Dec 2023 | Healthy |

---

### Monday's signal map (briefing home)

| Severity | Title | Metric | Reasons | Outlets involved |
|---|---|---|---|---|
| **Critical** | Ahmedabad Satellite | −18% weekend sales | Staff shortage · Delivery delays · Refund spike | 1 |
| **Watch** | Refund complaints rising | +0.4% over 7 days | Late deliveries · Wrong items | 2 (Vadodara, Pune Kothrud) |
| **Good news** | Paneer wrap is selling | +22% w/w | Featured on app · Repeat customers | 8 |

---

### Investigation: Ahmedabad Satellite (hero)

**User query:** "Why did Ahmedabad Satellite drop 18% this weekend?"

**Answer:**
> "Saturday dinner was the main story. Two staff did not show, the kitchen slowed down, delivery times hit 56 minutes, and refunds spiked to 11%."

**Confidence:** High · *Based on POS, Swiggy, Zomato, Reviews, Roster*

**Evidence (4):**

| Label | Metric | Detail | Sources |
|---|---|---|---|
| Saturday staffing | 2 staff absent | Roster called for 6, only 4 showed up | Roster |
| Delivery SLA | 32 to 56 min | Average doubled over the weekend | Swiggy, Zomato |
| Refunds | 11% on Saturday | Your baseline sits at 2% | Swiggy |
| Rating | 4.5 to 3.9 | Drop concentrated on Saturday evening | Reviews |

**Actions:**
- Share with manager (Priya Shah)
- Schedule a follow-up (default: Tuesday 9 am — "check whether SLA dropped below 35 min")
- Compare Gujarat outlets (scope shift)

---

### Investigation: Refunds rising (medium)

**User query:** "Why are refund complaints rising at Vadodara and Pune Kothrud?"

**Answer:**
> "Late deliveries are the common thread. Both outlets are running past 40 minutes on Swiggy, and customers are flagging cold food in their reviews."

**Confidence:** Some uncertainty · *Based on Swiggy, Reviews*

**Evidence (3):**

| Label | Metric | Detail | Sources |
|---|---|---|---|
| Delivery time | 42 min average | Up from 31 min two weeks ago | Swiggy |
| Complaint themes | Cold food, late | 6 of 11 refunds mention temperature | Reviews |
| Peak hour load | Lunch + dinner | Both outlets understaffed at peak | Roster |

**Actions:**
- Share with both managers (Mehul Desai, Sneha Iyer)
- Schedule a follow-up
- Compare all outlets

---

### Investigation: Paneer wrap surge (positive)

**User query:** "Why is the paneer wrap selling so well this week?"

**Answer:**
> "Two things lined up. Swiggy featured the wrap on their homepage Monday, and you have strong repeat orders — 38% of customers ordered it twice in 7 days."

**Confidence:** High · *Based on POS, Swiggy, Menu*

**Evidence (3):**

| Label | Metric | Detail | Sources |
|---|---|---|---|
| Swiggy feature | Homepage tile | Mon 8 am to Wed 8 pm in Gujarat | Swiggy |
| Repeat order rate | 38% in 7 days | Your menu average is 14% | POS |
| Lift by outlet | +22% w/w | Strongest at Ahmedabad Bodakdev and Surat | POS |

**Actions:**
- Push promo to other 4 outlets
- Set inventory alert
- Compare with other top items

---

### Evidence drilldown — sample (Saturday staffing)

When Rajiv clicks the Saturday staffing evidence card:

**Title:** Saturday staffing — Ahmedabad Satellite

**Chart:** Saturday staff present vs roster, last 5 Saturdays

| Saturday | Roster | Present | Δ |
|---|---|---|---|
| 26 Apr | 6 | 6 | 0 |
| 3 May | 6 | 6 | 0 |
| 10 May | 6 | 5 | −1 |
| 17 May | 6 | 6 | 0 |
| **18 May** | **6** | **4** | **−2** |

**Who:** No-shows were Karan (kitchen) and Devika (front). Karan: no notice. Devika: called in sick.

**Source:** Roster system

**Follow-up CTA:** "Want me to flag this pattern for HR?" (stub for prototype)

---

### Manager brief — sample (Ahmedabad Satellite)

When Rajiv clicks "Share with manager":

**To:** Priya Shah · priya.shah@chain.example · WhatsApp +91 98xxx
**From:** Rajiv (via RoamIQ)
**Subject:** Saturday weekend — quick look

**Body (editable):**
> Hi Priya,
>
> Saturday saw an 18% sales drop, mostly at dinner. Two staff did not show (Karan, Devika), kitchen slowed, delivery times hit 56 min on Swiggy/Zomato, and refunds spiked to 11%.
>
> Two things this week:
> 1. Lock the Saturday-dinner roster by Friday morning.
> 2. Find out why Karan did not show or notify — that is the second time this month.
>
> RoamIQ will check Tuesday whether SLA dropped below 35 min.
>
> Thanks,
> Rajiv

**Auto-attached:** evidence summary (4 cards) for context.

---

### Follow-up checkpoint — sample

When Rajiv clicks "Schedule a follow-up":

- **What to check:** Saturday-dinner delivery SLA at Ahmedabad Satellite
- **Threshold:** below 35 min
- **When:** Tuesday 9 am
- **If threshold hit:** RoamIQ marks resolved + notifies Rajiv
- **If not:** RoamIQ surfaces it in Tuesday's briefing

---

### Compare Gujarat outlets — sample

When Rajiv clicks "Compare Gujarat outlets":

New investigation response in same Copilot:

**Answer:**
> "Ahmedabad Satellite is the outlier. The other 6 Gujarat outlets held their weekend revenue within ±3%."

**Comparison table (7 outlets):**

| Outlet | Weekend Δ | SLA (Sat) | Refunds | Rating |
|---|---|---|---|---|
| **Ahmedabad Satellite** | **−18%** | **56 min** | **11%** | **3.9** |
| Ahmedabad Bodakdev | +2% | 31 min | 2% | 4.5 |
| Ahmedabad CG Road | −1% | 34 min | 3% | 4.4 |
| Surat Adajan | +3% | 29 min | 2% | 4.6 |
| Surat Vesu | +1% | 33 min | 2% | 4.5 |
| Vadodara Alkapuri | −2% | 42 min | 4% | 4.2 |
| Rajkot Race Course | 0% | 35 min | 2% | 4.5 |

**Conclusion:** Confirms the Ahmedabad Satellite issue is local, not regional.

---

### Correction flow — sample

When Rajiv clicks "Does this not feel right?":

**Quick replies:**
- "We had a festival Saturday"
- "Staff issue was planned"
- "Something else"

**After picking "We had a festival Saturday":**

RoamIQ acknowledges + revises:

> "Got it. Local festival could explain lower walk-in footfall on Saturday. Adjusting my read: SLA + staffing are still real issues, but the 18% drop is likely 8–10% operational and 8–10% festival-driven. The two staff no-shows and 56-min SLA still need the manager note."

(For prototype: stub acknowledgment in this iteration. Full revised-answer flow comes in correction iteration.)

---

## Information architecture — surface by surface

### A. Briefing Home (root view)

**What's shown:**
- Header: RoamIQ logo + Rajiv Mehta + RM avatar
- Greeting: "Good morning, Rajiv" + date + outlet/region meta
- 1 Critical card (full width) — Ahmedabad Satellite
- 2 Secondary cards (half-half) — Refunds, Paneer wrap
- Floating sparkle button (bottom-right) — idle Copilot

**Why:** Calm, scannable. Critical lands first visually. Cards are entry points to the Copilot.

**Not shown:** No prose summary (cards do the work), no source tags (sources belong in investigation), no full outlet list (12 outlets behind the scenes, only anomalies surface).

---

### B. Copilot — Empty State

**Trigger:** Click floating sparkle button (no card clicked).

**What's shown:**
- Header: RoamIQ Copilot label + Close X
- Body: "Try asking" heading + 4 suggested prompts
- Footer: input bar + send button

**Why:** Reduces blank-canvas friction. Prompts hint at what RoamIQ can do.

---

### C. Copilot — Investigation Response

**Trigger:** Click any anomaly card, OR pick a suggestion in empty state.

**Streaming phases (~3.5s total):**

| Phase | Time | Shows |
|---|---|---|
| 1. Thinking | 0–2.0s | "Investigating across POS / delivery / staffing / reviews…" with rotating subtitles |
| 2. Answer | 2.0–2.5s | Plain-English 2-sentence answer fades in |
| 3. Confidence | 2.0–2.5s | `● High confidence · Based on POS, Swiggy…` |
| 4. Evidence | 2.5–3.2s | 4 evidence cards stagger-fade (90ms apart) |
| 5. Actions | 3.2–3.5s | 3 action rows stagger-fade |
| 6. Correction | 3.5s | "Does this not feel right?" link appears |

**What's shown (final state):**
1. User question bubble (top-right)
2. RoamIQ label
3. Answer prose
4. Confidence strip + sources note
5. Evidence section (4 cards) — each clickable to drilldown
6. What you can do section (3 actions)
7. Correction prompt (subtle link)

---

### D. Evidence Drilldown

**Trigger:** Click any evidence card.

**Pattern (to build):** Inline expansion within the conversation (vs nested slide-over).

**What's shown:**
- Title + metric (header)
- Mini chart (sparkline or 5-bar comparison)
- Detail breakdown ("Who, when, why")
- Source cited
- "Anything else to dig into?" CTA
- Collapse arrow to close

**Why inline:** Keeps Rajiv in the conversation. He's not leaving to "look at data" — he's reading the evidence in context.

---

### E. Correction Flow

**Trigger:** Click "Does this not feel right?"

**Reveal:** 3 quick-reply chips inline.

**On pick:** Chip selected → acknowledgment card (current stub) → **(next iteration)** revised answer streams in below the original.

**Why:** This is the trust-after-broken design moment. Persistent, low-friction, opt-in.

---

### F. Manager Brief

**Trigger:** Click "Share with manager" action row.

**Pattern (to build):** Inline view inside Copilot (replaces the conversation temporarily, with a "Back to investigation" link at top).

**What's shown:**
- To (manager name + contact)
- Subject (auto-generated, editable)
- Body (AI-drafted, editable)
- "Attach evidence summary" toggle (default on)
- Send button + Cancel
- On send → confirmation: "Brief sent to Priya. RoamIQ will check Tuesday whether SLA dropped below 35 min."

---

### G. Follow-up Scheduler

**Trigger:** Click "Schedule a follow-up" action row.

**Pattern (to build):** Inline form within Copilot (smaller than manager brief).

**What's shown:**
- "Check what" (dropdown — SLA, refunds, sales)
- "When" (date — Tuesday default)
- "Threshold" (input)
- "Notify if" (radio — resolved vs not resolved)
- Save button
- On save → confirmation chip

---

### H. Compare Outlets (scope shift)

**Trigger:** Click "Compare Gujarat outlets" action row.

**Pattern:** Same investigation-response surface as C, but with different content (comparison table).

**Why:** Reuses the conversation thread — feels natural that Rajiv "asked a follow-up". Demonstrates multi-outlet scope shift.

---

## Demo paths (the reviewer's journey)

### Path 1 — Critical alert (the golden path)
1. Open localhost → Briefing home
2. See critical Ahmedabad card → click
3. Copilot streams response
4. Click an evidence card → drilldown opens
5. Close drilldown → back to conversation
6. Click "Share with manager" → brief view
7. Edit body if desired → Send → confirmation
8. Click "Does this not feel right?" → quick replies
9. Pick "We had a festival" → acknowledgment

### Path 2 — Curious user (empty state)
1. Open localhost → Briefing home
2. Click floating sparkle button → Copilot empty state
3. Pick a suggested prompt → investigation response

### Path 3 — Scope shift (multi-outlet)
1. From Ahmedabad investigation → click "Compare Gujarat outlets"
2. New investigation response with comparison table
3. Confirms Ahmedabad is the outlier

---

## What's built vs to-build

### Built (current state)
- Briefing home (greeting + critical card + 2 secondary cards + floating button)
- Copilot panel (side panel, no backdrop)
- Empty state (4 suggestions)
- Investigation response (full 5-phase streaming, 3 investigations: Ahmedabad/Refunds/Paneer)
- Correction prompt (link + quick replies + stub acknowledgment)

### To build (in order of priority)
1. **Evidence drilldown** — inline expansion with mini chart (recharts install required)
2. **Manager brief** — inline view with editable form
3. **Follow-up scheduler** — small inline form
4. **Compare outlets response** — comparison table (variant of investigation response)
5. **Revised answer flow** — after correction, AI streams a new answer below the original
6. **Polish pass** — annotations for case study, copy review, micro-animations
7. **Deploy** — GitHub + Vercel
8. **Case study** — 1–2 page write-up
