# LOWER LEAGUE — Comprehensive Project Handoff

**Prepared:** December 26, 2026  
**Purpose:** Transfer the product vision, design decisions, current engineering state, known risks, and next-step expectations to a new high-reasoning AI collaborator (Claude Opus or equivalent).  
**Primary repository:** https://github.com/benjamintian2005/lower-league  
**Current known branch:** `feature/phase-1-playable-squad`  
**Current known stack:** React, TypeScript, Vite, Vitest  
**Status represented here:** Phase 1, Phase 2, and Phase 2.1 have been reported implemented; Phase 2.2 strategic validation is the proposed next activity. Verify the actual repository and Git state before assuming this remains current.

---

# 0. Verification addendum — 2026-12-26

**Updated 2026-12-26 after Phase 2.3 shipped.** Items marked *(fixed in 2.3)*
were true when this addendum was first written and have since been addressed.

**Added after the handoff was written.** The body below is preserved unchanged
as the historical record of product intent. This section resolves every
claim in it that the document itself marked "verify before assuming," against a
real checkout, a full test run, both simulation harnesses, and a complete season
played in the browser.

Where this addendum and the body disagree, **this addendum describes the code**
and the body describes the intent.

## 0.1 Environment corrections

| Body says | Actual |
| --- | --- |
| Project folder `~/Documents/Codex/2026-12-24/new-chat/` | `~/Downloads/lower-league` (migrated 2026-12-26, history intact; the old folder still exists untouched) |
| Phase 2 / 2.1 "implemented but uncommitted, not merged, not pushed" | Committed as `06f14e7` and pushed. `main` remains documentation-only. Open as PR #1. |
| Phase 1 commit `a855771`, bootstrap `b108a58` | Both confirmed, both in ancestry. |
| "`npm test`: 46 tests passed" (§12.4) | **51 tests across 13 files.** `npm run build` clean. Both harnesses reproduce from their seeds. |
| "Phase 2.2 proposed but not yet completed" (§1.3, §14) | **Phase 2.2 is complete.** See `docs/STRATEGIC_VALIDATION.md` and `npm run simulate:strategic`. |

The next milestone is **not** Phase 2.2. `docs/ROADMAP.md` already names it
**2.3 — Match identity prototypes**, and `docs/decisions/006` is the proposal
for it. Use the repository's "2.3" vocabulary, not "Phase 3".

## 0.2 The known-weakness list (§13.1), re-checked

| # | Body's claim | Verified |
| --- | --- | --- |
| 1 | Only 5-3-2 playable | **Confirmed.** `FORMATIONS` contains one entry. 4-3-3 and 4-2-3-1 exist only inside the Phase 2.2 harness. |
| 2 | Opponents are near-clone templates | *(partly fixed in 2.3)* Each club's philosophy is now a real configured entry, so they deny different things; attributes are still near-identical. Was: In a live matchday 3, Millgate Athletic posted 71.7 attack / 72.3 defence — identical to the player's club to one decimal. |
| 3 | Manager philosophy does not influence matches | *(fixed in 2.3)* Was confirmed; the engine now reads it. `Manager.philosophy` appears nowhere in `match.ts`. All three philosophies produce byte-identical paired results. |
| 4 | Cannot hire or fire managers | **Confirmed.** No hire/fire/manager-market code exists. |
| 5 | Recipes add generic attack/defence | *(fixed in 2.3)* Each recipe now leads its own channel. `synergyStrengthByStage` is keyed on stage only; recipe identity is mechanically inert. |
| 6 | Age and potential affect nothing | **Confirmed.** `age` and `potential` appear in exactly one place in `src/game/` — the harness's youth-policy sort key. No development or aging loop exists. |
| 7 | Inspector shows all layers at once | **Confirmed** visually: rating, age, rarity, traits, potential and all six attributes render simultaneously. |
| 8 | Explanations do not map to goal events | *(partly fixed in 2.3)* Reports now name the route to goal per channel; still no named scorers. A live 0-1 loss produced a seven-row component breakdown that never mentioned the goal. |
| 9 | Rerolls may reintroduce earlier offers | Still true; still an unresolved design choice, not a defect. |
| 10 | Elite tier configured but has no candidates | **Confirmed and still open.** `MARKET_CONFIG.rarityWeights` declares `Elite: 0.5`, but `players.ts` contains only Common (7), Uncommon (10) and Rare (7). **No Elite player exists.** Phase 2.1 fixed the *algorithm* so an empty tier is skipped rather than distorting the board — it did not fill the *content* gap. Elite is currently unreachable. |
| 11 | Home assignment balanced, no home advantage modelled | **Confirmed.** |
| 12 | Campaign resets on reload | **Confirmed.** No `localStorage`/`indexedDB` usage anywhere in `src/`. |

Also confirmed absent: the three-copy duplicate upgrade of §5.9 (no duplicate,
copy-counter or upgrade code exists) and any bench substitute-minutes rule
(§5.8).

## 0.3 Divergences the body does not record

These were found during verification and are **not** in the handoff's weakness
list. Two of them change how §6 should be read.

### 0.3.1 The role vocabulary in code is not the role library in §5.6

§5.6 proposes eleven roles and warns that "naming has not been fully
normalized." The divergence is larger than naming. Implemented roles are:

`Sweeper Keeper`, `Ball-Playing Defender`, `Defensive Stalwart`, `Wingback`,
`Anchor`, `Deep-Lying Playmaker`, `Box-to-Box`, `Creator`, `Target Forward`,
`Channel Runner`, `Pressing Forward`.

Four roles named in §5.6 — **Ball Winner, Advanced Playmaker, Inside Forward,
Poacher** — do not exist in code at all. Conversely the code has a goalkeeper
role (`Sweeper Keeper`) that §5.6 omits entirely, plus `Defensive Stalwart`,
`Pressing Forward` and `Channel Runner`.

Consequence: **the synergy table in §6.3 describes recipes that cannot be built
from the implemented role library.** Treat §6.3 as intent, not as a spec.

### 0.3.2 Four of five recipes need two roles, not three *(fixed in 2.3 — every recipe now takes three roles, and the starting XI activates one)*

§6.4 describes progressive activation as 2/3 Emerging → 3/3 Activated. The
implemented recipes are:

| Recipe | Required roles | Size |
| --- | --- | ---: |
| Controlled Build-up | Ball-Playing Defender + Deep-Lying Playmaker | 2 |
| Transition Attack | Anchor + Channel Runner | 2 |
| Wide Overload | Wingback + Creator | 2 |
| Midfield Control | Anchor + Deep-Lying Playmaker + Creator | 3 |
| Direct Outlet | Target Forward + Channel Runner | 2 |

So for four recipes **one player makes a recipe Emerging and two Activate it.**

This has a visible gameplay consequence the handoff never anticipated: **the
default starting XI begins with three of the five recipes already Activated**
(Controlled Build-up 2/2, Wide Overload 2/2, Midfield Control 3/3) and the other
two already Emerging — before the player makes a single decision. There is no
chemistry to discover, because the squad ships at near-maximum chemistry. This
works directly against Principle 4 (rewarding discovery) and partly explains why
the `synergy-completion` policy needed only 0.61 purchases per season to
outperform every other strategy.

### 0.3.3 Recipes ignore formation and position entirely *(still true — recipes match on a role Set; 2.3 made shape matter through slot participation instead)*

`evaluateSynergies` matches against `new Set(players.map(p => p.role))`. Two
consequences:

- A second player of the same role contributes nothing.
- **Where a player plays is irrelevant to chemistry.** A Target Forward fielded
  at centre-back still completes Direct Outlet.

§6.2 states that "formation influences how practical it is to assemble the
ingredients." In code it does not: formation constrains only which *positions*
are legal, and recipes never consult position or slot. The only formation-aware
synergy term is `formationSynergyEaseByFormationId`, a flat per-recipe
multiplier configured for 5-3-2 alone.

### 0.3.4 The Phase 2.2 formation experiment is confounded *(fixed in 2.3 — ease and channel bias configured for all shapes)*

Because `formationSynergyEaseByFormationId` has 5-3-2 entries only, the
harness-only 4-3-3 and 4-2-3-1 default to ease `0`. Part of 5-3-2's ≤1pp edge is
that configuration asymmetry rather than a property of the shape. Any rerun must
configure ease for all shapes or disable it for all.

## 0.4 What the body gets right

Sections 2 (principles), 3 (is / is not), 4 (campaign and cadence), 5.1–5.5
(the four player concepts, positions, layered presentation, no double-counting
of overall), 10.2 (one persistent screen) and 11.2 (architecture) all match the
implementation. The domain/UI separation, seeded injectable randomness and
configuration-driven balance are real and are why 2,000-match paired experiments
were possible at all.

The §12.5 baseline numbers reproduce exactly.

## 0.5 Standing instruction

Re-verify this addendum the same way it was produced — `git log`, `npm test`,
`npm run build`, both harnesses, and an actual played season — before relying on
any line of it. It describes 2026-12-26 and will go stale exactly as the body
did.

---

# Instructions to the receiving agent

You are joining this project as a **principal game designer, technical co-founder, and engineering advisor**. Your job is not merely to write code. Your job is to help the founder turn a promising game concept into a coherent, enjoyable, maintainable game while teaching good AI-assisted software development practices.

Read this document in full, then inspect the actual repository and its current documentation/code before making recommendations. This document is a handoff and context package, **not an authority to blindly overwrite newer repository decisions**.

## Working protocol

1. **Inspect before assuming.** Check the current branch, `git status`, latest commits, README, `AGENTS.md`, all relevant docs, implementation, and tests. Treat repository state as authoritative for what is implemented; treat this handoff as authoritative context for product intent unless newer approved decisions exist.
2. **Separate facts from proposals.** Label findings as:
   - Established product decision
   - Provisional mechanic / hypothesis
   - Implemented behavior
   - Observed result
   - Unverified assumption
   - Recommendation
3. **Preserve founder intent.** The founder values a casual, highly replayable squad-building game, meaningful decisions under uncertainty, emergent team compositions, accessible complexity, and a unified squad screen. Do not quietly turn this into a conventional football management simulator.
4. **Do not expand scope by default.** Avoid adding realism for its own sake: contracts, wages, morale, injuries, training facilities, agents, tactical micromanagement, multiplayer, or other management systems are not priorities unless a playtest demonstrates that one is necessary.
5. **Reason from design principles.** When proposing a feature, explain which principle it advances, which decision it creates, and what tradeoff it introduces.
6. **Prefer small, testable vertical slices.** Do not generate a large implementation in one step. Define the smallest useful milestone, acceptance criteria, tests, and observable result.
7. **Do not rebalance from intuition alone.** Use reproducible experiments, explain sample sizes and uncertainty, and distinguish statistical observations from design judgments.
8. **Do not modify, commit, merge, push, deploy, or create external resources without explicit approval.** For an initial review, stay read-only.
9. **Teach as you work.** Explain important architecture and agent-workflow decisions in plain language. The founder wants to learn effective agentic SDLC practices, not simply receive generated code.
10. **Do not ask the founder to settle every granular detail.** The founder explicitly wants the AI collaborator to own provisional content, role libraries, initial balance values, and implementation details where these do not change the game's foundational identity. Bring only high-impact product decisions back for approval.

## First response expected

After inspecting the repository, provide:

- A concise current-state verification (branch, commit, uncommitted changes, tests/build status).
- A summary of what is actually implemented versus what this handoff says was implemented.
- Any important discrepancies between this document and the repository.
- Your independent assessment of the game's strongest and weakest design elements.
- A prioritized next-step recommendation, including whether Phase 2.2 is still the right next milestone.
- A proposed small work plan with acceptance criteria.

**Do not start coding in the first response.** The founder wants an independent high-level review and a reasoned recommendation before approving the next implementation task.

---

# 1. Executive summary

## 1.1 The game in one paragraph

**Lower League** is a casual browser-based football squad-building roguelike. The player starts with a weak club in Division 10 and builds it into a major footballing institution, ultimately aiming to win the Champions League. The core experience is not controlling footballers during a match or managing every detail of a real club. It is discovering players in a randomized market, assembling a coherent squad, completing football-inspired synergies, investing in young talent, changing managers when the club's needs evolve, and adapting to opportunities that were not part of the original plan. Matches are an automated evaluation of the squad-building decisions.

## 1.2 The intended emotional loop

The player should repeatedly experience:

1. **A goal:** improve the club and climb the divisions.
2. **An opportunity:** a market refresh reveals a player, manager, or combination worth considering.
3. **A decision:** buy, save, reroll, sell, change direction, or stay committed to the current project.
4. **A composition:** arrange players into a formation and pursue complementary role combinations.
5. **A test:** the team plays a match and the simulation explains what happened.
6. **A consequence:** money, standings, player development, age, and future market access change.
7. **A new possibility:** the next market or promotion introduces new strategic options.

The excitement should come from making the best team possible with the opportunities provided, not from following a predetermined optimal build.

## 1.3 Current product-development stage

The project has moved beyond a static mockup. According to the latest user-provided engineering reports:

- Phase 1 established a functional squad-building interface.
- Phase 2 implemented a complete playable Division 10 season loop.
- Phase 2.1 corrected several engine issues and added a headless seeded simulation harness.
- Phase 2.2 (strategic gameplay validation across formations, managers, synergies, and recruitment policies) was proposed but not yet reported completed.

The immediate challenge is no longer proving that a campaign can run. It is proving that squad-building choices create genuinely different, understandable, viable strategies.

---

# 2. Product philosophy and design principles

These principles are the project's constitution. Individual mechanics may evolve, but changes should be evaluated against these principles.

## Principle 1 — Skillful decisions under uncertainty

Randomness should create opportunities; skill determines how effectively the player capitalizes on them. The player should not control every market offer or development outcome, but should have meaningful ways to respond: saving money, rerolling, scouting if later introduced, selling, changing managers, or pursuing another composition.

This is not a claim that every outcome should be deterministic or that randomness is inherently good. Randomness should create interesting decisions and anticipation, not erase the value of prior decisions.

## Principle 2 — Squad building is the game

Most strategic depth should come from recruitment, squad composition, investment, development, and adaptation. Matches evaluate the squad rather than becoming a separate tactical-control game.

## Principle 3 — Emergent team identities

There should not be one universally optimal squad. Different managers, formations, player roles, attributes, and synergy combinations should support distinct viable approaches.

## Principle 4 — Rewarding discovery

Finding a rare player, completing a synergy, discovering an unexpected combination, or finding a player that justifies a strategic pivot should feel exciting.

## Principle 5 — Long-term investment

Players have evolving value. Youth development, playing minutes, age, peak performance, decline, selling, and reinvestment should create meaningful tradeoffs across seasons.

## Principle 6 — Adaptability

The player should not be locked into the original manager or strategy. New players and market opportunities can justify hiring a new manager and changing the club's identity.

## Principle 7 — Accessible complexity

The simulation may be detailed, but the interface and decisions should be approachable. A casual player should understand a player card quickly; a more engaged player should be able to inspect deeper information and reason about the underlying attributes.

## Principle 8 — Meaningful progression

The club progresses from Division 10 toward the top flight and ultimately the Champions League. Promotion should improve the club's finances, market opportunities, and opposition difficulty.

## Principle 9 — Legible consequences

The game should communicate why a match result occurred and how important decisions influenced the outcome. The player should be able to learn from the result, not feel that the simulation is arbitrary.

## Principle 10 — Fast, focused sessions

This is a casual browser game. Avoid unnecessary administrative overhead, dense management menus, and excessive clicks. The game should be easy to open and play in short sessions.

## Principle 11 — Unified squad-building experience

The squad-building interface is the persistent home of the game. Transfer windows, matches, results, and season progression are contextual phases of that experience, not permanent application destinations that require navigating separate tabs.

## Guiding sentence

> Build the best team you can with the opportunities you're given, not the team you originally planned to build.

---

# 3. What the game is — and is not

## 3.1 It is

- A football-themed squad-building roguelike / auto-battler.
- A market and composition game inspired by TFT, Balatro, and Super Auto Pets.
- A project-building fantasy: recruit, invest, develop, sell, adapt, and climb.
- A game with randomized opportunities and skillful responses.
- A game where roles and synergy recipes make team composition interesting.
- A game where managers provide strategic direction without dictating every decision.
- A compact browser experience with an evolving central squad screen.

## 3.2 It is not

- A conventional Football Manager clone.
- A live football control game.
- A full tactical simulator requiring detailed pre-match instructions or manual substitutions.
- A game whose only strategy is buying the highest overall-rated players.
- A game where players are divided into rigid team-faction labels that have no footballing logic.
- A game where the manager permanently locks the player into a composition.
- A complex administrative simulator with contracts, wages, morale, agents, facilities, and similar systems by default.

Football authenticity is a foundation and source of inspiration, not a reason to compromise the gameplay.

---

# 4. Intended campaign and gameplay loop

## 4.1 Campaign objective

Start in Division 10 and earn promotion through successive divisions. Better divisions offer stronger opponents, larger financial rewards, and improved market rarity. The long-term aspiration is to reach the top division and win the Champions League.

The current playable implementation is only a Division 10 slice. Persistent multi-division progression and saves were reported out of scope for the current slice.

## 4.2 Division structure

The provisional / approved structure:

- Four clubs in a division.
- Each club plays the other three clubs once.
- Three matchdays per division.
- Six fixtures total in the round robin: two fixtures per matchday.
- The user's match is presented prominently.
- The rival fixture is simulated too and shown compactly so standings are complete.
- The club finishing first earns promotion.
- Tie-breakers: points, goal difference, goals scored; if still tied for first, a promotion playoff.
- No relegation in the initial design.

## 4.3 Transfer-window cadence

The founder rejected a market visit after every win as potentially too frequent. The current intended cadence is:

- A transfer window at the start of the season.
- A midseason transfer window after Matchday 1.
- No market after Matchday 2.
- Matchday 3 concludes the division, followed by standings and the next season / promotion flow.

Money can be earned after matches, including when the market is closed. This creates anticipation and saving decisions.

Market values, offer count, reroll pricing, sale values, and rewards remain balance parameters.

## 4.4 Contextual phases, one home screen

The player should always feel located in the squad-building experience. The main UI should not have permanent Squad / Market / Match tabs.

The squad screen is the persistent home. A transfer window opens contextually as an overlay, expanded panel, or temporary phase. Match briefing, match, result, and standings also appear contextually. The central formation and player cards remain the main visual anchor whenever practical.

## 4.5 Match simulation philosophy

Matches are automatic. They evaluate squad quality, position and formation compatibility, attributes, role combinations, traits, manager effects, and controlled randomness. The player does not manually control players during matches or perform elaborate match tactics.

The result should explain important contributors, including the difference between structural/team factors and random variation. Longer term, explanations should connect more directly to events such as chance creation, chance conversion, and defensive actions rather than only presenting abstract component totals.

---

# 5. Player model and presentation

## 5.1 The four distinct player concepts

A crucial design distinction emerged during discussion:

1. **Position:** where the player naturally plays.
2. **Role:** what footballing function the player contributes to a composition.
3. **Attributes:** how good the player is at underlying football actions.
4. **Traits / special abilities:** individual contextual capabilities that create an additional advantage in particular situations.

Do not collapse these concepts into one field.

## 5.2 Positions

The intended starting point is an EA Sports FC-inspired 12-position vocabulary:

- GK
- LB
- RB
- CB
- CDM
- CM
- CAM
- LM
- RM
- LW
- RW
- ST

Players have a primary position and may have one or more secondary positions. Playing outside natural/secondary positions should remain possible with reduced effectiveness rather than being prohibited.

Formation slots are distinct from player positions. For example, a 5-3-2 formation uses left and right wingback slots; a natural LB/RB can be compatible with those slots at an appropriate adjustment. The current game supports LB/RB in wingback slots according to the Phase 2 report.

The exact position-compatibility table and penalties are provisional balancing/implementation details.

## 5.3 Layered player information

The founder explicitly likes progressive disclosure:

- **Layer 1 — Quick overview:** position, overall rating, age, rarity.
- **Layer 2 — Player identity:** role, traits, potential.
- **Layer 3 — Advanced detail:** underlying attributes.

A player card should be quickly scannable, but deeper inspection should be available. Avoid exposing every statistic at once by default. The latest audit noted that the current inspector showed all layers simultaneously; this is a known divergence to consider in UI refinement, not necessarily a blocker for simulation work.

## 5.4 Overall rating

Overall rating is a summary for communication and quick comparison. Phase 2.1 changed displayed overall ratings to derive from position-weighted attack and defense attributes. The audit found that 22 of 24 prior ratings had previously been 1–9 points higher than the newly derived values.

The intended simulation rule is **do not double-count overall rating**. Match strength should use relevant underlying attributes and contextual effects; overall should not be added as an extra bonus if it already summarizes those attributes.

There remains a design question about how much the overall rating should align with player contribution across positions and whether it is meaningful to compare the same overall number across different positions. Keep it simple for users, but use position-aware contributions internally.

## 5.5 Underlying attributes

The direction is to borrow a familiar EA FC-style structure rather than invent an unfamiliar stat universe. Potential high-level groups:

- Pace
- Shooting
- Passing
- Dribbling
- Defending
- Physicality

These may contain more granular attributes, e.g. acceleration, sprint speed, finishing, shot power, positioning, vision, short passing, long passing, crossing, ball control, dribbling, agility, composure, interceptions, defensive awareness, tackling, strength, stamina, aggression, jumping, and heading.

Goalkeepers require their own attributes (e.g. reflexes, handling, positioning, distribution, diving). The exact final list is not yet locked. The founder wants the match simulation to use as many relevant underlying metrics as reasonably possible so outcomes are earned through the squad's actual strengths rather than one or two broad scores. This does not mean every attribute must matter in every action.

## 5.6 Roles — current proposal, not a final locked list

The latest proposed initial role library contains 11 roles:

| Role | Typical positions | Core contribution |
|---|---|---|
| Ball Winner | CDM, CM | Wins possession and disrupts opponents |
| Defensive Anchor | CB, CDM | Provides defensive stability |
| Ball-playing Defender | CB | Helps initiate build-up |
| Overlapping Wingback | LB, RB / wingback slots | Provides attacking width and support |
| Deep-lying Playmaker | CDM, CM | Distributes from deep |
| Box-to-box Runner | CM | Connects defense and attack |
| Advanced Playmaker | CAM, CM | Creates opportunities between lines |
| Wide Creator | LW, RW, LM, RM | Creates chances from wide areas |
| Inside Forward | LW, RW | Attacks central spaces from wide positions |
| Target Forward | ST | Holds up play and links attacks |
| Poacher | ST | Attacks scoring positions and finishes chances |

Naming has not been fully normalized in code or documentation. Some current / previous examples use `Runner` rather than `Box-to-box Runner`; normalize vocabulary carefully when inspecting the repository.

Roles are the ingredients of composition-building and synergy recipes. They should not become rigid factions. Players with the same role can still have different underlying attributes, ages, and traits.

## 5.7 Traits and special abilities

A key design conversation clarified that an individual descriptor such as `Press-resistant` or `Explosive` is not enough to deliver the TFT-like team-composition fantasy. The project should distinguish role-based team-building ingredients from individual capabilities.

- Roles contribute to predefined football-inspired synergy recipes.
- Individual traits / PlayStyles add contextual capabilities (e.g. press resistance under pressure, explosive acceleration, aerial threat, clinical finishing).
- Traits should not become rigid tactical factions such as “Counterattack player” or “Possession player.”
- Ordinary traits should be understandable and modestly contextual.
- Select rare / legendary players may have unique abilities that materially change how the player builds a squad.

Exact trait library, rarity rules, number of traits per player, and whether traits can be acquired/lost through development remain open.

## 5.8 Player development and aging

The founder wants youth investment to be a real strategic decision, not a cosmetic label.

Current conceptual direction:

- Players age season by season.
- Players generally peak around age 28.
- Younger players have a greater development window.
- Minutes contribute to development opportunity / experience.
- Development should be probabilistic, not a guaranteed linear `X minutes = +1 rating` rule.
- Age and potential should influence the probability and ceiling of development.
- Older players gradually decline after their peak.
- A young player may fail to develop; an established player gives immediate performance.

An illustrative idea discussed was a season-end development roll whose likelihood increases with minutes, is improved by potential, and diminishes with age. No exact percentages or growth curve are approved.

**Important current gap:** the Phase 2 / 2.1 audit reports that age and potential do not yet affect development or match strength; there is no functional development/aging loop in the current Division 10 slice. This is a major future feature because it underpins long-term investment.

Bench players may receive some automatic substitute minutes, but this is not finalized.

## 5.9 Duplicate upgrades

The founder likes a three-copy player upgrade inspired by TFT. Three copies combine into a stronger version, freeing roster space. This represents upgrading a player card/token, not literally playing three identical footballers simultaneously.

There is an unresolved inventory detail: duplicates should not make the three bench slots unusable. A separate copy counter or upgrade inventory may be better than requiring duplicate copies to occupy all bench slots. Confirm current implementation before assuming this is built.

---

# 6. Synergy and team-composition system

This section is central to the game's identity.

## 6.1 The decisive design choice

The founder wants some of TFT's team-composition discovery and progression, but not simplistic faction counting. The selected direction is:

**Football-inspired combination recipes (Option B), presented with some of TFT's progression / completion feedback (Option A).**

The game should let players collect complementary roles, see progress toward a composition, and feel the excitement of finding the missing piece. But combinations should make footballing sense.

## 6.2 Three-part architecture

- **Players create the ingredients:** player positions, roles, attributes, and individual traits.
- **Synergy recipes identify combinations:** predefined complementary role combinations create an identifiable tactical effect.
- **Managers amplify selected approaches:** managers specialize in certain recipes or philosophies but do not gate which recipes can activate.

Formation influences how practical it is to assemble the ingredients. Managers provide direction, not a predetermined answer.

## 6.3 Five initial synergy recipes — provisional

| Synergy | Role ingredients | Intended effect |
|---|---|---|
| Transition Attack | Ball Winner + Runner + Target Forward | Win possession and quickly exploit space |
| Controlled Build-up | Ball-playing Defender + Deep-lying Playmaker + Advanced Playmaker | Retain possession and progress through passing |
| Wide Overload | Overlapping Wingback + Wide Creator + Inside Forward | Create numerical / positional advantages in wide areas |
| Midfield Control | Ball Winner + Deep-lying Playmaker + Runner | Control midfield, recover possession, connect phases |
| Direct Outlet | Wide Creator + Target Forward + Poacher | Use wide delivery, hold-up play, and central finishing |

These are a starting library, not a final list. The exact roles and recipes may need refinement after testing.

## 6.4 Progression presentation

The selected concept is progressive activation: having some of the recipe's components shows progress, and completing the full combination activates the stronger effect. For example, 2/3 could be an emerging/partial stage and 3/3 a full/activated stage. Exact thresholds and bonuses are provisional.

Do not treat the recipes as generic `+attack` or `+defense` tokens. Each should affect a distinct match situation:

- Transition Attack: attacking opportunities following possession recovery.
- Controlled Build-up: possession retention and progressive passing.
- Wide Overload: chance creation through wide areas.
- Midfield Control: midfield possession, pressure resistance, or ball recovery.
- Direct Outlet: direct progression, aerial/link-up opportunities, and finishing.

A major Phase 2.1 audit concern is that the current recipes contribute mostly generic attack/defense factors. This must be tested and redesigned so the recipes have distinct tactical effects.

## 6.5 Manager and synergy relationship

All managers should have access to all synergies. A manager may amplify a specialty recipe or relevant match situations. Formations influence which ingredients fit naturally. A player acquisition can make the player seek a new manager who better supports the emergent composition.

Do not display a universal numerical “manager fit” score that tells the player the answer. Structural positional compatibility can be communicated clearly; tactical fit should emerge from interactions and feedback.

---

# 7. Manager system

## 7.1 Role of managers

A manager is the club's current footballing project / strategic blueprint. The manager is not a permanent player choice and should be fluidly hireable and fireable.

Managers can define:

- Preferred formation (not necessarily an absolute lock).
- Footballing philosophy (e.g. counterattack, possession, gegenpress, direct play, low block).
- Recruitment preferences or emphasis.
- Signature ability / synergy specialty.

Managers should make particular players and combinations more valuable without making all other strategies invalid.

## 7.2 Important design principle

A manager gives the player a starting direction, not a predetermined answer.

The player may start with a counterattacking manager, discover several exceptional possession-oriented players, and decide to hire a new manager and rebuild around them.

A generational player should not magically change the formation on their own. Instead, that player can make the player seek and hire a manager whose system unlocks their value. This is closer to real project-building and was the founder's preferred direction.

## 7.3 Fluid switching

The founder specifically wants hiring/firing managers to be a fluid mechanic. Avoid punitive contracts or severance in the first implementation unless testing demonstrates they are needed. The meaningful cost of switching should come from the tactical / squad transition: the new manager may value different players and formations.

Manager market, candidate frequency, cost, rarity, and detailed mechanics remain provisional. The Phase 2.1 audit reports that manager philosophy does not currently influence match results and users cannot change managers in the playable flow.

## 7.4 Initial manager examples — provisional

- Counterattacking Manager: likely 5-3-2; amplifies Transition Attack.
- Possession Manager: likely 4-3-3; amplifies Controlled Build-up.
- Gegenpress Manager: likely 4-2-3-1; emphasizes Ball Winners, Runners, pressing, and recovery.

These are examples to enable strategic validation, not permanently approved manager designs.

---

# 8. Market and economy

## 8.1 Market role

The transfer market is one of the main sources of excitement. It should present randomized opportunities and force tradeoffs between immediate improvement, future investment, synergy completion, positional needs, and saving for a better player.

## 8.2 Provisional market mechanics

- Four player offers per market board.
- Buying and selling.
- Rerolls (initially one free reroll per window was used in mockups / proposals; verify current implementation).
- Rarity tiers: Common, Uncommon, Rare, Epic, Legendary.
- Better divisions improve the probability of seeing higher rarities; lower rarities can remain available.
- Player valuation considers rating, age, potential, rarity, and other relevant factors.
- The founder liked extremely expensive generational / legendary players that can justify selling several assets or changing the club's plan.

## 8.3 Economy principles

- Match rewards provide ongoing income.
- Promotion provides a meaningful financial injection.
- Selling players provides liquidity but should not be a profitable arbitrage loop.
- Rerolls should introduce risk/reward decisions.
- Prices, rewards, reroll costs, sale percentages, and rarity odds are configurable balance parameters, not fixed design principles.

## 8.4 Current implementation observations

The latest audit reports that the market's rarity weighting was fixed in Phase 2.1 to select among eligible rarity tiers, then select a player within a tier. Unavailable, unpriced, zero-weight, and duplicate candidates should not distort offers. A concern remains that the configured Elite tier had no eligible candidates in the current pool; verify whether this was corrected or whether it remains a content gap.

The audit also found that rerolls excluded owned players and the current board but did not exclude offers seen on earlier boards in the same window. This is not necessarily a bug; allowing a previously seen offer to return may be part of the gamble. The project has not locked that choice.

## 8.5 Starter sales

Approved initial rule: only bench players can be sold. A starter must first be replaced / moved to the bench, avoiding an invalid or empty starting XI during a transaction.

---

# 9. Match simulation

## 9.1 Core philosophy

The match engine is an abstract, automatic evaluation of squad-building decisions, not a real-time match-control simulator.

## 9.2 Intended factor model

Relevant factors include:

- Position and formation-slot compatibility.
- Underlying player attributes relevant to football actions.
- Player roles.
- Synergy recipe stages and distinct tactical effects.
- Individual traits / special abilities.
- Manager philosophy and specialty.
- Opponent tactical system and player quality.
- Controlled seeded match randomness.

Overall rating should be a summary and should not be double-counted on top of attributes.

## 9.3 Explainability

The match report should show the player's result prominently and other division fixture results compactly. It should explain major contributing factors and distinguish player quality, positional fit, synergy, manager, and randomness.

Longer term, improve explanations so they map to actual simulated events: chance creation, chance quality, finishing, defensive stops, transitions, etc. Abstract component totals are a useful first step but may not fully explain why a specific score occurred.

## 9.4 Randomness

Seeded reproducibility is important. Use deterministic / derived seeds for market windows, rerolls, and fixtures so unrelated earlier random calls do not alter a given event. Higher-quality squads should gain a meaningful statistical advantage without guaranteeing wins. Randomness should permit upsets without making the player's investment irrelevant.

## 9.5 Current implementation reported

The audit describes a model with eight independent scoring chances per team, with chance depending on attack against opposing defense and configurable clamps. Seeded randomness influences outcomes. There is no home-field effect. A seeded shootout resolves playoff draws. These are current implementation details, not ideal final design decisions.

Current concerns:

- Match explanations are not fully tied to specific scoring events / goal scorers.
- Different synergy recipes mostly influence generic attack/defense rather than distinct situations.
- Manager philosophy is inert in the current match model.
- Only one formation is playable, so strategic diversity is unproven.
- Win rates and score distributions have only been measured on narrow current templates.

---

# 10. Visual direction and UX

## 10.1 Art direction

The founder approved the direction of a dark, atmospheric, pixel-art-inspired football game with collectible card elements and a polished roguelike UI (Balatro-like visual polish, not a copy of its exact interface).

Desired characteristics:

- Pixel-art player portraits / sprites with a consistent style.
- Dark clubhouse interface and football-pitch greens.
- The pitch and squad as the central visual element.
- Readable player cards with ratings, positions, age, rarity, and role markers.
- Distinctive but restrained rarity treatments.
- Clear icons for position / role.
- Satisfying animations for signing, swapping, synergy activation, and duplicates.
- Responsive browser layout.

The founder earlier considered scanning real players and rendering them into an artistic style, but the current practical direction is fictional players and a consistent pixel-art art bible. Use fictional players for prototypes; licensing and likeness rights make real-player likenesses a separate issue.

## 10.2 One persistent main screen

A major UI correction was made after the first clickable mockup. The original three-tab layout (Squad / Market / Match) felt too much like an admin dashboard.

The approved direction:

- One primary squad-building screen.
- No permanent navigation tabs for Squad, Market, and Match.
- Formation / pitch and player cards dominate.
- Market appears contextually during windows, ideally as an overlay or temporary panel while maintaining visual continuity with the squad.
- Match briefing, match result, and season standings are contextual phases.
- One prominent main action changes by phase (e.g. open market, close market, proceed to match, kick off, continue, begin next season).

## 10.3 Player information hierarchy

Keep the default card simple and scannable. Show layer 1 by default; reveal layer 2 and layer 3 through inspection / progressive disclosure. The current implementation may show more information at once; this can be refined after core gameplay validation.

## 10.4 Approved mockup

A ChatGPT in-chat interactive mockup explored a squad-first layout with a 5-3-2 pitch, starters, bench, manager, synergy tracker, contextual transfer panel, and match/result phases. It was a visual/interaction reference only, not production source code. Codex recreated the general direction in the actual React application. The latest Phase 1/2 UI reports indicate the unified interface is implemented.

---

# 11. Engineering architecture and AI-assisted development philosophy

## 11.1 Stack

The initial stack recommendation and Phase 1 implementation:

- React
- TypeScript
- Vite
- CSS
- Vitest
- Playwright / browser verification where appropriate

No backend is currently necessary for the initial prototype. The game can run client-side; save persistence is a later decision.

## 11.2 Architecture principles

- Keep domain/game data separate from React components.
- Keep simulation logic in pure, independently testable modules.
- Keep balancing values in explicit configuration rather than scattered magic numbers.
- Use seeded / injectable randomness for reproducibility.
- Keep campaign state serializable where feasible.
- Separate presentation, domain rules, simulation, data, and configuration.
- Avoid unnecessary abstractions, dependencies, backend services, or multiplayer architecture.

Likely domain boundaries include campaign/season, club/squad, player/formation, manager, market/economy, synergy, match simulation, standings, and configuration. These are conceptual boundaries; do not create a massive framework without need.

## 11.3 Suggested agent workflow

The founder wants to learn AI-assisted software engineering. They do not want to blindly delegate the project and receive a pile of code.

Recommended development lifecycle:

1. Define objective and design principle served.
2. Inspect repository and relevant docs.
3. Produce a bounded plan and acceptance criteria.
4. Get approval for substantial design / architecture decisions.
5. Implement one focused milestone.
6. Run tests, type checks, build, and relevant browser checks.
7. Independently review important changes.
8. Update documentation and decision log.
9. Report exact changes, verification, and remaining risks.

Use one primary coding agent initially. Add subagents for genuinely independent work (e.g. a read-only design audit, independent code review, or a separate balance analysis). Avoid several agents editing the same files. Use Git worktrees once multiple independent code changes justify them.

## 11.4 Roles in collaboration

- Founder: product owner; decides high-level experience and approves meaningful tradeoffs.
- AI design partner: helps articulate principles, inspect playtests, challenge mechanics, and prioritize.
- Primary coding agent (Codex or Claude Code): technical lead and implementation owner.
- Subagents: specialized reviewers / experimenters / bounded implementers.

The founder appreciates the AI taking ownership of detailed role libraries, provisional numbers, and granular design work. Do not burden them with every small decision. Ask for guidance when a decision changes the fundamental game experience, not just when selecting a coefficient.

---

# 12. Repository and implementation state (as last reported)

**Important: Verify all of this against the current repository before acting.** This section reflects user-provided reports in the prior collaboration, not a fresh checkout performed for this document.

## 12.1 Repository

- Public GitHub repository: `https://github.com/benjamintian2005/lower-league`
- Last reported working branch: `feature/phase-1-playable-squad`
- Phase 1 commit was reported as `a855771`.
- A later public repo setup commit was reported as `b108a58` for the repository bootstrap, but confirm the current history and branch ancestry.
- Phase 2 and Phase 2.1 were reported as implemented but uncommitted / not merged / not pushed.
- The user was told the working tree remained in progress; do not assume clean state.
- The current local project folder was previously reported as `/Users/benjamintian/Documents/Codex/2026-12-24/new-chat/`; this may have changed.

## 12.2 Phase 1 — playable squad interface

Reported completed on `feature/phase-1-playable-squad`:

- Dark responsive clubhouse layout.
- Central 5-3-2 pitch.
- Eleven fictional starting players and three bench slots.
- Player inspection.
- Manager information.
- Live role-recipe synergy stages.
- Contextual market for mock signings.
- Funds update on purchases.
- Position-fit highlighting before swapping a substitute into the XI.
- Main matchday action opened a briefing, not a simulation at that stage.
- Player data and synergy rules separated from React UI.
- Tests and production build passed; mobile width of 390 px had no horizontal overflow.

## 12.3 Phase 2 — complete Division 10 campaign loop

Reported completed incrementally across six milestones:

1. Domain types and seeded randomness — cumulative 7 tests.
2. Market lifecycle — cumulative 12 tests.
3. Fixtures, standings, promotion — cumulative 19 tests.
4. Explainable match simulation — cumulative 24 tests.
5. Squad screen integration — cumulative 27 tests.
6. Full-season end-to-end coverage — 29 tests across 8 files.

Main files reported:

- `src/game/campaign.ts`
- `src/game/market.ts`
- `src/game/season.ts`
- `src/game/standings.ts`
- `src/game/match.ts`
- `src/game/campaign.e2e.test.ts`
- `src/App.tsx`
- `src/components/TransferMarket.tsx`
- `src/components/MatchdayOverlay.tsx`

Reported features:

- Campaign through two transfer windows, all three matchdays, standings, and promotion.
- Four-club division with six round-robin fixtures.
- Rival fixtures simulated and shown compactly.
- Seeded playoff rounds for tied first place.
- Main squad screen remains central.
- LB/RB supported in wingback slots.
- Match reports explain contributors.
- Game rules separated from React.

Still out of scope at that time: backend, persistent saves, later divisions, and several extended systems.

## 12.4 Phase 2.1 — simulation validation fixes and baseline harness

Reported implemented, with no code changes made during the preceding audit itself, then a subsequent Phase 2.1 implementation report:

- Lineups require every formation slot exactly once and no player repeated; unknown slots / players rejected.
- Round-robin fixture generation now gives every club either one or two home fixtures; seeded rotation changes which clubs receive two.
- Market rarity selection now operates among eligible rarity tiers and then chooses a candidate within the selected tier; unavailable, unpriced, zero-weight, and duplicate candidates do not distort offers.
- Displayed overall rating now derives from primary-position weighted attack/defense attributes. Match strength uses underlying attributes and existing factors; overall is not counted a second time.
- Of 24 players, 22 prior ratings were 1–9 points higher than derived ratings.
- Added headless seeded match/season simulation harness.
- Command reported: `npm run simulate:baseline`.
- Baseline report: `docs/SIMULATION_BASELINE.md`.
- Decision record: `docs/decisions/005-simulation-validation.md`.

Reported verification after Phase 2.1:

- `npm test`: 46 tests passed.
- `npm run build`: passed.
- `npm run simulate:baseline`: passed.
- Whitespace / diff checks passed.
- No commit, merge, or push reported.

## 12.5 Baseline numbers (narrow, provisional)

The current baseline harness ran 2,000 paired matches per scenario:

- Starting team beat Harbor Town 41.45% of the time.
- Adding +5 to each player's attributes raised this to 48.90%.
- Advancing two recipes from Emerging to Activated raised the average synergy factor from 8.974 to 11.340 and win rate from 40.90% to 44.30%.
- Across 1,000 seasons with no market trades, the club earned promotion in 242 seasons (24.2%).
- Final positions were close to evenly distributed.

Interpretation / caution:

- These show the current model is responsive to attribute and synergy inputs.
- They do **not** establish balanced composition diversity or broad strategy viability.
- The tests used only the current formation and narrow opponent templates.
- The no-market promotion result is close to the 25% expected rate if four clubs are roughly equal, so this is a useful baseline rather than a problem by itself.
- There has been no broad experiment across multiple formations, managers, and acquisition policies.
- Statistical confidence intervals / paired-seed analysis should be included in future reports where useful.

---

# 13. Known weaknesses and open questions

## 13.1 Confirmed / observed weaknesses in the last audit

1. Only the 5-3-2 is playable; formation diversity cannot be evaluated.
2. Opponents are generated from similar starter templates with small attribute offsets; tactical variety is low.
3. Managers have specialties in data, but manager philosophy does not influence match simulation.
4. Players cannot hire / fire managers in the playable flow.
5. Synergy recipes mostly add generic attack/defense factors, rather than distinct football situations.
6. Age and potential do not yet affect development or matches; actual seasonal development/aging is missing.
7. The inspector exposes all player information layers together rather than progressively.
8. Match explanations do not fully map to specific goal/chance events or scorers.
9. Rerolls may reintroduce previously seen offers within a window; whether that is desired is unresolved.
10. An Elite rarity tier was configured but reportedly had no eligible candidates in the current pool; verify the current candidate data.
11. Home/away assignment has been balanced, but home-field advantage is not modeled.
12. The campaign is local and resets on reload; persistent saves are not implemented.

## 13.2 High-impact product / design questions

These should be resolved by testing or reasoned design, not by casually adding features:

- Do different formations and managers create genuinely different viable compositions?
- Do synergy recipes feel like satisfying combinations rather than generic buffs?
- Are the role recipes intuitive and football-inspired while still allowing surprising builds?
- How much should role combinations depend on formation slots?
- How flexible should a player be outside their primary/secondary positions?
- How do managers influence both recruitment value and match behavior?
- How fluid should manager hiring/firing be, and when can the manager market appear?
- How do minutes, age, and potential create meaningful youth-investment decisions?
- What is the right amount of random match variance?
- Does higher overall / better underlying attributes translate into a predictable advantage without eliminating upsets?
- How often should players encounter duplicates and complete three-copy upgrades?
- Does the market cadence (start and after Matchday 1) create enough interesting opportunities?
- Does the economy create scarcity and tradeoffs without stalling progress?
- Which features belong in the first truly fun version versus a later expansion?

## 13.3 Lower-priority implementation / product questions

- Persistent save format and local/cloud storage.
- Later divisions / full Champions League endgame.
- Additional manager and player content.
- More complex player traits and special abilities.
- Detailed event animation and match visuals.
- Additional transfer scouting mechanics.

Do not let these block validating the core composition-building game.

---

# 14. Proposed next milestone: Phase 2.2 — Strategic Gameplay Validation

This was the proposed next phase at the end of the previous collaboration. It should be reconsidered after inspecting the actual code and the `SIMULATION_BASELINE.md` report.

## 14.1 Objective

Determine whether the game supports multiple meaningful squad-building strategies and whether recruiting choices change season outcomes.

Do not add content simply to make the prototype larger. Identify the minimum provisional extensions required to test the core strategic hypotheses.

## 14.2 Experiment A — formations

Compare at least:

- 5-3-2
- 4-3-3
- 4-2-3-1

Use comparable squad quality and matched seeds. Ensure each formation has valid slot definitions and reasonable role opportunities. Measure outcomes and composition statistics.

Questions:

- Does one formation dominate under current rules?
- Are formations meaningfully different or just different slot counts?
- Does positional compatibility matter enough to shape recruitment?
- Are role recipes easier or harder to assemble in particular formations for sensible football reasons?

## 14.3 Experiment B — manager philosophies

Compare at least:

- Counterattack
- Possession
- Gegenpress

Define the actual match situations each philosophy affects. For example:

- Counterattack: transitions after regaining possession; space exploitation.
- Possession: retention, progressive passing, build-up stability.
- Gegenpress: immediate recovery after loss, high-pressure actions, opponent errors.

Avoid implementing a single generic modifier with a different label. Managers should change which attributes / combinations are valuable and how the team behaves.

## 14.4 Experiment C — synergy effects

Test each of the five initial recipes, first alone and then with relevant manager specialties. Use ablation / controlled variants:

- No recipe
- Emerging / partial recipe
- Fully activated recipe
- Full recipe plus manager specialty

Measure not only a generic strength factor but the relevant event-level outcomes: transition chances, possession retention, wide chance creation, midfield recoveries, direct entries, shot quality, etc., depending on the simulation's available abstraction.

Questions:

- Does each recipe have a distinct signature?
- Does the manager amplify a recipe without being required to activate it?
- Is the value strong enough to pursue but not so strong that it overrides player quality?
- Can different recipe combinations coexist?

## 14.5 Experiment D — recruitment policies

Compare policy baselines such as:

1. No purchases.
2. Highest overall rating.
3. Positional improvement.
4. Synergy completion.
5. Youth investment.
6. Adaptive / best contextual value (if feasible).

Measure:

- Promotion rate.
- Win/draw/loss.
- Goal difference.
- Squad strength and composition.
- Cash over time.
- Number and value of purchases / sales / rerolls.
- Synergy activation frequency.
- Age profile / development (once development exists).

Do not claim a youth-investment strategy is meaningfully tested until aging and development have functional consequences.

## 14.6 Experimental methodology

- Use paired seeds wherever possible.
- Run enough scenarios to make noise visible; report sample sizes.
- Report confidence intervals or uncertainty where appropriate.
- Keep opponent generation diverse enough to avoid measuring only one narrow matchup.
- Vary one factor at a time initially, then test interactions.
- Record config, seed policy, sample size, and code version for every report.
- Distinguish statistical effect from player-facing fun; automated simulation cannot fully measure enjoyment.
- Do not adjust balance parameters until the baseline experiments have been reviewed.

## 14.7 Expected deliverable

A `docs/STRATEGIC_VALIDATION.md` report (or similarly named artifact) containing:

- Experiment definitions and methodology.
- Results with uncertainty / caveats.
- Dominant strategies found, if any.
- Whether formations/managers/recipes create distinct outcomes.
- Which observations are robust and which are narrow.
- Specific design changes recommended.
- A proposed Phase 2.3 scope.

Do not immediately add many managers, players, or divisions. The goal is to validate the strategic architecture with a small number of contrasting compositions.

---

# 15. Suggested technical / QA standards

These are recommendations for the ongoing project, subject to existing `AGENTS.md`.

## 15.1 Deterministic rules

- Market offers and match results should be reproducible from known seeds and actions.
- Prefer derived / independent seeds per window, reroll, and fixture over a single shared mutable random stream.
- Domain functions should be pure where practical.
- Invalid states should be rejected at domain boundaries, not merely prevented by UI behavior.

## 15.2 Invariants to protect

- A lineup has exactly one assignment for each formation slot.
- A player cannot appear more than once in a lineup.
- Unknown players and formation slots are rejected.
- A starting lineup cannot be made invalid by selling a starter; only bench players are initially sellable.
- Roster capacity is respected.
- Market purchases cannot produce negative funds.
- Only the correct phases permit market actions / match resolution.
- Every club plays exactly three league fixtures in a four-team round robin.
- All six fixtures contribute to standings.
- Promotion is awarded only to the club that finishes first after tie-breakers / playoff.
- Replaying the same seed and actions produces the same generated market and fixture results.

## 15.3 Test levels

- Unit tests for pure domain functions (market, formation compatibility, synergy, standings, match resolution).
- Property / invariant tests for schedule generation and lineup validation where practical.
- Seeded batch tests for simulation behavior.
- End-to-end campaign tests.
- Browser tests for contextual interface phases and responsive behavior.

## 15.4 Agent review standards

For substantial changes, ask a separate reviewer to inspect:

- Whether the implementation reflects the agreed design.
- Whether game rules are coupled to UI components.
- Whether tests actually test the desired behavior.
- Whether random seeds are stable and correctly isolated.
- Whether balance values are configurable.
- Whether there are hidden assumptions or unintended scope additions.

Do not use multiple agents to modify the same files concurrently unless there is a clear merge strategy.

---

# 16. How the founder wants to work with AI

The founder uses ChatGPT as a design-thinking partner and Codex / Claude Code as engineering agents. They want this project to teach them how to use AI agents effectively in software development.

The ideal division of labor:

- **Founder:** Owns the desired player experience and approves major direction.
- **Design partner:** Helps synthesize principles, challenge assumptions, plan experiments, and evaluate playtests.
- **Primary coding agent:** Owns implementation architecture and bounded coding tasks.
- **Subagents:** Conduct independent code review, design audit, test planning, or simulation analysis.

The founder values a principle-first approach. They explicitly prefer to establish a small number of durable design rules, then let AI handle granular content and balance provisionally, with iteration after seeing the game.

They do not want every granular design choice returned as a question. Use good judgment. Ask only when a decision materially changes the experience or conflicts with an established principle.

The founder also prefers concise design discussions when settling one issue at a time, although this handoff is intentionally comprehensive to bootstrap a new collaborator.

---

# 17. Recommended immediate workflow for the receiving agent

## Step 1 — Read and verify

Inspect:

- `README.md`
- `AGENTS.md`
- `docs/VISION.md`
- `docs/DESIGN_PRINCIPLES.md`
- `docs/GAME_DESIGN.md`
- `docs/ART_DIRECTION.md`
- `docs/ROADMAP.md`
- `docs/OPEN_QUESTIONS.md`
- `docs/PLAYTEST_LOG.md`
- `docs/SIMULATION_BASELINE.md`
- `docs/decisions/`
- Current implementation in `src/`
- Test files and `package.json`

Verify branch, `git status`, latest commit, test count, build, and simulation command. Never assume the paths / state in this document are still current.

## Step 2 — Independent assessment

Answer:

1. Does the current code reflect the product principles?
2. What is the biggest gap between the current game and the desired game?
3. Is Phase 2.2 strategic validation the right next step, or should the plan change?
4. Which design questions must be answered before more implementation?
5. Which questions can be safely answered by provisional design and experiments?
6. What is the smallest useful milestone that tests the most important uncertainty?

## Step 3 — Recommend a plan

Provide:

- A prioritized list of next work.
- A clear scope boundary.
- A proposed experiment or implementation architecture.
- Acceptance criteria.
- Required tests / measurements.
- Risks and assumptions.
- How the work advances the design principles.

## Step 4 — Wait for authorization

Do not modify application code, documentation, branches, commits, or remotes until the founder approves the proposed work.

---

# 18. Paste-ready opening message for Opus

Use this message together with the handoff document and the repository:

> You are joining Lower League as the principal game-design and engineering partner. Read the attached comprehensive handoff document, then inspect the actual GitHub repository and current working tree. The handoff captures the product history, principles, decisions, implementation reports, known weaknesses, and proposed next milestone. Do not assume every reported implementation detail is still current: verify it in code and tests.
>
> I want you to think independently and critically. Do not simply agree with the handoff. Identify contradictions, weak mechanics, unvalidated assumptions, and the biggest risks to the game's identity. Preserve the core vision: a casual browser-based football squad-building roguelike focused on recruitment, emergent role-based synergies, fluid managers, youth investment, and promotion through the divisions. The squad screen is the persistent home; market and match are contextual phases. We want skillful decisions under uncertainty, accessible complexity, and multiple viable team compositions.
>
> My preferred process is principle-first and iterative. You may own granular role libraries, provisional balance, and implementation details, but bring high-impact product decisions to me. Use simulations and tests to support balance recommendations. Avoid building features just because they are realistic to football.
>
> First, perform a read-only review. Verify repository and branch status, inspect the docs and implementation, assess Phase 2.1 results, and decide whether Phase 2.2 strategic validation is the right next step. Give me a prioritized assessment and a concrete, small plan with acceptance criteria. Do not modify files, code, commits, or GitHub state until I approve.

---

# 19. Final north star

Lower League should create the feeling of building a football club from nothing, making imperfect decisions with uncertain information, discovering combinations you did not originally plan for, and watching those choices produce a team with its own identity.

The player should feel proud when a young prospect becomes a star, excited when a rare market offer appears, clever when a synergy comes together, and willing to change course when a new player makes a different project possible.

The game is successful not because it simulates every aspect of professional football, but because it captures the most compelling part of building a team: **finding the right pieces, making them work together, and adapting as opportunities change.**
