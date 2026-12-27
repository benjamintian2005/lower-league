# Open questions

Resolve these through focused prototypes and playtests. They are not implicit permission to add extra systems.

Questions marked **[answered 2026-12-26]** were settled by inspection rather than by playtest; the answer describes current code, not a committed design.

## Core loop and matches

- What does the player do between matches, and how long should a division run take?
- What match feedback makes the effects of squad decisions legible without overwhelming players?
- Should home fixtures affect match strength, or should home/away remain a scheduling label?
- What outcome ranges should be considered healthy after experiments cover multiple formations and compositions?
- What happens when the player does not finish first? Is there relegation, retry, or another consequence?

## Squad and synergies

- Which formations are available initially, and how do formation and position fit affect performance? **[answered 2026-12-26]** One: 5-3-2. Position fit affects only an attribute penalty for secondary/out-of-position players; recipes ignore position entirely.
- Which additional formations are needed to test whether multiple compositions are viable?
- What is the player role taxonomy, and what role combinations make each synergy recipe?
- How many progressive activation stages should recipes have, and what should partial activation do? **[newly urgent]** Four of five recipes need only two roles, so Emerging means one player and the starting XI ships with three recipes Activated. Recipe size is now a live design question, not a tuning detail.
- Should each synergy recipe affect a distinct match event or should recipes remain generic team-strength bonuses? **[answered 2026-12-26]** They are generic today, and `docs/decisions/006` proposes making them distinct. The open part is which event vocabulary.
- How should players read their value under different managers?
- Which match situations should Counterattack, Possession, and Gegenpress influence, and how are those situations represented in the simulator? **[answered 2026-12-26, partially]** They influence nothing — `philosophy` is never read. `docs/decisions/006` proposes transition / build-up / press channels as the representation.
- What does a three-copy upgrade change, and how does it handle copies with different states?

## Market and progression

- Which dimensions of market quality improve with division progression?
- How should promotion money and opponent strength scale?

## Players and managers

- Do the prototype attributes and trait effects explain match outcomes clearly enough in playtests?
- What progression curve and age effects make young investments uncertain while keeping aging meaningful?
- What minimal development rule is required before youth investment can be evaluated as a long-term strategy?
- Which numerical values should be tuned first, and what playtest evidence should support those changes?
- How should market options and player purchases be included in repeatable season experiments without assuming one preferred strategy?

## Product and technical

- What should a session save, and is persistence needed for the first prototype?
- What browser/device targets and accessibility requirements should constrain the interface?
- Should the initial prototype use a minimal custom visual asset set or temporary placeholders?
- When content expands beyond this prototype, which balance values should move from TypeScript configuration into editable data files?
