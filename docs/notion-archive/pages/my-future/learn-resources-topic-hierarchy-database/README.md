# Learn Resources: Topic Hierarchy — database snapshot

*My Future · [Notion source](<https://app.notion.com/p/42d0ec8fcb9b8102a4c8cb25ba85fdf4>)*

Internal hierarchy of external learn resources (Khan Academy MCAT first; Princeton Review and Kaplan later). Node ID is the stable foreign key flashcards reference. Built by Learn.

**1,890 records.** This is a static snapshot; Notion views, formulas and relations do not run in Markdown. Local exports: [CSV](../../../databases/learn-resources-topic-hierarchy/rows.csv) · [JSONL](../../../databases/learn-resources-topic-hierarchy/rows.jsonl) · [Notion configuration](../../../databases/learn-resources-topic-hierarchy/notion-database-configuration.txt) · [Per-record Markdown](../../../databases/learn-resources-topic-hierarchy/records).

## Records by ID

- [KA-MCAT – KA-MCAT-F1-L13-V06](ka-mcat-ka-mcat-f1-l13-v06/README.md) (159 records)
- [KA-MCAT-F1-L13-V07 – KA-MCAT-F2-L09-V02](ka-mcat-f1-l13-v07-ka-mcat-f2-l09-v02/README.md) (169 records)
- [KA-MCAT-F2-L09-V04 – KA-MCAT-F3-L13-V06](ka-mcat-f2-l09-v04-ka-mcat-f3-l13-v06/README.md) (170 records)
- [KA-MCAT-F3-L13-V08 – KA-MCAT-F4-L07-V15](ka-mcat-f3-l13-v08-ka-mcat-f4-l07-v15/README.md) (167 records)
- [KA-MCAT-F4-L07-V16 – KA-MCAT-F4-L20-V04](ka-mcat-f4-l07-v16-ka-mcat-f4-l20-v04/README.md) (168 records)
- [KA-MCAT-F4-L20-V05 – KA-MCAT-F5-L07](ka-mcat-f4-l20-v05-ka-mcat-f5-l07/README.md) (168 records)
- [KA-MCAT-F5-L07-A04 – KA-MCAT-F5-L21-A02](ka-mcat-f5-l07-a04-ka-mcat-f5-l21-a02/README.md) (166 records)
- [KA-MCAT-F5-L21-E01 – KA-MCAT-F7-L02-V08](ka-mcat-f5-l21-e01-ka-mcat-f7-l02-v08/README.md) (170 records)
- [KA-MCAT-F7-L02-V09 – KA-MCAT-F8-L07](ka-mcat-f7-l02-v09-ka-mcat-f8-l07/README.md) (165 records)
- [KA-MCAT-F8-L07-E01 – KA-MCAT-PCARS-L01-E16](ka-mcat-f8-l07-e01-ka-mcat-pcars-l01-e16/README.md) (158 records)
- [KA-MCAT-PCARS-L01-E17 – KA-MCAT-PPS-L01-E29](ka-mcat-pcars-l01-e17-ka-mcat-pps-l01-e29/README.md) (155 records)
- [KA-MCAT-PPS-L01-E30 – KA-MCAT-WEL-L01-V04](ka-mcat-pps-l01-e30-ka-mcat-wel-l01-v04/README.md) (75 records)

## Source fields

- **AAMC Category** (`multi_select`) — 1A, 1B, 1C, 1D, 2A, 2B, 2C, 3A, 3B, 4A, 4B, 4C, 4D, 4E, 5A, 5B, 5C, 5D, 5E, 6A, 6B, 6C, 7A, 7B, 7C, 8A, 8B, 8C, 9A, 9B, 10A, CARS
- **AAMC Foundation** (`select`) — FC1, FC2, FC3, FC4, FC5, FC6, FC7, FC8, FC9, FC10, CARS
- **Cards** (`relation`)
- **Chapter Ref** (`text`)
- **Depth** (`number`)
- **Exam** (`select`) — MCAT, DAT
- **External ID** (`text`)
- **Item Type** (`select`) — Video, Article, Exercise, Interactive
- **Level** (`select`) — Course, Unit, Lesson, Item, Book, Chapter, Section
- **MCAT Section** (`select`) — Bio/Biochem, Chem/Phys, Psych/Soc, CARS, General
- **Node ID** (`title`)
- **Order** (`number`)
- **Parent ID** (`text`)
- **Source** (`select`) — khan, princeton, kaplan
- **Title** (`text`)
- **URL** (`url`)
