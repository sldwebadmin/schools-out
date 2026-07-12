# WORLD_PLAN.md + Session Prompts

Two parts. **Part A** is the content of `WORLD_PLAN.md` — have Claude Code create it in the repo root (the skeleton prompt below does this). **Part B** is the copy-paste prompts: one skeleton session, six region sessions, and the E-Bike Grand Prix (two sessions). Run one per session, checkpoint between.

---

# PART A — WORLD_PLAN.md (repo file content)

## Maple Court World Plan

Canvas: 8192×8192 px, 32px tiles (256×256). Bounds below are targets — snap to the tile grid and adjust ±2 tiles for clean roads. Region borders are always physical (tree lines, water, terrain), never invisible walls. Every region gets a name banner on entry and a minimap block. Unbuilt regions exist as meadow + roads + a teaser sign.

| Region | Approx bounds (x, y, w, h) | Purpose | Status |
|---|---|---|---|
| Neighborhood | 2560, 3584, 2560, 2560 | Main hub. Dense yard grid, fence-hop play. Player house bottom-center of its street (cul-de-sac), Biscuit's house en route north. | built — relocate |
| School district | 4096, 512, 2240, 1600 | Mission goal. Building, playground, blacktop, separate athletic fields (see below). | built — relocate |
| Shopping center | 5632, 2560, 2240, 1920 | NPC/social + race staging. Mall storefronts, Maple Mart interior, parking, Grand Prix start line. | built — expand |
| Whispering Woods | 256, 2048, 2048, 3584 | Exploration + risky shortcut. Creek with crossings, treehouse hub, obstacle-course site. | built — expand |
| Park | 2560, 2304, 2048, 1152 | Events. Pond, tables, open lawn. | built — relocate |
| Great Waterfront Lake | 2560, 6400, 5376, 1536 | Summer centerpiece. Beach, dock, boardwalk, snack shack, ice-cream truck spot. Southern world border. | reserved |
| Treehouse village | inside Woods, ~1024, 3072 | THE social hub (design doc "Meetup"): club HQ, mission board, friends. | reserved |
| Construction site | 512, 512, 1536, 1280 | Adventure. Dirt ramps (e-bike tie-in), keep-out dares, diegetic map-expansion story. | reserved |
| Athletic fields | east of school, ~6336, 1024, 1024, 1088 | Pickup games, sprinkler dodging. | reserved |
| Water tower overlook | 6656, 512, 1024, 1024 | Climbing challenge, dusk vista, secret graffiti, fireflies. | reserved |
| Storm drains | under main roads (interior maps) | Secret shortcuts (Goonies vibe); chase escapes. Uses 4C door system. | reserved |
| Meadow reserve | 256, 5888, 2048, 2048 | Future regions. Wild meadow + bike path sketches. | reserved |

Connective tissue: creek flows from Woods south into the Lake; bike paths link Construction → Woods → Park → Lake; the main road net links Neighborhood ↔ School ↔ Shopping ↔ Lake boardwalk. Storm drain entrances: grates near Park, Neighborhood center, and School road.

Modes and where they live: Dog Days Dash (whole map, home → playground); E-Bike Grand Prix (starts Shopping center; separate pseudo-3D race view); Woods Obstacle Course (creek crossings, future); Meetup hub (Treehouse village, future).

---

# PART B — SESSION PROMPTS

## B0 — World skeleton (run first)

> Create WORLD_PLAN.md in the repo root with the content I provide [paste Part A]. Then update the Tiled world so every region in the table exists at minimum as terrain, physical borders, connecting roads/bike paths, a region-name entry banner, and a minimap block. "Reserved" regions are meadow with a teaser sign ("BEACH OPENS SOON", "DANGER — CONSTRUCTION", etc.). Relocate the built regions to their new bounds with content intact. The Dog Days Dash mission must play start to finish afterward; re-verify chunk streaming stays smooth on mobile at the new layout. Tests, build, push, live URL check. No detailed new content this session — skeleton only.

**Checkpoint:** you can bike the whole map, every region announces itself, mission works.

## B1 — Great Waterfront Lake

> Build out the Great Waterfront Lake per WORLD_PLAN.md: sand beach tiles with a shoreline transition, walkable dock, boardwalk path along the shore, snack shack with a small interior (4C door system) and a shopkeeper NPC, paddle boats and beach umbrellas as props, two kid NPCs with beach dialogue, popsicle spots, and the ice-cream truck parked at the boardwalk (its jingle plays louder nearby). Water is impassable; add "swimming" to WORLD_PLAN.md as a future system. Animated water edge (gentle foam shimmer like the pond). Update minimap/banner if bounds shifted. Mark the region "built" in WORLD_PLAN.md.

## B2 — Treehouse village (the Meetup hub)

> Build the Treehouse village in Whispering Woods per WORLD_PLAN.md: a clearing with 2–3 treehouses connected by rope bridges (walkable, elevated rendering above ground actors), a ladder entrance, and the main treehouse interior (4C): club HQ with a mission board object. The mission board shows today's daily challenge (read from the existing daily seed) and my current best scores — data display only for now, no new modes. Two friend NPCs at the hub with hangout dialogue that references other regions. A hidden second path into the clearing rewards exploration. Mark "built" in WORLD_PLAN.md.

## B3 — Construction site

> Build the Construction site per WORLD_PLAN.md: half-built house frames (climbable scaffolding optional), dirt mounds and plywood ramps (props now; ramps get race behavior later), pipe stacks, a sleeping bulldozer, KEEP OUT signage, and a hard-hat worker NPC who shoos kids with rotating lines. Hopping the perimeter fence into the site should feel like a dare. One popsicle in a hard-to-reach spot. Mark "built".

## B4 — Athletic fields

> Build the Athletic fields east of the school per WORLD_PLAN.md: baseball diamond with chalk lines and backstop, soccer goals on an open pitch, bleachers (hoppable), a water fountain, and oscillating sprinklers that sweep arcs — getting sprayed slows you briefly (new minor hazard, also useful in chases). Two kid NPCs playing catch (ball arcs between them as a prop animation). Mark "built".

## B5 — Water tower overlook

> Build the Water tower overlook per WORLD_PLAN.md: a hill path, the tower with a climbable ladder (simple climb interaction — hold up at the base), and a catwalk at the top with a vista reward: when standing up top, pull the camera back/zoom out slightly to show more of the world at dusk, with a one-time "you can see your whole summer from here" flavor line. Secret graffiti from "the older kids" on the tank. Climbing is disabled while Biscuit is actively chasing (too risky). Mark "built".

## B6 — Storm drains

> Build the Storm drain network per WORLD_PLAN.md using the 4C interior system: 3 grate entrances (near the Park, Neighborhood center, and School road) connecting through short tunnel interior maps — dim, echoey footsteps, a flashlight-cone vignette effect, the occasional frog. Each tunnel is a meaningful shortcut that Biscuit cannot follow you into (he waits at the grate you entered — visible pacing — for 10 seconds, then gives up and patrols). Entering a drain mid-chase should feel like a clutch escape. One secret: a small stash room with graffiti and a unique popsicle flavor worth bonus points. Mark "built".

---

## E-BIKE GRAND PRIX — design decision + two sessions

**The view:** behind-the-rider pseudo-3D (OutRun / Road Rash style), not literal first person — you see your rider (cosmetics payoff later) and it reads better in pixel art. This is a second renderer, deliberately separate from the top-down engine: a classic segment-projected road (curves, hills) with scaled sprites for obstacles and rivals. The technique is canonical and well-documented for canvas. Races stay anchored in the world: ride to the start line top-down → countdown → view shifts → race → results → back in the overworld at the finish.

**Run these after B0 (skeleton). They don't depend on B1–B6, so sequence them whenever you want the wow moment — after B1 and B2 is my suggestion.**

### GP1 — Pseudo-3D race engine + solo time trial

> Read DESIGN_DOC.md §4.2 and WORLD_PLAN.md. Build a behind-the-rider pseudo-3D racing renderer as a separate game mode (OutRun-style segment-projected road: curves, hills, roadside objects as scaled sprites), keeping our dusk palette, 3px pixel-grid art, and lighting mood (sky gradient, long shadows, vignette). Implement: rider sprite with lean animation, steering (A/D or tilt buttons on mobile), pedal-assist speed with an e-bike battery boost meter (hold to boost, drains, slowly recharges), obstacles that scale toward you (trash cans, puddles that slow, sprinkler arcs, a dog that darts across, plywood ramps that jump), collision = wipeout animation + speed loss, and one course: "Neighborhood Circuit," themed with house/yard/streetlamp roadside sprites. Entry: ride to the start line at the shopping center in the overworld, press the interact key, countdown 3-2-1 with view transition, race a solo time trial, results screen with best lap, return to the overworld at the start line. New synth music for races: faster, driving version of our dusk loop. Update headless tests to cover the race loop. Mobile parity required.

**Checkpoint:** the view shift gives you goosebumps, the road feels fast, you can wipe out and still want one more lap.

### GP2 — Rivals, courses, and the full Grand Prix

> Extend the race mode into the full Grand Prix: 2–3 rival AI riders as scaled sprites with rubber-band pacing (close races without cheating feel), drafting bonus when tucked behind a rival, 3 laps with position tracking and a final podium screen. Add two more courses themed on WORLD_PLAN.md regions: "Woods Trail" (tree-lined, log obstacles, tighter curves, darker palette) and "Lakefront Loop" (boardwalk, beach backdrop, seagulls, puddle hazards). Course select at the start line. Grand Prix results award Popsicle Points to the shared total. Add race best-times to the treehouse mission board if B2 is built (skip gracefully if not). Tests, build, push, live URL, mobile check.

**Checkpoint:** beating a rival on the last lap of Lakefront Loop is the best moment in the game so far.
