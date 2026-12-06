# Flashcard Algorithms: Design

*My Future / Flashcards: Plan (Part 3) · [Notion source](<https://app.notion.com/p/42d0ec8fcb9b8168a735caa13c95fc62>)*

Status: DESIGN ONLY. No code written. Owner: Flashcard Algorithms. Parent plan: [Flashcards: Plan (Part 3)](../README.md). Inputs: [My Future](../../README.md), [Planner: Plan (Part 1)](../../planner-plan-part-1/README.md). Library facts checked on GitHub, npm and PyPI on 2026-12-05.


> **Summary.** FSRS-6 through ts-fsrs (MIT) schedules every card, with a 90% retention target by default. Each user gets their own parameters once they have about 400 usable reviews. SM-2 is a fallback that writes to the same review log, so we can switch to FSRS later without losing history. A daily queue fits reviews, QID cards and new cards into the minutes the planner sets aside. Four features sit on top of the scheduler: exam-date pacing, a retention target that rises as the exam gets closer, QID unsuspend spreading and leech handling. None of them change the FSRS model itself.


*The sections below follow the original Notion order.*

## 1. FSRS (primary scheduler)

### 1.1 Model in one paragraph

FSRS tracks three numbers for each card. Difficulty D runs from 1 to 10. Stability S is the number of days until recall probability falls to 90%. Retrievability R is the recall probability right now. After each review FSRS updates D and S from the grade (Again/Hard/Good/Easy), the days since the last review and the R at the moment of review. It then schedules the next review for the day R is predicted to fall to the user's desired retention.

FSRS-6 forgetting curve and interval (w20 is the learned decay; F is chosen so that R = 0.9 when t = S):

$$
R(t,S) = \left(1 + F\cdot\frac{t}{S}\right)^{-w_{20}},\quad F = 0.9^{-1/w_{20}} - 1,\quad I(r) = \frac{S}{F}\left(r^{-1/w_{20}} - 1\right)
$$

### 1.2 Parameters and settings (proposed defaults)

| Setting | Default | Notes |
| --- | --- | --- |
| Model version | **FSRS-6, pinned** | ts-fsrs v6 uses FSRS-7 (34 weights, dual-trace curve) unless told otherwise. py-fsrs is FSRS-6 (21 weights). Pinning FSRS-6 keeps client and server the same and lets us use the step-recommendation tool, which does not support FSRS-7. Revisit FSRS-7 after launch (Q2). |
| Weights w0 to w20 | Library defaults | Must not be edited by hand. They change only through per-user optimization (1.3). |
| desired\_retention | **0.90** | Anki's default too. The exam ramp (section 4) raises it near the exam. Clamped to 0.80 to 0.97. |
| Learning steps | 1m, 10m | Same-session steps for new cards. |
| Relearning steps | 10m | After a lapse. |
| Maximum interval | 365 days, plus the exam anchor | Anything due after the exam is pulled back into the final review window (section 4.3). |
| Fuzz | On | Spreads cards that were learned together. The load balancer (section 3) chooses the exact day inside the fuzz range. |
| Grades | 4 buttons | Again/Hard/Good/Easy. Onboarding should say that Hard means a correct answer. Treating Hard as a fail is a known way to make FSRS optimize badly. |

### 1.3 Per-user optimization

- **Cold start:** new users get the library default weights. Later we can swap in an MCAT cohort prior fitted on our own pooled review logs, which needs a privacy decision (Q4).
- **Trigger:** the first run happens when a user has at least 400 usable reviews spread over at least 100 cards and 14 days. After that it runs every 30 days or every 1,000 new reviews, whichever comes first. Anki's manual says FSRS performs poorly below a few hundred reviews and that monthly optimization is enough. The exact numbers here are our proposal.
- **Acceptance gate:** keep the new weights only if their log loss on a time-split holdout beats the current weights. Otherwise keep the old ones. Every accepted set is stored as a numbered row (fsrs\_params\_version) so it can be rolled back.
- **After acceptance:** recompute memory states and due dates by replaying each card's log. Both libraries have a reschedule function for this. Apply the new due dates through the load balancer so the user doesn't get a sudden spike of due cards.
- **Where it runs:** on the server, as a batch job. Options are listed in 1.4. Optimal-retention search ("compute optimal retention") is useful only as a lower bound. For exam prep, retention is driven by the exam date.

### 1.4 Open-source libraries (licenses checked 2026-12-05)

| Library | Use | License (checked) | Version / notes |
| --- | --- | --- | --- |
| [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs) | Scheduling on client and server (TypeScript) | **MIT** (LICENSE file, npm metadata, GitHub API) | npm 6.0.1. Supports FSRS-3 through FSRS-7 and uses FSRS-7 unless told otherwise. The README requires Node.js >= 24, so it needs testing on React Native/Hermes (Q3). |
| [@open-spaced-repetition/binding](https://github.com/open-spaced-repetition/ts-fsrs/tree/main/packages/binding) | Optimizer in Node/WASI (built on fsrs-rs) | **MIT** (package.json) | Public beta, so the API may change. Node.js >= 24. Supports FSRS-6 and FSRS-7. |
| [py-fsrs](https://github.com/open-spaced-repetition/py-fsrs) (PyPI fsrs) | Server-side scheduling and optimizer (Python) | **MIT** (PyPI classifier, LICENSE, GitHub API) | 6.3.4, Python >= 3.10, FSRS-6. The optimizer extra pulls in torch, which is a heavy dependency. UTC only. |
| [fsrs-rs](https://github.com/open-spaced-repetition/fsrs-rs) | The implementation Anki uses for optimization, plus a workload simulator | **BSD-3-Clause** (GitHub API) | Best choice for workload forecasts and the simulator. Attribution notice required. |
| [fsrs-optimizer](https://github.com/open-spaced-repetition/fsrs-optimizer) | Reference Python optimizer | **BSD-3-Clause** (GitHub API) | Use for research and benchmarking only. |
| [fsrs-rs-python](https://github.com/open-spaced-repetition/fsrs-rs-python) | Python bindings to fsrs-rs | **No license detected** | Do not use until the repo declares a license. |
| [sm-2](https://github.com/open-spaced-repetition/sm-2) / [sm-2-ts](https://github.com/open-spaced-repetition/sm-2-ts) | Reference SM-2 code | **MIT** | Optional. SM-2 is about 20 lines, so we could also write it ourselves. |
| [anki-sm-2](https://github.com/open-spaced-repetition/anki-sm-2) | Anki's SM-2 variant | **AGPL-3.0** | **Avoid:** copyleft. Also do not copy code from Anki itself, which is AGPL. |

**Recommendation:** use ts-fsrs for live scheduling, so the same code runs offline on the device and on the server. Run the optimizer as a server batch job, either the binding package if it is stable enough by then or py-fsrs\[optimizer\]. Use fsrs-rs for workload simulation. Every one of these is MIT or BSD-3, so we only need to ship their license notices. For open question 5 on the plan page, my recommendation is FSRS from day one. The library is the scheduler, so it should cost about the same build time as SM-2.

## 2. SM-2 fallback

Use SM-2 only if ts-fsrs integration blocks the weekend build. The design keeps a later switch to FSRS cheap:

- **State:** ease factor EF (starts at 2.5, never below 1.3), interval in days, and repetition count n.
- **Grade mapping:** Again = q1, Hard = q3, Good = q4, Easy = q5.
- **Update:** EF' = EF + (0.1 - (5 - q)(0.08 + (5 - q)·0.02)). If q is below 3, set n = 0 and run the relearning step (10m), then make the interval 1 day. If q is 3 or more, the interval is 1 day, then 6 days, then the previous interval × EF'. Hard also multiplies the interval by 1.2 instead of EF (Anki-style) so that Hard is not punished.
- **Retention control:** SM-2 has no retention parameter. The exam ramp is approximated with an interval modifier (×1.0 normally, down to ×0.7 in the final month).
- **Migration:** SM-2 writes the same review\_log fields (section 7). To switch to FSRS, replay the log to compute D and S for each card, then reschedule. No history is lost.

## 3. Daily load balancing

**Budget:** the planner gives a daily flashcard time in minutes. We convert minutes to cards using the user's median seconds per card for each card state, taken from duration\_ms in the review log. Until a user has enough data we use a seed of 8 seconds per review and 20 seconds per new card.

**Queue order each day:**

1. Learning and relearning cards that are due now (never capped).
2. Overdue reviews, lowest current R first and weighted by subject weight, so the cards most at risk come first.
3. Reviews due today.
4. QID-unsuspended cards (today's share of the QID lane, section 5).
5. New cards, up to the pacing number from section 4.

Siblings are cards made from the same note, such as several clozes on one note. They are never shown on the same day.

**Backlog policy:** if due reviews take more than the budget, show the lowest-R cards first and leave the rest for the next 1 to 5 days. While a backlog exists, new cards drop to zero. When it clears, they come back up step by step over a few days. The planner gets the backlog figure as part of pace status.

**Smoothing when a card is scheduled:** after FSRS gives an interval, choose the day inside the fuzz range \[lo, hi\] with the lowest forecast load. Weight the choice toward the original day, using the same idea as Anki's load balancer. Blackout days from the planner are skipped by moving the card to the nearest earlier study day, since earlier is safe for retention.

**Closed loop on new cards:** each night, simulate the next 7 days with fsrs-rs. If projected reviews go above about 85% of the budget, cut tomorrow's new cards so the projection stays within it. Each new card adds roughly 5 to 10 reviews in its first month, but the simulator gives the real figure.

**Outputs:** daily\_review\_summary (due, done, complete) for the blocker. The rule for what counts as complete is Q8. We also send a 30-day workload forecast and retention numbers to the predictor.

## 4. Exam-date-aware new-card pacing and retention ramp

### 4.1 New-card pacing

- **Remaining:** N = unseen cards in released decks (core plus unlocked supplemental packs), counting only topics the planner has unlocked if topic gating is on.
- **New-card cutoff:** new\_cutoff = exam\_date minus 21 days by default. The idea is that the last three weeks go to reviews and full-lengths. Below 8 weeks to the exam, the cutoff moves to minus 14 days.
- **Daily new:** new\_today = ceil(N / study days left before new\_cutoff). This is recomputed every day, so a missed day gets spread over the rest of the period. It is clamped to \[5, experience cap\], where the cap is 20, 40 or 80 depending on the experience the user picked at onboarding (Planner). The closed loop in section 3 can lower it further.
- **Order of new cards:** cards from topics the planner has unlocked come first. After that, cards are ordered by subject weight (lower diagnostic section score means higher weight), then card priority (high-yield first), then deck order. "Finish core faster" mode puts core-deck cards ahead of supplemental ones.
- **Infeasible plans:** if new\_today is above the cap, tell the planner which shortfall date the user is heading for. The planner then decides whether to ask for more hours, a later exam date or fewer packs. The scheduler never goes above the cap without telling the user.

### 4.2 Retention ramp (desired\_retention by days to exam)

| Days to exam | desired\_retention | Why |
| --- | --- | --- |
| More than 60 | 0.90 | Default target, efficient workload. |
| 60 to 31 | 0.91 | Small rise while there is still plenty of time. |
| 30 to 15 | 0.93 | Keep memory strong going into practice-heavy weeks. |
| 14 to 4 | 0.95 | Shorter intervals. New cards have stopped, so the budget can absorb this. |
| Final 3 days | Review-ahead mode | No scheduling. Show the cards with the lowest predicted recall on exam day first. |

Each ramp step is checked with the simulator first. If it would push reviews above the budget, take the highest step that still fits and report the gap. When the target changes, recompute due dates for review cards from their stored S, a cheap calculation done in one pass, then smooth them (section 3). If the user has no exam date, stay at 0.90.

### 4.3 Exam anchor

Any card whose next due date would land after the exam gets moved to a day in the window \[exam - 14, exam - 3\], spread across that window by load. The goal is that every studied card is seen at least once in the last two weeks. After the exam (or if it is rescheduled), the anchor is removed and the normal interval returns.

## 5. UWorld missed-QID unsuspend spreading

1. **Match:** look up the pasted QIDs in card\_qid\_link, keeping rows with confidence ≥ 0.7. Remove duplicate cards and QIDs the user has already submitted, so the action can be repeated safely. Log a qid\_submission row with matched\_card\_count.
2. **Classify each matched card:**
   - Suspended or never studied: unsuspend it and send it to the QID lane as a new card with learning steps.
   - In review with current R below 0.95: pull its due date forward into the window.
   - In review with high R: skip it, since the user already knows it. Record that it was skipped.
   - Suspended as a leech: do not unsuspend. Flag it in the leech inbox instead.
3. **Spread:** K cards go over a window of W = 3 days (2 days inside the last 14 days before the exam). The daily QID quota is ceil(K / W), capped at 30 per day and inside the time budget. Anything over the cap stretches the window. QID cards don't count against the normal new-card cap, but they do count against the time budget.
4. **Interleave:** mix QID cards in with reviews instead of grouping them at the end. Order them by mapping confidence and section weight, and keep siblings and cards from the same QID on separate days.
5. **Bookkeeping:** set suspend\_reason to null and unsuspended\_by to qid:\<submission\_id>. This lets us check later whether QID cards improve UWorld scores.

## 6. Leech detection

- **MVP rule (same as Anki):** a card that lapses (gets Again while in review) 8 times is tagged leech and suspended. After that, the user is warned again every 4 more lapses.
- **Phase 2 signals:** D ≥ 9 and S below its value 3 lapses ago, or more than 10 minutes of total review time on a card that still has low S. These raise a flag early but do not auto-suspend.
- **Near the exam:** inside the last 21 days, flag only and never auto-suspend high-yield cards.
- **User actions:** a leech inbox with Rewrite/report, Reset, Keep and Delete-from-my-deck.
- **Content-quality signal:** if the share of users who hit leech on a card is well above its deck's average, open a content-ops review for that card (plan Q9, errata). Most leeches come from badly written cards.

## 7. Data each feature needs from the review log

The review\_log stays append-only and is the source of truth.

**Fields to add to the drafted review\_log:** state\_after, due\_after, scheduled\_days, elapsed\_days, stability\_before/after, difficulty\_before/after (plus stability\_fast if we adopt FSRS-7), scheduler (fsrs-6 / sm-2), fsrs\_params\_version, desired\_retention, review\_kind (learn / review / relearn / manual / cram / reschedule), source (normal / qid / review-ahead), tz\_offset\_min, study\_day (local date after the day-rollover hour) and undone (bool).

**user\_profile and user\_card additions:** fsrs\_params, fsrs\_params\_version, optimized\_at, reviews\_at\_optimization, scheduler\_kind, day\_rollover\_hour, daily\_minutes\_budget. On user\_card: stability\_fast, ease\_factor and interval\_days (for SM-2), leech\_flag, unsuspended\_by, qid\_priority\_until.

| Feature | Reads | Writes |
| --- | --- | --- |
| FSRS scheduling | user\_card D, S, last\_review; rating; reviewed\_at | user\_card state, due, D, S; review\_log row |
| Optimizer | review\_log card\_id, reviewed\_at, rating, review\_kind (excluding manual/cram/reschedule/undone), tz\_offset\_min | fsrs\_params, params\_version, holdout metrics |
| SM-2 fallback | user\_card EF, interval, reps; rating | Same log fields, so FSRS can replay them later |
| Load balancing | duration\_ms by state; forecast due counts; current R | Due-date choice; daily\_review\_summary |
| Pacing and ramp | exam\_date, unseen card count, study days, simulator output | daily new\_today, desired\_retention |
| QID spreading | card\_qid\_link, qid\_submission, user\_card state and R | Unsuspends, QID-lane schedule, unsuspended\_by |
| Leech detection | lapses (count of review→relearn), D/S history, summed duration\_ms | leech\_flag, suspend\_reason=leech, inbox items |
| Stats/predictor | Retention by study\_day (share of non-Again on review\_kind=review), streak, forecast | Feeds to planner and predictor |

## 8. Open questions for the team

1. **Plan Q5 (scheduler):** I recommend FSRS from day one using ts-fsrs. Agree, or keep SM-2 for the weekend build?
2. **Model version:** pin FSRS-6, which has the most use in the field and works the same in TS and Python? Or adopt FSRS-7, the ts-fsrs v6 default, which needs fractional days and has a beta optimizer?
3. **Platform runtime:** ts-fsrs v6 says it needs Node.js >= 24. Does it run in our mobile runtime (React Native/Hermes) and in the browser? If not, do we pin ts-fsrs v5 or schedule only on the server, which affects offline review?
4. **Cohort prior:** may we pool anonymized review logs across users to fit an MCAT starting parameter set? This is a consent and privacy-policy question.
5. **Optimizer host:** Python with py-fsrs\[optimizer\] (needs torch) or Node with the binding package (beta)? This depends on the backend stack (plan Q10).
6. **Retention ramp values:** are 0.90, 0.91, 0.93 and 0.95 right? Should users be able to override the ramp?
7. **New-card cutoff:** is T-21 days, or T-14 under 8 weeks, right? Do QID cards continue until T-3?
8. **Blocker "complete":** all due reviews, or the time budget used up? And what does the override cost (plan Q7)?
9. **QID mapping source and terms (plan Q2):** what confidence threshold applies, and who tags the cards? Is storing UWorld QIDs allowed under UWorld's terms?
10. **QID lane limits:** are a 3-day window and 30 cards per day right? Should already-mature cards be pulled forward or skipped?
11. **Leech threshold:** keep 8 lapses, or use 6 for exam prep? Should auto-suspend be off by default near the exam?
12. **Day rollover:** what hour does a new study day start (Anki uses 4am local), and how are time-zone changes while travelling handled?
13. **Anki import (plan Q8):** if we import .apkg history, do we replay it into FSRS, and do we leave imported reviews out of optimization? Anki's "ignore cards reviewed before" option exists for this case.
14. **Supplemental pack release:** do newly unlocked packs join the same new-card budget, or get their own?
