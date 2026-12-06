# Content Data Model: Memorize, Learn, Practice

*My Future / Flashcards: Plan (Part 3) · [Notion source](<https://app.notion.com/p/42d0ec8fcb9b8198aaa2e08915ddb3ee>)*

Status: RECOMMENDATION, nothing built. No Notion databases were changed. Replaces the "Flashcard schema: learn and practice relationships (JSON)" section of the parent plan once approved.

## 1. Summary of decisions

1. **Links are many-to-many, through link tables, with one "primary" link per card per kind.** A card can be taught in several places (Khan video, Princeton Review chapter, later our own lesson) and practiced in several (UWorld topic, AAMC section bank). One learn place and one practice place per card (the current model) breaks as soon as there is a second source. The primary flag gives the roadmap a single "go here next" answer.
2. **The shared spine is our own topic taxonomy, hung under the AAMC outline:** Section > Foundation (FC1-FC10, CARS) > Content Category (1A-10A) > Topic (ours, for example 1A.amino-acids). Cards, learn nodes and practice nodes are all tagged to topics. The tree is stored as a Postgres ltree path (for example [mcat.bb](http://mcat.bb).fc1.1a.amino\_acid\_pka), so "everything under 1A" is one indexed query. AAMC category alone is too coarse (1A covers all of proteins), so routing uses topics, and the AAMC levels are reports and filters.
3. **IDs: two layers.** Every row gets an internal UUID primary key used by all foreign keys. Every row also has an immutable human key (Card ID AA-001, Node ID KA-MCAT-F1-L04-V03) for Notion, imports and debugging. External IDs (Khan slug, book ISBN + chapter, UWorld QID) live in their own column and are only used for matching during re-imports.
4. **Versioning: keys never encode current position.** A Node ID, once issued, never changes meaning, even when Khan reorders. Order lives in an Order column, hierarchy in parent\_id. Reorders update Order/parent; removed items become status=retired with superseded\_by; each import is recorded as a source\_snapshot so links know which version they were verified against.
5. **Our own lessons are just another source** (source=myfuture) in the same learn\_nodes table, with the lesson body in a separate learn\_content table. Because routing goes through topics, our lesson becomes primary for a topic by flipping the primary flag. No card changes.
6. **Drop content\_type from the flashcard row.** Memorize/learn/practice is the table the row lives in, not a property of a card. The roadmap combines them through the topic.

## 2. One-to-many vs many-to-many

| Option | Good | Bad |
| --- | --- | --- |
| Card has learn\_id + practice\_id columns (current) | Simplest, maps 1:1 to Notion text columns | One source only; adding Kaplan means new columns; can't rank alternatives |
| Card links only to topic; resources link to topic (pure inheritance) | Almost zero tagging per card; new sources cover old cards automatically | Too coarse for a precise "watch minute 3 of this video" link |
| **Topic inheritance + explicit card links that override (recommended)** | Every card always has a learn and practice place (via topic) on day one; precise links added where reviewers care; ranks and primaries per source | Two code paths for lookup (explicit first, topic fallback) |

Lookup rule: card's explicit links (ordered by is\_primary, rank) first; if none for that source, fall back to topic\_learn\_map / topic\_practice\_map for the card's topic. "Every card must relate to where to learn and practice" becomes a validation query: every approved card has a topic, and every topic has at least one active learn and one active practice mapping.

## 3. Shared taxonomy

- taxonomy\_nodes is one table with a Postgres ltree column path (level = section \| foundation \| category \| topic), seeded from the AAMC content outline. Path labels are lowercase codes: [mcat.bb](http://mcat.bb).fc1.1a.amino\_acid\_pka (ltree labels allow letters, digits and underscores, so B/B becomes bb, C/P cp, P/S ps). A GiST index on path makes subtree (path \<@ '[mcat.bb](http://mcat.bb).fc1'), ancestor (path @> ...) and depth (nlevel) queries single indexed lookups, with no recursive CTEs. Rollups such as "cards due under FC1" or "coverage of 1A" become a join on path \<@.
- Tradeoff: moving a subtree rewrites the paths of every descendant (one UPDATE with subpath/\|\|). That is acceptable because the AAMC outline is stable and topics are ours; Khan/book reorders do not touch it. Links always reference taxonomy\_[nodes.id](http://nodes.id) (uuid), never the path, so a re-path never cascades to cards or maps. Paths are not stable keys; code is.
- parent\_id is dropped (derivable as subpath(path, 0, nlevel(path)-1)). Learn and practice source hierarchies stay parent\_id + order, because they reorder often and ltree would rewrite large subtrees on every Khan change. Codes match what the databases already use: MCAT section (B/B, C/P, P/S, CARS), FC1-FC10 (the Learn DB uses FC1; Khan units are F1-F10, map them via the unit row), 1A-10A, plus CARS.
- Topics are ours. Pilot: about 6-10 topics under 1A (amino acid structure, classification, acid-base/pI, peptide bonds, protein structure, enzymes...). Topic IDs: T-\<category>-\<slug>, for example T-1A-AMINO-ACID-PKA.
- DAT later: a second exam tree in the same table (exam column), with cross-exam equivalence in an optional taxonomy\_crosswalk table so a shared biochem card can serve both.
- Learn nodes keep their AAMC Foundation/Category columns (multi-select today) but those become derived: a node's categories = categories of the topics it maps to.

## 4. IDs

- PK: uuid everywhere. FKs only reference uuids, so renaming a human key is never a cascade.
- Human keys, unique and immutable:
  - Cards: \<topic-prefix>-\<seq> (AA-001). Edits keep the key; a rewrite that changes the fact gets a new card and the old one retires (so review history stays honest).
  - Learn nodes: keep the Learn DB format KA-MCAT-F1-L04-V03, PR-MCAT-BIO-CH03-S02, KP-..., MFX-L-\<topic>-\<n> for ours. Read the numbers as "issued sequence", not live position.
  - Practice nodes: UW-MCAT-\<section>-\<subject>-\<topic-slug>, AAMC-SB-\<section>-\<n>, AAMC-FL\<n>-\<section>-Q\<n>. QIDs stored in external\_id, not baked into the key.
- external\_id + source is unique per source and drives re-import matching (Khan slug/content id, ISBN+edition+chapter, UWorld QID).

## 5. Versioning when sources reorder or change

- source\_snapshots: one row per import (source, edition/version label, imported\_at, item count). Every learn/practice node records first\_seen\_snapshot and last\_seen\_snapshot.
- Re-import algorithm: match on external\_id; if matched, update title/url/order/parent in place (Node ID unchanged); if new, issue a new Node ID; if missing, set status=retired (never delete). If a replacement is obvious (same title, new slug), set superseded\_by and auto-move links, flagged for review.
- Links carry verified\_at and verified\_snapshot\_id; a link whose target retired or moved since verification shows up in a "stale links" review queue.
- Books: Princeton Review/Kaplan editions are separate snapshots; a new edition is a set of new nodes with superseded\_by pointing old chapters to new ones.
- Cards: card.version increments on content edits; review history stays attached to card uuid (minor edits) per the existing note/card model.

## 6. Our own learn content later

- learn\_nodes.source = myfuture, node\_type = lesson \| section \| item, same hierarchy columns; body in learn\_content (markdown/blocks, media, version, published\_at).
- topic\_learn\_map gets a row with is\_primary=true for the topics our lesson covers; Khan stays as rank 2 alternatives. Cards, the planner and the roadmap need no change.
- Same pattern for our own practice questions later (practice\_nodes.source = myfuture).

## 7. Practice side (no database yet)

practice\_nodes mirrors learn\_nodes: Source (uworld \| aamc \| myfuture) > Product (UWorld QBank; AAMC Section Bank, Question Pack, Full-Length n) > Section > Subject/system > Topic > Item (QID / question number, optional). For UWorld we store topic paths and QIDs only (no question text), which also feeds the existing card\_qid\_link / QID bridge. Recommended Notion database "Practice Resources: Topic Hierarchy" with the same columns as the Learn DB, created when Practice work starts (not created now).

## 8. Notion migration (no changes made)

- MCAT Card Review: keep Learn node ID / Practice node ID text columns as the primary explicit link for now; add later (when approved) a Topic column and relation columns to the Learn DB (and Practice DB) to allow multiple links. content\_type column becomes unused.
- Learn Resources DB: already fits (Node ID, Parent ID, Order, Depth, Source, External ID, URL). Add later: Status (active/retired), Superseded by, Topics (relation to a taxonomy DB).

## 9. Revised JSON schema

```json
{
  "version": "2.1",
  "extensions": ["ltree"],
  "conventions": {
    "pk": "uuid on every table; all FKs reference uuids",
    "human_key": "immutable, unique; never encodes live position",
    "status_enum": "active | retired",
    "timestamps": "created_at, updated_at on every table"
  },
  "tables": {
    "taxonomy_nodes": {
      "primary_key": "id",
      "columns": {
        "id": "uuid",
        "code": "string unique (e.g. MCAT, BB, FC1, 1A, T-1A-AMINO-ACID-PKA)",
        "exam": "enum: mcat | dat",
        "level": "enum: section | foundation | category | topic",
        "path": "ltree unique, GiST-indexed (e.g. mcat.bb.fc1.1a.amino_acid_pka); parent = subpath(path,0,nlevel(path)-1); not referenced by FKs",
        "name": "string",
        "order": "int",
        "status": "status_enum"
      }
    },
    "taxonomy_crosswalk": {
      "primary_key": [
        "from_id",
        "to_id"
      ],
      "columns": {
        "from_id": "FK -> taxonomy_[nodes.id](http://nodes.id)",
        "to_id": "FK -> taxonomy_[nodes.id](http://nodes.id)",
        "relation": "enum: equivalent | broader | narrower"
      }
    },
    "cards": {
      "primary_key": "id",
      "columns": {
        "id": "uuid",
        "card_key": "string unique immutable (e.g. AA-001) = Notion 'Card ID'",
        "note_id": "FK -> [notes.id](http://notes.id)",
        "topic_id": "FK -> taxonomy_[nodes.id](http://nodes.id) (level=topic), required for approved cards",
        "front": "text",
        "back": "text",
        "card_type": "enum: basic | cloze | image_occlusion",
        "image_url": "url|null",
        "image_license": "enum: CC0 | CC-BY | public_domain | original | null",
        "image_source_url": "url|null",
        "attribution": "text|null",
        "status": "enum: draft | needs_revision | approved | retired",
        "version": "int",
        "superseded_by": "FK -> [cards.id](http://cards.id)|null"
      }
    },
    "source_snapshots": {
      "primary_key": "id",
      "columns": {
        "id": "uuid",
        "source": "enum: khan_academy | princeton_review | kaplan | uworld | aamc | myfuture",
        "version_label": "string (e.g. 'KA 2026-12 crawl', 'PR 2025 ed.')",
        "imported_at": "timestamp",
        "item_count": "int"
      }
    },
    "learn_nodes": {
      "primary_key": "id",
      "columns": {
        "id": "uuid",
        "node_key": "string unique immutable (Notion 'Node ID', e.g. KA-MCAT-F1-L04-V03)",
        "source": "enum: khan_academy | princeton_review | kaplan | myfuture",
        "exam": "enum: mcat | dat",
        "level": "enum: course | unit | lesson | item | book | chapter | section",
        "item_type": "enum: video | article | exercise | passage | text | null",
        "parent_id": "FK -> learn_[nodes.id](http://nodes.id)|null",
        "order": "int (live position; changes on reorder)",
        "depth": "int",
        "title": "string",
        "url": "url|null",
        "chapter_ref": "string|null (book+edition+chapter/section)",
        "external_id": "string|null (unique with source; used for re-import matching)",
        "status": "status_enum",
        "superseded_by": "FK -> learn_[nodes.id](http://nodes.id)|null",
        "first_seen_snapshot_id": "FK -> source_[snapshots.id](http://snapshots.id)",
        "last_seen_snapshot_id": "FK -> source_[snapshots.id](http://snapshots.id)"
      }
    },
    "learn_content": {
      "primary_key": "id",
      "columns": {
        "id": "uuid",
        "learn_node_id": "FK -> learn_[nodes.id](http://nodes.id) (source=myfuture only)",
        "body": "json (blocks/markdown)",
        "version": "int",
        "published_at": "timestamp|null"
      }
    },
    "practice_nodes": {
      "primary_key": "id",
      "columns": {
        "id": "uuid",
        "node_key": "string unique immutable (e.g. UW-MCAT-BB-BIOCHEM-AMINO-ACIDS, AAMC-SB-BB-012)",
        "source": "enum: uworld | aamc | myfuture",
        "exam": "enum: mcat | dat",
        "level": "enum: product | section | subject | topic | item",
        "product": "string|null (UWorld QBank, AAMC Section Bank, AAMC FL3...)",
        "parent_id": "FK -> practice_[nodes.id](http://nodes.id)|null",
        "order": "int",
        "title": "string (what to filter/search in the product)",
        "url": "url|null",
        "external_id": "string|null (QID or question number; no question text stored)",
        "status": "status_enum",
        "superseded_by": "FK -> practice_[nodes.id](http://nodes.id)|null",
        "first_seen_snapshot_id": "FK -> source_[snapshots.id](http://snapshots.id)",
        "last_seen_snapshot_id": "FK -> source_[snapshots.id](http://snapshots.id)"
      }
    },
    "topic_learn_map": {
      "primary_key": [
        "topic_id",
        "learn_node_id"
      ],
      "columns": {
        "topic_id": "FK -> taxonomy_[nodes.id](http://nodes.id)",
        "learn_node_id": "FK -> learn_[nodes.id](http://nodes.id)",
        "coverage": "enum: full | partial",
        "is_primary": "boolean (at most one true per topic)",
        "rank": "int",
        "verified_at": "timestamp|null",
        "verified_snapshot_id": "FK -> source_[snapshots.id](http://snapshots.id)|null"
      }
    },
    "topic_practice_map": {
      "primary_key": [
        "topic_id",
        "practice_node_id"
      ],
      "columns": {
        "topic_id": "FK -> taxonomy_[nodes.id](http://nodes.id)",
        "practice_node_id": "FK -> practice_[nodes.id](http://nodes.id)",
        "is_primary": "boolean (at most one true per topic)",
        "rank": "int",
        "verified_at": "timestamp|null",
        "verified_snapshot_id": "FK -> source_[snapshots.id](http://snapshots.id)|null"
      }
    },
    "card_learn_links": {
      "primary_key": [
        "card_id",
        "learn_node_id"
      ],
      "columns": {
        "card_id": "FK -> [cards.id](http://cards.id)",
        "learn_node_id": "FK -> learn_[nodes.id](http://nodes.id)",
        "is_primary": "boolean (at most one true per card)",
        "rank": "int",
        "locator": "string|null (timestamp in video, page/paragraph)",
        "verified_at": "timestamp|null",
        "verified_snapshot_id": "FK -> source_[snapshots.id](http://snapshots.id)|null"
      }
    },
    "card_practice_links": {
      "primary_key": [
        "card_id",
        "practice_node_id"
      ],
      "columns": {
        "card_id": "FK -> [cards.id](http://cards.id)",
        "practice_node_id": "FK -> practice_[nodes.id](http://nodes.id)",
        "is_primary": "boolean (at most one true per card)",
        "rank": "int",
        "confidence": "float|null (for QID-derived links; replaces card_qid_link)",
        "verified_at": "timestamp|null",
        "verified_snapshot_id": "FK -> source_[snapshots.id](http://snapshots.id)|null"
      }
    }
  },
  "relationships": [
    {
      "from": "taxonomy_nodes.path (ltree ancestry)",
      "to": "taxonomy_[nodes.id](http://nodes.id)",
      "cardinality": "many-to-one",
      "meaning": "AAMC outline + our topics"
    },
    {
      "from": "cards.topic_id",
      "to": "taxonomy_[nodes.id](http://nodes.id)",
      "cardinality": "many-to-one",
      "meaning": "spine for routing"
    },
    {
      "from": "card_learn_links",
      "between": [
        "cards",
        "learn_nodes"
      ],
      "cardinality": "many-to-many",
      "meaning": "explicit, precise 'learn it here' (overrides topic)"
    },
    {
      "from": "card_practice_links",
      "between": [
        "cards",
        "practice_nodes"
      ],
      "cardinality": "many-to-many",
      "meaning": "explicit 'practice it here', incl. UWorld QIDs"
    },
    {
      "from": "topic_learn_map",
      "between": [
        "taxonomy_nodes",
        "learn_nodes"
      ],
      "cardinality": "many-to-many",
      "meaning": "default learn places for a topic"
    },
    {
      "from": "topic_practice_map",
      "between": [
        "taxonomy_nodes",
        "practice_nodes"
      ],
      "cardinality": "many-to-many",
      "meaning": "default practice places for a topic"
    },
    {
      "from": "learn_nodes.parent_id / practice_nodes.parent_id",
      "to": "same table",
      "cardinality": "many-to-one",
      "meaning": "source hierarchy (Course>Unit>Lesson>Item etc.)"
    }
  ],
  "resolution_rule": "where_to_learn(card) = card_learn_links ordered by is_primary desc, rank; else topic_learn_map for card.topic_id; only status=active nodes. Same for practice.",
  "invariants": [
    "approved card has topic_id",
    "every topic with approved cards has >=1 active topic_learn_map and >=1 active topic_practice_map row",
    "at most one is_primary per card per kind and per topic per kind",
    "human keys never reused or renumbered; retired rows never deleted"
  ],
  "notion_mapping": {
    "MCAT Card Review.Card ID": "cards.card_key",
    "MCAT Card Review.Our front / Our back": "cards.front / cards.back",
    "MCAT Card Review.Topic (text today)": "cards.topic_id via taxonomy code lookup",
    "MCAT Card Review.AAMC content category": "derived from cards.topic_id (kept for review filtering)",
    "MCAT Card Review.Learn node ID": "card_learn_links row with is_primary=true (learn_nodes.node_key)",
    "MCAT Card Review.Practice node ID": "card_practice_links row with is_primary=true (practice_nodes.node_key)",
    "MCAT Card Review.Learn source / Learn reference / Practice source / Practice topic": "denormalized display; derived from linked nodes",
    "MCAT Card Review.content_type": "dropped (type = table)",
    "Learn Resources.Node ID": "learn_nodes.node_key",
    "Learn Resources.Parent ID / Order / Depth / Level / Item Type / Source / Exam / URL / Chapter Ref / External ID": "same-named learn_nodes columns",
    "Learn Resources.AAMC Foundation / AAMC Category": "derived from topic_learn_map (kept as import hint)"
  }
}
```

## 10. Open questions

1. Who owns the topic list (Flashcards proposes per category during card writing; Learn and Practice map to it)? Recommendation: Flashcards owns it, starting with 1A for the pilot.
2. Create a Notion "Topics" database now so all three databases can relate to it? Recommended next step, needs approval since it changes the databases.
3. UWorld terms: confirm storing QIDs and topic names (no question text) is acceptable.
