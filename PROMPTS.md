# PROMPTS.md — Session Prompts for the Slice Roadmap

One prompt per session. Order matches GAME_DESIGN_DOCUMENT.md §11. Don't start a slice until the previous one's checkpoint passed at the live URL. Within Slice 1, the neighborhood map phases (N1–N4) are in NEIGHBORHOOD_DESIGN.md — run those first if not done.

---

## SLICE 1 — Maple Court + the Four Meters

### 1a — Calendar & day core
> Read GAME_DESIGN_DOCUMENT.md §4–5. Upgrade the day system to the full calendar: day starts 6:00 AM in the bedroom, four day-parts driven by the clock (lighting shifts: golden morning → white noon → dusk → night), sleep-to-advance with save, and a real calendar (weekdays/weekends, starting Monday June 1) on the pause screen and bedroom wall. Show the Act I countdown ("12 school days left") — school itself is Slice 2; for now weekdays just display the countdown. Tests, build, deploy.

**Checkpoint:** you can live three days, watch the light change, and the calendar advances.

### 1b — The four meters
> Read GAME_DESIGN_DOCUMENT.md §4. Implement Trust, Money, Fun, and per-friend Relationships as global systems with HUD presence. Trust gates curfew (data-driven time, parent porch scene + earnings forfeit on miss, per the GDD). Fun is a weekly reservoir: drained by chores/shifts, filled by activities and firsts; low Fun slows walk speed and changes dialogue flags, high Fun grants stamina bonus. Relationships per friend with levels (Acquaintance → Friend → Best Friend). Wire existing chores and the dog chase into the meters. Retire score/Popsicle Points as the main economy (arcade minigames may keep local scores). Tests, build, deploy.

**Checkpoint:** one ordinary Tuesday — chores, a yard dare, a hangout, home by curfew — moves all four meters and is fun.

### 1c — Cast pass
> Read GAME_DESIGN_DOCUMENT.md §7. Bring the Slice 1 cast to life: Coach Dana, Ray, and Piper at home with daily routines and dialogue that reacts to Trust and Fun; Dex, Casey, and Juno with personality-true dialogue and one relationship-gated unlock each (Dex: a storm-drain teaser; Casey: sprint training; Juno: a woods-path teaser at the walled border). Mrs. Fitch as the anchor nosy-neighbor risk. Verify in browser, deploy.

**Checkpoint:** each character sounds like themselves; a kid could name their favorite.

---

## SLICE 2 — School & Act I

### 2a — The school day
> Read GAME_DESIGN_DOCUMENT.md §3 and §8. Build the school interior loop: entering school during morning hours starts the school day — 3 class micro-minigames (30s each: quiz, PE dash, art doodle) with a Grades value fed by performance. Skipping is the alternative: not entering by the bell keeps the day free but risks Grimes' golf-cart patrols (new NPC pursuit reusing chase AI) and teacher-calls-home Trust hits. Weekends off. Tests, deploy.

### 2b — The countdown & the Last Day
> Implement Act I structure per GDD §3: the 12-school-day countdown, Report Card Day (grades → Trust, sets summer starting curfew), and the scripted Last Day of School celebration (final bell, backpack toss, park gathering at dusk, SCHOOL'S OUT title card) that flips the calendar to summer. Deploy.

**Checkpoint:** the Last Day sequence gives you chills; summer feels *earned*.

---

## SLICE 3 — Maple Mart District
> Read GDD §6–8. Build out the Mart district: shop interiors with purchasable goods (gifts with per-friend preferences, cosmetics, mischief supplies), Token Alley arcade with 2 playable cabinets, the movie theater (poster board, showtimes by day-part, bring-a-friend hangout scene), and the first scheduled job (Maple Mart stock kid shelf minigame, shifts on the calendar). Wren and Sam join the cast with their GDD §7 personalities and unlocks. Deploy.

## SLICE 4 — Whispering Woods
> Read GDD §6–9. Juno's domain: exploration depth, fort-building, the creek obstacle course vs. ghost-of-best-run, treehouse Club HQ as the friend hub with mission board, and the first two Hollis Job clues (trophy-case photo reference + storm-drain letter placement for later). Relationship-gated paths per Juno's level. Deploy.

## SLICE 5 — The Lake
> Read GDD §6, §9–10. Swimming (wade zone), fishing off the dock, snack shack job, Hollis' bait shop + Old Man Hollis NPC, July 4th fireworks event, beach hangouts/dates, and the Hollis Job questline completable through the night-dive finale. Deploy.

## SLICE 6 — E-Bike Grand Prix
> Read GDD §8 and archive/WORLD_PLAN_AND_PROMPTS.md GP1/GP2 for the established technical design (behind-the-rider pseudo-3D, OutRun-style segment-projected road — that design still stands). Trust-gated e-bike ownership, start line at the Mart, Casey rivalry arc payoff. Deploy.

## SLICE 7 — Depth passes
> Storm drains (Dex's map, chase escapes, stash room), water tower (climb, vista, Grimes graffiti discovery), construction site dares, full mischief economy, romance arcs (Casey/Wren), Biscuit befriending, remaining calendar events (Fair, Heat Wave, Mural night, bonfire). One pass per session, GDD as the spec.

---

## Everyday prompt patterns

- Tuning: "Curfew feels too punishing at Trust 2 — soften the penalty and tell me what number you changed."
- Content: "Give Piper three new lines for when Fun is maxed."
- Diagnosis: "The game stutters near the park on my phone — profile and fix the biggest cost."
- Safety net: "Something broke — show me what changed in the last commit and undo it."
- Understanding: "Explain how the Fun meter math works like I'm new to code."

## Habits that keep you safe

1. One slice-phase per session; play the checkpoint before continuing.
2. Small commits — your undo history.
3. If a session goes sideways, revert to the last good commit and start fresh.
4. The live URL is your review tool. If it plays right, it is right.
