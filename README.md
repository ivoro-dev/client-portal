# Ivoro Client Portal

Client-facing app at portal.ivoro.dev, controlled from Ivoro Core. Plan: `docs/PLAN.md`.
Tasks: `docs/MILESTONES.md`. Progress: `docs/PROGRESS.md`.

## Run locally

```
npm install
cp .env.example .env.local   # fill PORTAL_API_SECRET (same value as in Core)
npm run dev                  # http://localhost:3001 (Core runs on 3000)
npm test                     # unit tests
```

## Working on both apps

Open `D:\ivoro\ivoro-platform.code-workspace` in VS Code (File > Open Workspace from File). It shows Ivoro Core
and the Client Portal side by side.

Start Claude Code from this folder (`D:\ivoro\client_portal`) for portal work and for tasks that touch both apps.
`.claude/settings.json` already lets it read and edit `../ivoro-core`. For Core-only work, start it in
`D:\ivoro\ivoro-core`.

## Sessions with Claude

- Start every session with `/resume`. It reads the progress file and picks up where the last session stopped.
- Before you stop, or when a long session feels slow, type `/handoff`. It saves a checkpoint and commits.
- One task per session. A fresh session per task costs less context and loses nothing, because the docs hold
  the state.
