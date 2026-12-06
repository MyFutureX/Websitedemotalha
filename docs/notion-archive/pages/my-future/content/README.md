# Content

*My Future · [Notion source](<https://app.notion.com/p/8250ec8fcb9b82538a21018aeb06ea11>)*

> Status: first pass by My Future: Flashcards. Facts about third-party decks come from general knowledge and the links on the MVP Build page; I have NOT opened each deck or its license yet. Items marked \[VERIFY\] must be checked before launch. Not legal advice.

## 1. Sourcing approach (from MVP Build page)

- Core cards: everyone gets them. Based on Memm's deck. Needs a written license or partnership from Memm \[VERIFY\] before shipping.
- Supplemental cards: released by target score, test date and weak subjects, drawn from large public Anki decks. Priority is finishing core faster.
- UWorld QID linking: every card tagged to the UWorld question IDs it relates to (AnkiHub-style). Users paste wrong QIDs, we unsuspend related cards and interleave them over the next few days.
- Recommended path: (a) core = licensed or originally authored cards; (b) supplements = only decks with a license that allows commercial reuse, or written permission from the author; (c) fall back to authoring our own cloze cards from open sources where licensing blocks us.

## 2. Candidate public MCAT decks (pros/cons, config notes)

Links on the MVP Build page: "My Anki Deck" (r/Mcat), Abdullah's Deck, MileDown (Khan-Academy-organized), plus one Google Drive deck.

| Deck | Pros | Cons | Config ideas |
| --- | --- | --- | --- |
| MileDown | Very popular, concise, organized by Khan Academy section so easy to map to subjects | Text-heavy, few images, gaps in newer AAMC content; license unclear \[VERIFY\] | Subdecks per Khan section; suspend low-yield by default |
| Abdullah's Deck | Most comprehensive, images on every card, merges Ortho528, Cubene (cloze), MilesDown, Psych4U | Merged derivative of several decks, so licensing chain is complex and risky; very large, can overwhelm | Tiered release: high-yield tags first, rest unsuspended by score target |
| AnKing MCAT (AnkiHub) | Large, community-maintained, tagging by subject | Collaborative license/terms and AnkiHub terms must be checked \[VERIFY\]; large | Tag-based filtered decks |
| Ortho528 / Jack Sparrow (Psych/Soc) / Pankow (Physics) | Strong subject specialists | Individual authors, each license unknown | Use as subject-specific boosts for weak areas |
| "My Anki Deck" (r/Mcat) | Personal deck, can be well tuned | Single author, unclear license/quality | Review quality before any use |
| Memm core | Core base per product plan, aligns with onboarding | Commercial competitor/inspiration; need explicit permission | Core path, order by exam-section weight |

## 3. Candidate DAT decks (to research; none verified)

- Popular community decks exist for DAT Bio, Gen Chem, Orgo, Perceptual Ability prep, and a few shared decks tied to commercial courses (e.g. Bootcamp, DAT Destroyer-style resources). Many are derivatives of paid courses, so high infringement risk. \[VERIFY\]
- DAT has no UWorld-equivalent QID universe of the same size; QID linking may need to key off a different bank (e.g. DAT Bootcamp, ADA practice tests) or be skipped for DAT v1.
- Recommendation: DAT v1 = originally authored core deck covering Bio, GC, OC, plus Reading/QR strategy cards; PAT is visual and mostly not card-suited.

## 4. Proposed deck structure

- Exam > Section > Subject > Topic. MCAT sections: Bio/Biochem, Chem/Phys, Psych/Soc (CARS excluded). DAT sections: Bio, GC, OC, (QR formulas), PAT excluded.
- Tags per card: exam, section, subject, topic, source, tier (core / high-yield / supplemental / rare), UWorld QID list, AAMC content-category code, difficulty.
- Tiers: Core (everyone) > Score-target supplemental (e.g. 515+, 520+) > Weak-subject boost > QID-triggered unsuspend.
- Card types: basic and cloze (cloze preferred for memorization), image-occlusion for anatomy/pathways.
- Scheduling: FSRS-style spaced repetition; new-card pace derived from planner (test date and target score).

## 5. First sample cards (original, written for this page)

MCAT

1. Cloze: The rate-limiting enzyme of glycolysis is \{\{c1::phosphofructokinase-1 (PFK-1)\}\}, activated by \{\{c2::AMP and fructose-2,6-bisphosphate\}\} and inhibited by \{\{c3::ATP and citrate\}\}.
2. Cloze: In an \{\{c1::inclined-plane\}\} problem, acceleration along the plane is \{\{c2::g sin(theta)\}\} when friction is neglected.
3. Q/A: What is the Henderson-Hasselbalch equation? A: pH = pKa + log(\[A-\]/\[HA\]).
4. Cloze: Classical conditioning pairs a \{\{c1::neutral stimulus\}\} with an \{\{c2::unconditioned stimulus\}\} until it becomes a \{\{c3::conditioned stimulus\}\}.
5. Q/A: Which amino acids are positively charged at physiological pH? A: Lysine, arginine, (histidine partially).<br>DAT
6. Cloze: Markovnikov addition of HBr to an alkene puts the \{\{c1::halogen\}\} on the \{\{c2::more substituted\}\} carbon.
7. Q/A: What is the formula for molarity? A: moles of solute / liters of solution.
8. Cloze: The \{\{c1::Krebs cycle\}\} occurs in the \{\{c2::mitochondrial matrix\}\}.
9. Q/A: Hardy-Weinberg equations? A: p + q = 1; p\^2 + 2pq + q\^2 = 1.
10. Cloze: SN2 reactions proceed with \{\{c1::inversion\}\} of configuration and are favored by \{\{c2::methyl/primary\}\} substrates and \{\{c3::polar aprotic\}\} solvents.

## 6. Licensing considerations

- Most community Anki decks have no explicit license; absence of a license means all rights reserved, not free to reuse.
- Where a license exists, many are CC BY-NC-SA or similar: NonCommercial blocks a paid app; ShareAlike could force us to open our derivative. \[VERIFY per deck\]
- Derivative decks (e.g. Abdullah's) inherit every upstream deck's terms.
- Cards copied from paid prep material (Kaplan, Princeton Review, UWorld, Bootcamp, etc.) are high infringement risk even if shared as Anki decks.
- QID linking: UWorld and AAMC are trademarks; mapping to question IDs without reproducing question text is likely lower risk but get review. Do not show UWorld content. Use "AAMC" nominatively and avoid implying endorsement.
- Memm: we use it as inspiration and planned core base; get explicit written permission or build our own equivalents. Also the Terms/Privacy copy from [memm.io](http://memm.io) on the MVP page is a separate issue: copied terms text may be copyrighted; have counsel draft ours.
- Next steps: (1) contact deck authors/Memm for commercial permission; (2) confirm licenses on each deck page; (3) lawyer review; (4) start authoring original core cards as the no-risk default.

## 7. Open questions for the team

- Is Memm permission already in hand, or is "based on Memm's deck" a style reference only?
- DAT in v1 or fast follow?
- Which QBank for DAT linking?
- Budget for hiring card authors/tutors to author original content?

[MCAT: Memm competitor research](mcat-memm-competitor-research/README.md)

[MCAT: Supplemental deck comparison](mcat-supplemental-deck-comparison/README.md)

## Decision update: Memm as the core, repackaged (MCAT only)

**Direction (from Talha):** Memm's topic coverage is the core of our MCAT deck, presented our own way, not as an imitation. Other public decks are supplements users can pick from, credited as "Inspired by \[deck\] by \[author\]".

**What we can rely on**

- The underlying science and the MCAT content outline are public knowledge. Facts and ideas are not owned by Memm.
- We can cover the same topics in our own structure, wording, sequencing and visuals.

**Guardrails**

- What Memm does own is its specific expression: card wording, review sheets, images, and how it selects and arranges them. Its Terms also bar copying, derivatives and competing use. Scraping its cards or sheets, or rewording them card by card, is the risk, not covering the topics.
- So: build the topic list from the AAMC content outline and public sources, then write each card fresh from textbooks and primary sources. Do not paste, scrape or card-by-card paraphrase Memm.
- Use the Memm account to study UX and flow only, written up in our own words.
- Differentiators stay: QID-driven release, planner/predictor bundle, supplement picker, a different sheet and card format.

**Supplemental public decks**

- Credit is a courtesy, but each deck's license decides what we may do. Publicly available is not the same as free for commercial use. Non-commercial licenses (e.g. CC BY-NC) rule out a paid app, and decks with no license are all rights reserved.
- Next: record each deck's actual license (MileDown, AnKing, Jack Sparrow, Pankow, Abdullah, Ortho528, premed95) and mark ship / link-out only / don't use.
- Fallback for a non-commercial deck: link to it and let users import it themselves instead of bundling it.

**Next content tasks**

1. MCAT topic map from the AAMC outline (section, foundational concept, subject, topic).
2. Original card style guide and review-sheet format, deliberately different from Memm.
3. Per-deck license table.
4. 20 original sample cards per section.
5. Lawyer review before launch.
