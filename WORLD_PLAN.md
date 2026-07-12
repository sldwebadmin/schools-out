# Maplewood World Plan

The town of **Maplewood** — see GAME_DESIGN_DOCUMENT.md §6 for each region's identity and role. This file tracks the *technical* state of the world: bounds, build status, connections.

Canvas: 8192×8192 px, 32px tiles (256×256) — migrating to per-section maps per MAP_ARCHITECTURE.md. Bounds below are targets — snap to the tile grid, adjust ±2 tiles for clean roads. Region borders are always physical (tree lines, water, terrain), never invisible walls. Every region gets a name banner on entry and a minimap block. Unbuilt regions exist as meadow + roads + a teaser sign, in-fiction.

| Region | Approx bounds (x, y, w, h) | GDD role | Status |
|---|---|---|---|
| Maple Court (neighborhood) | 2560, 3584, 2560, 2560 | Home hub. Four-quadrant redesign per NEIGHBORHOOD_DESIGN.md: player house in middle-income (bottom-left quadrant), Biscuit's house en route north. | built — quadrant redesign in progress |
| Maplewood Middle School | 4096, 512, 2240, 1600 | Act I stage. Building, playground, blacktop; classes as micro-minigames; Grimes patrol routes. | built — needs Act I content |
| Maple Mart District | 5632, 2560, 2240, 1920 | Shopping, arcade (Token Alley), movie theater, first job, Grand Prix start line. | built — arcade/theater not started |
| Whispering Woods | 256, 2048, 2048, 3584 | Juno's domain. Creek with crossings, forts, obstacle-course site. | built |
| Maple Park | 2560, 2304, 2048, 1152 | Events lawn, pond, fair site, ice-cream truck spot. | built |
| Great Waterfront Lake | 2560, 6400, 5376, 1536 | Summer centerpiece. Beach, dock, boardwalk, snack shack, Hollis' bait shop (planned), the sunken rowboat (planned). Southern border. | built — Hollis content not started |
| Treehouse Village (in Woods) | x≈900..1400, y≈3060..3500 | Club HQ + mission board; the friend hub. | built |
| Construction Site | 512, 512, 1536, 1280 | Dares, dirt ramps, diegetic map-expansion story. | built |
| Athletic Fields | ~6336, 1024, 1024, 1088 | Casey's domain: pickup games, sprinklers. | built |
| Water Tower Overlook | 6656, 512, 1024, 1024 | The climb, the vista, Grimes' old graffiti, Wren's mural arc. | built — story hooks not started |
| Storm Drains | under main roads (interior maps) | Dex's secret layer: shortcuts, chase escapes, the stash room (Hollis letter). | reserved |
| Meadow Reserve | 256, 5888, 2048, 2048 | Future regions (Fun Park candidate). | reserved |

**Connective tissue:** creek flows Woods → Lake; bike paths link Construction → Woods → Park → Lake; main road net links Neighborhood ↔ School ↔ Mart ↔ Lake boardwalk. Storm drain grates: near Park, Neighborhood center, School road.

**Future systems parked here:** swimming (wade zone, slow penalty, Biscuit won't pass the dock); night dive interaction (Hollis finale); Fun Park region (go-karts, Ferris wheel — Act III era).

**Where the mini-games live:** dog chase (per-yard, Maple Court); E-Bike Grand Prix (starts Maple Mart; separate pseudo-3D view); obstacle course (Woods creek); fishing (Lake dock); Token Alley cabinets (Mart arcade); class micro-games (School).
