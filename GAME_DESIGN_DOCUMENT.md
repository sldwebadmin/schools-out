# School's Out — Game Design Document (Tiered)

**Genre:** Top-down 2D coming-of-age life-sim RPG (Stardew Valley × a nostalgic teenage-summer story).
**Platform:** Web-first (HTML5/Vite), PWA, then Google Play. Rating E.
**Art:** LimeZu Modern Exteriors / Interiors / Characters family. Dusk palette, 32px grid, HD-2D lighting.
**Build philosophy:** Vertical slices. One section built to real depth and shipped before the next begins. Global systems, section-agnostic. The rest of the map honestly walled off as "under construction" during live play.

This document is tiered: **THE VISION** (the whole game, for reference and stability) → **V1: THE NEIGHBORHOOD SLICE** (what we build and ship first) → **EXPANSION ORDER** (everything after, sequenced).

---

## PART 1 — THE VISION (the full game, held stable)

A teenager's summer (then school year) in a small town. The player shapes each day — exploring, befriending, earning, helping family, getting into harmless mischief, growing into a person. No good/bad axis; every choice is a tradeoff. Responsibility buys freedom, trust, money, respect; adventure buys experiences, memories, unique friendships, secrets. The world rewards curiosity, kindness, courage, responsibility, creativity.

**The pillars** (each is a global system, not a place):
- **Time** — days, weeks, seasons, a school calendar; each day split morning/afternoon/evening/night with limited time, forcing choices.
- **Relationships** — friends, best friends, romance; built by shared time, activities, and choices that fit a character's personality. Different friends unlock different content.
- **Trust & freedom** — parents as real characters; trust sets curfew and independence; chores and reliability raise it, sneaking out and getting caught lower it.
- **Personality growth** — courage, responsibility, creativity, confidence, reputation — developed through actions, not grinding stats.
- **Money & jobs** — chores (low pay, high trust) → neighborhood gigs → real jobs; spent on cosmetics, activities, dates, collectibles.
- **Choices & consequences** — the connective tissue; the game constantly asks "how do you want to spend your time, and who do you want to become?"

**The places** (spokes off the neighborhood hub): Player Home (emotional center), Neighborhood (first adventure area + hub), Market/Shopping, Whispering Woods, School + fields, Lake waterfront, Fun Park (go-karts, arcade, Ferris wheel), and more as it grows.

**The activities:** bike/e-bike riding & races, dog chase, woods exploration & forts, fishing, swimming, sports, movies, arcade, shopping, babysitting/yard work/dog walking, pranks & mischief, handling conflict by wit/avoidance/courage.

---

## PART 2 — V1: THE NEIGHBORHOOD SLICE (build and ship this first)

**Goal of v1:** the neighborhood section, fun enough on its own that a kid plays 30 minutes and wants more. It must prove the *whole game's* feel, because every later section reuses its systems. Everything outside the neighborhood is walled off in-world as "under construction."

**The v1 test:** day cycle + a few paid chores + 2–3 real friend relationships + the dog chase + a bike race + trust affecting curfew = is this fun by itself? Fix fun here before building section two.

### Systems to build (global from day one, section-agnostic)
1. **Day & time core.** A clock, the four day-parts, sleep-to-advance, a visible calendar. Everything else hangs on this — build it first.
2. **Money.** A balance, earning hooks, spending hooks (start with bedroom + bike cosmetics you already planned).
3. **Trust.** A meter raised by chores/reliability, lowered by getting caught; gates curfew (how late you can be out) and a couple of privileges.

   > **Design decision (curfew consequence) — implement when Trust is built:**
   > Curfew is midnight (12:00 AM). If the player is not in bed by then, the game detects the violation at the midnight clock tick: screen fades to black, a short message from the parents appears (e.g. "You were out past midnight. We need to be able to trust you."), and clearing it immediately starts the next day. Consequence: trust penalty + all money earned that day is forfeited. This is a scripted moment, not a soft warning — it enforces the curfew loop as a real mechanic. The curfew time itself should be adjustable later as trust rises (e.g. higher trust → later curfew, grounding lowers it), so implement the midnight threshold as a data value, not a hardcoded constant.
4. **Relationships.** Friendship values on NPCs, raised by time/activities/fitting choices; one piece of content gated behind a friendship level to prove the loop (e.g. the adventurous friend opens a woods path — even though woods is walled off, the *mechanic* is proven).
5. **Activity framework.** A reusable way to define "an interactable that costs time and gives a reward" (chore, mini-game, hangout) so new activities are data, not new code.

### Content to build (neighborhood only)
- **Player home interior** (uses the 4C door system + new Interiors art): bedroom (customizable later), kitchen, family members as NPCs, 3–4 chores (dishes, mow lawn, walk dog, tidy room) that pay money + trust.
- **3–4 friend NPCs** with names, portraits, personalities, friendship values, and distinct dialogue. At least one per archetype you defined (adventurous, athletic, creative, mischievous) even if their deep content comes later.
- **Existing activities folded in as the neighborhood's "things to do":** the dog chase (now an activity you choose, not the whole game), a bike race (the Grand Prix start, even if the full course tour comes later), exploration with collectibles/secrets.
- **Curfew loop:** be home by curfew (set by trust) or consequences; choice to sleep (safe) or sneak out (risk/reward) at night.
- **Neighborhood decorated to the LimeZu look** (the decorating campaign — this section gets the full polish; walled-off sections can stay rough).

### Walling off the rest
Roads out of the neighborhood end in friendly barriers — construction signs, "COMING SOON" fencing, a worker NPC ("can't go past here yet, kid — they're still building it"). Honest, in-fiction, and reusable: each barrier is removed when its section ships.

### v1 definition of done
Playable neighborhood with all five systems working, home + chores, 3–4 real relationships, the chase and a race as activities, curfew/trust loop, full art, walled borders, on a public URL, installable, tested. Fun on its own.

---

## PART 3 — EXPANSION ORDER (after v1 ships, one slice at a time)

Each expansion is a new section that **plugs into the existing global systems** (time, money, trust, relationships) — that's why they're born global in v1. Add map only where a section needs it. Announce each when ready (not on a fixed calendar).

1. **The Market / Shopping district.** Spend money (cosmetics, food, gifts for friends), the first real *job* (grocery store shift = scheduled time for money), more NPCs. Proves the jobs pillar and gives money a purpose.
2. **Whispering Woods.** Exploration depth, fort-building, fishing, the obstacle course, secrets gated behind the adventurous friendship. Proves exploration + relationship-gated content.
3. **School + fields + the calendar flip.** The biggest system addition: summer→school-year, attend-vs-skip choices with real tradeoffs, school as a place with classes, teachers as positive-influence NPCs, sports at the fields. Proves the calendar pillar.
4. **Lake waterfront.** Swimming, the beach, seasonal events, dates — relationship payoff content. Proves romance + events.
5. **Fun Park.** The clear *new-geography* section: go-karts, arcade, prize games, Ferris wheel — hangout/date/competition hub. Pure activity density.
6. **Deepening passes** (woven through, not standalone): personality-trait growth surfacing in dialogue/options; mischief system; conflict-handling (wit/avoid/courage); romance arcs; more jobs; reputation.

### Sequencing logic
Money needs somewhere to go (Market) before jobs feel meaningful. Relationship-gated content (Woods) needs relationships proven (v1). The calendar flip (School) is the heaviest system, so it comes after the loop is solid. Romance/events (Lake) reward an established relationship system. The Fun Park is dessert — pure fun, build it when the foundation is rich enough to enjoy it.

---

## Guardrails (the discipline that ships this)
- **Depth before breadth.** One section fun before the next begins. A finished small game beats an unfinished big one.
- **Global systems, section-agnostic.** Adding the 20th NPC or the 5th area is data + content, never re-engineering.
- **Fun test per slice.** "Would a kid play this section and want more?" If no, fix it before expanding.
- **Honest walls.** Unfinished = visibly, in-fiction under construction. Never faked, never hidden.
- **Announce when ready, under-promise on dates.** Passion-project players reward honesty over deadlines.
- **This GDD is the stable vision.** New ideas get filed into a tier here, not built on impulse mid-slice.
