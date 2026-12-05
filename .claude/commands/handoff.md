---
description: Save a checkpoint so the next session can continue without this chat
---

Write a checkpoint now:

1. Overwrite the "Handoff" section of `docs/PROGRESS.md` with: task in progress, done so far, exact next step
   (specific enough to act on without this chat), files touched but not finished, open questions for Danish.
2. If the task is finished: tick it in `docs/MILESTONES.md`, add a dated Log entry (built, checked, not checked),
   set "Next task", and clear the Handoff. If Core changed, update `../ivoro-core/docs/PROGRESS.md` too.
3. If the code is working, commit in each repo that changed, with a message starting with the task id.
   If it is not working, don't commit; say so in the Handoff.
4. Reply in 2 lines: what was saved and the next step.

$ARGUMENTS
