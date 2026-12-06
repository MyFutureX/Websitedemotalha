# Planner: Plan (Part 1)

*My Future · [Notion source](<https://app.notion.com/p/42d0ec8fcb9b81f68069e901893831a5>)*

Status: PLAN ONLY, nothing built. Owner: Planner-Tracker-Predictor (Part 1). Scope: MCAT only. Inputs: Talha's direction (diagnostic first, milestone goals instead of upfront prediction, learn resources as selectable choices like [mcat.tools](http://mcat.tools)). Copy structure, not content, from third-party sources (Bremm sheets, [mcat.tools](http://mcat.tools)).

## Principles

- Everyone starts with a diagnostic. No score prediction before real data.
- Goals = exam milestones (each full-length is a checkpoint toward target score).
- We don't build learn content. Users pick the resources they already use; the plan schedules them and drives our flashcard tool daily.
- Adjust weekly from what actually happened, not from the original plan.

## 1. Onboarding flow

1. Exam: MCAT (locked for MVP; DAT later).
2. Test date (or "not booked" → we suggest a target window, default 4 months out).
3. Target score (472-528; quick picks 510 / 515 / 520+).
4. Weekly study hours + study days per week (+ days off/blackout dates).
5. Learn resources (multi-select, like [mcat.tools](http://mcat.tools)): Kaplan books, Khan Academy videos, UWorld QBank, AAMC Official Prep (Section Banks, Question Packs, FLs 1-5, Sample/Unscored), Blueprint/Altius/Jack Westin CARS, other (free text). For each: owned yes/no.
6. Prior Anki/flashcard experience (none / some / daily user) → sets starting new-card load.
7. Diagnostic (mandatory): AAMC Sample Test (unscored, free) recommended as "Exam 0"; alt: AAMC FL1 or another full-length if already taken. User enters total + 4 section scores (C/P, CARS, B/B, P/S) and optionally missed question topics. If not taken yet, plan day 1 = take diagnostic; nothing else unlocks beyond a light "start memorizing" card set.
8. Confirm plan screen: phases, milestone dates, daily load preview.

## 2. Plan generation logic

- Weeks available = test date - today. Hours = weeks × weekly hours.
- Phases (defaults, scaled to weeks available):
  - Content review: \~50% (Kaplan/Khan chapters scheduled by weakest diagnostic section first).
  - Practice: \~30% (UWorld blocks, AAMC section banks/question packs).
  - Full-lengths: \~20% (1 FL/week, final 2 weeks AAMC FLs, last FL ≥5 days before exam).
  - Memorization (flashcards) runs daily in all phases.
- Section weighting: lower diagnostic section score → more content hours + more new cards for that section.
- Resource mapping: each chosen resource is a list of units (chapters, videos, blocks, exams) with an estimated minutes value; the scheduler fills each study day up to the user's hours. Resources not owned are skipped.
- Flashcard load: new cards/day = deck remaining ÷ days of content phase, capped by experience (e.g. 20 / 40 / 80); reviews estimated from Flashcards tool. Content units unlock matching card tags (e.g. finishing Kaplan Bio ch.3 → unsuspend that topic's cards).
- Short timelines (\<8 weeks): compress content, start FLs earlier, warn user.

## 3. Exam-milestone goals (instead of prediction)

- Baseline = diagnostic score. Target = user's goal.
- Milestones = each scheduled full-length with a checkpoint goal on a straight line from baseline to target (e.g. 500 → 515 over 6 FLs ≈ +2.5/exam), by section too.
- Progress view: chart of actual FL scores vs milestone line; status per milestone: ahead / on track / behind.
- Behind 2 milestones in a row → suggest more hours, shift focus to weak section, or move test date.
- After 3+ FLs we may show a soft "trend" range (later, labeled as estimate, not a promise).

## 4. Daily tracker

- Today list: content units, practice blocks, flashcards (new + due), each with est. minutes.
- Check-in per item: done / partial / skipped (one tap). Optional: UWorld/AAMC block % and missed question IDs or topics.
- Missed topics → Flashcards tool unsuspends/prioritizes related cards.
- Streak + hours logged feed interventions.

## 5. Weekly rebalance

- Weekly (default Sunday): roll skipped/partial items forward, drop or compress low-priority items if over capacity, re-weight sections from latest FL/section bank results, recompute milestone line if test date changes.
- Show a short "this week vs last week" summary; user approves or edits.

## 6. Data to other parts

- Flashcards (Part 3): unlocked topics, daily new-card target, missed-question topics, phase.
- Screen-time blockers: scheduled study blocks/times, today's remaining load.
- Future-self text agent: streak, skipped items, milestone status (behind/ahead), next FL date.
- Friend accountability: weekly completion %, milestone hits (opt-in sharing).

## 7. MVP scope

In: MCAT onboarding, mandatory diagnostic entry, resource selection (static resource catalog with unit lists + minute estimates), plan generator, today list + check-in, FL score entry + milestone chart, simple weekly rebalance, hand-off events to Flashcards.<br>Out (later): DAT, hard score prediction, in-app learn content, auto-import from UWorld/AAMC, calendar sync, adaptive ML.

## 8. Open questions

- Resource catalog: who builds unit lists + time estimates (Kaplan chapters, Khan videos, UWorld counts)? Licensing of names/structure only.
- Diagnostic: is the AAMC Sample Test the default, or FL1? Allow skip for users who already have a score?
- Milestone curve: straight line vs front-loaded gains?
- Rebalance: automatic or user-approved (planned: user-approved)?
- Daily hours by weekday vs flat weekly hours?
- How strict when the user falls far behind: suggest date change automatically?

## 9. Build both: [mcat.tools](http://mcat.tools)-style generator + Bremm-style tracker

Copy structure, not content or branding.

### A. Plan generator ([mcat.tools](http://mcat.tools)-style)

- Inputs: test date, start date, study days/week, hours per weekday, days off, diagnostic score, target score.
- Resource picker: checklist (Kaplan 7-book set, Khan videos, UWorld, AAMC bundle, CARS resources, our Flashcards deck as default memorization source). Each resource = ordered unit list with minutes.
- Output: day-by-day calendar (every date: units, practice blocks, card counts, FL/review/rest days), plus week and phase views. Regenerates on input change; done items stay done.

### B. Tracker (Bremm-style)

- Daily checklist: each scheduled item, done/partial/skipped.
- Content log: unit, date done, confidence 1-3, notes.
- Flashcard log: new, reviews, retention (pulled from Flashcards tool).
- Practice log: source, block/ID, score %, missed question IDs + topics, reviewed checkbox.
- Score history: diagnostic + every FL (total + 4 sections) vs milestone goals.
- Weekly summary: hours planned vs done, completion %, cards, avg practice %.

## 10. Goal integration across MVP parts

One daily "pace status" (on pace / slipping / off pace) from week completion %, flashcard backlog, latest FL vs milestone goal.

- Flashcards (Part 3): plan sets daily new-card target and unlocked topics; missed UWorld/AAMC IDs unsuspend/prioritize mapped cards; backlog feeds pace.
- Screen-time blocker: locks apps during study blocks; stricter when slipping/off pace (stays on until today's cards + one block done).
- Future-self text agent: triggered by pace changes, skipped days, upcoming FL, milestone hit/miss; speaks to the user's target score.
- Friend accountability: share target, test date, weekly completion %, milestones hit; friend pinged when off pace 2+ days (opt-in).
- Events: plan\_generated, item\_checked, practice\_logged(missed\_ids), fl\_score\_entered, milestone\_status\_changed, pace\_status\_changed, week\_rebalanced.

Added open questions: who maps question IDs to cards (Flashcards owner)? Default friend sharing level?

## 11. AAMC content outline as the backbone (source: AAMC "What's on the MCAT Exam?", 2020 PDF)

Key findings from the AAMC outline:

- Structure: 4 sections, then foundational concepts (FC 1-10), then content categories (1A-10A, 31 total), then topics. The three science sections also test 4 Scientific Inquiry & Reasoning Skills. CARS has no content categories.
- Bio/Biochem (B/B): FC1 55%, FC2 20%, FC3 25%. Categories 1A-1D, 2A-2C, 3A-3B. By discipline: biology 65%, biochemistry 25%, general chemistry 5%, organic chemistry 5%.
- Chem/Phys (C/P): FC4 40%, FC5 60%. Categories 4A-4E, 5A-5E. By discipline: general chemistry 30%, biochemistry 25%, physics 25%, organic chemistry 15%, biology 5%.
- Psych/Soc (P/S): FC6 25%, FC7 35%, FC8 20%, FC9 15%, FC10 5%. Categories 6A-6C, 7A-7C, 8A-8C, 9A-9B, 10A. By discipline: psychology 65%, sociology 30%, biology 5%.
- Skills (each science section): Skill 1 knowledge 35%, Skill 2 reasoning 45%, Skill 3 research design 10%, Skill 4 data/statistics 10%.
- CARS: Foundations of Comprehension 30%, Reasoning Within the Text 30%, Reasoning Beyond the Text 40%. Passages are 50% humanities, 50% social sciences.
- Biochemistry counts for about 25% of both B/B and C/P, so it gets extra weight across sections.

Changes to the plan:

- Use one shared outline as the master list. Every scheduled item, flashcard deck, practice question and log entry is tagged section › FC › category (e.g. B/B › FC1 › 1A Proteins/amino acids). Resource units (Kaplan chapters, Khan videos, UWorld subjects) map onto categories; a unit can map to more than one. Seed data: the 31 categories with their titles and FC weights. The topic lists stay ours to write; we don't paste AAMC text.
- Plan generator: within a section, content time is split by FC exam weight × the user's weakness (from diagnostic category or discipline scores where available, otherwise even) × how much of the content they say they've already covered. CARS and Skills 2-4 have no content to memorize, so they get practice time (daily CARS passages, research/stats practice blocks), not flashcards.
- Bremm-style tracker: the content checklist becomes a 31-row category grid with columns for resource units done, cards unlocked/mature, practice accuracy, missed-question count and a red/yellow/green status. Content log entries pick a category. CARS gets its own log for passage type and question type (the 3 CARS skills).
- Weak-area weighting: weekly rebalance ranks categories by (100 − accuracy) × FC weight, keeps the top 3-5 as weak areas, adds review blocks and new cards for them, and shows them on the today-list.
- Flashcard deck mapping: decks are organised by section › category (31 subdecks plus a skills/equations deck). Finishing a content unit unlocks that category's cards. Category mastery = % of cards mature.
- Missed-question tagging: each missed question is logged with ID, category and skill (1-4), plus a reason (content gap, misread, reasoning, timing). Content gaps unsuspend that category's cards. Skill 2-4 misses schedule practice instead of flashcards. FL score reports roll up to category and skill heat maps.
- Milestones: the main goals stay as FL total and section scores. Each category also gets a "≥ 70% practice accuracy" goal, and pace status counts it alongside those.

Open questions added: Do we pay for or partner on resource-to-category mapping data (Kaplan/UWorld), or tag it by hand for MVP? AAMC FL reports give categories by FC, so is per-FC weakness enough for MVP?

## 12. Tracker foundation + resource mapping (Kaplan, Princeton Review, Khan) to AAMC categories

Direction (Talha): the Bremm tracking sheet is the foundation of the tracker; the AAMC outline (section 11) makes it more robust; flashcards map to the same categories so users can study a whole subject, one foundational concept, one category, or one book chapter / Khan lesson; Kaplan, Princeton Review and Khan are mapped as plan resources; [mcat.tools](http://mcat.tools) is the rough starting point for the planner.

### A. How the layers fit

- Tracker = Bremm structure (daily checklist, content log, Anki/flashcard log, practice log, score history). We keep its columns and flow as the base screens.
- AAMC outline = the shared tag set on every row: section › FC › category (31) › topic. This is what makes the tracker sortable, weighted and able to show weak areas.
- Resources = Kaplan / Princeton Review chapters and Khan lesson groups. Each unit carries one or more category tags and a minutes estimate, so the planner can schedule it and the tracker can roll it up per category.
- Flashcards = the same tags, so finishing a unit unlocks exactly those cards, and missed questions find the right cards.
- Planner = [mcat.tools](http://mcat.tools)-style flow (test date, hours, resources picked, diagnostic, then a day-by-day calendar and rebalancing). We copy the input → calendar → rebalance flow, not their content or AI coach.

### B. Flashcards: study at any level

- Every card tagged: section › FC › category › topic, plus resource units (e.g. Kaplan Biochem ch.2, PR Biochem "Amino Acids and Proteins", Khan U6 "Enzyme kinetics").
- Study scopes in the Flashcards tool: whole section (e.g. C/P), one FC (FC5), one category (5D), one topic, or "the chapter/video I just finished".
- Default daily session stays plan-driven (due + new from unlocked categories); a scoped session is optional and still counts toward today's card target.
- Weak-area shortcut: one tap to study the top 3-5 weak categories from the weekly rebalance.
- Mastery shown per category (% mature) in both the Flashcards tool and the tracker grid.

### C. Resource catalog (seed data, names and chapter titles only)

- Kaplan MCAT Complete 7-Book Subject Review (2025-2026; same chapter titles in 2023-24 and 2026-27 editions): Biology, Biochemistry, General Chemistry, Organic Chemistry, Physics and Math, Behavioral Sciences (12 chapters each), CARS (11 chapters). Kaplan's own "Chapter Profiles" list the AAMC categories each chapter covers, so owners can verify our tags.
- Princeton Review MCAT Subject Review Complete Box Set (5th ed., Nov 2025; Biology 4th, Biochemistry 3rd): Biology, Biochemistry, General Chemistry, Organic Chemistry, Physics and Math, Psychology and Sociology, CARS. Public listings give chapter titles; chapter numbers vary by edition (ch.1 is "MCAT Basics"), so we key by title + edition.
- Khan Academy MCAT (free): 15 units. Unit 1 intro; Units 2-5 practice passages (B/B, C/P, P/S, CARS); Units 6-15 are Foundation 1-10, i.e. exactly FC1-FC10. Lesson groups inside each unit map to categories (table below). Each lesson group = one plan unit with summed video minutes.
- Practice resources (already in plan): UWorld, AAMC Official Prep, Khan practice passages (Units 2-5) go in the practice phase, tagged by FC.

### D. Category mapping (MVP v1; K = Kaplan chapter number, PR = Princeton Review chapter title, Khan = unit › lesson groups)

| Cat | Short label | Kaplan | Princeton Review | Khan Academy |
| --- | --- | --- | --- | --- |
| 1A | Proteins, amino acids, enzymes | Biochem 1, 2, 3 | Biochem: Amino Acids and Proteins; Bio: Biologically Important Molecules | U6: Amino acids and proteins; Protein analysis; Enzyme structure and function; Enzyme kinetics |
| 1B | Gene to protein | Biochem 6, 7 | Bio: Molecular Biology; Biochem: Nucleic Acids | U6: DNA and replication; Transcription and translation; Gene control; Genetic mutations; DNA technology |
| 1C | Inheritance, genetic diversity | Bio 2 (meiosis), 12 | Bio: Genetics and Evolution | U6: Mendelian genetics; Meiosis and other inheritance; Evolution and population dynamics |
| 1D | Bioenergetics, metabolism | Biochem 4, 5, 9, 10, 11, 12 | Biochem: Carbohydrates; Carbohydrate Metabolism; Lipids; Thermodynamics and Kinetics | U6: Bioenergetics; Overview of metabolism; Carbohydrates; Carbohydrate metabolism; Krebs and ox phos; Fat and protein metabolism |
| 2A | Cells, membranes, tissues | Bio 1; Biochem 8 | Bio: Eukaryotic Cells | U7: Cell membrane; Transport; Cell-cell interactions; Eukaryotic cells; Cytoskeleton |
| 2B | Prokaryotes, viruses | Bio 1 (prokaryotes/viruses sections) | Bio: Microbiology | U7: Prokaryotes/bacteria; Viruses |
| 2C | Division, differentiation | Bio 2, 3 | Bio: Eukaryotic Cells (cell cycle); Reproductive Systems | U7: Cellular division; Meiosis and embryology; Cellular development |
| 3A | Nervous + endocrine | Bio 4, 5 | Bio: Nervous and Endocrine Systems | U8: Nervous system; Neural cells; Membrane potentials; Synapses; Endocrine system |
| 3B | Organ systems | Bio 6-11 | Bio: Circulatory, Lymphatic, Immune; Excretory and Digestive; Muscular and Skeletal; Respiratory and Skin; Reproductive | U8: Respiratory through Integumentary (circulatory, blood, lymph, immune, GI, renal, reproductive, muscle, bone, skin) |
| 4A | Motion, forces, work, energy | Phys 1, 2 | Phys: Kinematics; Mechanics | U9: Vectors; Translational motion; Newton's laws; Work and energy |
| 4B | Fluids, gases | Phys 4; Gen Chem 8 | Phys: Fluids and Elasticity of Solids; Gen Chem: Gases | U9: Fluids at rest; Fluids in motion; Gas phase |
| 4C | Electrochem, circuits | Phys 5, 6; Gen Chem 12 | Phys: Electrostatics; Electricity and Magnetism; Gen Chem: Electrochemistry | U9: Electrostatics; Current and resistance; Capacitors; Magnetism; Electrochemistry |
| 4D | Light, sound, spectroscopy | Phys 7, 8; Orgo 11 | Phys: Oscillations and Waves; Sound; Light and Geometrical Optics; Orgo: Lab Techniques (spectroscopy) | U9: Sound; Light and EM; IR/UV-Vis; Proton NMR; Lenses; Mirrors; Reflection and refraction |
| 4E | Atoms, nuclear, periodic trends | Phys 9; Gen Chem 1, 2, 4, 11 | Gen Chem: Chemistry Fundamentals; Atomic Structure and Periodic Trends | U9: Atomic nucleus; Electronic structure; Periodic table; Stoichiometry; Redox |
| 5A | Water, solutions, acids/bases | Gen Chem 9, 10 | Gen Chem: Acids and Bases; Biochem: Acid/Base Chemistry | U10: Acid/base equilibria; Titrations; Solubility equilibria |
| 5B | Bonding, molecules, isomers | Gen Chem 3; Orgo 2, 3 | Gen Chem: Bonding and Intermolecular Forces; Orgo: Structure and Stability | U10: Dot structures; Stereochemistry; Covalent bonds |
| 5C | Separations | Orgo 12; Biochem 3 (analysis) | Orgo: Lab Techniques (separations) | U10: Separations and purifications |
| 5D | Biomolecule structure + reactivity | Orgo 1, 4-10; Biochem 1, 4, 5 | Orgo: Fundamentals/Nomenclature; Reactions; Biologically Important Molecules | U10: Nucleic acids/lipids/carbs; Amino acids; Proteins; Carbohydrates; Alpha-carbon; Aldehydes/ketones; Alcohols; Carboxylic acids and derivatives |
| 5E | Thermodynamics, kinetics, equilibrium | Gen Chem 5, 6, 7; Phys 3; Biochem 2 | Gen Chem: Thermodynamics; Phases; Kinetics; Equilibrium; Biochem: Thermodynamics and Kinetics | U10: Enzymes; Reaction rates; Equilibrium; Bioenergetics; Thermodynamics; Thermochemistry |
| 6A | Sensing | Beh Sci 2 | P/S: Sensation, Perception, and Cognition | U11: Sensory perception; Sight; Sound; Somatosensation; Taste and smell |
| 6B | Making sense (cognition, memory, language) | Beh Sci 3, 4 | P/S: Sensation, Perception, and Cognition; Learning, Memory, and Development | U11: Sleep/consciousness; Drug dependence; Attention; Memory; Cognition; Language |
| 6C | Emotion, stress | Beh Sci 5 | P/S: Personality, Motivation, and Emotion; Psychological Disorders and Stress | U11: Emotion; Stress |
| 7A | Individual influences (biology, personality, disorders) | Beh Sci 1, 6, 7 | P/S: Behavioral Neuroscience; Biological Processes in the Brain; Personality...; Psychological Disorders... | U12: Biological basis of behavior; Human development; Behavior and genetics; Motivation; Personality; Psychological disorders |
| 7B | Social processes | Beh Sci 8 | P/S: Social Psychology | U12: Social psychology; Socialization; Normative behavior |
| 7C | Learning, attitude change | Beh Sci 3, 8 | P/S: Learning, Memory, and Development | U12: Learning; Attitude and behavior change |
| 8A | Self-identity | Beh Sci 6 | P/S: Personality, Motivation, and Emotion | U13: Self-identity |
| 8B | Social thinking | Beh Sci 10 | P/S: Social Psychology | U13: Perception, prejudice, and bias |
| 8C | Social interactions | Beh Sci 9 | P/S: Social Psychology | U13: Social behavior; Social interactions; Animal social behavior; Discrimination |
| 9A | Social structure | Beh Sci 11 | P/S: Sociological Theories and Social Institutions | U14: Social structures; Culture |
| 9B | Demographics | Beh Sci 11 | P/S: Culture, Demographics, and Social Inequality | U14: Demographics |
| 10A | Social inequality | Beh Sci 12 | P/S: Culture, Demographics, and Social Inequality | U15: Social inequality |
| Skills 2-4 | Research design, data, math | Phys 10, 11, 12 | P/S: Research Methods and Study Design; Gen Chem: MCAT Math appendix | U2-U4 practice passages |
| CARS | Comprehension, within, beyond | CARS 1-11 | CARS book (chapter list to confirm from a copy) | U5: CARS practice passages |

Mapping rules: a unit can carry several tags (first tag = primary, used for scheduling order); the tracker counts a category "covered" when all its primary units in the user's chosen resources are done. Users who pick two resources (e.g. Kaplan + Khan) get one primary unit per category scheduled and the other as optional "reinforce" items, so time isn't doubled.

### E. Planner changes from this

- Resource picker shows these three plus UWorld/AAMC; picking one loads its units with tags + minutes. Minutes v1: Kaplan/PR = page count × \~2.5 min/page (tunable); Khan = summed video length per lesson group (pull from the public course pages).
- Scheduling order = by category, not by book: weakest FC first (from diagnostic), then exam weight, interleaving sections across the week (e.g. B/B + C/P + P/S each week, CARS daily).
- Each content day: 1-2 units + flashcards for categories already unlocked + 1 CARS passage once practice phase begins (earlier if CARS is the weak section).
- Tracker grid (Bremm base) shows per category: units done / total for the user's resources, cards mature %, practice accuracy, misses, R/Y/G.
- Starting point from [mcat.tools](http://mcat.tools): same onboarding inputs, same diagnostic-first gate, same day-by-day output and auto-rebalance; our differences are category tagging end to end, our own flashcard tool, and the pace status feeding blocker / future-self texts / friends.

### F. Open questions

- Which editions do we support at launch (Kaplan 2025-26 + 2026-27; PR 5th ed.)? Older editions get a "closest match" fallback.
- Who does the tag pass on Kaplan/PR sections and Khan lessons (manual for MVP, about 1-2 days of work)? Should a Kaplan owner check it against the Chapter Profiles?
- Khan video minutes: scrape public pages once and store them, or estimate per lesson group?
- Licensing: we store only book names, chapter titles and our own tags (no book text). Do we need a legal check before showing chapter titles in-app?

## 13. Auto-tagging, latest editions, Khan video lengths

Direction (Talha): use the most recent edition we can access; tag automatically; pull Khan video lengths; no legal check needed (we show a link to the Khan video, or the exact book + chapter where the info lives).

### A. Decisions

- **Editions:** one edition per publisher, the newest with a public chapter list. Kaplan = **2027-2028** (July/Aug 2026; chapter titles identical to 2026-27 per library catalog records). Princeton Review = **5th ed. box set** (Nov 2025; Biology 4th, Biochemistry 3rd, CARS 4th). Older editions use the same chapter titles, so no fallback logic for MVP.
- **Location shown to users:** Khan = direct link to the lesson / video. Books = "Kaplan Biochemistry Review 2027-28, ch.2 Enzymes" (book, chapter number, chapter title). Section-level (e.g. §2.3) is added when we have the book's section list; owners can confirm from their copy.
- **Tagging is automatic** (below). This replaces the "1-2 days of manual tagging" item from 12F.

### B. How auto-tagging works

1. Category dictionary: each of the 31 AAMC categories gets the keywords from its AAMC topic list (e.g. 4C = electrostatics, circuits, magnetism, electrochemistry).
2. Khan: the course tree already groups lessons by Foundation (Unit 6-15 = FC1-10), so each lesson only has to pick a category inside its FC. Lesson title → category by keyword rule; every one of the 132 content lessons and 1,086 video listings resolved to exactly one category, zero unresolved.
3. Books: chapter title (and later section titles) → one or more categories by the same dictionary; first match = primary tag. Tested on this data: the keyword pass alone matched the reviewed tags on 62 of 72 Kaplan chapters and 37 of 52 Princeton Review chapters; the rest were extra or missing secondary tags (e.g. Kaplan Orgo ch.6 picked up 4C/4E from "Oxidation-Reduction"), fixed with a small override table (10 Kaplan, 15 PR entries) that the tables below already use.
4. Flashcards and missed questions: cards inherit tags from the unit/lesson they were made from; a missed question is tagged from its source (UWorld/AAMC subject + topic) with the same dictionary, falling back to an LLM classifier with the 31 category descriptions when keywords miss.
5. Confidence: one keyword match = auto-accept; multi-category or zero match = queue for a 1-click review. Measured review load: about 25 of 124 chapters needed a one-line override, roughly an hour, not a 1-2 day manual pass.
6. Re-run on each new edition: fetch chapter list → tag → diff against last edition → only changed chapters go to review.<br>Why not 100% hands-off: chapter titles are coarse (e.g. Kaplan Bio ch.10 "Homeostasis" covers renal + skin + thermoregulation, all 3B, fine; Biochem ch.11 spans 1D and 5D). Multi-tags handle that; section-level titles would make it exact.

### C. Khan Academy MCAT: video lengths (pulled Dec 5, 2026)

- Pulled from Khan's public course pages: **1,006 unique videos, 142.9 hours** (1,086 listings; 80 videos appear in two lessons, e.g. "Carbohydrates" in U6 and U10). Every video returned a length.
- Plan minutes per lesson = sum of its video lengths × 1.5 (pause, notes, rewatch; tunable). Duplicates count once per user: a video already watched is skipped when it reappears.
- Stored per video: id, title, link, seconds, lesson, unit, category. Refresh monthly (Khan updates the course).

### D. Category totals (auto-tagged)

| Cat | Khan video time | Kaplan 2027-28 chapters | Princeton Review 5th ed. chapters |
| --- | --- | --- | --- |
| 1A | 2h 21m | Biochemistry ch.1 "Amino Acids, Peptides, and Proteins"; Biochemistry ch.2 "Enzymes"; Biochemistry ch.3 "Nonenzymatic Protein Function and Protein Analysis"; Biochemistry ch.11 "Lipid and Amino Acid Metabolism" | Biology (4th ed.): "Biologically Important Molecules"; Biochemistry (3rd ed.): "Amino Acids and Proteins"; Organic Chemistry: "Biologically Important Molecules" |
| 1B | 5h 09m | Biochemistry ch.6 "DNA and Biotechnology"; Biochemistry ch.7 "RNA and the Genetic Code" | Biology (4th ed.): "Molecular Biology"; Biochemistry (3rd ed.): "Nucleic Acids" |
| 1C | 2h 55m | Biology ch.2 "Reproduction"; Biology ch.12 "Genetics and Evolution" | Biology (4th ed.): "Genetics and Evolution" |
| 1D | 7h 24m | Biochemistry ch.4 "Carbohydrate Structure and Function"; Biochemistry ch.9 "Carbohydrate Metabolism I: Glycolysis, Glycogen, Gluconeogenesis, and the Pentose Phosphate Pathway"; Biochemistry ch.10 "Carbohydrate Metabolism II: Aerobic Respiration"; Biochemistry ch.11 "Lipid and Amino Acid Metabolism"; Biochemistry ch.12 "Bioenergetics and Regulation of Metabolism" | Biochemistry (3rd ed.): "Thermodynamics and Kinetics"; Biochemistry (3rd ed.): "Carbohydrates"; Biochemistry (3rd ed.): "Carbohydrate Metabolism" |
| 2A | 4h 01m | Biochemistry ch.8 "Biological Membranes"; Biology ch.1 "The Cell" | Biology (4th ed.): "Eukaryotic Cells" |
| 2B | 1h 14m | Biology ch.1 "The Cell" | Biology (4th ed.): "Microbiology" |
| 2C | 3h 08m | Biology ch.2 "Reproduction"; Biology ch.3 "Embryogenesis and Development" | Biology (4th ed.): "Reproductive Systems" |
| 3A | 4h 14m | Biology ch.4 "The Nervous System"; Biology ch.5 "The Endocrine System" | Biology (4th ed.): "Nervous and Endocrine Systems"; Psychology and Sociology: "Biological Processes in the Brain" |
| 3B | 17h 17m | Biology ch.6 "The Respiratory System"; Biology ch.7 "The Cardiovascular System"; Biology ch.8 "The Immune System"; Biology ch.9 "The Digestive System"; Biology ch.10 "Homeostasis"; Biology ch.11 "The Musculoskeletal System" | Biology (4th ed.): "Circulatory, Lymphatic, and Immune Systems"; Biology (4th ed.): "Excretory and Digestive Systems"; Biology (4th ed.): "Muscular and Skeletal Systems"; Biology (4th ed.): "Respiratory System and the Skin"; Biology (4th ed.): "Reproductive Systems" |
| 4A | 6h 45m | Physics and Math ch.1 "Kinematics and Dynamics"; Physics and Math ch.2 "Work and Energy" | Physics and Math: "Kinematics"; Physics and Math: "Mechanics" |
| 4B | 4h 57m | General Chemistry ch.8 "The Gas Phase"; Physics and Math ch.4 "Fluids" | General Chemistry: "Gases"; Physics and Math: "Fluids and Elasticity of Solids" |
| 4C | 6h 38m | General Chemistry ch.12 "Electrochemistry"; Physics and Math ch.5 "Electrostatics and Magnetism"; Physics and Math ch.6 "Circuits" | General Chemistry: "Electrochemistry"; Physics and Math: "Electrostatics"; Physics and Math: "Electricity and Magnetism" |
| 4D | 11h 36m | Organic Chemistry ch.11 "Spectroscopy"; Physics and Math ch.7 "Waves and Sound"; Physics and Math ch.8 "Light and Optics" | Organic Chemistry: "Lab Techniques"; Physics and Math: "Oscillations and Waves"; Physics and Math: "Sound"; Physics and Math: "Light and Geometrical Optics" |
| 4E | 8h 31m | General Chemistry ch.1 "Atomic Structure"; General Chemistry ch.2 "The Periodic Table"; General Chemistry ch.4 "Compounds and Stoichiometry"; General Chemistry ch.11 "Oxidation-Reduction Reactions"; Physics and Math ch.9 "Atomic and Nuclear Phenomena" | General Chemistry: "Chemistry Fundamentals"; General Chemistry: "Atomic Structure and Periodic Trends"; Physics and Math: "Atomic and Nuclear Phenomena" |
| 5A | 5h 11m | General Chemistry ch.9 "Solutions"; General Chemistry ch.10 "Acids and Bases" | Biochemistry (3rd ed.): "Acid/Base Chemistry"; General Chemistry: "Solutions"; General Chemistry: "Acids and Bases" |
| 5B | 4h 54m | General Chemistry ch.3 "Bonding and Chemical Interactions"; Organic Chemistry ch.2 "Isomers"; Organic Chemistry ch.3 "Bonding" | General Chemistry: "Bonding and Intermolecular Forces"; Organic Chemistry: "Organic Chemistry Fundamentals"; Organic Chemistry: "Structure and Stability" |
| 5C | 1h 07m | Organic Chemistry ch.12 "Separations and Purifications" | Organic Chemistry: "Lab Techniques" |
| 5D | 13h 02m | Biochemistry ch.4 "Carbohydrate Structure and Function"; Biochemistry ch.5 "Lipid Structure and Function"; Organic Chemistry ch.1 "Nomenclature"; Organic Chemistry ch.4 "Analyzing Organic Reactions"; Organic Chemistry ch.5 "Alcohols"; Organic Chemistry ch.6 "Aldehydes and Ketones I: Electrophilicity and Oxidation-Reduction"; Organic Chemistry ch.7 "Aldehydes and Ketones II: Enolates"; Organic Chemistry ch.8 "Carboxylic Acids"; Organic Chemistry ch.9 "Carboxylic Acid Derivatives"; Organic Chemistry ch.10 "Nitrogen- and Phosphorus-Containing Compounds" | Biology (4th ed.): "Biologically Important Molecules"; Biochemistry (3rd ed.): "Amino Acids and Proteins"; Biochemistry (3rd ed.): "Lipids"; Biochemistry (3rd ed.): "Nucleic Acids"; Organic Chemistry: "Organic Chemistry Fundamentals"; Organic Chemistry: "Organic Chemistry Reactions"; Organic Chemistry: "Biologically Important Molecules" |
| 5E | 8h 39m | General Chemistry ch.5 "Chemical Kinetics"; General Chemistry ch.6 "Equilibrium"; General Chemistry ch.7 "Thermochemistry"; Physics and Math ch.3 "Thermodynamics" | Biochemistry (3rd ed.): "Thermodynamics and Kinetics"; General Chemistry: "Thermodynamics"; General Chemistry: "Phases"; General Chemistry: "Kinetics"; General Chemistry: "Equilibrium" |
| 6A | 3h 54m | Behavioral Sciences ch.2 "Sensation and Perception" | Psychology and Sociology: "Sensation, Perception, and Cognition" |
| 6B | 3h 56m | Behavioral Sciences ch.3 "Learning and Memory"; Behavioral Sciences ch.4 "Cognition, Consciousness, and Language" | Psychology and Sociology: "Sensation, Perception, and Cognition"; Psychology and Sociology: "Learning, Memory, and Development" |
| 6C | 1h 34m | Behavioral Sciences ch.5 "Motivation, Emotion, and Stress" | Psychology and Sociology: "Personality, Motivation, and Emotion"; Psychology and Sociology: "Psychological Disorders and Stress" |
| 7A | 9h 13m | Behavioral Sciences ch.1 "Biology and Behavior"; Behavioral Sciences ch.5 "Motivation, Emotion, and Stress"; Behavioral Sciences ch.6 "Identity and Personality"; Behavioral Sciences ch.7 "Psychological Disorders" | Psychology and Sociology: "Biological Processes in the Brain"; Psychology and Sociology: "Learning, Memory, and Development"; Psychology and Sociology: "Personality, Motivation, and Emotion"; Psychology and Sociology: "Psychological Disorders and Stress" |
| 7B | 1h 38m | Behavioral Sciences ch.8 "Social Processes, Attitudes, and Behavior" | Psychology and Sociology: "Social Psychology" |
| 7C | 1h 57m | Behavioral Sciences ch.3 "Learning and Memory"; Behavioral Sciences ch.8 "Social Processes, Attitudes, and Behavior" | Psychology and Sociology: "Learning, Memory, and Development" |
| 8A | 1h 32m | Behavioral Sciences ch.6 "Identity and Personality" | Psychology and Sociology: "Personality, Motivation, and Emotion" |
| 8B | 1h 35m | Behavioral Sciences ch.10 "Social Thinking" | Psychology and Sociology: "Social Psychology" |
| 8C | 2h 40m | Behavioral Sciences ch.9 "Social Interaction" | Psychology and Sociology: "Social Psychology" |
| 9A | 1h 31m | Behavioral Sciences ch.11 "Social Structure and Demographics" | Psychology and Sociology: "Sociological Theories and Social Institutions" |
| 9B | 1h 24m | Behavioral Sciences ch.11 "Social Structure and Demographics" | Psychology and Sociology: "Culture, Demographics, and Social Inequality" |
| 10A | 1h 05m | Behavioral Sciences ch.12 "Social Stratification" | Psychology and Sociology: "Culture, Demographics, and Social Inequality" |
| Skills 2-4 | No videos (U2-U4 are question sets, scheduled as practice) | Physics and Math ch.10 "Mathematics"; Physics and Math ch.11 "Reasoning About the Design and Execution of Research"; Physics and Math ch.12 "Data-Based and Statistical Reasoning" | Psychology and Sociology: "Research Methods and Study Design" |
| CARS | 2h 11m (U5 passages) | CARS Review 2027-28, Units 1-5 (strategy, comprehension, within-text, beyond-text, mixed practice) | CARS Review 4th ed. (chapter titles still to confirm from a copy) |
| Tags on chapters that span categories appear in each row; the first tag listed in the catalog is primary for scheduling. |  |  |  |

### E. Khan lesson table (plan units, with links)

| Cat | Unit | Lesson | Videos | Length |
| --- | --- | --- | --- | --- |
| 1A | U6 | [Amino acids and proteins](https://www.khanacademy.org/test-prep/mcat/biomolecules/amino-acids-and-proteins1) | 7 | 54m |
| 1A | U6 | [Protein analysis techniques](https://www.khanacademy.org/test-prep/mcat/biomolecules/x04f6bc56:protein-analysis-techniques) | 2 | 13m |
| 1A | U6 | [Enzyme structure and function](https://www.khanacademy.org/test-prep/mcat/biomolecules/enzyme-structure-and-function) | 7 | 46m |
| 1A | U6 | [Enzyme kinetics](https://www.khanacademy.org/test-prep/mcat/biomolecules/enzyme-kinetics) | 5 | 27m |
| 1B | U6 | [DNA and DNA replication](https://www.khanacademy.org/test-prep/mcat/biomolecules/dna) | 9 | 1h 19m |
| 1B | U6 | [Transcription and translation](https://www.khanacademy.org/test-prep/mcat/biomolecules/x04f6bc56:transcription-and-translation) | 6 | 57m |
| 1B | U6 | [Gene control](https://www.khanacademy.org/test-prep/mcat/biomolecules/gene-control) | 8 | 53m |
| 1B | U6 | [Genetic mutations](https://www.khanacademy.org/test-prep/mcat/biomolecules/genetic-mutations) | 5 | 26m |
| 1B | U6 | [DNA technology](https://www.khanacademy.org/test-prep/mcat/biomolecules/dna-technology) | 14 | 1h 34m |
| 1C | U6 | [Mendelian genetics and related concepts](https://www.khanacademy.org/test-prep/mcat/biomolecules/mendelian-genetics) | 3 | 34m |
| 1C | U6 | [Meiosis and other inheritance factors](https://www.khanacademy.org/test-prep/mcat/biomolecules/chromosomal-inheritance) | 7 | 1h 33m |
| 1C | U6 | [Evolution and population dynamics](https://www.khanacademy.org/test-prep/mcat/biomolecules/evolution-population-dynmaics) | 8 | 48m |
| 1D | U6 | [Principles of bioenergetics](https://www.khanacademy.org/test-prep/mcat/biomolecules/principles-of-bioenergetics) | 3 | 28m |
| 1D | U6 | [Overview of metabolism](https://www.khanacademy.org/test-prep/mcat/biomolecules/overview-metabolism) | 8 | 1h 12m |
| 1D | U6 | [Carbohydrates](https://www.khanacademy.org/test-prep/mcat/biomolecules/carbohydrates) | 5 | 57m |
| 1D | U6 | [Carbohydrate Metabolism](https://www.khanacademy.org/test-prep/mcat/biomolecules/carbohydrate-metabolism) | 6 | 1h 12m |
| 1D | U6 | [Krebs (citric acid) cycle and oxidative phosphorylation](https://www.khanacademy.org/test-prep/mcat/biomolecules/krebs-citric-acid-cycle-and-oxidative-phosphorylation) | 7 | 1h 26m |
| 1D | U6 | [Fat and protein metabolism](https://www.khanacademy.org/test-prep/mcat/biomolecules/fat-and-protein-metabolism) | 10 | 2h 09m |
| 2A | U7 | [Cell membrane overview](https://www.khanacademy.org/test-prep/mcat/cells/cell-membrane-overview) | 6 | 45m |
| 2A | U7 | [Transport across a cell membrane](https://www.khanacademy.org/test-prep/mcat/cells/transport-across-a-cell-membrane) | 7 | 1h 10m |
| 2A | U7 | [Cell-cell interactions](https://www.khanacademy.org/test-prep/mcat/cells/cell-cell-interactions) | 5 | 42m |
| 2A | U7 | [Eukaryotic cells](https://www.khanacademy.org/test-prep/mcat/cells/eukaryotic-cells) | 6 | 53m |
| 2A | U7 | [Cytoskeleton](https://www.khanacademy.org/test-prep/mcat/cells/cytoskeleton) | 4 | 31m |
| 2B | U7 | [Prokaryotes/bacteria](https://www.khanacademy.org/test-prep/mcat/cells/prokaryotes-bacteria) | 4 | 45m |
| 2B | U7 | [Viruses](https://www.khanacademy.org/test-prep/mcat/cells/viruses) | 4 | 29m |
| 2C | U7 | [Cellular division](https://www.khanacademy.org/test-prep/mcat/cells/cellular-division) | 7 | 58m |
| 2C | U7 | [Meiosis and embryology](https://www.khanacademy.org/test-prep/mcat/cells/embryology) | 9 | 1h 12m |
| 2C | U7 | [Cellular development](https://www.khanacademy.org/test-prep/mcat/cells/cellular-development) | 6 | 57m |
| 3A | U8 | [The nervous system](https://www.khanacademy.org/test-prep/mcat/organ-systems/biological-basis-of-behavior-the-nervous-system) | 9 | 1h 15m |
| 3A | U8 | [Neural cells](https://www.khanacademy.org/test-prep/mcat/organ-systems/neural-cells) | 8 | 42m |
| 3A | U8 | [Neuron membrane potentials](https://www.khanacademy.org/test-prep/mcat/organ-systems/neuron-membrane-potentials) | 6 | 53m |
| 3A | U8 | [Neuronal synapses](https://www.khanacademy.org/test-prep/mcat/organ-systems/neural-synapses) | 5 | 30m |
| 3A | U8 | [Endocrine system and hormonal regulation](https://www.khanacademy.org/test-prep/mcat/organ-systems/endocrine-system) | 7 | 54m |
| 3B | U8 | [Respiratory system](https://www.khanacademy.org/test-prep/mcat/organ-systems/the-respiratory-system) | 7 | 1h 01m |
| 3B | U8 | [Circulatory system](https://www.khanacademy.org/test-prep/mcat/organ-systems/the-circulatory-system) | 10 | 1h 38m |
| 3B | U8 | [Hematologic system](https://www.khanacademy.org/test-prep/mcat/organ-systems/hematologic-system) | 8 | 1h 34m |
| 3B | U8 | [Lymphatic system](https://www.khanacademy.org/test-prep/mcat/organ-systems/lymphatic-system) | 5 | 43m |
| 3B | U8 | [Immune system](https://www.khanacademy.org/test-prep/mcat/organ-systems/the-immune-system) | 11 | 2h 13m |
| 3B | U8 | [Gastrointestinal system](https://www.khanacademy.org/test-prep/mcat/organ-systems/the-gastrointestinal-system) | 13 | 1h 31m |
| 3B | U8 | [Hormonal regulation of metabolism](https://www.khanacademy.org/test-prep/mcat/organ-systems/hormonal-regulation) | 6 | 48m |
| 3B | U8 | [Renal system](https://www.khanacademy.org/test-prep/mcat/organ-systems/the-renal-system) | 8 | 1h 19m |
| 3B | U8 | [Renal regulation of blood pressure](https://www.khanacademy.org/test-prep/mcat/organ-systems/renal-regulation-of-blood-pressure) | 9 | 1h 48m |
| 3B | U8 | [Reproductive system](https://www.khanacademy.org/test-prep/mcat/organ-systems/mcat-reproductive-system) | 11 | 1h 43m |
| 3B | U8 | [Muscular system](https://www.khanacademy.org/test-prep/mcat/organ-systems/muscular-system) | 9 | 1h 29m |
| 3B | U8 | [Skeletal system](https://www.khanacademy.org/test-prep/mcat/organ-systems/the-skeletal-system) | 6 | 33m |
| 3B | U8 | [Integumentary system](https://www.khanacademy.org/test-prep/mcat/organ-systems/integumentary-system) | 7 | 56m |
| 4A | U9 | [Vectors and scalars](https://www.khanacademy.org/test-prep/mcat/physical-processes/vectors-and-scalars) | 4 | 40m |
| 4A | U9 | [Translational motion and calculations](https://www.khanacademy.org/test-prep/mcat/physical-processes/speed-and-velocity) | 9 | 1h 17m |
| 4A | U9 | [Force and Newton's laws of motion](https://www.khanacademy.org/test-prep/mcat/physical-processes/x04f6bc56:newtons-laws-and-force) | 7 | 58m |
| 4A | U9 | [Vector analysis and forces acting on an object](https://www.khanacademy.org/test-prep/mcat/physical-processes/x04f6bc56:vector-analysis-and-applications) | 15 | 2h 08m |
| 4A | U9 | [Work and energy](https://www.khanacademy.org/test-prep/mcat/physical-processes/work-and-energy-mcat) | 13 | 1h 43m |
| 4B | U9 | [Fluids at rest](https://www.khanacademy.org/test-prep/mcat/physical-processes/fluids-at-rest) | 7 | 1h 01m |
| 4B | U9 | [Fluids in motion](https://www.khanacademy.org/test-prep/mcat/physical-processes/fluids-in-motion) | 14 | 2h 03m |
| 4B | U9 | [Gas phase](https://www.khanacademy.org/test-prep/mcat/physical-processes/gas-phase) | 9 | 1h 16m |
| 4B | U9 | [Kinetic molecular theory of gases](https://www.khanacademy.org/test-prep/mcat/physical-processes/kinetic-molecular-theory-of-gas) | 3 | 37m |
| 4C | U9 | [Electrostatics](https://www.khanacademy.org/test-prep/mcat/physical-processes/electrostatics-1) | 8 | 1h 32m |
| 4C | U9 | [Current and resistance](https://www.khanacademy.org/test-prep/mcat/physical-processes/current-and-resistance) | 7 | 1h 05m |
| 4C | U9 | [Capacitors](https://www.khanacademy.org/test-prep/mcat/physical-processes/capacitors) | 6 | 52m |
| 4C | U9 | [Magnetism](https://www.khanacademy.org/test-prep/mcat/physical-processes/magnetism-mcat) | 4 | 41m |
| 4C | U9 | [Electrochemistry](https://www.khanacademy.org/test-prep/mcat/physical-processes/intro-electrochemistry-mcat) | 19 | 2h 28m |
| 4D | U9 | [Sound](https://www.khanacademy.org/test-prep/mcat/physical-processes/sound) | 15 | 1h 56m |
| 4D | U9 | [Light and electromagnetic radiation](https://www.khanacademy.org/test-prep/mcat/physical-processes/light-and-electromagnetic-radiation-questions) | 12 | 2h 19m |
| 4D | U9 | [Infrared and Ultraviolet/Visible spectroscopy](https://www.khanacademy.org/test-prep/mcat/physical-processes/infrared-and-ultraviolet-visible-spectroscopy) | 12 | 2h 01m |
| 4D | U9 | [Proton nuclear magnetic resonance](https://www.khanacademy.org/test-prep/mcat/physical-processes/proton-nuclear-magnetic-resonance) | 15 | 2h 20m |
| 4D | U9 | [Thin lenses](https://www.khanacademy.org/test-prep/mcat/physical-processes/thin-lenses) | 8 | 1h 17m |
| 4D | U9 | [Spherical mirrors](https://www.khanacademy.org/test-prep/mcat/physical-processes/spherical-mirrors) | 4 | 38m |
| 4D | U9 | [Reflection and refraction](https://www.khanacademy.org/test-prep/mcat/physical-processes/reflection-and-refraction) | 8 | 1h 05m |
| 4E | U9 | [Atomic nucleus](https://www.khanacademy.org/test-prep/mcat/physical-processes/atomic-nucleus) | 13 | 2h 11m |
| 4E | U9 | [Electronic structure](https://www.khanacademy.org/test-prep/mcat/physical-processes/electronic-structure) | 15 | 2h 38m |
| 4E | U9 | [Periodic table](https://www.khanacademy.org/test-prep/mcat/physical-processes/periodic-table-of-elements) | 9 | 1h 27m |
| 4E | U9 | [Stoichiometry](https://www.khanacademy.org/test-prep/mcat/physical-processes/stoichiometry) | 7 | 1h 13m |
| 4E | U9 | [Balancing chemical equations](https://www.khanacademy.org/test-prep/mcat/physical-processes/copy-of-balancing-chemical-equations) | 5 | 23m |
| 4E | U9 | [Redox reactions](https://www.khanacademy.org/test-prep/mcat/physical-processes/redox-reactions) | 4 | 40m |
| 5A | U10 | [Acid/base equilibria](https://www.khanacademy.org/test-prep/mcat/chemical-processes/acid-base-equilibria) | 14 | 2h 20m |
| 5A | U10 | [Titrations](https://www.khanacademy.org/test-prep/mcat/chemical-processes/titrations-and-solubility-equilibria) | 10 | 1h 52m |
| 5A | U10 | [Solubility equilibria](https://www.khanacademy.org/test-prep/mcat/chemical-processes/solubility-equilibria-mcat) | 7 | 59m |
| 5B | U10 | [Dot structures](https://www.khanacademy.org/test-prep/mcat/chemical-processes/dot-structures) | 9 | 1h 41m |
| 5B | U10 | [Stereochemistry](https://www.khanacademy.org/test-prep/mcat/chemical-processes/stereochemistry) | 12 | 1h 41m |
| 5B | U10 | [Covalent bonds](https://www.khanacademy.org/test-prep/mcat/chemical-processes/covalent-bonds) | 9 | 1h 32m |
| 5C | U10 | [Separations and purifications](https://www.khanacademy.org/test-prep/mcat/chemical-processes/separations-purifications) | 9 | 1h 07m |
| 5D | U10 | [Nucleic acids, lipids, and carbohydrates](https://www.khanacademy.org/test-prep/mcat/chemical-processes/nucleic-acids-lipids-and-carbohydrates) | 12 | 2h 04m |
| 5D | U10 | [Amino acids, peptides, proteins](https://www.khanacademy.org/test-prep/mcat/chemical-processes/amino-acids-peptides-proteins-5d) | 9 | 1h 05m |
| 5D | U10 | [Proteins](https://www.khanacademy.org/test-prep/mcat/chemical-processes/proteins) | 7 | 57m |
| 5D | U10 | [Carbohydrates](https://www.khanacademy.org/test-prep/mcat/chemical-processes/carbohydrates-5d) | 5 | 57m |
| 5D | U10 | [Alpha-carbon chemistry](https://www.khanacademy.org/test-prep/mcat/chemical-processes/alpha-carbon-chemistry) | 9 | 1h 29m |
| 5D | U10 | [Aldehydes and ketones](https://www.khanacademy.org/test-prep/mcat/chemical-processes/aldehydes-and-ketones) | 13 | 2h 18m |
| 5D | U10 | [Alcohols and phenols](https://www.khanacademy.org/test-prep/mcat/chemical-processes/alcohols-and-phenols) | 10 | 1h 38m |
| 5D | U10 | [Carboxylic acids](https://www.khanacademy.org/test-prep/mcat/chemical-processes/carboxylic-acids) | 8 | 1h 13m |
| 5D | U10 | [Carboxylic acid derivatives](https://www.khanacademy.org/test-prep/mcat/chemical-processes/carboxylic-acid-derivatives) | 8 | 1h 21m |
| 5E | U10 | [Enzymes](https://www.khanacademy.org/test-prep/mcat/chemical-processes/enzymes) | 5 | 31m |
| 5E | U10 | [Reaction rates](https://www.khanacademy.org/test-prep/mcat/chemical-processes/x04f6bc56:rates) | 18 | 2h 38m |
| 5E | U10 | [Equilibrium](https://www.khanacademy.org/test-prep/mcat/chemical-processes/equilibrium-mcat) | 8 | 1h 25m |
| 5E | U10 | [Bioenergetics](https://www.khanacademy.org/test-prep/mcat/chemical-processes/bioenergetics) | 5 | 49m |
| 5E | U10 | [Thermodynamics](https://www.khanacademy.org/test-prep/mcat/chemical-processes/thermodynamics-mcat) | 7 | 1h 19m |
| 5E | U10 | [Thermochemistry](https://www.khanacademy.org/test-prep/mcat/chemical-processes/thermochemistry) | 10 | 1h 57m |
| 6A | U11 | [Sensory perception](https://www.khanacademy.org/test-prep/mcat/processing-the-environment/sensory-perception) | 13 | 1h 30m |
| 6A | U11 | [Sight (vision)](https://www.khanacademy.org/test-prep/mcat/processing-the-environment/sight) | 7 | 51m |
| 6A | U11 | [Sound (Audition)](https://www.khanacademy.org/test-prep/mcat/processing-the-environment/sound-audition) | 4 | 27m |
| 6A | U11 | [Somatosensation](https://www.khanacademy.org/test-prep/mcat/processing-the-environment/somatosensation) | 5 | 32m |
| 6A | U11 | [Taste (gustation) and smell (olfaction)](https://www.khanacademy.org/test-prep/mcat/processing-the-environment/taste-gustation-and-smell-olfaction) | 3 | 34m |
| 6B | U11 | [Sleep and consciousness](https://www.khanacademy.org/test-prep/mcat/processing-the-environment/sleep-and-consciousness) | 7 | 40m |
| 6B | U11 | [Drug dependence](https://www.khanacademy.org/test-prep/mcat/processing-the-environment/drug-dependence) | 10 | 55m |
| 6B | U11 | [Attention](https://www.khanacademy.org/test-prep/mcat/processing-the-environment/attention-language) | 3 | 19m |
| 6B | U11 | [Memory](https://www.khanacademy.org/test-prep/mcat/processing-the-environment/memory) | 10 | 48m |
| 6B | U11 | [Cognition](https://www.khanacademy.org/test-prep/mcat/processing-the-environment/cognition) | 10 | 58m |
| 6B | U11 | [Language](https://www.khanacademy.org/test-prep/mcat/processing-the-environment/language) | 3 | 15m |
| 6C | U11 | [Emotion](https://www.khanacademy.org/test-prep/mcat/processing-the-environment/emotion) | 5 | 48m |
| 6C | U11 | [Stress](https://www.khanacademy.org/test-prep/mcat/processing-the-environment/stress) | 6 | 46m |
| 7A | U12 | [Biological basis of behavior: Nervous system](https://www.khanacademy.org/test-prep/mcat/behavior/biological-basis-of-behavior-ner) | 22 | 2h 57m |
| 7A | U12 | [Human development](https://www.khanacademy.org/test-prep/mcat/behavior/human-development) | 10 | 1h 00m |
| 7A | U12 | [Behavior and genetics](https://www.khanacademy.org/test-prep/mcat/behavior/behavior-and-genetics) | 6 | 51m |
| 7A | U12 | [Motivation and attitudes](https://www.khanacademy.org/test-prep/mcat/behavior/physiological-and-sociocultural-concepts-of-motivation-and-attitudes) | 10 | 1h 00m |
| 7A | U12 | [Theories of personality](https://www.khanacademy.org/test-prep/mcat/behavior/theories-personality) | 10 | 1h 07m |
| 7A | U12 | [Psychological disorders](https://www.khanacademy.org/test-prep/mcat/behavior/psychological-disorders) | 17 | 2h 19m |
| 7B | U12 | [Social psychology](https://www.khanacademy.org/test-prep/mcat/behavior/social-psychology) | 12 | 1h 17m |
| 7B | U12 | [Normative and non-normative behavior](https://www.khanacademy.org/test-prep/mcat/behavior/normative-and-non-normative-behavior) | 3 | 21m |
| 7C | U12 | [Learning](https://www.khanacademy.org/test-prep/mcat/behavior/learning-slug) | 11 | 1h 12m |
| 7C | U12 | [Theories of attitude and behavior change](https://www.khanacademy.org/test-prep/mcat/behavior/theories-of-attitude-and-behavior-change) | 7 | 45m |
| 8A | U13 | [Self-identity](https://www.khanacademy.org/test-prep/mcat/individuals-and-society/self-identity) | 10 | 1h 32m |
| 8B | U13 | [Perception, prejudice, and bias](https://www.khanacademy.org/test-prep/mcat/individuals-and-society/perception-prejudice-and-bias) | 10 | 59m |
| 8B | U13 | [Attributing behavior to persons or situations](https://www.khanacademy.org/test-prep/mcat/individuals-and-society/attributing-behavior-to-persons-or-situations) | 4 | 36m |
| 8C | U13 | [Social behavior](https://www.khanacademy.org/test-prep/mcat/individuals-and-society/social-behavior) | 8 | 42m |
| 8C | U13 | [Social interactions](https://www.khanacademy.org/test-prep/mcat/individuals-and-society/social-interactions) | 15 | 1h 04m |
| 8C | U13 | [Self-presentation and interacting with others](https://www.khanacademy.org/test-prep/mcat/individuals-and-society/self-presentation-and-interacting-with-others) | 3 | 17m |
| 8C | U13 | [Biological explanations of social behavior in animals](https://www.khanacademy.org/test-prep/mcat/individuals-and-society/biological-explanations-of-social-behavior-in-animals) | 5 | 25m |
| 8C | U13 | [Discrimination](https://www.khanacademy.org/test-prep/mcat/individuals-and-society/discrimination) | 3 | 14m |
| 9A | U14 | [Social structures](https://www.khanacademy.org/test-prep/mcat/society-and-culture/social-structures) | 12 | 1h 01m |
| 9A | U14 | [Culture](https://www.khanacademy.org/test-prep/mcat/society-and-culture/culture) | 8 | 30m |
| 9B | U14 | [Demographics](https://www.khanacademy.org/test-prep/mcat/society-and-culture/demographics) | 12 | 1h 24m |
| 10A | U15 | [Social inequality](https://www.khanacademy.org/test-prep/mcat/social-inequality/social-class) | 13 | 1h 05m |
| CARS | U5 | [Critical analysis and reasoning skills (CARS) practice questions](https://www.khanacademy.org/test-prep/mcat/critical-analysis-and-reasoning-skills-practice-questions/critical-analysis-and-reasoning-skills-tutorial) | 9 | 2h 11m |

### F. Open questions (updated)

- Section-level book locations (e.g. Kaplan §2.3): enter from one copy of each book, or ask users to confirm on first use?
- Watch-time multiplier for Khan: 1.5× default, or learn it per user from check-ins?
- Princeton Review CARS 4th ed. chapter titles still need a copy (publisher page lists topics only).
