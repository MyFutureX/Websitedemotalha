# MyFutureDoc — MCAT study workbook

A desktop-first Next.js App Router planner and spreadsheet-style tracker for MCAT study. The TypeScript app shell loads the existing React workbook in the browser, where its local data lives.

## Run locally

1. Install Node.js 22 LTS (npm is included), then open a terminal in the project folder.
2. Install dependencies and start the development server:

   ```bash
   npm ci
   npm run dev
   ```

3. Keep the terminal running and open [http://localhost:3000/](http://localhost:3000/) in your browser.
4. In a second terminal in the project folder, run the tests and create a production build:

   ```bash
   npm test
   npm run build
   ```

5. Stop the development server before starting the production build on the same port:

   ```bash
   npm start
   ```

   Open [http://localhost:3000/](http://localhost:3000/) again. Data is scoped to the browser origin: use the same hostname and port to see an existing local workbook. To match the previous Vite setup, run `npm run dev -- --hostname 127.0.0.1 --port 4238` and open [http://localhost:4238/](http://localhost:4238/).

## Using the planner and tracker

- The first visit opens a sample workbook. **Build my plan** starts a fresh local workbook; **Plan settings** regenerates the schedule while preserving completed work and existing logs.
- A blank diagnostic generates only Exam 0 and starter cards. The four scaled section scores unlock the day-by-day plan. AAMC's unscored Sample Test does not report official scaled scores.
- **Calendar** shows the whole month. The color legend explains each activity type; provider marks identify the assigned tools. Select a date for its daily checklist and use **Back to month** to return to that date.
- In the calendar, open the assigned Khan Academy lesson or use the Kaplan chapter reference. Mark learning complete if already done, then review the required AAMC-category starter cards. Once reviewed, open UWorld (if selected), build a set using the listed topic, and log the result once to update Practice / UWorld and the category grid. The starter deck is deliberately small and is not a full lesson deck or Anki integration.
- Use the original workbook tabs and the connected app logs to check off tasks, record content, Anki, practice and CARS activity, log full-lengths, tag mistakes, or view the computed AAMC category grid. For required cards and practice, the checklist arrow opens the calendar step; for other logs, it opens or creates the linked entry. Use Tab or Alt + arrow keys to move between editable cells.
- Score milestones are linear goals, not predictions. Weekly rebalance previews changes to future practice focus. The separate catch-up prompt previews moving unfinished work to an off day or across the next few study days, within the next seven days; it shows extra study time and applies nothing until confirmed.
- Seed data is synthetic. Catalog entries are public titles and links from the Notion mapping, with fixed book-time estimates and a 1.5× watch-time estimate for Khan lessons. The public [Brem Method guide](https://www.bremmethod.com/blog/the-best-mcat-study-schedule-3-month-4-month-and-6-month-plans) informed the missed-question workflow; the tracker was later rebuilt against the original workbook. [mcat.tools](https://mcat.tools/) informed the resource-to-calendar workflow. The app does not include third-party lesson, question, or flashcard libraries.
- Progress persists in this browser's localStorage only. No accounts, sync, automatic imports, spaced-repetition engine, interventions, or friend integration. Spreadsheet editing is cell-by-cell; there are no arbitrary formulas or range paste.

Calendar provider marks are small, bundled website icons from Khan Academy, Kaplan, The Princeton Review, UWorld, AAMC, Jack Westin, Blueprint, Altius, and Anki. They identify the assigned resource and do not imply affiliation. The MyFutureDoc sun is a temporary mark.

## Original Bremm workbook parity

Tracker opens the original nine user-facing sheets in source order. The `MistakeTypes` helper stays hidden unless opened from the workbook toolbar. The AAMC category grid and connected logs remain available as MyFutureDoc extensions. The uploaded workbook is not served or stored in app source; its 168 topic labels are extracted as taxonomy, and the comparison view uses redacted worksheet excerpts. Open `/?compare=1` to compare the app with the source tab. No accounts or sync.

- **Exam & Practice Problem Tracker**: 31 AAMC rows, two CARS rows, seven exam columns and six AAMC week columns, with question count/accuracy, section inputs, partial scaled-score sums and notes. AAMC weeks begin on the plan start date and use weighted matching AAMC log entries unless overridden. Provide both count and accuracy to override that same week in the AAMC category rollup. Full-length slots map in date order to the plan’s scheduled exams; a linked slot keeps its exam ID once edited. `Unscored` and unused slots are local workbook entries. Unlike Excel, milestone totals appear only once all four sections are valid.
- **Diagnostic Exams / M-C-C By Exam**: partial scaled-score sums, pre/post deltas and chart; explicit save to Exam 0; formula-driven tier lists with editable category notes. Unlike the original fixed note cells, notes stay with the same category when the tier changes.
- **M-C-C Tracker**: all 168 subtopics; category/level filters, notes and four review checks. The original `Where to find` cells depended on `IMPORTRANGE` against a separate course master; the app does not access that workbook or ship its cached references. It shows a category-level suggestion from selected plan resources and accepts a manual reference. The added Anki checkbox is a review note, not an override of required daily card completion.
- **ChemPhys / CARS / BioBiochem / PsychSoc**: original columns and mistake codes; consistent dropdowns instead of copying validation rules that vary by row (including the accidental omission of 4B and SM in part of ChemPhys). CARS retains a separate passage-type field and does not contribute to AAMC science misses. `MistakeTypes` reproduces the four filtered pairs, `--` normalization, and combined list without Sheets-only formula wrappers.
- **Study Planner**: comparable Sunday-first task/checkbox pairs, day completion and weekly to-dos. Generated tasks are linked to the app plan rather than reproducing old dates. Required card/practice steps remain in the calendar, and the app does not copy historical weekly tasks, freeform merged-note regions or spreadsheet-specific visual artifacts.

This is a workflow replica, not an Excel editing engine: no arbitrary formulas, imported score history, Excel export, or exact replication of the original spreadsheet styling. Redacted references are generated by `scripts/render-workbook-reference.py` and are not original screenshots taken in Excel.
