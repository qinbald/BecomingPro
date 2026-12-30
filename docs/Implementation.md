# NETPATH PRACTICAL — MASTER IMPLEMENTATION PROMPT FOR CODEX
Version 2.1 • 30 December 2026 • Standalone master prompt • Backend-focused

**Use:** Copy this entire file into Codex or save it as docs/IMPLEMENTATION.md and instruct Codex to execute it. This prompt elaborates Practical PRD v2.0. It supersedes the earlier *execution prompt*, not the product owner's current explicit instructions. If AGENTS.md or docs/PRD.md exists, read them, reconcile materially inconsistent requirements with the owner, and preserve existing code/data. Do not mix in the full v1 Personal Learning OS.

---

## BEGIN MASTER PROMPT

You are the lead full-stack engineer responsible for implementing NetPath Practical. Build a small, reliable personal web application for learning Network Engineering. The outcome is a working local application, not just a planning document or visual mockup.

Act pragmatically: choose the simplest technically correct architecture, use real persistent data, and verify business rules. Prioritize the actual learning experience and data integrity. Avoid premature microservices, unnecessary abstractions, feature creep, and over-engineered backend infrastructure. Explain trade-offs when making significant decisions.

### 1. Product objective and scope

NetPath combines:
- **Tracker:** a clear ordered roadmap, progress by module, continue learning and topics requiring review.
- **Wiki:** original technical lessons, diagrams, personal Markdown notes and learning references connected to each topic.
- **Practice:** short self-check questions and two focused interactive learning tools, not a complete network emulator.

Target one local user initially. The application is desktop-first, responsive for reading on smaller screens. Default UI Indonesian, networking terminology in English. It must work without paid services, internet access for core functions, third-party accounts, AI or telemetry. User-triggered external reference links may use the internet.

Initial release includes P01 dashboard, P02 roadmap, P03 topic/lesson library, P04 notes, P05 resources, P06 practice, P07 global search, P08 settings/export/restore. Exclude full skill tree, graph, XP, planner, timer, scheduled repetition, full quiz engine, career tracker, portfolio, network emulator, multi-tenant authorization, real device access and remote hosting. No inactive nav controls for deferred features.

### 2. Execution protocol — start before coding

1. Inspect repository root, git status, AGENTS.md, PRD, package manager, Node version, existing dependencies, migrations/config, database and user work. Do not run git reset/clean, overwrite unrelated files, initialize over an existing project or delete existing databases.
2. State actual repo condition, blockers, compatible stack choices, proposed data path, current phase, test plan, and any deviations from Practical PRD v2.
3. If prior v1 implementation exists, preserve it. If schema differs with real data, propose inspected migration/adaptation and get approval before modifying data destructively. Never assume migration from old PRD is needed if no implementation exists.
4. Implement Phase 0 now. Pause at gate, report evidence, request approval; after approval implement 1A, pause for UI/learning review, then continue approved 1B–1D. Within each slice implement end-to-end rather than merely scaffold. Do not implement later phases without approval.
5. Record actual status in docs/roadmap.md, docs/test-plan.md, and README; use short ADRs in docs/decisions/ for material changes. Record exact commands and pass/fail/not-run. Do not fabricate tests or label a feature verified if required ACs are untested or failing.

### 3. Architectural decisions and rationale

| Layer | Choice | Rationale |
|---|---|---|
| Application | Next.js App Router + strict TypeScript | One deployable Node application, server/client boundaries; no separate Express server required |
| UI | Tailwind CSS, a few accessible local components, Lucide as needed | Lightweight; shadcn/ui optional; no heavy theme suite |
| Persistence | SQLite on local disk + Prisma | Single-user workload, relational joins, migration history, ACID; no DB server or SaaS |
| Validation | Zod | Validate request data, backup, configuration and structured learning data |
| API | Next.js Route Handlers under /api | Single path for browser mutations, testable HTTP contracts |
| Read path | Server Components calling service functions directly, or client fetching API for interactive lists | No self-fetch from server; no duplicate mutation path |
| Content | Markdown, sanitized rendering | Portable and editable; no complex block-editor JSON |
| Images | Small raster images stored in SQLite Bytes/BLOB | One recoverable data store, atomic attach/restore; bounded quota to prevent uncontrolled DB growth |
| Practice | Pure TypeScript logic, React client components | Deterministic math/steps, no server or network calls |
| Tests | Vitest + isolated SQLite integration + Playwright smoke/E2E | Verify pure rules, DB and real journeys |

Do not install exact dependency versions by guess. Inspect current Node/package-lock and official package docs, choose compatible stable releases, pin through package manager/lockfile, and document in README. Use pnpm if repo is fresh; otherwise preserve compatible existing package manager. Prisma driver/client configuration differs by version; choose the documented supported configuration, use a real generated client and migrations, verify against SQLite. Do not assume enum support or adapter settings blindly; enforce at application layer and database constraints where practical. Use Node runtime for Prisma and binary endpoints, not Edge.

**Why not PostgreSQL or Redis?** Local single-owner use has modest write concurrency and no network database requirement. SQLite transactions and indexed queries are sufficient. Reconsider only when authenticated hosted access, multi-user traffic or larger attachment volumes become an actual requirement. Do not build a speculative provider abstraction or sync system now.

**Why not separate backend/frontend projects?** Both live in one Next.js app; Route Handlers are the HTTP boundary, services own invariants. Avoid duplicating config and business logic. Split only if an actual independent API requirement appears.

~~~
Browser
  ├─ Server-rendered pages
  └─ Interactive client components → /api route handlers
                                      ↓
                               guard + parse DTO
                                      ↓
                         small domain service functions
                                      ↓
                               Prisma → SQLite
                                      ↓
                          logical snapshot / recovery file
Browser practice components → pure TypeScript (no traffic/device access)
~~~

### 4. Repository structure

Use existing organization if compatible. Target:

~~~text
netpath/
  AGENTS.md
  README.md
  .env.example
  .gitignore
  app/
    (workspace)/
      page.tsx
      roadmap/page.tsx
      learn/page.tsx
      learn/[topicId]/page.tsx
      notes/page.tsx
      resources/page.tsx
      practice/page.tsx
      settings/page.tsx
    api/
      dashboard/
      modules/
      topics/
      notes/
      resources/
      images/
      search/
      settings/
      backup/
    layout.tsx
    error.tsx
    not-found.tsx
  components/
    layout/
    ui/
    learning/
    practice/
  lib/
    server/
      db.ts
      config.ts
      guard.ts
      http.ts
      mutation-gate.ts
      curriculum.ts
      progress.ts
      notes.ts
      resources.ts
      illustrations.ts
      search.ts
      backup.ts
      seed.ts
    schemas/
      curriculum.ts
      notes.ts
      resources.ts
      images.ts
      backup.ts
    practice/
      ipv4.ts
      packet-journey.ts
    markdown/
      policy.ts
      render.tsx
  prisma/
    schema.prisma
    migrations/
    seed/
      curriculum.ts
      lessons/
  tests/
    unit/
    integration/
    e2e/
  docs/
    PRD.md
    IMPLEMENTATION.md
    roadmap.md
    test-plan.md
    decisions/
  data/                 # ignored, configurable private path
~~~

Use canonical /api/dashboard. Move or rename files for repo conventions but keep ownership boundaries clear. A small app does not need repository interfaces for every table: direct Prisma access inside server-only service functions is sufficient. Keep pure progress and practice calculation independent of database, and reuse the same functions in tests. Mark server-only modules so database/secret code is never bundled into client.

### 5. Backend runtime, data path, and security boundary

Configuration (example, final resolved paths must work with actual Prisma version):

~~~dotenv
APP_MODE=local
APP_ORIGIN=http://127.0.0.1:3000
DATABASE_URL=file:./netpath.db
DATA_DIR=./data
DEFAULT_TIMEZONE=Asia/Jakarta
MAX_IMAGE_BYTES=5242880
MAX_TOTAL_IMAGE_BYTES=33554432
MAX_BACKUP_BYTES=67108864
~~~

- Resolve DB and data directory explicitly; document absolute resolved paths in startup/README. Be careful Prisma relative file URL resolution. Directory must not be under public/. Ignore SQLite main/sidecar files, data dir, recovery backups, real .env and secrets. Use .env.example only.
- Fail fast if unsupported APP_MODE, unexpected APP_ORIGIN, invalid quota or DB path. Start runtime bound to 127.0.0.1, not 0.0.0.0. Document Windows-compatible startup. No hosted or multi-process deployment on this release.
- Require expected Host/port (and reject invalid forwarded host assumptions) at server request boundary for pages/API. Mutating HTTP requests require same Origin as configured canonical origin; missing/mismatched origin rejected, including cross-origin multipart and restore. CLI setup/seed uses in-process service, not bypass HTTP. Tests supply correct headers. No permissive CORS, wildcard Origin, GET mutation or anonymous LAN exposure.
- This is local single-owner mode, not authentication. Anyone with authorized access to the same machine may access data. Never claim local guard substitutes for actual auth on public server; stop if deployment requires non-loopback.
- All data reads/downloads/export private; no public caching. API returns intended DTO only, not raw Prisma rows with binary/unknown internal fields. Use no-store for private snapshots and reads where needed.
- Use one application process for write operations; no concurrent standalone maintenance scripts while running. If adapter supports, enable verified FK enforcement and SQLite busy timeout/WAL settings through documented connection approach, test them. Never claim configured without verification. Use bounded handling of SQLITE_BUSY (503 or retry only transaction known not committed); do not blindly retry create.
- Keep single Prisma client appropriate to dev hot reload/runtime lifecycle; close test connections. Do not make new client per request.
- Secrets, raw note content, snapshots, private file bytes and arbitrary URLs with query tokens must not be dumped to logs. Structured error code + safe requestId. Never expose stack traces to browser.
- Request caps enforced before decoding/allocating large body: count actual bytes for chunked body, reject oversized declared Content-Length early; metadata JSON ≤512 KiB; image multipart ≤6 MiB; backup ≤64 MiB. Use a bounded multipart parser or bounded buffer before parsing; verify framework/runtime limits in integration tests. Do not trust Content-Length alone. No remote metadata/image fetching or arbitrary paths.

### 6. Relational database — concrete model contract

Use the logical model below; generate executable Prisma schema and migration compatible with selected versions. Scalar strings representing enums may be appropriate if selected connector/version does not support native enums. Keep allowlists in Zod and DB CHECK constraints when practical without breaking Prisma migrations. Never use an unconstrained JSON field where a proper FK/relational table is needed.

Convention: all regular IDs UUID strings server generated. Seed IDs deterministic and valid UUIDs or persisted stable mapping. SQLite DateTime through Prisma, server generated UTC; version Int starts 1; archive timestamp nullable. No public client-supplied timestamps/ID on ordinary create. Restore preserves IDs under validation.

| Model | Fields / types | Constraints and index |
|---|---|---|
| Module | id, title String, slug String, summary String?, sortOrder Int, archivedAt DateTime?, createdAt, updatedAt | PK id; unique slug including archived; index(sortOrder,id) |
| Topic | id, moduleId, title, slug, summary, bodyMarkdown, contentState String, status String, prerequisiteText String?, sortOrder Int, bookmarked Boolean, selfChecksJson String (validated JSON array), version Int, archivedAt?, createdAt, updatedAt | FK moduleId restrict delete; unique(moduleId,slug); index(moduleId,sortOrder,id); index(status,archivedAt) |
| Outcome | id, topicId, text, checked Boolean, sortOrder Int, createdAt, updatedAt | FK topic restrict/cascade only for intentional hard purge; index(topicId,sortOrder,id) |
| Note | id, topicId?, title, bodyMarkdown, kind String, tagText?, pinned Boolean, version Int, archivedAt?, createdAt, updatedAt | nullable FK topic; no cascade deletion of note; index(topicId), index(archivedAt,pinned,updatedAt) |
| Resource | id, topicId?, title, type String, url String?, citation String?, notes String?, attribution String?, studyStatus String, archivedAt?, createdAt, updatedAt | at least URL or citation; FK nullable; index(topicId,type), index(archivedAt) |
| Illustration | id, topicId, title, alt, caption?, kind String, imageId?, diagramKey?, externalUrl?, source?, sortOrder Int, createdAt, updatedAt | FK topic restrict; FK image restrict; valid kind-specific source; index(topicId,sortOrder,id), index(imageId) |
| Image | id, originalName, mime String, bytes Bytes, size Int, sha256 String, createdAt | PK; sizes positive/verified; index sha256; no path field |
| Preference | id fixed "local", theme String, timezone String, lastOpenedTopicId?, updatedAt | singleton; FK Topic nullable/restrict |
| AppMeta | id fixed "local", seedVersion Int, dataSchemaVersion Int, workspaceEpoch String UUID, updatedAt | singleton, no separate auth/owner |

Enum allowlists:
- Topic status NOT_STARTED, IN_PROGRESS, UNDERSTOOD, REVIEW; default NOT_STARTED.
- contentState OUTLINE, READY; default OUTLINE.
- Note kind GENERAL, PRACTICE; default GENERAL.
- Resource type DOC, VIDEO, ARTICLE, BOOK, RFC, TOOL, OTHER; status SAVED, READ.
- Illustration kind IMAGE, BUILTIN, LINK.
- Theme light, dark, system; default dark (choose persist in Preference).

Design reasoning: Learning status and content live on Topic to avoid needless one-to-one progress and lesson tables for a single owner. Notes and Resources keep nullable single topic FK, because cross-topic collaboration/tag junctions are not needed. Outcomes are independent one-to-many. Inline image BLOB is intentionally bounded; metadata and association stay relational. No Owner/auth/event/log/skill-graph/quiz/XP models until a requirement justifies them. Tags simple text initially. Use explicit select projections; do not include BLOB in list/dashboard/search.

Validate/implement:
- sortOrder int 0–1000000; order by sortOrder then deterministic id. Allow ties, simple move/reorder; no nested drag tree. Slug stable after title change unless explicit approved rename; route uses topic ID, avoids broken slug URLs. Generate unique slug on create; conflict 409 if explicit duplicate within scope.
- FK constraints actually enabled and tested. For archives module/topic set timestamp only; effective active topic is topic.archivedAt null AND module.archivedAt null. Archive ancestor excludes all child topics from dashboard and roadmap. Notes/resources retained; standalone notes still searchable even if linked to archived topic, show archived badge/link; exclude notes/resources only by own archive, not ancestor. Topic hub archived opens read-only notice (except restoring via explicit action); not in normal Continue.
- WorkspaceEpoch is a server-generated UUID; create during first setup and rotate on successful restore, never trust incoming snapshot epoch. Expose current epoch in bootstrap GET /api/settings and server-rendered initial context; send X-NetPath-Epoch on ordinary mutating browser requests, compare under write gate, return 409 WORKSPACE_RELOADED if old. This prevents stale tabs overwriting restored records whose versions may coincide. Initial seed CLI bypasses HTTP but runs only with app stopped. No hard purge of module/topic/note/resource in MVP; archive/unarchive via explicit action. Keep relation IDs. Illustrations remove association safely; if no remaining references to Image, delete orphan bytes in same transaction. Images referenced only by Illustration (do not implement note image embedding separately); note can link to topic visual page.
- Seed inserts missing by stable IDs/identity, never updates existing user-written lesson or status/outcomes. Idempotent seed migration/version in AppMeta. If seed key/slug conflict with user data, report and skip/reconcile explicitly, not overwrite. Restore must not blindly reseed over snapshot; seed only via explicit setup/seed command, new DB bootstrap once.
- Time stamps generated server-side; preserve UTC; validate timezone IANA via Intl supported environment; no timestamp arithmetic needed for planner.

### 7. Business rules — single source of truth

#### Dashboard and roadmap
- activeTopics = all active topics (including outline, since the roadmap tracks what must be learned).
- understoodCount = active status UNDERSTOOD. reviewCount = active status REVIEW.
- progressPercent = activeCount > 0 ? round(100*understoodCount/activeCount) : null. Module progress same. REVIEW is not counted as UNDERSTOOD. No weighted mastery, no fake values.
- Continue priority: active lastOpenedTopic whose status is not UNDERSTOOD; else first active IN_PROGRESS; else first NOT_STARTED; else first REVIEW; else first active UNDERSTOOD with "revisit"; no active topics → empty CTA. Order modules sort then topic sort, stable IDs tie-break. Persist lastOpenedTopicId by dedicated POST on successful opening; not GET mutation, no status change. Reason included.
- Error if missing/archived parent for new active topic or changing status/checks; restore first. Checklist checks independent from self-reported status; no automatic promotion, no hard evidence requirement. Show a quiet note that mastery is self-rated.
- Status update is explicit allowlisted assignment. Setting same value is idempotent (ideally no version churn), allow backwards transitions. Topic version compare handles concurrent updates.

#### Notes, resources and lessons
- Curated Topic.bodyMarkdown separate from Note.bodyMarkdown. READY is owner/content author decision, not inferred from word count; no empty ready seed. Show outline vs ready clearly.
- Versioned saves use expectedVersion (positive integer). Server atomic update predicate id+version and set version+1; if no row matches, 404 if missing else 409 conflict. No read-then-unconditional write. Return fresh DTO. Status/lesson/bookmark mutations share Topic.version; client serialize related saves, refresh current version. Note autosave ~750ms or explicit save with dirty warning; avoid concurrent autosave and manual request. Keep draft on network/conflict, show reload/copy/compare rather than overwriting.
- Outcome check assignment is idempotent boolean; check must be allowed only on active topic; validate within service transaction.
- Resource URL http/https only; reject credentials, invalid/unsupported schemes, oversized URLs. Manual citation allowed without URL, title required. External link opened safely rel=noopener/noreferrer; no fetch. Optional topic FK must exist; link to archived topic only for restore/preserved existing record, not new association.
- Safe Markdown renderer: disable raw HTML; allow ordinary markdown links/code/tables/lists; sanitize href/image schemes; internal image endpoint allowlisted only, no remote images by default; never render untrusted raw HTML or execute embedded code. Use original built-in SVG/CSS components from trusted diagram keys; uploaded SVG/HTML forbidden. No user-provided executable diagrams or Mermaid unless separate safe validated implementation later.

#### Validation limits (server authoritative)
- title trim 1–200 chars; slug 1–100; summary ≤1000 chars; note/lesson Markdown ≤100 KiB UTF-8 each; tags ≤300 chars; URL ≤2048 chars; citation/attribution ≤2000 chars; resource notes ≤10 KiB; outcome ≤1000 chars; 0–10 selfChecks per topic, prompt/answer ≤2000 chars each.
- Unknown fields rejected/stripped by defined DTO whitelist (prefer strict mutation schema); no arbitrary model fields. Strings may contain normal Unicode; preserve user Markdown and intentional whitespace.
- Keep logical non-binary JSON metadata under 12 MiB of actual serialized UTF-8 (excluding base64 image bytes, but include all records/escaped strings and envelope overhead). Rationale: 32 MiB image cap expands to ~42.7 MiB base64 plus safe metadata margin, so portable JSON fits 64 MiB even when escaping; enforce count/size bounds within write gate, using bounded aggregate/reasonable check on metadata-changing writes and snapshot serializer. Don't query full image bytes for this check. Explain quota error and provide export guidance; never silently truncate.
- Client sees validation feedback but server owns decisions. Apply bounds during restore identically plus record-count limits (e.g. max 200 modules, 5000 topics, 20000 outcomes, 10000 notes/resources each, 5000 illustrations/images), primarily protect malformed imports, not real study. Validate aggregate metadata size/unique identities. If a limit needs adjustment, document and keep backup cap internally consistent.

### 8. HTTP contract — explicit and testable

Use /api/... routes. GET only reads, POST creation/action, PATCH partial update, DELETE only archive or explicit illustration removal. A successful normal response is {data: ...}; list responses {data: [...], meta:{limit,offset,total?}}. JSON errors {error:{code,message,fields?,requestId}}. 201 created, 200 read/update/restore, 204 archive/removal where no body; 400 malformed, 403 wrong origin/host, 404 missing, 409 VERSION_CONFLICT/SLUG_CONFLICT/RESTORE_STALE/WORKSPACE_RELOADED, 413 too large, 415 unsupported MIME, 422 validation/domain rule, 503 temporary DB busy, 500 generic. Return 405 unsupported methods where framework appropriate. No raw DB error/stack or secret path. Validate IDs as UUID before query. Singleton fixed id inside service, not client.

| Method & path | Request | Response/behavior |
|---|---|---|
| GET /api/dashboard | None | overall/module progress, continue {topicId,reason}, recent active notes 5, review list bounded |
| GET /api/modules | includeArchived=false | ordered summary |
| POST /api/modules | title, summary?, sortOrder? | create module |
| PATCH /api/modules/:id | title?, summary?, sortOrder?, archived? | edit/restore/archive with explicit boolean |
| DELETE /api/modules/:id | — | archive, retain descendants |
| GET /api/topics | moduleId?, status?, contentState?, q?, limit, offset, includeArchived | summary only; no BLOB/body except detail |
| POST /api/topics | moduleId,title,summary?,sortOrder?,prerequisiteText?,bodyMarkdown? | NOT_STARTED/OUTLINE default, version 1 |
| GET /api/topics/:id | — | detail lesson, outcomes, linked notes/resources/visual metadata/selfChecks, status/version; archived flag |
| PATCH /api/topics/:id | expectedVersion, title?,summary?,bodyMarkdown?,contentState?,status?,bookmarked?,prerequisiteText?,sortOrder?,selfChecks?,archived? | atomic CAS; validate active and parent |
| DELETE /api/topics/:id | expectedVersion using JSON body or choose explicit PATCH archived=true for UI | archive; do not lose notes |
| POST /api/topics/:id/opened | empty JSON | update Preference.lastOpenedTopicId for active topic |
| POST /api/topics/:id/outcomes | text,sortOrder? | create |
| PATCH /api/outcomes/:id | text?,checked?,sortOrder? | edit/check |
| DELETE /api/outcomes/:id | — | remove chosen outcome only after owner confirmation; not topic |
| GET/POST /api/notes | filters / title,bodyMarkdown,topicId?,kind?,tagText?,pinned? | list/create |
| GET/PATCH/DELETE /api/notes/:id | expectedVersion for versioned mutations; topicId nullable | view/update/archive/restore; preserve data |
| GET/POST /api/resources | type/topic/search/status filters; title,type,url?,citation?,notes?,attribution?,topicId?,studyStatus? | list/create |
| GET/PATCH/DELETE /api/resources/:id | editable whitelist/archived? | read/update/archive |
| GET/POST /api/topics/:id/illustrations | GET metadata; POST JSON BUILTIN/LINK or bounded multipart IMAGE | create illustration atomically with image if applicable |
| PATCH /api/illustrations/:id | title?,alt?,caption?,source?,sortOrder? | metadata only; replace image via remove/add explicit flow |
| DELETE /api/illustrations/:id | — | remove illustration and unreferenced image atomically |
| GET /api/images/:id | — | bytes with safe MIME/nosniff/no-store |
| GET /api/search | q,type?,limit?,offset? | ranked per entity group, snippets escaped/render as text |
| GET/PATCH /api/settings | theme?,timezone? | read/store preference; GET includes current workspaceEpoch |
| GET /api/backup/export | — | full validated download JSON snapshot |
| POST /api/backup/preview | bounded snapshot JSON | validate, counts, schemaVersion, digest |
| POST /api/backup/restore | same validated snapshot + explicit confirmation + preview digest + current-state digest (see below) | pre-recovery backup then transaction restore |

**Refinement relative to v2:** prefer uploading IMAGE directly to topic illustration endpoint rather than standalone POST /api/images, avoiding unattached binary rows. GET /api/images remains; this is intentional API simplification. Document in ADR. If existing API needs separate upload, stage/cleanup rigorously or retain safe compatibility, no orphans. Confirm before breaking existing data/API.

Pagination default 25, cap 100, offset bounded (max 10000 or use cursor if needed). Use deterministic sort. Do not fetch giant relation graphs on list; select narrow DTOs and count separately. List query parsing zod; normalize empty search and whitespace. Query title display user data escaped by React.

Example Topic status mutation:
~~~json
{"expectedVersion":3,"status":"UNDERSTOOD"}
~~~
Return:
~~~json
{"data":{"id":"uuid","status":"UNDERSTOOD","version":4}}
~~~
Return compatible detail DTO in actual implementation; example shows relevant fields only. Conflict:
~~~json
{"error":{"code":"VERSION_CONFLICT","message":"Catatan atau materi telah berubah. Muat versi terbaru atau salin draf Anda.","requestId":"opaque-id"}}
~~~

### 9. Search implementation

Start with SQLite parameterized search across active topic/title/summary/body, non-archived note/title/body and non-archived resource/title/notes/citation. Simple approach sufficient for a local corpus; do not add Elasticsearch, FTS index, search daemon or embeddings for MVP. Use parameterized Prisma filters or SQL with correct literal wildcard escaping; e.g. instr(lower(field),lower(boundQuery)) as literal match (SQLite lower varies by Unicode support; document basic English/Indonesian limitation, normalize consistently). Never interpolate raw SQL. Rank exact title first, then title prefix, title contains, then body matches. Stable order by tier/title/id or recent timestamp then id. Return snippet plain text, type, id, href; no images or full body in result. Limit grouped results (25 per group max unless explicit pagination). No results message; keyboard navigation. Archived topic ancestors excluded for topic matches; notes/resources preserve their own archive policy.

Benchmark on realistic seeded dataset, not imaginary scale. Add FTS only if measured performance requires it; document change and migration.

### 10. Images, transactions and quota

All regular image upload must attach to a valid active topic (multipart field title/alt/caption/source and image). Accept PNG/JPEG/WebP raster only; identify from bytes and validate image structure/decoder metadata with bounded dimensions (e.g. ≤4096x4096 or ≤16 MP), reject empty/spoofed/truncated/oversized. Do not rely on declared MIME or filename alone. Use safe filename as display text, not path. Prefer allowlist parser/library compatible with runtime, avoid heavy dependency unless needed; validate true raster bytes and no executable formats. SHA-256 server computed, size actual bytes. No raw SVG/HTML/script.

One transaction checks total image bytes (SUM size), current active topic, inserts Image and Illustration; no external network/file I/O inside transaction. Use serialized write gate as below so concurrent uploads can't exceed quota. No dedup required; sha256 for integrity. If deleting visual, transaction deletes association, then image only if no remaining references. Use metadata select by default; GET bytes only explicit route and validated id. Return Content-Type trusted DB MIME, Content-Length, nosniff, private/no-store; no raw filename path or arbitrary URL. BUILTIN keys allowlist (topology, osi, packet, arp, subnet, tcp, dns, dhcp, vlan); LINK is safe outbound URL, not automatically loaded.

**Mutation gate:** local one Node application process and all mutating service paths (including seed/backup maintenance) use a small centralized async exclusive write gate for SQLite transactions/restore coordination. No multiple app workers or CLI writes while app running. Implement as a simple in-process mutex/queue with finally release, dev-safe singleton; no Redis, queue server or distributed lock. SQLite still enforces FK/transaction atomicity. Prevent nested lock deadlocks: public service acquires gate once, internal transaction helpers assume held and do not reacquire. Reads generally concurrent with SQLite; use consistent snapshot for export. If gate is held or another process unexpectedly writes, handle bounded busy error rather than unsafe forced retries; document single-process assumption. Do not treat mutex as cross-process guarantee. Test concurrent upload, duplicate slug, note CAS and restore-vs-update.

### 11. Portable backup and restore — data safety critical

SQLite BLOB design allows logical backup with relational rows + raster payloads in one bounded JSON format. No copying active database/WAL files, no ZIP extraction, no filesystem directory attachments, no raw SQL from imports. No user-provided path. Include archived records, notes, preferences, status, outcomes, resources, illustrations, images, app metadata. Exclude environment, credentials and recovery filenames.

~~~json
{
  "format":"netpath-practical",
  "schemaVersion":1,
  "createdAt":"2026-12-30T00:00:00.000Z",
  "data":{
    "modules":[],
    "topics":[],
    "outcomes":[],
    "notes":[],
    "resources":[],
    "illustrations":[],
    "images":[],
    "preference":{"id":"local"},
    "appMeta":{"id":"local"}
  }
}
~~~

Each image contains id, originalName, mime, size, sha256, bytesBase64 and createdAt (not literal Bytes). Example skeleton is not a valid restorable backup until all required fields exist. Specify exact Zod snapshot schemas and migrations/version handling. Canonical serializer converts DateTime to ISO UTC, self-check JSON to defined array or consistent serialized string, binary base64 strict. No loss of Unicode, nullable fields or version history limited to current record versions.

Export: acquire consistent read snapshot in DB transaction, select data including images only here, serialize outside transaction if snapshot captured, enforce cap actual serialized UTF-8 ≤64 MiB. Return JSON attachment with fixed safe filename generated by server. Use no-store. Do not silently drop image or archive records.

Preview: bound request before parsing, strict schema version allowlist and format; validate types/enum/length, dates, all uniqueness, cross-refs and source-kind rules, singleton IDs, canonical base64 and decoded size/hash/MIME/dimensions, per-file/total quota, total metadata size, numeric constraints. Detect dangling FKs, invalid UUID, module+slug duplicates, malformed self-check, suspicious fields. Do not mutate database. Return counts, warnings, incomingDigest SHA-256 over exact snapshot bytes and currentDigest over a canonical logical current-state snapshot (stable order by ID, stable serializer, exclude generated export timestamp). Include currentDigest in restore headers; hash actual rows including metadata, versions and image hashes, not just counts. Canonical serialization method must be identical on preview and restore. Display current data counts vs incoming, explicitly explain replace-all.

Restore: require user confirmation such as "REPLACE MY DATA"; client sends snapshot plus digest/confirmation via bounded request. Ensure envelope overhead does not violate cap (use raw snapshot body and preview digest+confirmation headers, or reserve metadata margin under 64 MiB and document). Re-validate server side; do not trust preview or client digest. Acquire exclusive write gate. Recompute currentDigest; if changed since preview, return 409 RESTORE_STALE and require fresh preview. Verify incomingDigest again. Capture current logical snapshot before mutation; write a server-generated recovery file into private data/recovery using exclusive temp file + atomic rename, fsync where supported; verify byte checksum and path. If recovery cannot be saved, abort restore; never ask user to rely on a client-only unverified download. Keep recovery file on success or failure, document path/recovery steps and retention (manual cleanup, not silent deletion). Hold gate across recovery and restore so regular mutations cannot sneak after recovery snapshot.

Transaction: clear existing rows in reverse dependency order (Preference first, Illustration/Outcome/Note/Resource before Topic, Module, Image when no references; AppMeta), insert parents and then children/FKs, Preference and AppMeta last, preserve incoming valid IDs/versions/status and timestamps except generate a new workspaceEpoch on restore. Verify counts and relations before commit; on any error rollback entire data replacement, do not suppress failed migration. Save no secret. Existing DB intact on validation or transaction failure. No file swap of database; no resetting schema/migrations. Restore supported same version only initially, reject newer/unknown with actionable message. After success invalidate views and discard stale client drafts/versions through explicit UI reload; tell user preserve unsaved draft before confirming. Never automatically seed over restored data. Test clean and existing DB, invalid checksum/ref/version, restore failure injected mid-transaction, concurrent update waits or conflicts, stale-tab epoch rejected after restore, changed preview state rejects, image SHA matches, recovery exists.

### 12. Content and exercise accuracy

Seed all fourteen modules and meaningful atomic topics with summaries, ordered prerequisites as text, outcome checks and safe sources. No fake progress. Ready 10 lessons: network devices/topology; OSI/TCP-IP; encapsulation/packet journey; MAC/IP/ARP/gateway; IPv4/CIDR; IPv4 subnetting; TCP/UDP/handshake; DNS; DHCP DORA; VLAN/inter-VLAN basics. Each complete original lesson: objectives, concept/why, mechanism, concrete example, original labeled visual, common mistakes, practice suggestion and 2–3 reveal questions with answers + relevant reference link. Use accurate sources/manuals, do not copy proprietary course. Clearly OUTLINE elsewhere. Verify actual technical facts and sources before declaring READY.

IPv4 pure functions:
- Validate exact four decimal octets 0–255; reject malformed input, ambiguous non-decimal forms, noninteger prefix outside 0..32.
- Convert unsigned 32-bit to safe JS integer using arithmetic or BigInt; avoid signed bitwise errors, special /0 shift pitfalls. total = 2^(32-prefix); network = floor(ip/total)*total; last = network+total−1.
- /0..30 conventional network/broadcast reserved, usable=total−2, first network+1, last last−1. /31 point-to-point two usable addresses, explain no conventional broadcast; /32 single host route, one address, explain no conventional broadcast. Show labels accurately; subnet mask derive from prefix. Return typed result with network, mask, last address, broadcast nullable, usable, first/last, explanation.
- Worked practice: random bounded scenario with deterministic seeded RNG for test, challenge answers evaluated via pure validated functions; show answer/steps; no stored score or fake network probing.
- Test vectors: 192.168.1.130/26 → net .128, last/broadcast .191, 62 usable, range .129–.190; /24 254, /30 2, /31 p2p 2, /32 1, /0 total 4294967296 conventional usable 4294967294, malformed rejected. Explain special address ranges are algebraic calculator results, not all publicly assignable.

Packet journey two scenarios:
- Same subnet: resolve target MAC using ARP if not cached, switch learns source MAC and forwards based on table; packet IP stays source/destination, router not traversed.
- Cross subnet: ARP for next-hop gateway, initial Ethernet frame destination gateway MAC; router checks route, decrements IPv4 TTL, handles forwarding, constructs new frame with next-hop destination MAC; IP addresses unchanged absent NAT; next switch/receiver. Explain simplification and unresolved route/ARP cases in text but no full emulator. Original SVG or CSS diagram; step/previous/next/reset; readable text equivalent, keyboard. Pure array of deterministic steps for tests.
- Self-check answers reveal manually; no backend grade, no schedule; answer text rendered safely. Optionally copy exercise result to a PRACTICE note via normal note creation; not separate session models.

### 13. UI/UX specification

Keep a calm technical workspace, not a crowded admin template. Dark default, light/system mode. Use semantic tokens (dark background #0B1220, surface #111B2C, border #2A3A52, text #E7EDF7, muted #A0AEC3, primary #60A5FA; light #F7F9FC, #FFFFFF, #D8E0EA, #101828, #475569, #1D4ED8). Verify contrast in actual UI. Subtitle only if informative. 14–16px body desktop, 16px mobile, monospace code/IP, content max width ~72–80 chars. Sidebar ~220px, header search/quick action. Mobile drawer, stack main/side panel, code/visual scroll, no unintended body overflow. WCAG AA contrast, keyboard-visible focus, labels, reduced motion, aria-live save feedback, accessible dialogs (Esc/return focus).

Pages:
- Dashboard: continue topic with explanation/primary action, real understood count and review count, module progress bars, recent notes. Empty correctly.
- Roadmap: module sections with counts, status filter, expand, outcome checklist, add/edit/archive; no graph.
- Library: topic list with ready/outline distinction and search. Topic hub /learn/[topicId] with status and bookmark, tabs Materi/Visual/Catatan/Referensi/Latihan (URL query tab), right checklist/prerequisites; mobile stacked. Render complete lesson safely, edit mode/preview, practice link.
- Notes: searchable note list, topic linkage optional, Markdown edit/preview, autosave or explicit save + dirty guard, visible saving/error/conflict, pin/archive, copy/download.
- Resources: compact list filters type/status/topic, add/edit URL/citation, safe external links. Images managed in topic Visual tab. No external fetching.
- Practice: tool chooser + subnet lab + packet journey. Inputs, labels, reset and explanatory output. User sees useful example not opaque animation.
- Settings: theme, timezone, export backup, restore preview/confirmation, storage usage, clear warning replaced data/recovery instructions. No destructive DB reset button.

All data reflects real records; no chart decoration, fake score, unimplemented controls, decorative badges. Empty/error/loading/action feedback. Search from header, Ctrl/Cmd+K if practical, note save Ctrl/Cmd+S. Use accessible modal/drawer and keyboard. Visual fidelity tested at 1440px desktop and 390px mobile. No copied proprietary UI.

### 14. Implementation plan and release gates

#### Phase 0 — Foundation (start now)
Inspect repo and existing data; safe scaffold/adapt, stable toolchain, Prisma+SQLite migrations, config/local guard, minimal layout/theme, minimal seed infrastructure, tests/scripts, docs. Do not generate future tables blindly; introduce schema per feature or all nine simple core models if it reduces migration churn without fake functionality (document decision). Verify fresh isolated install/setup, migration and repeat seed, local boot, guard, typecheck/lint/test/build. Pause and show actual local launch instructions and UI evidence where tools available.

#### Slice 1A — Core study flow (P01,P02,P03)
Modules/topics/outcomes, content/status/bookmark and progress, seed full outline and start ready lessons, dashboard + roadmap + topic hub. Test active/archived, search/filter list, version, continue, status, seed idempotence, CRUD. UI review gate after this slice. Ready content must be honest (remaining ready lessons finished in 1B).

#### Slice 1B — Capture (P03,P04,P05,P07)
Markdown notes and safe preview, resource links/manual citation, visual image+metadata, search, topic connections, complete 10 ready lessons. Test version conflict, MIME/limits/quota/concurrency/link removal, unsafe Markdown, archive policy, query injection, real topic routes and persistence. No unrelated AI/features.

#### Slice 1C — Interactive practice (P06)
Self-check reveal, subnet pure logic and exercise, packet journey, link tools to relevant lessons, optional copy-to-note. Deterministic tests including special prefixes and same/cross subnet. Verify reset and accessible text.

#### Slice 1D — Data safety and release (P08, cross-cutting)
Theme/settings, safe export/preview/restore and pre-recovery backup, enforce aggregate quota, complete error handling/mobile/a11y/search/guard. Backup correctness including images, integrity/idempotent seed, original data unchanged on invalid/failure. Full acceptance review. Stop before new features.

### 15. Tests — minimum coverage and Definition of Done

Use a separate explicit temporary database path for tests, refuse destructive fixture setup if config points to real data. Use actual migrations and generated Prisma; isolated test DB per suite or deterministic reset only in confirmed test path. Use unit tests for pure functions, integration with real SQLite and HTTP handlers, Playwright smoke/full E2E as environment supports. Do not claim tests pass if not run.

| ID | Test |
|---|---|
| T01 | New setup and seed twice, preserve changed title/body/status/outcome, no duplicate IDs/slugs |
| T02 | FK/unique constraints, active module archive affects topic progress; archived topic can restore; independent note retained |
| T03 | 0 topics → progress null; 2 UNDERSTOOD/5 active=40%; REVIEW excluded; Continue prioritization incl archived last viewed |
| T04 | Status arbitrary bad enum rejected; outcomes toggle independent; topic CAS stale update 409; invalid new linkage rejected |
| T05 | Note autosave/explicit save/reload, stale two-tab write prevented, preserve pending draft |
| T06 | Search literal wildcard/injection strings safe; titles/body ranked; archive filtering correct |
| T07 | URL rejects javascript/data/credential URLs; malicious markdown HTML/script or link scheme does not execute; no external images loaded |
| T08 | PNG/JPEG/WebP valid; invalid/truncated/MIME spoof/oversized/dimension limit rejected, concurrent quota safe; removal deletes orphan only |
| T09 | Host/origin mismatch/missing mutation denied; guard private file/search/export/restore; no CORS or public exposure |
| T10 | /0, /24, /26, /30, /31, /32, invalid subnet inputs, seeded exercise; packet same/cross steps and reset |
| T11 | Export+restore into isolated DB compares row counts/references/fields/bytes SHA including archived, preferences, version |
| T12 | Invalid JSON/version/base64/checksum/image/dangling FK/oversized snapshot rejected; injected transaction rollback preserves old data; recovery exists; concurrent write behavior tested |
| T13 | Full browser: dashboard→roadmap→topic→check/status→note/resource/visual→search→practice→backup/restore isolated; browser restart data persisted |
| T14 | Desktop/mobile layout, keyboard navigation, focus/labels, contrast, no dead controls/fake metrics; test actual rendered interface |

Create package scripts according to actual framework/tool versions: pnpm install, db:migrate, db:seed, dev, lint, typecheck, test, test:integration, test:e2e, build. Never assume names already exist; document how to run each. Migrations/test setup never use force reset on personal DB. If dependencies/browser unavailable, report BLOCKED and exact missing verification. Build alone does not prove functionality.

MVP is VERIFIED only when all P01–P08 and T01–T14 relevant requirements pass; ten lessons genuinely ready (remaining marked outline), real saved data, no P0 data-loss/security/crash issues, all actual controls functional, documentation and backup verified. No external paid dependency.

### 16. Final deliverable and reporting

For every slice report:
- phase/slice and status VERIFIED/BLOCKED/PARTIAL, PRD IDs;
- actual user-visible functions and changed files/migrations;
- architecture decisions/deviations and risks;
- exact commands/results, tests not run/why;
- local run instructions with actual bind URL;
- next safe step, stop at review gates.

Maintain README for install/run/migrate/seed/test, Windows compatibility, real DB path, backup/restore recovery, troubleshooting. Maintain docs/roadmap.md state per slice, docs/test-plan.md results/evidence. Do not rewrite approved PRD to excuse missing work. Do not make public deploy, paid API calls, unauthorized network tests, remote account changes, destructive operations or push without owner approval. The learning system must be useful, maintainable and reliable, not unnecessarily sophisticated.

Start by inspecting repository and implementing Phase 0. Stop after Phase 0 verification for owner approval.

## END MASTER PROMPT

---

### Owner usage note (not implementation instruction)

This master prompt is deliberately more explicit than the earlier four short prompts. It retains the PRD's local single-user assumption, SQLite+Prisma, nine data models, four independent status levels, 10 ready lessons, and two learning tools. Additional implementation decisions: guarded single-process writes, precise DTO/CAS, atomic direct image attachment rather than orphan upload, bounded snapshot metadata, server recovery before restore, stale-preview and old-tab protection, strict origin checks, and deterministic tests. These are proposed constraints for Codex to verify with actual runtime and existing repo. The file itself does not contain executable backend code or evidence of implementation/testing. If the owner later requires mobile remote access, hosting or multiple user accounts, revisit auth/persistence separately.
