# Open questions

Resolve these through focused prototypes and playtests. They are not implicit permission to add extra systems.

Questions marked **[answered 2026-12-26]** were settled by inspection rather than by playtest; the answer describes current code, not a committed design.

## Core loop and matches

- What does the player do between matches, and how long should a division run take?
- What match feedback makes the effects of squad decisions legible without overwhelming players? **[largely resolved in 2.3b]** The report leads with a route-to-goal chart showing chances and goals per channel for both sides, with the component breakdown collapsed behind it. Still no named goalscorers or minute-by-minute events.
- Should home fixtures affect match strength, or should home/away remain a scheduling label?
- What outcome ranges should be considered healthy after experiments cover multiple formations and compositions?
- What happens when the player does not finish first? Is there relegation, retry, or another consequence?

## Squad and synergies

- Which formations are available initially, and how do formation and position fit affect performance? **[partly resolved in 2.3]** One shape is playable (5-3-2); two more exist in the harness. Slot participation now drives chance volume, so shape changes the route to goal — but all three remain level on win rate, and recipes still ignore position.
- Which additional formations are needed to test whether multiple compositions are viable?
- What is the player role taxonomy, and what role combinations make each synergy recipe?
- How many progressive activation stages should recipes have, and what should partial activation do? **[resolved in 2.3]** Two stages. Every recipe takes three roles; Activated needs all three, Emerging means exactly one missing, anything further is Dormant. The starting XI now ships with one Activated, three Emerging, one Dormant.
- Should each synergy recipe affect a distinct match event or should recipes remain generic team-strength bonuses? **[resolved in 2.3]** Each recipe now weights a distinct channel vector and leads a different channel. Whether five channels is the right vocabulary is still open.
- How should players read their value under different managers?
- Which match situations should Counterattack, Possession, and Gegenpress influence, and how are those situations represented in the simulator? **[resolved in 2.3]** The engine reads `Manager.philosophy` and applies a volume vector and a resistance vector per philosophy. Counterattack denies the middle, Possession denies the counter, Gegenpress denies build-up.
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
