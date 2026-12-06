# MCAT Card Review — database snapshot

*Flashcards: Plan (Part 3) · [Notion source](<https://app.notion.com/p/42d0ec8fcb9b81958974e031a77a8818>)*

**957 records.** This is a static snapshot; Notion views, formulas and relations do not run in Markdown. Local exports: [CSV](../../../../databases/mcat-card-review/rows.csv) · [JSONL](../../../../databases/mcat-card-review/rows.jsonl) · [Notion configuration](../../../../databases/mcat-card-review/notion-database-configuration.txt) · [Per-record Markdown](../../../../databases/mcat-card-review/records).

## Records by ID

- [AA-001 – AA-067](aa-001-aa-067/README.md) (67 records)
- [AA-068 – BIO-028](aa-068-bio-028/README.md) (115 records)
- [BIO-029 – BIO-137](bio-029-bio-137/README.md) (109 records)
- [BIO-138 – BIO-253](bio-138-bio-253/README.md) (116 records)
- [BIO-254 – ENL-004](bio-254-enl-004/README.md) (125 records)
- [ENL-005 – LGT-006](enl-005-lgt-006/README.md) (129 records)
- [LGT-007 – PPB-009](lgt-007-ppb-009/README.md) (125 records)
- [PPB-010 – SPS-005](ppb-010-sps-005/README.md) (123 records)
- [SPS-006 – WRK-006](sps-006-wrk-006/README.md) (48 records)

## Source fields

- **AAMC content category** (`select`) — 1A Proteins & amino acids, 1B Gene to protein, 1C Heredity & genetic diversity, 1D Bioenergetics & metabolism, 2A Cells & tissues, 2B Prokaryotes & viruses, 2C Cell division & differentiation, 3A Nervous & endocrine systems, 3B Organ systems, 4A Motion forces work & energy, 4B Fluids & gas exchange, 4C Electrochemistry & circuits, 4D Light & sound, 4E Atoms & nuclear decay, 5A Water & solutions, 5B Molecules & intermolecular forces, 5C Separation & purification, 5D Biological molecules reactivity, 5E Thermodynamics & kinetics, 6A Sensing the environment, 6B Making sense of the environment, 6C Responding to the world, 7A Individual influences on behavior, 7B Social processes & behavior, 7C Attitude & behavior change, 8A Self-identity, 8B Social thinking, 8C Social interactions, 9A Social structure, 9B Demographics, 10A Social inequality
- **Attribution** (`text`)
- **Card ID** (`title`)
- **Image** (`file`)
- **Image license** (`select`) — CC0, CC-BY, CC-BY-SA, Public domain, Original
- **Image source URL** (`url`)
- **Learn node** (`relation`): Most specific Khan node (Learn Resources: Topic Hierarchy) for this card
- **Learn node ID** (`text`): FK to learn_resources (Learn topic DB). Text until that DB exists, then convert to relation
- **Learn reference** (`text`): Exact video URL or book + chapter. Prefix UNVERIFIED: if not checked
- **Learn source** (`select`) — Khan Academy, Princeton Review, Kaplan
- **MCAT section** (`select`) — Bio/Biochem, Chem/Phys, Psych/Soc, CARS
- **Memm card (paraphrased)** (`text`)
- **Memm reference** (`text`): Concept/coverage note only; no copied text
- **Needs image** (`checkbox`)
- **Our back** (`text`)
- **Our front** (`text`)
- **Practice node ID** (`text`): FK to practice_resources (future Practice DB)
- **Practice source** (`select`) — UWorld, AAMC
- **Practice topic** (`text`): UWorld section/topic to search
- **Reviewer notes** (`text`)
- **Status** (`select`) — Draft, Needs revision, Approved
- **Subject** (`select`) — Biochemistry, Biology, General Chemistry, Organic Chemistry, Physics, Psych/Soc, CARS
- **Topic** (`text`)
- **content\_type** (`select`): What kind of study item this card is — memorize, learn, practice
