# Ivoro Client Portal

Client-facing app at portal.ivoro.dev. Controlled from Ivoro Core (`../ivoro-core`), which owns the database.

@AGENTS.md
@docs/PROGRESS.md

Read before working:
- `docs/MILESTONES.md`: the task list. Work on the task named in PROGRESS "Next task" unless Danish says otherwise.
- `docs/PLAN.md`: architecture, data model, decisions. Don't re-decide what is there.
- `docs/PORTAL-API.md`: the contract with Core. Read it before touching any API code in either app.
- For Core work, also follow `../ivoro-core/CLAUDE.md` and update `../ivoro-core/docs/PROGRESS.md`.
- Business context and writing rules: `../ivoro-core/docs/IVORO.md`.

## Hard rules

- The portal never gets Supabase keys or imports a Supabase client. Data comes only from Core's `/api/portal/*`.
- Calls to Core happen only on the server (`src/lib/core.ts`, `server-only`).
- Same stack and conventions as Core (Next 16.4.6 is new: read `node_modules/next/dist/docs/` before using an
  API). Feature logic in `src/features/<name>`, pages in `src/app` stay thin.
- User-facing text: plain English, short, no em dashes, no buzzwords.

## Session rules (session limits and context loss)

Sessions can end without warning (usage limit, crash, context full). The docs are the memory, not the chat.

1. **Start:** read `docs/PROGRESS.md` (loaded above). If "Handoff" shows a task in progress, continue it from
   "Exact next step". Otherwise take "Next task". Say in one line which task you are on.
2. **One task per session.** Tasks in MILESTONES are sized for that. If a task turns out too big, split it in
   MILESTONES (M1.4a, M1.4b) before starting, and do only the first part.
3. **Checkpoint often.** After each step that changes files (a migration applied, an endpoint working, a page
   built), overwrite the "Handoff" section: task, what is done, exact next step, files half-finished, open
   questions. This takes 30 seconds and saves the next session from guessing.
4. **Commit at each checkpoint** that leaves the code working (`git add -A && git commit -m "M1.4: login endpoint"`).
   Never leave a session with broken, uncommitted work without saying so in Handoff.
5. **Finish a task:** run its checks, tick it in MILESTONES, add a dated Log entry (what was built, what was
   checked, what was not), set "Next task", clear "Handoff". Same in Core's PROGRESS if Core changed.
6. **Context getting long:** before the conversation is compacted or cleared, write the Handoff first. After a
   compaction or `/clear`, re-read `docs/PROGRESS.md` before doing anything else.
7. **Don't load big files whole.** Read only the part you need. Never print `.env.local` values.
8. Commands: `/resume` starts a session from the docs, `/handoff` writes the checkpoint.
