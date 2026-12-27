# Playtest log

Add one entry per session using this template; distinguish observed behavior from interpretation and proposed changes.

## Entry template

- **Date / build:**
- **Participants and context:**
- **Scenario:**
- **What players did:**
- **What players understood or missed:**
- **Observed decisions and outcomes:**
- **Quotes or moments (with consent):**
- **Interpretation:**
- **Follow-up experiment:**

Do not use an untested hypothesis as evidence that a mechanic is successful.

## 2026-12-26 — agent verification run (not a human playtest)

- **Date / build:** 2026-12-26, commit `0ded23f`, dev server.
- **Participants and context:** Claude Opus 5 agent, verifying the handoff. **No
  human player was involved — this is a functional walkthrough, not evidence
  about enjoyment.**
- **Scenario:** One full Division 10 season, default squad, one midseason signing.
- **What happened:** Season-start window → MD1 lost 0-1 to Old Quarry → midseason
  window, signed Tomas Berić for £8k (funds 50k → 42k) → MD2 drew 2-2 with Harbor
  Town → MD3 drew → finished 3rd of 4 on goal difference. Millgate Athletic
  promoted. No console errors.
- **What was legible:** the single contextual main action per phase worked well;
  the pitch stayed the visual anchor throughout; recipe stages were readable.
- **What was not:** the 0-1 defeat produced a seven-row component breakdown that
  never mentioned the goal. Both clubs' breakdowns read almost identically
  ("Roles add 1.1 attack and 0.6 defence" on both sides). In MD3 the opponent's
  attributes matched the player's to one decimal.
- **Interpretation:** the loop is sound and the interface serves Principles 2, 7,
  10 and 11. Principles 4 and 9 are not yet served — the squad begins with three
  of five recipes Activated, and results are not explainable in football terms.
- **Follow-up experiment:** a real human playtest is still required. Nothing here
  is evidence that any mechanic is enjoyable.
