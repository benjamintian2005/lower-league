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

## 2026-12-26 — Phase 2.3 verification run (not a human playtest)

- **Date / build:** 2026-12-26, channel-based match engine, dev server.
- **Participants and context:** Claude Opus 5 agent. **Again, no human player.**
- **Scenario:** Season-start window, one signing, one swap, matchday 1.
- **What happened:** The XI opened with Controlled Build-up 3/3 Activated,
  Transition Attack 1/3 Dormant, and three recipes at 2/3. The season-start
  board offered Elle Voss (Channel Runner, 69, £13k) and Davi Orta (Box-to-Box,
  72, £14k) — the two roles the squad is missing. Signing Voss changed nothing
  while she sat on the bench. Swapping her into the LWB slot for Nico Silva
  (70, Wingback) took chemistry from **1 active to 3 active**: Wide Overload and
  Direct Outlet both completed, and Transition Attack moved from Dormant to
  Emerging. The match finished 0-0.
- **What was legible:** the route-to-goal line read "2 in transition, 7 through
  build-up, 4 from wide areas, 4 through the middle, 3 direct to the forwards
  out of 20 chances", and the two managers' lines described different intents
  and different things they defend. Wide chances rose after Wide Overload
  activated.
- **Interpretation:** the intended discovery moment exists and is reachable in
  one decision — and it rewarded fielding a *lower-rated* player, which is
  Principle 2 and Principle 4 working together. The report is legible in
  football terms for the first time.
- **Caveat:** an agent clicking through a known-good path is not evidence that
  any of this is fun, that the chemistry panel is discoverable, or that a player
  would understand why Voss was the right signing.
- **Follow-up experiment:** a human playtest, specifically watching whether the
  player notices the 2/3 recipes and connects them to the market board.
