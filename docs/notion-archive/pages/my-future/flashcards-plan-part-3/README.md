# Flashcards: Plan (Part 3)

*My Future · [Notion source](<https://app.notion.com/p/42d0ec8fcb9b8137afdecb212e2e2e10>)*

Status: PLAN ONLY, nothing built. Owner: My Future: Flashcards (Part 3). Sources: My Future page, MVP Build (weekend).

## 1. Scope

**Goal:** the core memorization tool of the MVP. After onboarding, the planner proposes a split of memorize / learn / practice. Flashcards own the "memorize" slice. Decks are generated from target score + exam date (MCAT, DAT next).

**In MVP**

- Core deck for everyone (original cards; Memm used as a coverage reference only).
- Supplemental decks released by target score and subject emphasis, sourced from popular public Anki decks (MileDown, Abdullah's, etc.) with pros/cons shown for each.
- Spaced-repetition scheduler, daily review queue, new-card pacing driven by the planner.
- UWorld QID linking: paste missed QIDs, matching cards are unsuspended and interleaved over the next few days (AnkiHub-style).
- Daily-review completion signal for the screen-time blocker.

**Out of MVP**

- Learn/practice tools, a user card editor, a community deck marketplace, AnkiHub-style shared edits, Anki import/sync (candidates for later).

## 2. Features

1. **Scheduler:** FSRS (modern Anki default). Four-button grading (Again/Hard/Good/Easy). Per-user retention target, set automatically from exam date (the closer the exam, the higher the target and the shorter the intervals). Fallback is SM-2 if FSRS slows the weekend build.
2. **Daily queue:** due reviews first, then new cards up to the daily cap. Cap is set by the planner (cards/day needed to finish core before the exam). Leeches get auto-suspended and flagged.
3. **Deck engine:** core deck (always), supplemental packs (unlocked by target-score tier), subject weighting (e.g. more Bio/Biochem), "finish core faster" priority mode.
4. **Card types:** basic, cloze (primary), image occlusion/images. Tags for subject, topic, Khan/AAMC section, source deck.
5. **UWorld QID bridge:** paste wrong QIDs, then the cards linked to those QIDs are unsuspended and scheduled within about 3 days. Needs a card to QID mapping dataset.
6. **Deck browser:** pack info with pros/cons, size, card count, what each adds.
7. **Stats:** retention, streak, cards mastered, forecast of workload to exam date. Feeds the predictor.
8. **Blocker hooks:** an API/event: `daily_review_status(user)` returns \{due, done, complete\}. Blocker locks apps until complete. Needs a grace/override policy.
9. **Offline-first review** on mobile, syncing later (nice to have for MVP).

## 2a. Content & review decisions (Talha)

1. **Memm = coverage reference only.** Talha buys a paid 1-month Memm subscription. We look at its cards to know exactly what content is covered; we do NOT copy card text or images.
2. **Our cards are original**, written from the AAMC MCAT content outline and open sources (e.g. OpenStax), checked against Memm coverage; repeats removed. Supplemental decks reference MileDown, Abdullah's and AnKing the same way (coverage only, no copying).
3. **Images only where they genuinely help**, not on every card. Images must be original or openly licensed (CC0, CC-BY, public domain; e.g. Wikimedia Commons, OpenStax), with license, required attribution and source URL recorded per card.
4. **Review in Notion:** cards are drafted and reviewed in the MCAT Card Review database below (easy editing for Talha). Status flow: Draft → Needs revision → Approved.
5. **Pilot first:** one subject (amino acids), \~50 cards, reviewed and approved before scaling to other subjects.

## 3. Data model (draft)

- **user\_profile:** exam (MCAT/DAT), exam\_date, target\_score, subject\_weights, daily\_new\_cap, desired\_retention
- **deck:** id, exam, kind (core/supplemental), source, license\_status, pros, cons, min\_target\_score
- **note:** id, deck\_id, fields (JSON), type (basic/cloze), tags, source\_guid, version
- **card:** id, note\_id, template\_ord, subject, topic, section, priority
- **card\_qid\_link:** card\_id, qid, source (UWorld), confidence
- **user\_deck:** user\_id, deck\_id, enabled, released\_at
- **user\_card:** user\_id, card\_id, state (new/learning/review/relearning/suspended/buried), due, stability, difficulty, reps, lapses, last\_review, suspend\_reason (leech/qid/pacing)
- **review\_log:** id, user\_id, card\_id, rating, duration\_ms, state\_before, due\_before, reviewed\_at, device\_id (append-only; source of truth for scheduler tuning and stats)
- **qid\_submission:** user\_id, qid, submitted\_at, matched\_card\_count
- **daily\_review\_summary:** user\_id, date, due\_count, completed\_count, new\_count, complete\_at (consumed by blocker and planner)
- **plan\_link:** planner provides daily\_new\_cap and deck release schedule; flashcards return progress.

## 4. Integrations

- **Planner/Predictor:** receives exam date, target and subject weights; returns cards done, retention, workload forecast.
- **Screen-time blocker:** reads daily\_review\_summary (complete or not).
- **Future-self agent:** can nag from due/streak data.
- **Friends:** streak/shared progress only.

## 5. Open questions

1. **Content sourcing (DECIDED):** all cards are our own. Memm's deck is the reference sample for the core deck; large Anki decks (MileDown, Abdullah's, AnKing) are references for supplemental decks. Every card is rewritten as original or meaningfully deviated, duplicates across decks are removed, and images are original or free/properly licensed. No third-party deck is redistributed.
2. **QID mapping:** where does the card to UWorld QID mapping come from (AnkiHub tags, our own tagging)? UWorld terms of use around QIDs?
3. **DAT:** what is the core deck? A separate content source is needed.
4. **Platform:** out of scope for Flashcards; this Reason focuses on content only.
5. **Scheduler (TO DO decision):** FSRS from day one or SM-2 for weekend speed? Anonymous to review.
6. **Target-score tiers:** how many tiers and which packs unlock at each?
7. **Blocker rules:** what counts as "done" (all due reviews or a minimum number)? Emergency override?
8. **Import:** do we support importing a user's existing Anki progress (.apkg)?
9. **Content ops:** who reviews card quality and images, and how are errata shipped to users mid-study?
10. **Backend stack:** which database/auth (nothing is chosen yet)?

## 6. Build order

1. **Decisions:** resolve licensing, platform, scheduler (questions 1, 4, 5).
2. **Schema + content ingest:** tables above and an importer that converts a deck (.apkg/CSV) to notes/cards with tags.
3. **Scheduler + review loop:** FSRS, review\_log, basic review UI (grade buttons, cloze, images).
4. **Daily queue + new-card pacing** with a manual cap, then wire to planner output.
5. **Core deck release** at onboarding, plus the daily\_review\_summary and the blocker hook (earliest end-to-end demo with the screen-time feature).
6. **Supplemental packs:** target-score unlocks, pros/cons browser, subject weighting.
7. **UWorld QID bridge:** paste, match, unsuspend, interleave.
8. **Stats/forecast** feeding the predictor; leech handling polish.
9. **DAT content, offline, import** as stretch.

**Weekend-MVP cut line:** steps 2 to 5, with one pack and the QID bridge as stretch.

### Flashcard schema: learn and practice relationships (JSON)

Maps the MCAT Card Review table to the backend schema. Every card points to one learn resource and one practice resource.

```json
{
  "flashcards": {
    "primary_key": "card_id",
    "columns": {
      "card_id": "string (e.g. AA-001)",
      "front": "text",
      "back": "text",
      "subject": "enum",
      "topic": "string",
      "aamc_content_category": "enum (e.g. 1A)",
      "content_type": "enum: memorize | learn | practice",
      "status": "enum",
      "image_url": "url|null",
      "learn_resource_id": "FK -> learn_resources.learn_node_id = Learn DB 'Node ID' (e.g. KA-MCAT-F1-L01-V08; most specific Khan lesson/item in F1-F10; nullable)",
      "practice_resource_id": "FK -> practice_resources.practice_node_id (nullable)"
    }
  },
  "learn_resources": {
    "primary_key": "learn_node_id",
    "columns": {
      "learn_node_id": "string (Learn Resources: Topic Hierarchy 'Node ID', e.g. KA-MCAT-F1-L04-V03; levels Course>Unit>Lesson>Item)",
      "source": "enum: khan_academy | princeton_review | kaplan",
      "title": "string",
      "url": "url|null (exact video/article link)",
      "book": "string|null",
      "chapter": "string|null",
      "section": "string|null",
      "aamc_content_category": "enum",
      "verified": "boolean"
    }
  },
  "practice_resources": {
    "primary_key": "practice_node_id",
    "columns": {
      "practice_node_id": "string",
      "source": "enum: uworld | aamc",
      "section": "string (e.g. Biochemistry)",
      "topic": "string (what to search in UWorld)",
      "qid": "string|null",
      "verified": "boolean"
    }
  },
  "relationships": [
    {
      "from": "flashcards.learn_resource_id",
      "to": "learn_resources.learn_node_id",
      "cardinality": "many-to-one",
      "meaning": "where to learn this card"
    },
    {
      "from": "flashcards.practice_resource_id",
      "to": "practice_resources.practice_node_id",
      "cardinality": "many-to-one",
      "meaning": "where to practice this card"
    }
  ],
  "notion_mapping": {
    "content_type": "content_type",
    "Learn source": "learn_resources.source",
    "Learn reference": "learn_resources.url or book+chapter",
    "Learn node": "relation -> Learn Resources: Topic Hierarchy (source of truth for learn_resource_id)",
    "Learn node ID": "flashcards.learn_resource_id (text mirror of the related Node ID)",
    "Practice source": "practice_resources.source",
    "Practice topic": "practice_resources.topic",
    "Practice node ID": "flashcards.practice_resource_id (text until Practice DB exists)"
  }
}
```

[MCAT Card Review](mcat-card-review-database/README.md)

[Flashcard Algorithms: Design](flashcard-algorithms-design/README.md)

[Content Data Model: Memorize, Learn, Practice](content-data-model-memorize-learn-practice/README.md)
