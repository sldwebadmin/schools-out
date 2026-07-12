# NEIGHBORHOOD_DESIGN.md — Maple Court Redesign

The current neighborhood map was procedurally generated — random houses, random streets, poorly-used space. This replaces it with a **designed four-quadrant suburban block** where the layout itself generates the gameplay: dense housing, fully-connected streets, and free-range yard-cutting at the player's own risk. The global systems (day/time/calendar and the four meters: Trust, Money, Fun, Relationships — see GAME_DESIGN_DOCUMENT.md §4) are independent of the map and carry over unchanged.

## Core design principle
**The neighborhood's geometry IS the gameplay.** Fun comes from moving through a dense, permeable suburb — hopping fences, cutting through yards, racing streets, dodging dogs and neighbors. The map's job is to be dense and fully traversable; risk is distributed across individual yards, not authored into fixed routes. Players invent their own routes and learn which yards are safe through play.

## Layout: four quadrants
A suburban block divided into four quadrants by socioeconomic type, each giving a different *play texture* for the same set of verbs:

| Quadrant | Type | Texture | Risk profile |
|---|---|---|---|
| Top-left | Townhouses | Dense, tight, shared walls, narrow gaps — frantic close-quarters chases, cover always near | Dogs; tight = easy to lose pursuers |
| Bottom-left | **Middle-income (PLAYER'S HOME)** | Balanced lots, modest yards, fences — the neutral "home turf" | Nosy neighbors who yell/report (trust loss) |
| Top-right | Larger homes | Bigger lots, more space between houses | Mix of dogs + nosy neighbors |
| Bottom-right | Wealthy | Large lots, pools, landscaping, features — open yards risky to cross, best targets for dares | Alarms / motion lights; high risk, high reward |

- **Player's house:** middle-income quadrant (bottom-left) — neutral center of the texture range, short ride to both the tight townhouses and the high-risk wealthy zone.
- **Streets:** a fully-connected grid through all four quadrants — main cross-roads splitting the quadrants plus smaller streets within each. Every quadrant reachable by road.
- **Yards:** every lot has hoppable fences. The player may cut through ANY yard, anywhere, at their own risk. No designed shortcut routes — the whole block is permeable; risk is per-yard.

## Yard-risk system (the heart of the free-range design)
Each yard carries a risk type the player learns through play:
- **Dogs** — cutting through wakes/angers a dog that chases you (reuses the existing dog-chase mechanic, now triggered per-yard instead of as the whole game).
- **Nosy neighbors** — yell, and report you: trust loss (ties into the trust system). Concentrated in middle-income.
- **Alarms / motion lights** — at wealthy houses; trigger a consequence (noise, attention, maybe a trust hit). High-risk zone.
- **Safe / friendly yards** — friends' houses; no penalty, may even be encouraged (shortcuts you're welcome to use). The player learns the safe map over time.

Risk should be **learnable and consistent** — the same yard behaves the same way so players build a mental map ("the Hendersons' dog is mean, cut through the Wilsons instead").

## Characters to place (names per GAME_DESIGN_DOCUMENT.md §7)
- **Family** — Mom (Coach Dana), Dad (Ray), and Piper in the player's house (middle-income quadrant).
- **Friends** — **Dex Torres** in the townhouses, **Casey Bloom** on the player's street (middle-income), **Wren Okafor** in the wealthy quadrant. Their yards are "safe." (Juno and Sam live outside this section and arrive with later slices.)
- **Neighbors** — named non-friend NPCs that anchor yard risks: **Mrs. Fitch** (the nosy neighbor, middle-income), Biscuit's owner, etc.

## What this enables (activities that emerge from the layout)
Chores for neighbors, fence-hopping, cutting through yards, street races, mischief (egging a house), dog chases per-yard, avoiding nosy/mean neighbors, sneaking — all are just *ways of moving through the dense block*, so they come largely for free once the geometry exists.

---

# PHASED BUILD PROMPTS

Build in this order — skeleton first, then populate, then add risk. One phase per session, before/after each, npm test green AND verify in a real browser before pushing (we've been bitten by browser-only crashes).

## Phase N1 — Streets & lots skeleton
> Replace the current procedurally-generated neighborhood layout with a designed four-quadrant suburban block per NEIGHBORHOOD_DESIGN.md. This phase is the skeleton only: lay out the fully-connected street grid (main cross-roads splitting four quadrants + smaller streets within each) and mark out the lots in each quadrant (townhouses top-left, middle-income bottom-left, larger homes top-right, wealthy bottom-right) — sized appropriately per type, denser in townhouses, larger in wealthy. No houses or NPCs yet — just streets, lot boundaries, and the player's spawn in the middle-income quadrant. Keep the four game systems working. Confirm in a real browser that you can walk the whole grid and reach every quadrant. Before/after, validator, deploy.

## Phase N2 — Houses by quadrant
> Place houses on the lots from N1 using the LimeZu tileset, matched to each quadrant's type: townhouses (dense, shared-wall style) top-left; modest middle-income houses bottom-left including the player's house; larger homes top-right; wealthy houses with big yards, pools, and landscaping features bottom-right. Use variety within each quadrant so it doesn't look copy-pasted. Every house has hoppable fences around its yard. Re-run the validator (footprints change). Verify in browser. Before/after, deploy.

## Phase N3 — Characters
> Populate the redesigned neighborhood with NPCs using the existing relationship/NPC system: keep the family in the player's house (Coach Dana, Ray, Piper); place Dex Torres (townhouses), Casey Bloom (middle-income, player's street), and Wren Okafor (wealthy quadrant), their yards flagged safe; add named neighbor NPCs (Mrs. Fitch the nosy neighbor, Biscuit's owner) who will anchor yard risks in the next phase. Personalities and dialogue direction per GAME_DESIGN_DOCUMENT.md §7. Reuse friendKey/friendLines — no new code. Verify in browser. Before/after, deploy.

## Phase N4 — Yard-risk system (the fun)
> Build the yard-risk system per NEIGHBORHOOD_DESIGN.md: each yard carries a learnable, consistent risk. (1) Dog yards — cutting through triggers the existing dog-chase mechanic, now per-yard. (2) Nosy-neighbor yards (mainly middle-income) — getting spotted cutting through yells and costs trust. (3) Alarm/motion-light yards (wealthy quadrant) — trigger a consequence when crossed. (4) Safe yards (friends' houses) — no penalty. Risk must be consistent per yard so players learn the map. This is what makes the free-range yard-cutting fun and risky. Verify in browser, npm test green. Before/after, deploy.

After N4, a day in the neighborhood should finally be *fun* — dense streets to race, yards to risk, dogs and neighbors to dodge, friends to visit. That's the v1 neighborhood slice.
