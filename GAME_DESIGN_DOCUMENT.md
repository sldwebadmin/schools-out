# SCHOOL'S OUT — Master Game Design Document
### The single source of truth. Every other doc serves this one.

**Genre:** Top-down 2D coming-of-age life-sim adventure (Stardew Valley's daily rhythm × Zelda: A Link to the Past's overworld curiosity × Chrono Trigger's heart).
**Platform:** Web-first (HTML5/Vite, vanilla JS), PWA, then app stores. Rating E.
**Art:** LimeZu Modern Exteriors/Interiors/Characters. 32px grid, dusk-leaning HD-2D lighting, palette tokens ink `#1b1430` / cream `#ffe9c2` / gold `#ffc44d` / coral `#ff6b57` / teal `#2ec4b6`.
**Build philosophy:** Vertical slices. One slice fun and shipped before the next begins. Unbuilt areas are honestly walled off in-fiction.

---

## 1. The Pitch

You're 14, it's the first Monday of June in the town of Maplewood, and there are **twelve school days left**. The game's title is its first promise: you spend Act One counting down to the last bell — deciding each morning whether to be the kid your parents trust or the kid your friends remember — and when the final bell rings and the doors burst open, the whole map unlocks and summer begins.

Every day asks one question: **who do you want to become, and who's coming with you?**

---

## 2. The Pillars (global systems, not places)

1. **Time is the currency.** Every day starts at 6:00 AM in your bedroom and ends when you sleep (or when curfew catches you). You can't do everything. That's the game.
2. **Four meters, no good/bad axis.** Trust, Money, Fun, and per-friend Relationships. Every choice trades one for another. Skipping school with Dex is a Fun and Relationship jackpot — and a Trust time bomb.
3. **The map is the mechanic.** A dense, permeable suburb: every fence hoppable, every yard cuttable at your own risk, every shortcut learnable. Routing knowledge is skill.
4. **Friends unlock the world.** Each friend is a key shaped like a person. Different relationships open different places, activities, and secrets.
5. **Parents are people, not obstacles.** Trust is earned in small boring ways and spent on freedom. High trust literally changes what time the world goes dark on you.
6. **Discovery is the reward.** Secrets everywhere — under the roads, up the water tower, in the woods, at the bottom of the lake. The world repays curiosity the way ALttP does: with the feeling of *I found this myself*.

---

## 3. Story & Structure — Three Acts

### Act I: TWELVE DAYS LEFT (the opening slice)
The game opens at 6:00 AM, Monday, June 1st. Alarm buzzing. Mom calling from the kitchen. A calendar on your bedroom wall with a red X countdown: **12 school days until summer**.

School runs weekdays. Each morning is the game's signature decision, made with your feet, not a menu: walk out the door and you can go *anywhere*. Attend and your Grades hold, teachers notice you, parents relax. Skip and the day is gloriously yours — but Maplewood is small, teachers call home, neighbors talk, and Principal Grimes patrols in his golf cart during school hours like a truancy shark.

Act I ends on the **Last Day of School** — a scripted celebration day: final bell, backpack toss, water balloon ambush on the front lawn, the whole cast at Maple Park at dusk, fireflies, and the summer title card: **SCHOOL'S OUT.**

Your report card arrives three days later. It's Act I's judgment: grades feed Trust, and Trust sets your starting summer curfew.

### Act II: THE ENDLESS SUMMER (the heart of the game)
Roughly 10 weeks, June to August. No school bell — just long days, jobs, friendships deepening into arcs, the mischief economy, first dates, and the summer's connective storyline (§9, *The Hollis Job*). Seasonal events land every week or two so the summer has a shape, not just a length.

### Act III: THE FIRST BELL (post-launch expansion)
Labor Day ends the dream. School resumes — but you return changed: new reputation, new relationships, money in your pocket, and a year of consequences seeded by your summer. Attend-vs-excel becomes the long game (homework, clubs, sports tryouts, the fall dance). Act III is where the full school-year calendar ships.

---

## 4. The Four Meters (the core loop)

### TRUST (with parents) — the freedom meter
- **Raised by:** chores, being home for dinner, good grades, keeping promises, honesty when caught.
- **Lowered by:** getting caught skipping, missing curfew, mischief that gets reported, lying that unravels.
- **What it gates:** curfew time (the visible payoff — Trust 1 = home by 8 PM; Trust 5 = midnight), allowance size, permission for big-ticket events (sleepovers, the lake overnight, borrowing Dad's tools), and eventually the e-bike.
- **Curfew is real:** miss it and the screen cuts to the porch light — a scripted parent scene, Trust penalty, that day's earnings confiscated ("consider it rent"). Curfew is data, not a constant; grounding can temporarily crush it.

### MONEY — the possibility meter
- **Earned by:** chores (low pay, high Trust), neighborhood gigs (dog walking, lawns, babysitting), real jobs with scheduled shifts (Maple Mart stock kid, snack shack at the lake, paper route at dawn — the one job that fits *before* school).
- **Spent on:** arcade tokens, movie tickets, food, gifts (the relationship accelerant), cosmetics (bike, sneakers, room decor), date costs, and mischief supplies (water balloons, toilet paper, fireworks... allegedly).
- **Design rule:** money always has somewhere fun to go. A rich kid with nothing to buy is a design failure.

### FUN — the "why we're alive" meter
The most original of the four. Fun is a **weekly reservoir**, not a daily bar. Chores, school, and shifts slowly drain it; adventures, hangouts, mini-games, and firsts (first fence-hop of a new yard, first time up the water tower) fill it in gulps.
- **Low Fun:** your character visibly drags — walk speed dips, dialogue options turn mumbly, friends comment ("dude, you've mowed like nine lawns this week"), work minigames get harder.
- **High Fun:** sprint stamina bonus, exclusive confident dialogue options, and friends seek *you* out (hangout invitations arrive at your door).
- **The point:** Fun makes "responsible grinding" self-limiting. The optimal player must goof off. That's the coming-of-age thesis as a mechanic.

### RELATIONSHIPS — one meter per friend
Raised by shared time, chosen activities that fit their personality, gifts that show you know them, and showing up when it matters (each friend has scripted "be there or blow it" moments). Levels: Acquaintance → Friend → Best Friend → (for some) Crush → Dating.
- Each level with each friend unlocks content nobody else gives you (§7).
- Relationships decay *very* slowly if ignored — enough to feel true, never enough to feel like a chore list.

---

## 5. Time & Calendar

- **Day starts 6:00 AM**, always in your bedroom. Day-parts: Morning (6–12), Afternoon (12–5), Evening (5–9), Night (9–curfew). The light does the storytelling: golden mornings, white noons, the game's signature long-shadow dusk, streetlamp-and-firefly night.
- **Real calendar** on the bedroom wall and pause screen: weekdays/weekends, school days marked, event days circled in red marker, the countdown in Act I.
- **Sleep to advance.** Sleeping before curfew = safe save + small Trust drip. Sneaking out after bedtime is possible — Night is when certain secrets are only available — at obvious risk.
- **Weekends** are school-free even in Act I: the tutorial for what summer will feel like.

---

## 6. The World — Maplewood

One town, built as connected sections (per MAP_ARCHITECTURE.md). Physical borders (tree lines, water, terrain), never invisible walls. Unbuilt sections are in-fiction "under construction."

| Region | Identity | Signature things |
|---|---|---|
| **Maple Court** (home) | Four-quadrant suburb: townhouses (tight, frantic), middle-income (home turf), larger homes, wealthy (pools, alarms, dares) | Yard-risk system, fence-hopping, Biscuit, chores, friends' houses |
| **Maplewood Middle School** | Act I's stage; brick, blacktop, flagpole, portables | Classes as micro-minigames, hall pass sneaking, Principal Grimes' golf cart, athletic fields |
| **Maple Mart District** | Strip mall + the mall proper | First real job, arcade (Token Alley), movie theater (the date venue), food court, cosmetics shops |
| **Maple Park** | The green heart between everything | Pond, event lawn, pickup games, the ice-cream truck's favorite spot |
| **Whispering Woods** | The wild west border | Treehouse Club HQ, creek, forts, the obstacle course, secrets gated by the adventurous friend |
| **Great Waterfront Lake** | The summer centerpiece, southern border | Beach, dock, snack shack job, swimming, paddle boats, *the Hollis rowboat* (§9) |
| **Construction Site** | The town growing; adventure playground | Dirt ramps, dares, KEEP OUT thrills, diegetic story of the expanding map |
| **Water Tower Overlook** | The dusk vista | The climb, the view of your whole summer, older kids' graffiti |
| **Storm Drains** | The secret layer under everything | Goonies shortcuts, chase escapes, the stash room |

Roads, sidewalks, and bike paths connect everything; the creek stitches Woods to Lake. Geography is canon — new content extends it, never rearranges it.

---

## 7. The Cast

### Family (in your house, every day)
- **Mom — Coach Dana.** PE teacher *at your school* (delicious complication: skip school and you're skipping *her* workplace). Warm, sharp-eyed, keeper of the Trust meter's heart.
- **Dad — Ray.** Runs a small repair shop from the garage. Quietly hilarious. Source of tool-borrowing privileges, the paper-route hookup, and the game's best deadpan lines.
- **Piper (8), little sister.** Chaos gremlin, secret ally. Will cover for you exactly three times per act — and never lets you forget the debt. Babysitting her is a gig; winning her loyalty is a questline.

### The Friends (each a key shaped like a person)
| Friend | Archetype | Lives in | Their world | Relationship unlocks |
|---|---|---|---|---|
| **Dex Torres** | Mischievous schemer | Townhouses | The prank economy, dares, the "clients" who pay for chaos | Mischief recipes; the storm-drain map, sold one tunnel at a time |
| **Juno Marsh** | Adventurous wild-heart | Edge of the Woods (ranger's kid) | The forest, the creek, everything off-trail | Woods paths, fort-building, the obstacle course, night expeditions |
| **Casey Bloom** | Athletic competitor | Middle-income (your street) | Pickup games, races, the fields | Sports minigames, e-bike race rivalry-then-alliance, sprint training (permanent stamina up) |
| **Wren Okafor** | Creative dreamer | Wealthy quadrant (feels like an alien there) | The arcade, movies, zines, the water tower art | Token Alley high-score board, the graffiti mural arc, movie-date confidence |
| **Sam Petty** | Shy kid with a secret | Above the Maple Mart laundromat | Works at the arcade; knows every adult's routine in town | The town's *information layer* — schedules, gossip, where Principal Grimes parks |

Any friend can become a best friend; **Casey and Wren are the two romance arcs** (opt-in, sweet, E-rated: shared playlists, movie dates, holding hands on the Ferris wheel when the Fun Park ships).

### The Adults (the weather system of the town)
- **Principal Grimes.** Act I antagonist. Golf cart, aviators, unsettlingly good at predicting shortcut routes. Secret: former teenage legend whose graffiti is still on the water tower — discoverable, and it changes everything about how you can talk to him.
- **Old Man Hollis.** Runs the bait shop by the lake. Grumpy, mythologized by every kid in town. The center of the summer storyline (§9).
- **Mrs. Fitch.** The nosy neighbor. Her yard is the most dangerous tile in the game. Her cookies, if you ever earn them, are a +3 Fun legend.
- **Biscuit.** The neighbor's dog. The chase is now a *per-yard risk* and a chooseable activity, not the whole game. Still the fastest thing in Maplewood. Can be befriended over the whole summer (bacon budget required) — a fully befriended Biscuit switches sides and chases *whoever's chasing you*.

---

## 8. Activities (the verbs)

**School (Act I, weekdays):** each class is a 30-second micro-minigame (pop quiz = timed trivia, PE = mini obstacle dash, art = pixel-doodle). Do well → Grades tick up. Grades feed the report card, the report card feeds Trust. Skipping is always one door away.

**Chores & gigs:** dishes, lawn (a tiny mow-pattern puzzle), walking Biscuit (walking a barely-controlled missile), babysitting Piper (half chore, half negotiation), paper route at dawn (throwing-accuracy game that finishes before school starts).

**Jobs (scheduled shifts, real money):** Maple Mart stock kid (Tetris-y shelf game), lake snack shack (order-rush game), arcade assistant via Sam (pays in tokens + gossip).

**Mischief (the risk economy, run by Dex):** water balloon ambushes, toilet-papering, doorbell dash, the legendary Fountain Bubble Incident. Every prank has a target, a getaway plan, and a witness risk. Caught = Trust hit + possible grounding. Uncaught = massive Fun + Dex relationship + neighborhood reputation ("the kids at the park heard what you did").

**Getting around:** on foot (fence-hops, yard cuts), bike (upgradeable), and eventually the e-bike (Trust-gated, race-unlocking).

**Hangouts & dates:** movies (actual goofy fake movie posters, choose what to see — choice matters to who you bring), arcade high-score chases, mall food court, beach days, night walks (curfew roulette).

**Mini-games as places, not menus:** the dog chase, the e-bike Grand Prix (OutRun-style pseudo-3D race view), the woods obstacle course, fishing off the dock, Token Alley cabinets (2–3 playable micro-arcade games).

---

## 9. The Summer Storyline — *The Hollis Job*

The connective quest of Act II, discovered, never assigned:

Every kid in Maplewood knows the legend: forty years ago, Old Man Hollis and his brother sank a rowboat in the lake with *something* in it, and the brothers never spoke again. Nobody knows what's down there. Piper claims it's pirate gold. Dex is selling "verified treasure maps" (they are not verified).

The truth is discovered in pieces across the whole map and the whole cast: a photo in the school's trophy case (attend school to notice it), Grimes' graffiti on the water tower, a waterlogged letter in the storm-drain stash room, Sam's knowledge of when Hollis visits the cemetery road, Juno's knowledge of where the creek current pools. The finale — a night dive off the dock, all five friends covering for you, flashlights on the water — reveals not gold but the brothers' time capsule, and reuniting Hollis with it is the summer's emotional payoff: the town's grumpiest man, on his dock at dusk, telling you what *his* fourteenth summer was like.

No combat, no villain. The antagonist is the secret; the weapon is friendship coverage; the reward is the town becoming deeper. Chrono Trigger heart, summer-sized stakes.

---

## 10. Events Calendar (the summer's skeleton)

| When | Event |
|---|---|
| Act I, final Friday | **Last Day of School** (scripted celebration; Act II begins) |
| 3 days later | Report Card Day (Trust reckoning) |
| July 4th | Fireworks at the lake — whole-cast event, first big date opportunity |
| Mid-July | Maplewood Fair at the park (game booths = token minigames, Biscuit enters the dog show) |
| Late July | The Great Heat Wave (3 days: sprinklers become gameplay, ice-cream truck frenzy, lake packed) |
| Early August | Water Tower Mural night (Wren's arc climax) |
| Mid-August | The Hollis Job finale window (night dive — needs high Trust *or* a very good lie) |
| Labor Day weekend | End-of-summer lake bonfire (relationship epilogues; Act III teaser) |

---

## 11. Build Roadmap (vertical slices, in order)

Each slice ships playable, tested, live at the public URL, and *fun on its own* before the next begins.

1. **SLICE 1 — Maple Court + the Four Meters.** The four-quadrant neighborhood (per NEIGHBORHOOD_DESIGN.md), day/time/calendar core, all four meters live, home interior + chores, 3 friends present (Dex, Casey, Juno), yard-risk system, dog chase as activity, curfew loop. *The v1 test: is one ordinary Tuesday fun?*
2. **SLICE 2 — School & Act I.** The school section, class micro-minigames, attend/skip, Grades, Grimes patrols, the 12-day countdown, Last Day of School event. This makes the game's *story* playable and gives the title meaning.
3. **SLICE 3 — Maple Mart District.** Shopping, arcade (2 cabinets), movie theater, first job, gifts, Wren + Sam join the cast. Money gets its purpose.
4. **SLICE 4 — Whispering Woods.** Juno's domain: exploration, forts, obstacle course, treehouse Club HQ as the friend hub, first Hollis clues.
5. **SLICE 5 — The Lake.** Swimming, fishing, snack shack job, beach events, July 4th, dates. The Hollis Job becomes completable.
6. **SLICE 6 — E-Bike Grand Prix.** The pseudo-3D race mode (start line at the Mart), Casey's arc payoff.
7. **SLICE 7 — Depth passes.** Storm drains, water tower, construction site, mischief economy full build, romance arcs, remaining events, Biscuit befriending.
8. **ACT III expansion — The First Bell.** Full school-year calendar, fall content. Ships after the summer is complete and loved.

---

## 12. Guardrails

- **Depth before breadth.** A finished small game beats an unfinished big one.
- **Global systems, section-agnostic.** The 20th NPC and the 8th area are data, never re-engineering.
- **The fun test per slice:** would a kid play this section for 30 minutes and want more?
- **Honest walls.** Unbuilt = visibly under construction, in-fiction.
- **Rating E, always.** Mischief is playful, peril is summer-sized, romance is hand-holding.
- **Art direction is fixed** (palette tokens, pixel grid, y-sort, dusk lighting stack).
- **This document is stable.** New ideas get filed into a slice here — not built on impulse mid-slice.
