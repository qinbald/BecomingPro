# NetPath Practical — Product Requirements Document
Version 2.0 | 30 December 2026 | Proposed baseline | Network Engineering

> This is a deliberately simplified successor to NetPath PRD v1.0. Do not combine the old feature list or phase gates with this document. Preserve the old documents as historical references. This specification governs the new Practical Hybrid direction.

## 1. Product vision

NetPath Practical is a personal web workspace combining a learning tracker, a small technical wiki and selected interactive exercises. Open the application, see what to study, learn with diagrams, record one's own understanding, practise and update progress. The app should be faster to use than a collection of spreadsheets and scattered notes.

Primary goal: help the owner study networking rather than spend months constructing a learning platform. It must be genuinely useful at first release, not an empty shell requiring the owner to write all material from scratch.

Default assumptions: personal single-owner local web app; desktop-first with responsive reading view. Indonesian UI, English networking terminology. No paid services, no AI, no cloud requirement. Access from other devices via authenticated hosting is out of scope until explicitly requested. Name remains NetPath; Practical is the current variant.

## 2. Scope changes from v1.0

| Old concept | Practical decision |
|---|---|
| Interactive skill tree and knowledge graph | Ordered module/topic roadmap, simple prerequisite text |
| Five mastery levels + evidence/history/override engine | Four self-assessed learning states, optional checklist and note |
| Full knowledge platform | Topic-centered Markdown lesson + personal notes |
| Lab workspace and portfolio | Practical exercise instructions, result saved as topic note |
| Full network simulator | Two focused browser-side tools: IPv4 subnet lab and packet journey |
| Quizzes, exams, spaced repetition scheduler | Short self-check questions with reveal; manual review flag |
| Planner/focus timer/analytics/gamification | Continue learning, progress per module and recent notes |
| Career, certification, AI assistant | Deferred until real need; no placeholders |
| Complex backup/version/event architecture | Single SQLite database, simple validated portable snapshot |
| Long four-phase roadmap | Phase 0 foundation, Phase 1 usable MVP, optional improvements later |

Do not migrate persisted data automatically from the v1 design. If there is actual implemented code or data, inspect and propose safe adaptation; never discard it. This PRD does not assume such implementation exists.

## 3. Features and navigation

Six primary destinations, plus cross-cutting search and settings:

| ID | Page | Purpose / priority |
|---|---|---|
| P01 | Dashboard / | Continue learning, actual progress, review queue, recent notes |
| P02 | Roadmap /roadmap | Ordered modules and topic checklist/status |
| P03 | Library /learn | Searchable lessons, illustrations, topic hub /learn/[topicId] |
| P04 | Notes /notes | Personal notes; optional topic linkage, Markdown, search |
| P05 | Resources /resources | Source links, documentation/video/book categories |
| P06 | Practice /practice | Subnet calculator/exercise, packet journey, short self-checks |
| P07 | Global search | Search topic, note, and resource titles/body |
| P08 | Settings /settings | Theme, local data export/restore, storage usage |

No separate administration, course marketplace, account, gamification, or career pages. A feature not ready must not have a dead nav link. Topic hub combines all related sections: Materi, Visual, Catatan, Referensi, Latihan, status/checklist. Library is a useful reading entry point; roadmap is a progress-oriented list; both open the same topic. Avoid duplicate content storage.

## 4. UI/UX

Design: calm technical workstation, not enterprise administration console. Dark/light/system theme, natural typography, restrained blue/cyan accent, green for understood, amber for review. Use semantic color tokens. Inter/system sans, monospace for IP/CLI. Dark palette: background #0B1220, surface #111B2C, border #2A3A52, text #E7EDF7, muted #A0AEC3, accent #60A5FA. Light palette: background #F7F9FC, surface white, border #D8E0EA, text #101828, muted #475569, primary #1D4ED8. Verify actual contrast (AA).

Desktop: sidebar ~220px, compact topbar search, reading width 72–80 characters. Content has clear hierarchy; avoid decorative badges, filler slogans and oversized stats. Mobile: nav drawer, single column, comfortable text and tap targets; code blocks and diagrams can scroll independently. Respect keyboard focus, reduced motion, label every control.

### 4.1 Conceptual layout

~~~
Dashboard
┌──────────────┬─────────────────────────────────────────────┐
│ NetPath      │ Search                          Theme       │
│ Dashboard    │ Continue: IPv4 Addressing       [Belajar]  │
│ Roadmap      │ Dikuasai 12/50     Perlu Review 3           │
│ Materi       │ Progress by module                         │
│ Catatan      │ Recent notes | Review queue                 │
│ Referensi    │                                             │
│ Latihan      │                                             │
└──────────────┴─────────────────────────────────────────────┘
~~~

Numbers in wireframe are illustrative; never seed actual user progress.

~~~
Topic: IPv4 Subnetting                    [Sedang dipelajari ▾]
Networking > IP Addressing
[Materi] [Visual] [Catatan] [Referensi] [Latihan]
┌──────────────────────────────┬─────────────────────────────┐
│ Concept and illustrated      │ Saya mampu:                 │
│ explanation with examples     │ □ Calculate network address │
│                              │ □ Calculate usable range    │
│ [Try subnet lab]             │ Related topics              │
└──────────────────────────────┴─────────────────────────────┘
~~~

On mobile outcome checklist follows content; status controls remain above content. Use query param tab for refreshable deep links.

### 4.2 User flows
- First start: app opens populated outline and foundation lessons with zero learning progress, no login. User can choose roadmap topic immediately.
- Study: Continue → read concept/visual → try example or external lab → record note → check outcome(s) → set status.
- Capture: add note or reference from dashboard or topic; attach topic optionally; search later.
- Review: dashboard review list → topic → recall quiz/note → manual status change.
- Backup: settings → download JSON snapshot; restore preview → explicit confirm → pre-restore backup → validate and restore saved data.

Every user-facing action is functional; empty/loading/error states actionable. Do not make user input an obligatory form for a simple status update. Ctrl/Cmd+K optional shortcut for search; Ctrl/Cmd+S explicit save editor. Mobile keyboard and touch tested.

## 5. Functional specification and acceptance

### P01 Dashboard
- Display number mastered (UNDERSTOOD), active topic count, review count; module progress and recent notes (latest 5), continue topic.
- Continue = last opened active non-understood topic, else first IN_PROGRESS in order, else first NOT_STARTED in order, then first REVIEW; if all understood show revisit.
- Progress = UNDERSTOOD active topics / all active topics × 100, rounded to whole percent; REVIEW counts as not currently understood, empty denominator show dash. One bar metric, no fake weighted mastery.
- AC: fresh seed shows zero understood; setting status immediately updates dashboard; archived modules/topics excluded; clicking Continue opens correct topic; persisted after restart.

### P02 Roadmap
- Module accordion ordered by sortOrder; each topic title, status, simple outcome checklist, linked lesson and optional prerequisite summary.
- Status: NOT_STARTED (Belum mulai), IN_PROGRESS (Sedang dipelajari), UNDERSTOOD (Dikuasai), REVIEW (Perlu diulang).
- Self-assessed status; outcome checks independent and not required to change status. Show reminder that understood is self-assessment, not proof of certification. No auto-promotion or strict evidence rule. Allow change in either direction.
- Filter status and search title within roadmap. Module progress counts understood active topics; user can add/edit/archive modules/topics and reorder through simple up/down or numeric order, no drag-drop required.
- AC: create/edit/archive, change status/checklist, filter, persist and update progress; no independent notes losing data because topic archived.

### P03 Topic library
- One Markdown lesson per topic (editable), with consistent sections: Tujuan, Konsep, Cara kerja, Ilustrasi, Contoh, Kesalahan umum, Latihan, Sumber. Empty or partial content explicitly marked Outline; never falsely label as complete.
- Original seed content for 10 foundation lessons listed in section 6, each useful and technically correct. All remaining modules seeded as actionable outlines, with topics, outcomes, summaries, relevant source links when known; clearly distinguish ready lessons vs outlines. No protected course copies.
- Render code, tables, images securely. Illustrations may be built-in custom diagrams, owner-uploaded PNG/JPEG/WebP, or external link (no automatic remote embed).
- Topic hub linked Notes, Resources, Practice, checklist, status and editor. Show ready/outline badge only if it conveys missing content. Topic archive available with confirmation; linked records retained.
- AC: open seeded lesson immediately, view example and illustration, edit lesson and reload; upload valid image and retrieve it; invalid MIME/size rejected; safe Markdown; no placeholder material presented as finished.

### P04 Notes
- Multiple notes, title, Markdown body, optional topic, optional personal label or tag text; list recent/search, pin and archive. Simple edit/preview, status feedback. Optional note attachment via same local image table if needed.
- Autosave debounce ~750 ms (or explicit save + dirty confirmation if implementation simpler); preserve local unsaved draft on failure. Version compare prevents concurrent two-tab overwrite. No full revision timeline.
- A practice result can be normal note with kind PRACTICE; no lab workflow or separate exam database.
- AC: create standalone or topic-linked note, edit, search text, reload, conflict does not silently overwrite, archive preserves content.

### P05 Resources
- CRUD manual links to web documentation, videos, articles, books, RFCs and tools. Fields title, URL or citation, type, optional personal note, optional topic, optional status (SAVED/READ), optional attribution. Use separate link rows if sharing needed later; no multi-topic many-to-many initially.
- Search/filter by topic/type and status. URLs http/https only; safe external navigation with no automatic metadata scraping. No unauthorized external download. PDFs/books saved as citations/links initially, not binary uploads.
- AC: add link/citation, edit/mark read, open safe link, see in topic, reload, invalid scheme does not run.

### P06 Practice
- Lightweight practice per topic: initial lesson includes 2–3 self-check questions and reveal answers; no timed exams, scoring persistence or scheduler. Keep question/answer in lesson structured JSON or simple Markdown section; prefer structured topic selfChecksJson for answer reveal.
- IPv4 Practice: input valid IPv4 and prefix 0–32 → network, mask, broadcast/range, usable counts with /31 point-to-point and /32 exception explained. Generate a small random exercise with answer check and show worked steps. No external calls.
- Packet Journey: step through sender → switch → router → switch → receiver, same-subnet vs different-subnet scenario; distinguish IP packet, Ethernet frame, next-hop MAC and TTL, mention teaching simplifications. Buttons previous/next/reset, explain each stage, accessible text alternative. Use original SVG/CSS diagram.
- Tools as pure TypeScript utilities + client component, no real network probing. Output/correct solution optionally copied to a personal note. Other higher-fidelity lab tools remain external.
- AC: test /24, /30, /31, /32, /0, invalid inputs; deterministic sample exercises; packet journey steps/reset correctly; keyboard usable. Never claim complete network emulation.

### P07 Search and quick capture
- Search topic title/summary/lesson, note title/body, resource title/annotation. Simple SQLite parameterized matching/case-insensitive where supported; rank exact/prefix title then body. No search service/graph. Search result grouped, max 25 each, pagination if needed.
- Global shortcut accessible via click/keyboard; results link directly to record; archived excluded default. Quick creation buttons on topic/dashboard.
- AC: search note body/topic/source; empty results helpful; no SQL injection; keyboard open; archived excluded.

### P08 Settings and portability
- Theme light/dark/system, timezone (default Asia/Jakarta, optionally configurable); show app/storage version and data location in local docs.
- Portable JSON snapshot containing schemaVersion, timestamp, module/topic/outcome/status, notes, resources, preferences, local image payloads (base64). Limit individual image 5 MiB and total images 32 MiB; cap import body/decoded sizes with overhead, e.g. 64 MiB snapshot; document limits.
- Validate complete schema, supported version, UUID/IDs, referential integrity, uniqueness, MIME/decoded data, quotas before any modification. Restore preview counts and replace-only confirmation, pre-restore backup download or server-saved recovery, transaction; if invalid/failure existing DB unchanged. No secrets in snapshots.
- Export Markdown notes separately (individual copy/download, bulk optional later).
- AC: snapshot restores in clean isolated DB including matching image SHA-256; corrupt/unknown schema/import references rejected with old state intact; theme persists.
- Do not implement hosted login, sync, multiple user accounts or offline PWA. If later hosted, mandatory auth/persistent DB and security review.

## 6. Curriculum and content plan

The roadmap includes 14 modules. Do not hardcode module IDs; seed stable IDs/slugs. Use manageable atomic topics. Draft content is explicitly identified. Content source URLs below are recommended links, not an assertion that live pages or versions were verified in this revision.

| Module | Topics (outline to expand) |
|---|---|
| Foundations | Devices, LAN/WAN, topologies, Ethernet, cabling/fiber, bandwidth/latency/loss |
| OSI/TCP-IP | Layer models, encapsulation, TCP/UDP, handshake, port/socket, ARP/ICMP |
| IP addressing | Binary, IPv4, IPv6, private/public, CIDR, FLSM/VLSM, gateway, summarization |
| Services | DNS, DHCP, NTP, HTTP/TLS, SSH, NAT/PAT, QoS, AAA, SNMP |
| Switching | MAC table, VLAN, access/trunk, STP/RSTP, LACP, inter-VLAN, LLDP |
| Routing | Routing table, static/default, longest prefix, OSPF, metrics/AD, BGP intro |
| Wireless | Wi-Fi standards, bands, channels, SNR, interference, WPA2/3 |
| Security | ACL/firewall, segmentation, DMZ, VPN, TLS, 802.1X, hardening |
| Linux/virtualization | CLI, IP tools, SSH, service/logs, VM, virtual switches, tcpdump |
| Operations | Wireshark, troubleshooting, monitoring, Zabbix, SLA/RCA, backup/documentation |
| MikroTik/ISP | RouterOS, bridge/VLAN, DHCP, routes, firewall, queue, PPPoE, fiber basics |
| Automation | Python, Git, REST/JSON/YAML, Netmiko, Ansible, backups/templates |
| Cloud/advanced | VPC, subnets, gateways, security groups, peering, Docker, SDN, MPLS/VRF |
| Career projects | Small office, multi-site, NOC, mini ISP, automation, documentation |

### First-release learning content
Ten ready lessons, written as independently authored Indonesian explanations with worked examples, outcome checklist and original visual or diagram:
1. Network devices and topology;
2. OSI and TCP/IP;
3. Encapsulation and packet journey;
4. MAC, IPv4, ARP and default gateway;
5. IPv4 addressing/CIDR;
6. Subnetting IPv4 (link to calculator);
7. TCP vs UDP and handshake;
8. DNS resolution;
9. DHCP DORA;
10. VLAN basics and inter-VLAN overview.

Each ready lesson has 2–3 explicit self-check questions/answers, 1 practice suggestion, ≥1 relevant reference or accurate documentation pointer. Verify technical facts before labeling ready. Source review starts at https://www.netacad.com/, https://www.wireshark.org/docs/, https://manual.mikrotik.com/, https://developer.cisco.com/, https://www.practicalnetworking.net/, https://learningnetwork.cisco.com/s/ccna-v2-exam-topics. Do not pretend remaining lessons are finished. Content expansion is a separate learning activity: add one useful lesson when roadmap demands it.

## 7. Architecture: minimal full-stack

| Component | Choice |
|---|---|
| Web | Next.js App Router, TypeScript strict |
| Style | Tailwind CSS + lightweight components; shadcn/ui optional, Lucide icons |
| Database | SQLite + Prisma (same direction as v1; one DB file) |
| Input validation | Zod |
| Lesson/notes | Markdown with safe parser/rendering, no raw HTML |
| Visuals | Responsive original SVG/CSS diagrams, local raster images |
| Exercise utilities | Pure TypeScript functions, browser-side |
| Testing | Vitest + isolated DB integration + Playwright smoke/E2E where available |

Choose compatible stable dependencies at implementation after inspecting repo/runtime/official docs; lock version. No external search, microservices, queue, Redis, heavy editor, React Flow, chart library or AI. Use simple CSS progress bars and native controls. Do not introduce complex domain framework merely for architectural style.

~~~mermaid
flowchart TB
  U[Browser] --> W[Next.js pages and components]
  W --> R[Server reads / route handlers]
  R --> V[Local owner guard + Zod]
  V --> S[Small services]
  S --> D[(SQLite via Prisma)]
  W --> T[Pure client learning tools]
~~~

Server components read data through services; client forms call validated API or consistent server actions (choose one mutation path, no duplication). Recommended route handlers /api for explicit testing. No DB import in client. SQLite stores image bytes as bounded BLOB/Bytes, eliminating file-storage reconciliation for the MVP; no external binary documents. One local app process, FK enabled, migrations, transactional restore.

Folder layout:

~~~text
netpath/
  AGENTS.md
  README.md
  docs/PRD.md
  docs/CODEX-IMPLEMENTATION.md
  docs/roadmap.md
  app/
  components/
  lib/
    db.ts
    guard.ts
    validation.ts
    learning/
    practice/
    backup/
  prisma/schema.prisma
  prisma/migrations/
  prisma/seed/
  tests/
~~~

Local only: bind 127.0.0.1, verify Host/Origin on mutation, no public/LAN anonymous access. Never run hosted mode with local bypass. Use .env.example + configurable DB path; document real location; ignore database, backups, .env. Local startup uses pnpm dev; provide migrate/seed/test/build scripts. Browser should not require internet except user-selected external links.

## 8. Relational database

Simple model list (9 canonical entities including preferences/outcomes). UUID string IDs; timestamps UTC, mutable versions where indicated; optional '?'. Archive instead of hard purge. FK restrict parent deletion; pure owned outcome/image can cascade only on intentional purge outside MVP. Topic-linked notes/resources remain accessible when parent archived. No separate Owner table, history/event/log/XP/quiz schemas. Single-owner is enforced by local deployment/guard; hosted upgrade requires new auth/scope.

| Model | Fields | Rules/index |
|---|---|---|
| Module | id, title, slug, summary?, sortOrder, archivedAt?, createdAt, updatedAt | unique slug, order index |
| Topic | id, moduleId, title, slug, summary, bodyMarkdown, contentState, status, prerequisiteText?, sortOrder, bookmarked, selfChecksJson, version, archivedAt?, createdAt, updatedAt | FK Module; unique(moduleId,slug); status+order index |
| Outcome | id, topicId, text, checked, sortOrder | FK topic, index topic/order |
| Note | id, topicId?, title, bodyMarkdown, kind, tagText?, pinned, version, archivedAt?, createdAt, updatedAt | FK nullable; index updatedAt |
| Resource | id, topicId?, title, type, url?, citation?, notes?, attribution?, studyStatus, archivedAt?, createdAt, updatedAt | URL or citation; index topic/type |
| Illustration | id, topicId, title, alt, caption?, kind, imageId?, diagramKey?, externalUrl?, source?, sortOrder | one source according to kind, FK topic and image |
| Image | id, originalName, mime, bytes, size, sha256, createdAt | raster types, check size/hash; bytes limit whole DB |
| Preference | fixed id, theme, timezone, lastOpenedTopicId?, updatedAt | singleton, nullable FK Topic |
| AppMeta | fixed id, seedVersion, dataSchemaVersion | singleton; seed must preserve user data |

Topic contentState OUTLINE/READY; status NOT_STARTED/IN_PROGRESS/UNDERSTOOD/REVIEW; Note kind GENERAL/PRACTICE; Resource type DOC/VIDEO/ARTICLE/BOOK/RFC/TOOL/OTHER and status SAVED/READ; Illustration kind IMAGE/BUILTIN/LINK. Image bytes stored only when valid; builtin diagram keys allowlist. SelfChecksJson is array of {question, answer}, sanitized displayed text; no stored grade. Notes may link to an illustration via safe internal Markdown image ID if implemented; if not, use topic visuals and note links.

Version conflict: Topic/Note updates compare expectedVersion; atomic conditional increment, 409 stale; preserve draft client side. No idempotency event store required because setters idempotent; insert operations submit disabled while pending. Seed stable IDs, insert missing records only; do not overwrite personal status/content/outcomes after re-run. Archive ancestor means inactive for topic counts. Exports include archived records.

~~~mermaid
erDiagram
  MODULE ||--o{ TOPIC : contains
  TOPIC ||--o{ OUTCOME : defines
  TOPIC o|--o{ NOTE : links
  TOPIC o|--o{ RESOURCE : links
  TOPIC ||--o{ ILLUSTRATION : includes
  IMAGE o|--o{ ILLUSTRATION : supplies
~~~

## 9. API (proposed internal contract)

Responses {data: ...}, errors {error: {code,message,fields?}}; statuses 400 bad input, 404 missing, 409 conflict, 413 size, 415 MIME, 422 validation, 500 generic. Collection GET/POST, item GET/PATCH/DELETE (archive) unless specified. All private operations local guard.

| Endpoint | Function |
|---|---|
| /api/dashboard | summary, continue, recent notes |
| /api/modules, /api/modules/:id | module list/edit/archive |
| /api/topics, /api/topics/:id | topic content/list/edit/archive, status |
| /api/topics/:id/opened | persist last-opened |
| /api/topics/:id/outcomes, /api/outcomes/:id | create/update/check outcome |
| /api/notes, /api/notes/:id | CRUD notes + version |
| /api/resources, /api/resources/:id | CRUD links/citations |
| /api/topics/:id/illustrations, /api/illustrations/:id | visuals, attachment metadata/remove |
| /api/images, /api/images/:id | validated upload/download |
| /api/search?q= | results by category |
| /api/settings | theme/loading |
| /api/backup/export | JSON snapshot download |
| /api/backup/preview, /api/backup/restore | validate preview, confirm replace with pre-backup and transaction |

Restore endpoint revalidates content and confirmation; preview is not a security bypass. Images served with safe MIME/nosniff and local guard; no user path. No raw HTML/script execution. Parameterized SQLite match, no untrusted SQL. Prevent browser cross-origin access and mutating requests. No telemetry by default.

## 10. Development plan

Goal: deliver useful MVP in a few focused slices. Estimates depend on actual repository and environment; no time guarantee. Do not rebuild old architecture blindly.

| Slice | Work | Gate |
|---|---|---|
| Phase 0 | Inspect repo, scaffold or adapt Next/TS/Tailwind/Prisma, guard, schema/migration, shell, tests, docs | Fresh boot, migration/seed, lint/typecheck/test/build, local access verified |
| 1A Core learning | Roadmap, dashboard, topic hub, status/outcomes, seed outline + first ready lessons | Study and update real progress end-to-end; user visual review |
| 1B Capture | Notes/editor, resources, images/visuals, search, complete 10 ready lessons | Write/reload/search, images safe, topic linkage; all 10 lessons ready |
| 1C Practice | Self-check reveal, subnet calculator/exercises, packet journey | Accurate vectors, reset/keyboard, integrated topic links |
| 1D Data & release | Settings, JSON export/restore, error/loading states, responsive, tests, docs | Complete P01–P08 and round-trip restore; no dead UI |

Phase 0 gate → owner approval; 1A visual check → 1B–1D; final MVP gate → actual learning use. Later optional improvements based only on real pain: simple review reminders, more lessons and diagrams, additional interactive calculators, authenticated hosting. Do not plan a second massive platform.

## 11. Testing and release criteria

- Unit: progress/status/archive logic incl empty denominator; subnet /0,/24,/30,/31,/32 and invalid input; packet journey same/cross subnet, reset; Markdown sanitization, URL and image checks, backup schema and reference validation.
- Integration: migration/seed twice without overwrite, course CRUD, notes conflict, link retention after archive, image limit/MIME, backup restore into isolated DB and failed restore leaves original intact.
- E2E: fresh app → roadmap lesson → status change → dashboard → add note/source/visual → search → exercise → backup → isolated restore. Mobile 390 and desktop 1440, keyboard and contrast.
- Build/lint/typecheck/tests actually executed; if unavailable report blocked. No false metrics, unfinished placeholder controls, paid APIs or destructive DB operations.
- Docs: startup (Windows-compatible where possible), database path, backup steps, test commands, current scope and known limitations.

## 12. Decision notes and limitations

Proposed simplifications: retained Next.js/TS/SQLite, single local owner, four status levels, one lesson per topic, notes/resources one optional topic link, bounded images in DB, two selected practice tools, simple backup, first ten actual lessons. These are product decisions for reducing development and administration time, not technical guarantees. App remains local by default and cannot be synced between devices until a secure hosting design is approved. This PRD v2 is a specification, not implemented software, verified runtime compatibility, or a completed lesson library.

Reference old PRD only for future ideas. Do not carry over previous API/schema/scope uncritically.

