# Map Architecture — School's Out
## Per-Section World with Interior-Style Transitions

This document describes the target architecture for replacing the single 8192×8192
world with discrete section maps connected by transition triggers. **No code changes
are made yet.** Read this, confirm the structure, then we migrate.

---

## 1  Design Goals

| Goal | How Achieved |
|------|--------------|
| Sections expand independently | Each map has its own local coordinate space, walls, NPCs, and zone function |
| No new mechanism invented | Section transitions reuse the existing `transition.js` + `enterInterior` pattern exactly |
| Old interiors (house, mart, etc.) unchanged | Interior maps stay as-is; they're just small sections |
| Chunk renderer reused | Each section gets its own chunk cache, invalidated on transition |
| "Under construction" gating preserved | Section status flag controls whether the transition trigger fires or shows a locked message |
| Minimap works per-section | Each section bakes its own 150-px minimap; a global overview map shows all sections |

---

## 2  Section Inventory

Every named region becomes one section. Connections listed as *direction → target section*.

| Key | Display name | Local size (px) | Connections |
|-----|-------------|-----------------|-------------|
| `neighborhood` | Maple Court | 2560 × 2560 | N → `park`, E → `shopping` (main road N), S → `lake`, W → `woods` |
| `park` | Maple Park | 2048 × 1152 | N → `school`, S → `neighborhood`, E → `school`, W → `woods` |
| `school` | School District | 3584 × 2000 | S → `park` / `neighborhood` (main road S), W → `construction` |
| `woods` | Whispering Woods | 2048 × 3584 | E → `neighborhood`, E → `park`, N → `construction` |
| `construction` | Construction Site | 1536 × 1280 | S → `woods`, E → `school` |
| `shopping` | Maple Mart District | 2240 × 1920 | W → `neighborhood` (main road S) |
| `lake` | Great Waterfront Lake | 5376 × 1536 | N → `neighborhood`, N → `shopping` |

> **"School District"** absorbs the current Athletic Fields and Water Tower Overlook
> sub-regions — they share road access and thematic identity. Within the School section
> the sub-areas are zones (BLACKTOP, LAWN, etc.) not separate maps.

> **Local size** is approximate — final pixel dimensions are set when each section
> is authored. They do not need to match current world-space extents.

---

## 3  Transition System

### 3.1  The Existing Mechanism (Interior System)

The interior system already does exactly what section transitions need:

```
player walks onto door trigger rect
  → startFade( () => enterInterior(doorObject) )
  → 30-frame fade-out
  → enterInterior() fires at black:
      insideMap = door.target
      player.x/y = door.spawnX/Y    ← local coords in target map
      rebuild collision grid from INTERIORS[target].walls
      setBounds(target.w, target.h)
      doorCooldown = 60
  → 30-frame fade-in
```

Section transitions are identical. The only additions:
- The target is a section key instead of an interior key
- After the callback fires, the chunk cache is **invalidated** (new section, new tiles)
- The NPCs, pickups, and walls loaded are the section's arrays, not interiorMaps.js

### 3.2  Two Trigger Shapes

**Edge trigger** — a thin AABB strip at a map boundary (same as an interior exit rect).
Used when two sections share a walkable border (road, path, or open terrain).

```
Example: south edge of neighborhood → lake
{
  x: 0, y: 2528, w: 2560, h: 32,   // 32-px strip at bottom of neighborhood
  target: 'lake',
  spawnX: 480, spawnY: 16,          // enter lake at matching north edge position
}
```

Because the strip is at the section edge, the player "walks off the edge" exactly
like walking between Stardew Valley locations.

**Portal trigger** — a specific door-width AABB (same as current doors[]).
Used for non-adjacent connections: a forest path leading to construction site,
a stairway into a sub-zone, a locked gate.

```
{
  x: 420, y: 0, w: 64, h: 32,    // archway on north edge of woods
  target: 'construction',
  spawnX: 200, spawnY: 1248,      // south edge of construction site
  status: 'open'                  // or 'locked' → shows message, no fade
}
```

Both shapes use the same door object format. The section transition handler checks
`status`; if `'locked'` it shows the text message and sets `doorCooldown = 120`,
exactly like the current locked school door.

### 3.3  Entry Point Pairing

Every transition has a **matched pair**: entering section A from section B, and
entering section B from section A. The pair is defined independently in each
section's `transitions[]` array. No global routing table needed.

```
neighborhood.transitions includes:
  { y: 2528 … target:'lake', spawnX:480, spawnY:16 }   // south edge → lake

lake.transitions includes:
  { y: 0, x:272 … target:'neighborhood', spawnX:480, spawnY:2512 }  // north edge → neighborhood
```

`spawnX/Y` is always a safe tile inside the target section, far enough from the
trigger rect that `doorCooldown` prevents immediate re-trigger (60-frame default).

---

## 4  Section Map Schema

Each section is a plain JS object. The shape is a superset of the existing
`INTERIORS[key]` format, so the runtime machinery requires minimal changes.

```js
{
  // ── Identity ────────────────────────────────────────────────────────
  key:         'neighborhood',          // unique string ID
  name:        'Maple Court',           // display name for region banner
  w:           2560,                    // local width  in px
  h:           2560,                    // local height in px

  // ── Tile / ground layer ─────────────────────────────────────────────
  zoneAt(lx, ly): ZONE,                 // local-coord zone function (see §5)
  bgColor:     '#4c7a4f',               // canvas background before tiles bake

  // ── Static geometry ─────────────────────────────────────────────────
  walls:       Wall[],                  // same AABB format as current walls[]
  canopies:    Canopy[],                // {x, y, r} — tree shadow circles
  lamps:       Lamp[],                  // {x, y}    — lamp post positions

  // ── Connections ─────────────────────────────────────────────────────
  transitions: Transition[],            // edge + portal triggers (see §3)
  // (replaces: doors[] for inter-section travel;
  //  interior doors like house/mart stay in walls + doors[])
  doors:       Door[],                  // interior doors (house, mart, etc.)
                                        // same format as current doors[]

  // ── Entities ────────────────────────────────────────────────────────
  npcs:        NPCDef[],                // same format as current npcs.js list
  pickups:     PickupDef[],             // {t:'pop'|'bike', x, y}

  // ── Minimap ─────────────────────────────────────────────────────────
  minimapBake(): Canvas,               // returns a 150-px wide canvas for
                                        // this section's local minimap
                                        // (same technique as current bakeMini)

  // ── Gating ──────────────────────────────────────────────────────────
  status:      'open' | 'teaser' | 'locked',
  lockedText:  string,                  // shown at locked transition point
}
```

### 4.1  Wall Format — unchanged

```js
{ x, y, w, h, type, hop, ghost, noshadow, player, hue, trim, txt, txt2 }
```

All coordinates are local to the section. `props.js`, `buildsprites.js`, and the
collision system never need to know which section is active — they just read `walls`.

### 4.2  NPC Format — unchanged

```js
{ kind, variant, wps: [[lx,ly], …], spd, pp, shirt, hair, lines }
```

Waypoints are local coordinates. On section entry, NPCs are spawned at `wps[0]`
exactly like interior NPCs today.

### 4.3  Zone Function — local coords

Each section exports its own `zoneAt(lx, ly) → ZONE` that mirrors the **relevant
slice** of the current monolithic `tiledata.js#zoneAt`. The section function only
needs to know its own terrain; it has no awareness of other sections.

```js
// Example: neighborhood zoneAt
function zoneAt(lx, ly) {
  if (lx >= 1888 && lx < 1920 && ly >= 0 && ly < 2560) return ZONE.SIDEWALK; // west side of main road (in local coords)
  if (lx >= 1888 && lx < 2028 && ly >= 0 && ly < 2560) return ZONE.ROAD;
  if (lx >= 2140 && lx < 2560 && ly >= 896 && ly < 1036) return ZONE.ROAD;   // HY1 east spur
  if (lx >= 2140 && lx < 2168 && ly >= 896 && ly < 1036) return ZONE.SIDEWALK;
  // … basketball court, garden beds, etc.
  return ZONE.LAWN;                                                             // neighbourhood default
}
```

The section-local zone function feeds `tilerender.js#drawTiledGround` unchanged,
because `drawTiledGround(g, wx0, wy0)` already receives **chunk-local** origins —
no modification needed if section coordinates start at (0,0).

---

## 5  Chunk System Per Section

### Current behaviour

`chunks.js` uses a `Map<"cx,cy" → canvas>` cache for the 8×8 grid of the single
8192×8192 world. Keys are global chunk indices.

### Per-section change

**The chunk cache becomes section-scoped.** When the player enters a new section,
the chunk cache is cleared (or a fresh Map is used per section). Each section's
chunks are keyed `"cx,cy"` within that section's coordinate space.

```js
// current:
const cache = new Map()  // global, always 8x8 grid

// per-section:
const caches = new Map() // key = sectionKey, value = Map<"cx,cy"→canvas>
function activeCache() { return caches.get(currentSection) }
```

Caches are not discarded on exit — if the player returns to a section, the cached
chunks are still valid (terrain doesn't change). The existing LRU eviction within
each section cache stays at MAX_CACHED = 12.

`bakeGroundInto(g, wx0, wy0)` is called with **section-local** chunk origins.
Because the chunk system already translates by `(-wx0, -wy0)` before calling
`bakeGroundInto`, and the section's `zoneAt` works in local coords, no change
is needed inside `bake.js` or `tilerender.js`.

---

## 6  Minimap

### 6.1  Local Minimap (bottom-right HUD, always visible)

Each section's `minimapBake()` returns a 150-px canvas showing only that section —
zones, roads, landmarks. Baked once on first entry, cached alongside chunk caches.

The existing `bakeMini()` logic (MSC scale factor, `B()` rect helper) is extracted
into a shared helper and called per section.

The player dot is drawn at `player.x * MSC, player.y * MSC` in local coords —
same formula, no change.

### 6.2  Global World Map (Tab key, full-screen overlay)

A static 400-px canvas is baked at startup showing all sections as labelled
coloured rectangles, with status icons:

| Section status | Appearance on global map |
|---------------|--------------------------|
| `open` | Full colour, section name label |
| `teaser` | Muted colour + "Coming Soon" |
| `locked` | Dark grey, padlock icon |

The global map is cosmetic — no game logic depends on it. It replaces the current
minimap's attempt to show the full 8192×8192 world in 150 px.

Transition corridors (roads connecting sections) are shown as thin coloured lines
between section rectangles.

---

## 7  Construction Gating

Every section has a `status` field. The transition trigger object also carries an
optional `status` override (allowing a locked section to still be enterable from
one direction but not another).

```
status: 'open'    → transition fires normally (fade → enter)
status: 'teaser'  → transition fires; section loads but most content is fenced off
                    (same as today's "BEACH OPENS SOON" sign approach, but per-section)
status: 'locked'  → transition shows lockedText, sets doorCooldown=120, no fade
```

Adding a new section:
1. Create the section object with `status: 'locked'`.
2. Add it to the transitions list of the neighbouring section.
3. Flip to `'teaser'` when ready for a preview; `'open'` when fully built.

No other code changes needed — the transition handler already has the if/locked
branch from the current door system.

---

## 8  Runtime State Changes

### 8.1  What Replaces `insideMap` / `WORLD`

| Current | Per-section replacement |
|---------|------------------------|
| `insideMap = null` (overworld) or string (interior) | `currentSection = 'neighborhood'` (always set, never null) |
| `INTERIORS[insideMap]` | `MAPS[currentSection]` — the active map object |
| `WORLD.w / WORLD.h` in `setBounds` | `currentMap.w / currentMap.h` |
| `walls` (global module export from map.js) | `currentMap.walls` |
| `npcs` (global array from npcs.js) | `currentMap.npcs` (spawned on entry) |
| `pickups` (global array from pickups.js) | `currentMap.pickups` (spawned on entry) |
| `SPAWN` constant | `MAPS['neighborhood'].defaultSpawn` |
| `tiledata.js#zoneAt` (global 8192² fn) | `currentMap.zoneAt` |
| `minimap.js#bakeMini` (one big canvas) | `currentMap.minimapBake()` |

`MAPS` is a plain object `{ neighborhood: {…}, park: {…}, … }` — the same
pattern as `INTERIORS` today.

### 8.2  Interior Maps — Unchanged

The four existing interiors (house, mart, snackshack, treehouse_hq) stay in
`interiorMaps.js` exactly as they are. They remain keyed in `INTERIORS`, not
`MAPS`. The distinction: interiors are entered from a `doors[]` trigger
(interior door), sections are entered from a `transitions[]` trigger (section
border or portal). The runtime handler branches on which array the trigger came from.

### 8.3  Transition Callback Pattern

```js
// entering a section (from a transitions[] trigger):
startFade(() => {
  currentSection = trigger.target
  const map = MAPS[currentSection]
  player.x = trigger.spawnX
  player.y = trigger.spawnY
  buildGrid(map.walls)
  setBounds(map.w, map.h)
  spawnMapEntities(map)     // NPCs + pickups from map data
  doorCooldown = 60
})

// entering an interior (from a doors[] trigger, unchanged):
startFade(() => enterInterior(door))
```

The two handlers are separate functions; the trigger type determines which fires.
No existing interior code changes.

---

## 9  File Layout After Migration

```
src/world/
  maps/
    neighborhood.js   ← walls, zoneAt, transitions, NPCs, pickups, minimapBake
    school.js
    park.js
    woods.js
    construction.js
    shopping.js
    lake.js
    index.js          ← export const MAPS = { neighborhood, school, … }
  interiorMaps.js     ← unchanged (house, mart, snackshack, treehouse_hq)
  tilerender.js       ← unchanged (zoneAt is now passed from current map)
  bake.js             ← unchanged (section-local coords = same as chunk-local)
  chunks.js           ← small change: cache is Map<sectionKey → chunkCache>
  tiledata.js         ← ZONE constants stay; global zoneAt removed (per-section now)
  minimap.js          ← refactored: local minimap per section + global overview
  transition.js       ← unchanged
  map.js              ← re-scoped to build/export per-section; doors[] per section
```

`constants.js`: `WORLD` and `SPAWN` are removed (section-local); `TILE`, `CHUNK_W`,
`USE_SHEETS`, road constants (`RX`, `HY1`, `HY2`) become section-local where
needed (or simply inlined as numbers in each section's `zoneAt`).

---

## 10  Migration Phases (High Level — Not Doing Yet)

1. **Scaffold `MAPS` object alongside `INTERIORS`** — add `enterSection` handler;
   start game in `neighborhood` section instead of `WORLD`.

2. **Port Neighborhood first** — extract its walls, NPCs, pickups, and `zoneAt`
   slice into `src/world/maps/neighborhood.js`. Confirm game is playable.

3. **Port each remaining section one at a time** — `park`, `school`, `woods`,
   `construction`, `shopping`, `lake`. Each adds a section file and wires its
   two transition triggers.

4. **Remove the global `WORLD` / monolithic `zoneAt`** — once all sections are
   wired, delete the legacy single-world constants and tiledata.js global fn.

5. **Add global overview map** — cosmetic; can ship after sections are playable.

---

## Open Questions for Harry

1. **Should the main N-S road be a section of its own** (a "corridor" map), or
   should each section own its piece of the road? Owning-the-road is simpler
   (no extra section), but it means road geometry is duplicated in each section's
   `zoneAt`. A corridor section means one precise place to edit the road.

2. **Should the Athletic Fields and Water Tower share the School section**, or be
   their own maps? Combined = fewer transitions but a bigger section; separate =
   cleaner but more transitions to author.

3. **Dog behaviour across section transitions** — currently the dog pauses on
   interior entry and resumes on exit. For section transitions the dog probably
   just teleports to the same local coords as the player (or to a fixed spawn
   point in the new section). Which do you prefer?

4. **Pickup persistence between visits** — if you collect a popsicle in Maple Park,
   leave, and come back, should it still be gone? Currently overworld pickups
   respawn each game session; only interior pickups use localStorage. Sections
   could do either.
