# Phase 1C interactive practice, safe Markdown, and resilient self-checks

Phase 1C integrates `lib/practice/netpath-practice-logic.ts` directly as pure client-side TypeScript without adding calculation API endpoints or database tables for scores or practice history. Presentation helpers (`lib/practice/helpers.ts`) format dotted 32-bit binary views, validate raw text inputs, compute physical switch paths for logical ARP steps via BFS over `journey.edges` (never drawing synthetic physical links), and generate Markdown note drafts for explicit user saves to `POST /api/notes` (`kind: "PRACTICE"`).

During the Phase 1B regression check, two real gaps were addressed without broad refactoring:
1. `lib/markdown/render.tsx` was added as a zero-dependency React Markdown renderer that never uses `dangerouslySetInnerHTML`, blocks raw HTML and remote images, restricts Markdown images to `/api/images/<uuid>`, and degrades gracefully when a deleted local image returns 404.
2. `readTopic` in `lib/server/learning.ts` was updated to use `parseSelfChecksSafe` (`lib/learning/self-checks.ts`) and return `selfChecksInvalid: boolean` instead of throwing HTTP 422 on malformed `selfChecksJson`. Write validation (`PATCH /api/topics/:id` and seed validation) remains strict.

No database migration was added in Phase 1C; `data/netpath.db` and all Phase 0/1A/1B records remain unchanged.
