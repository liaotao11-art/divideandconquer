# Divide & Conquer: Indo-Pacific — Proposed Game Outline

Dec 3, 2026 · @Tao Liao

## At a glance

Divide & Conquer: Indo-Pacific is a campaign RTS for three sides: Blue, Red and the Grey Team. Each side has a 12-level campaign, and all three end in the same all-out final battle, where one side must destroy the other two.

There is no base building and no harvesting. Each level gives you a set force, either all on the map at the start or arriving in timed waves, and a different job to do.

**Design pillars**

- **Command, not construction.** Your army comes from the level. The skill is in spending it well, not in building it.
- **Every level asks a different question.** Hold, escort, strike, hunt, survive or invade, each in a region its campaign never revisits, with its own army size and technology.
- **Three-way war.** Once the Grey Team appears, every battle has a third party ready to punish the side that is winning, or the one that is weakest.
- **Equal strength.** At full strength each side fields about 1,450 strength points, so no side wins on numbers alone.
- **Tablet and computer.** Built for a tablet or computer screen, not a phone: the command sidebar, minimap and Objectives card on screen together, mouse and keyboard or touch, pause with orders, and most levels lasting 12–16 minutes at 1× (the invasions about 25, the finale 35–40).
- **Reuse the simulation.** Sensors, jamming, missiles, the landing and the AI commanders stay. Setup, objectives and sides become data.

**What changes from Operation Falcon Sweep**

| Falcon Sweep | Divide & Conquer: Indo-Pacific |
| --- | --- |
| One battle, or the five-day war, with the full order of battle | 3 campaigns of 12 levels, each with its own forces, theatre and objectives; the old modes leave the menus and return as free play once a campaign is won |
| Two sides; Taiwan and Japan fight as AI allies | Three sides, each hostile to the other two; the Blue player commands Taiwan and Japan |
| One win rule: 5,000 troops ashore and the air held more than 50% of the time | A set of objectives per level; the old rule lives on in the invasion levels |
| Everything placed at the start, plus limited relief sorties | A deployment mode per level: all at the start, or waves on a clock |
| Blue sees Red's command decisions as intelligence | Strict fog of war: every side sees only what its own sensors see |
| All units and weapons available | Technology unlocks level by level |
| One theatre | Theatres around the world, linked later by a Global War map |

## The three sides

Each side wins a different way. Blue wins on quality and sensors, Red on mass and missiles, and the Grey Team on extraordinary machines that never entered service, armed with today's missiles.

|  | Blue Team | Red Team | Grey Team |
| --- | --- | --- | --- |
| Plays like | The Allies in Red Alert: precise, expensive, far from home | The Soviets in Red Alert: mass, missiles, home ground | Yuri, or the Scrin in C&C 3: strange, mobile and very strong |
| Forces | US Navy and Air Force, Taiwan's forces and Japan's Self-Defense Forces, all commanded by the Blue player | PLA Air Force, Navy, Rocket Force and the landing force | Designs from many countries that were cancelled, left as prototypes or never built |
| Strengths | Stealth jets, the best radar picture (E-2D, E-3, E-767, Aegis), SM-6 and SM-3, tankers, P-8A sub hunters | Numbers, short flights, the Rocket Force, dense SAM belts, 288 GJ-11 drones, troops to land | Fighters launched from flying carriers, lasers, railguns, 12 arsenal ships, supercruise and supermanoeuvre, Red's and Blue's best missiles |
| Weaknesses | Bases and carriers far from home; losing a carrier is a disaster; US jets are trimmed by readiness rates | Weaker jets one for one; leans on the KJ-500, KJ-600 and J-16D | No land bases or ground troops; Habakkuk makes about 7 knots; the arsenal ships have no radar of their own |
| Signature units | F-22A, F-35C, EA-18G, F-15EX, F-16V, F-15J, Burke DDG, Nimitz CVN, B-1B, P-8A | J-20, J-35, J-16, J-16D, H-6J, Type 055, Type 093, DF-21D and DF-26B, HQ-9B | YF-23, X-32, Su-47, MiG 1.44, F-20, X-47B, CL-1201, An-225, A380, Habakkuk, Ulyanovsk, Anchar, arsenal ship AS-01, K-278 |
| Where waves arrive | The 4 carriers, Kadena, Andersen, and Taiwan's and Japan's bases | Mainland airfields, the 3 carriers and any Russian base on the map | The giants: Habakkuk, 3 Ulyanovsks and 3 CL-1201 groups, all of them mobile |
| Its own rule | One player, three forces: Taiwan's and Japan's units take your orders, and their bases are yours to lose | The biggest, most frequent waves; troops ashore win invasion levels; Russia's bases are open to it | No fixed bases: fighters and drones rearm aboard ships and flying carriers; lose the giants and the waves stop |

**Who the Grey Team are.** A stateless force flying the unit pack's "Forces That Never Were" from the open ocean, at war with both sides and drawn in violet. Every never-built design stays Grey; none goes back to its country of origin. Each carries Red's or Blue's current missiles in place of the ones it was designed for, such as the PL-15 for the R-77 and the AIM-120D for the Sparrow (the full list is under Technology unlocks). Its flagship is Project Habakkuk, a 610 m floating airfield, and its air arm also rides on three kinds of flying carrier:

- **CL-1201:** the nuclear flying carrier, with lasers and a railgun, carrying 11 YF-23 and 11 Su-47.
- **An-225:** 2 F-20s and 6 X-47B drones, with 4 lasers.
- **A380:** 2 F-20s and 2 X-47Bs, with 2 lasers; the fastest giant, with the longest reach.
- **Habakkuk and the arsenal ships:** heavy railguns, 4 on Habakkuk and 2 on each arsenal ship, firing guided rounds at about Mach 7 out to 100 nm against ships and land targets.

**Russia is not a side.** Its forces never fight, but Red can use any Russian base and what it holds: runways, ports, fuel, munitions and repairs. On any map with Russian territory, those bases work as Red's, and Blue and the Grey Team can strike them.

## Who has what

The three sides are now about even: at full strength Blue fields 450 fighters, Red 360 and the Grey Team 392, each side worth about 1,450 strength points (see Balance of forces). These are the orders of battle the levels draw from, set in forces-balance.js.

**Blue Team: 450 fighters**

| Group | Ships and aircraft |
| --- | --- |
| Carrier Strike Groups 5 and 1: USS George Washington (CVN-73) and USS Carl Vinson (CVN-70) | Each: a Nimitz-class carrier, a Ticonderoga cruiser, 3 Burke destroyers and a Virginia submarine. Air wing: 36 F/A-18E/F, 10 F-35C, 5 EA-18G, 4 E-2D, 11 MH-60R |
| Carrier Strike Groups 3 and 9 (added 3 Dec): USS Abraham Lincoln (CVN-72) and USS Theodore Roosevelt (CVN-71) | The same, with Carrier Air Wings 9 and 11 |
| Kadena Air Base | 20 F-22A, 16 F-35A, 12 F-15EX, an E-3, 6 P-8A, 40 FQ-42A and 32 FQ-44A drones; KC-135 tankers and B-1Bs as each level sets |
| Andersen Air Base, Guam (added 3 Dec) | 24 F-22A |
| Taiwan | 100 F-16V and 20 F-CK-1; Patriot, Sky Bow, HF-2 and HF-3, HIMARS, drone teams; Kee Lung destroyers and Cheng Kung frigates as each level sets |
| Japan | 54 F-15J, 4 E-767, 13 E-2D; 2 Izumo-class carriers with 20 F-35B; 8 Aegis destroyers |

**Red Team: 360 fighters**

| Group | Ships and aircraft |
| --- | --- |
| Shandong, Fujian and Liaoning carrier groups | Each: the carrier, a Type 055, 2 Type 052D, a Type 054A and a Type 093. Air wings: Shandong 24 J-15; Fujian 12 J-35, 12 J-15T and 4 KJ-600; Liaoning 24 J-15 |
| Surface action groups 1 and 2 (added 3 Dec) | Each: 2 Type 055, 6 Type 052D, 2 Type 054A and a Type 093 |
| PLA Air Force | 96 J-20, 96 J-16, 96 J-10C, 12 J-16D, 12 JH-7A, 288 GJ-11 drones (3 with each J-20); H-6J bombers, KJ-500, KQ-200, WZ-7 and ASN-301 as each level sets |
| Submarine force | 3 Type 093 and 18 Type 039A |
| Rocket Force and air defence | DF-21D, DF-26B, CJ-10, HQ-9B |
| Landing force | Type 075 LHD, LPD, LST and RO-RO ferries |

**Grey Team: 392 fighters**

| Group | Ships and aircraft |
| --- | --- |
| Habakkuk super carrier group | Habakkuk, 6 arsenal ships, 12 Anchars (each with a Ka-29) and the K-278 Komsomolets. Air wing of 150: 48 X-32, 48 Mirage 4000, 26 MiG-29K, 12 Lavi, 12 Novi Avion, 4 EA-6B ADVCAP |
| Ulyanovsk carrier strike groups 1, 2 and 3 | Each: an Ulyanovsk, 2 arsenal ships and 4 Anchars (each with a Ka-29). Air wing: 12 MiG 1.44, 12 F-16XL, 12 Yak-141, 4 Yak-44E |
| CL-1201 strike groups 1, 2 and 3 | Each: a CL-1201 with 11 YF-23 and 11 Su-47; 4 An-225s, each with 2 F-20 and 6 X-47B; 8 A380s, each with 2 F-20 and 2 X-47B |

In all, the Grey Team has Habakkuk, 3 Ulyanovsks, 12 arsenal ships, 24 Anchars, 3 CL-1201s, 12 An-225s, 24 A380s and 120 X-47Bs. The two Ulyanovsks that used to sail with Habakkuk now lead carrier strike groups 2 and 3.

## How a battle works

Battles stay real-time and are fought by flights and groups. You choose a flight, ship group or battery, give it a job, and the simulation flies it, much as it does today.

### The map and what you can see

- **Theatres.** Each level is fought in one region of the world map, and no campaign visits a region twice. Five regions have theatres on the training range already (Taiwan Strait, Okinawa, southern Japan, Guam, the South China Sea); the campaigns add thirteen more, from the Yellow Sea to the Southern Ocean, Panama and the Arctic.
- **Strict fog of war.** Every side sees only what its own radars, radar planes, ships, submarines and fighters see, and jamming shrinks that. A contact you lose leaves a fading last-seen marker, and Blue no longer sees Red's command decisions.
- **The minimap is your radar picture.** Lose your radar planes and radars and it shrinks to what your own units can see. This stands in for C&C's radar going dark when the radar building dies.

### Seeing aircraft at every zoom

A group of a hundred aircraft stays readable from the whole theatre down to a single jet. The rules below were tried in the [zoom demo](https://claude.ai/artifact/PaJ5ptkNtBcWYAnBDYFR4R), and the numbers are the settings the designer picked there.

- **Two levels.** Close in, every aircraft is its own drawing. Further out, each flight is one shape that says what kind of aircraft it is. Aircraft never merge into group markers. Drawings and shapes are in the side's colour.
- **Drawing size ×2.8.** A drawing's longest side on the map is 2.1 km × √(the aircraft's longest dimension in metres ÷ 18): about 2.2 km for a fighter, 4.4 km for an A380 and 9.1 km for the CL-1201. Big aircraft stay bigger than fighters without covering the map.
- **Shapes below 10 px.** A flight turns into its shape when its drawings would be smaller than 10 pixels on screen, so the flying carriers keep their drawings long after the fighters have become shapes.
- **One shape for each kind of aircraft,** the same for every side. Ships, land units and sites have their own markers (see below). Where a type fits two kinds, the narrower one wins: the J-16D and EA-18G are jammers, not fighters.

  | Shape | Kind | For example |
  | --- | --- | --- |
  | Triangle | Fighter | YF-23, J-20, F-35C, F-20 |
  | Square | Strike aircraft | JH-7A, X-32, F-16XL |
  | Wide bar | Bomber | H-6J, B-1B |
  | Hexagon | Flying carrier | CL-1201, An-225, A380 |
  | Disc with a bar through it | Radar plane | E-2D, KJ-500, KJ-600, E-767 |
  | Bow tie | Jammer | EA-18G, J-16D, EA-6B |
  | Drop | Tanker | KC-135, the F/A-18F tanker |
  | Pentagon | Maritime patrol | P-8A, KQ-200 |
  | Eye | Reconnaissance | WZ-7 |
  | Cross | Helicopter | MH-60R, Ka-29 |
  | Dashed ring with a question mark | Unknown | Any enemy not yet identified (see below) |

- **Hollow means a drone.** A drone has its kind's shape, drawn hollow: the X-47B is a hollow square, the GJ-11, FQ-42A and FQ-44A are hollow triangles, and the WZ-7 is a hollow eye.
- **What a shape shows.** A small number beside it gives how many aircraft are in the flight, and a short line out of it shows which way it is heading. The selected flight gets a white ring and its name.
- **Nothing merges.** Shapes that would overlap step apart, each with a thin line back to a dot where its flight really is, and ease back once there is room.
- **Intel cards.** Tapping a shape, or an aircraft drawn close in, opens its intel card: its drawing in the side's colour, its full name, country and status, its speed, combat radius, ceiling, radar range and radar return, its weapons, what it carries and what it does, and its flight's task and group. For your own units the card also holds the orders, and tapping the sea then sends its group there. An enemy's card has no orders.
- **Shape key.** A key in a corner of the map lists every shape, and can be hidden.
- **Unknown contacts.** An enemy that your sensors have found but not yet identified is a dashed ring with a question mark, in a neutral off-white rather than any side's colour, because you know neither what it is nor whose it is. Its card shows only where it is, its heading and its speed. Once identified, it takes its own shape and its side's colour.
- **What identifies a contact.** Three things do, whichever comes first:
  - a radar plane identifies every contact it holds, out to its full detection range;
  - a fighter identifies every contact within its own radar range (every type with the fighter shape, drones included);
  - any other sensor, such as a ship's or a ground radar, identifies a contact once it holds it within half its detection range.

  A contact keeps its identity while any of your sensors holds it, and for 4 game minutes after you lose it, the life of its last-seen marker: found again in that time, it is still identified. Found later, it is unknown and must be identified again. This is how real air-defence tracks work: the identity belongs to the track, and a contact that comes back after its track was dropped is a new, unknown one.
- **Last-seen markers.** A contact you lose leaves its own shape, dashed and fading over those 4 minutes, or the unknown ring if it was never identified. Falcon Sweep's old marker, a dashed ring, would look too much like the unknown shape.
- **Labels.** Among the drawings, one label per flight, never one per aircraft. A label never covers another label or a drawing; the selected flight is labelled first, then the biggest aircraft.
- **Room for the drawings.** Because the drawings are bigger than life, formation slots are spread 1.4 times wider than their real spacing, and groups holding in orbits keep their flights about 29 km apart, in orbits 7–10 km in radius.

### Ship, land and site markers

Ships, submarines, land units and sites follow the aircraft rules: drawn close in where they have a drawing, a marker below 10 px, in their side's colour, never merged, an intel card on a tap, and the unknown ring until identified. Markers stay upright. Ships and submarines get a heading line, as aircraft do; land units and sites get none, since only troops move.

**Ships and submarines** share one hull, seen side-on with the bow to the right. Its length and what stands on its deck say the type, and bigger ships have longer markers. Hollow means uncrewed, as it does for drones.

| Marker | Type | For example |
| --- | --- | --- |
| Long hull under a flight deck that overhangs both ends, with an island | Aircraft carrier | Nimitz class, Fujian, Shandong, Liaoning, the Ulyanovsks, Habakkuk, Izumo, Kaga |
| Hull with two deckhouses and a mast | Cruiser | Ticonderoga, Type 055, Anchar |
| Shorter hull with one deckhouse and a mast | Destroyer | Burke class, Type 052D, Japan's Aegis destroyers, Kee Lung |
| Short hull with a small deckhouse | Frigate | Type 054A, Cheng Kung |
| Small wedge of a hull | Fast attack craft | Taiwan's fast attack missile boats |
| Boxy hull with a full-length superstructure and a stern ramp | Amphibious ship | Type 075, the LPDs and LSTs, the RO-RO ferries |
| Low hull with a row of missile cells | Arsenal ship | The Grey Team's arsenal ships |
| Hull carrying the tanker's drop | Supply ship | The John Lewis-class oiler |
| Hull with a snowflake | Icebreaker | Arktika, Sibir |
| Hull below a dashed waterline, only the sail above it | Submarine | Virginia, Type 093, Type 039A, K-278 |

**Land units** sit in a rectangle frame, as land units do on NATO map symbols, so they never look like aircraft. A missile battery shows the mark of the missiles it fires (see "Seeing missiles at every zoom").

| Mark in the frame | Unit | For example |
| --- | --- | --- |
| Dart | Air defence battery | Patriot, Sky Bow, HQ-9B |
| Broad arrow | Anti-ship missile battery | Taiwan's HF-2 and HF-3 coastal batteries |
| Diamond with a dot | Ballistic missile battery | DF-21D, DF-26 |
| Three slanted rockets | Rocket artillery | HIMARS |
| Hollow triangle | Drone launch team | Taiwan's one-way attack drone teams |
| Dot with radar waves | Radar site | The Leshan radar, Taiwan's coastal radars |
| Ring with a dot | Point defence | Land-based Phalanx, Sea Oryx |
| Cross from corner to corner | Troops ashore | The landing force's marines |
| Flag | Headquarters | The Rocket Force forward headquarters at Anadyr |

**Sites** sit in a round frame, in the colour of the side that holds them, or off-white while nobody does: a runway for an airfield, an anchor for a port or anchorage, a crate for a depot, and radar waves for a radar station.

### Seeing missiles at every zoom

Missiles work like aircraft, a true drawing close in and a fixed-size mark further out, except that the missiles of one salvo do merge into one mark.

- **Close in.** A missile is drawn at true size from Falcon Sweep's missile drawings while it is at least 6 px long, in its side's colour.
- **Further out.** Below 6 px it becomes a fixed-size mark, still in its side's colour, whose shape says what it is: a dart for air-to-air and surface-to-air missiles, a broad arrow for anti-ship and land-attack missiles, and a diamond with a dot for ballistic missiles.
- **Trails.** Every missile leaves a trail of its last 30 seconds that fades behind it, so a salvo shows where it came from at any zoom.
- **Salvos.** Missiles of one salvo within 18 px of each other merge into one mark with a count, such as "8 × Harpoon".
- **Your own salvos.** A dashed line runs from each of your salvos to its target, labelled with the time to impact.
- **Missiles coming at you.** The target gets a pulsing white ring, and the announcer says what is coming and when: "Inbound: 6 × YJ-21 · 2:40".
- **Fog of war.** You see an enemy missile only while your own sensors hold it. The demo turns fog off, so every missile shows there.

### Orders

- **Groups, not single jets.** You command a flight of 2–4 jets, a squadron, a ship group (the carrier group still moves as one) or a battery.
- **Order set:** Move, Sweep (attack-move: fight anything on the way), Patrol, Escort, Strike (a named target), Hold, and Return to base.
- **Fighters stay weapons free** and defend themselves, as now. They go home to rearm on their own: to base, carrier or tanker, or, for the Grey Team, to a ship or a flying carrier.
- **Control groups.** Keys 1–9 on a computer and a row of group buttons on a tablet, plus box select, a hotkey for every order, "select all of this type" and "next idle unit".
- **Tactical pause.** You can pause, look and give orders, which helps anyone running three-way battles. Speeds are 1×, 2× and 4×.

### The Grey Team air group's formation

A CL-1201 strike group (1 CL-1201, 4 An-225s and 8 A380s, 99 aircraft with their wings) flies as one formation. It moves and turns as one group, and every aircraft keeps its slot. Slots are in nautical miles from the CL-1201: across (+ is right of the heading) and ahead (+ is forward). On the map they are spread 1.4 times wider (see above).

| Element | Aircraft | Slots (across, ahead) |
|---|---|---|
| Main V | CL-1201 and 4 An-225 | CL-1201 at (0, 0); An-225s at (±4, −4) and (±8, −8) |
| A380 Vs | 3 A380 on each side | (±18, −6), (±22, −10), (±14, −10) |
| A380 pair | 2 A380 | (±4, −16) |
| Drone screen | 40 X-47B, 10 flights of 4 in a V | Flight leads at (±(2.5 + 4.5k), 17 − 3k) for k = 0 to 4; each flight a finger-four: the lead, then (−1, −1), (+1, −1), (+2, −2) from it, mirrored on the left arm |
| High cover | 11 YF-23 | Finger-fours at (±7, 6); a vic of 3 at (0, 9): the lead, then (±1, −1) |
| Flank barrier | 8 Su-47 | Finger-fours at (±30, −5) |
| Rear guard | 3 Su-47 | A vic of 3 at (0, −23) |
| Close escort | 24 F-20, 2 with each An-225 and A380 | On the carrier's outboard side: (2.2, −0.6) and (3.1, −1.6) from it, mirrored on the left |

The drones fly first because they are stealthy and expendable: they find the enemy and draw the first shots before anything crewed is seen. The YF-23s sit just behind them, ready to push out at whatever the drones find. The Su-47s hold the open sides and the tail, where the slow carriers are easiest to reach, and every An-225 and A380 keeps its own two F-20s. The CL-1201 has no F-20s of its own: its wing is the YF-23s and Su-47s. The other two CL-1201 strike groups have the same make-up, so they fly the same formation unless the designer decides otherwise.

#### The wings, and flying in formation

Each flying carrier carries its own wing, the way a carrier strike group's carrier does, as the pack already sets out: the CL-1201 carries 11 YF-23s and 11 Su-47s on its hooks; each An-225 carries 2 F-20s in its hold and 6 X-47Bs on its back; each A380 carries 2 F-20s and 2 X-47Bs.

- **Aboard at the start.** A CL-1201 strike group starts a level with its fighters and drones aboard, so only the 13 flying carriers show.
- **Fly in formation.** The intel card of any aircraft in the group shows a Fly in formation button. Pressing it launches every wing into its slot in the formation above: drones first, then fighters, one aircraft every 10 seconds from each mothership. Each aircraft flies to its slot and keeps it from then on, through every turn the group makes.
- **Who flies where.** The CL-1201's YF-23s fly the high cover, and its Su-47s fly the flank barriers and the rear guard. Each An-225 and A380 keeps its own two F-20s as its close escort. The left arm of the drone V is flown by the drones of the left-hand motherships, from the inside out: the inner An-225's six, the outer An-225's six, two from each A380 of the left A380 V, and two from the left A380 of the pair behind. The right arm is flown the same way from the right.
- **Recover wings.** A second button sends every fighter and drone back to its own mothership to go aboard, and cancels any launches not yet made.
- **Losses.** A mothership shot down takes whatever is aboard with it, and the announcer says how many. An aircraft heading home to a mothership that has been lost goes aboard another flying carrier of the group.
- **Firing.** Fighters and drones aboard cannot fire. Ordering a salvo from them tells you to launch them first.

### Sorties replace the factory

Nothing is built. A jet that lands rearms and refuels in a set turnaround time, then flies again, so turnaround is this game's build time. If its carrier, airfield or flying carrier is lost, it has nowhere to rearm.

Missile stocks are finite within a level, as in today's five-day war, and some waves bring resupply.

### Reinforcements

- **Two modes per level:** everything at the start, or waves on a clock. Some levels mix the two.
- **Wave clock on the HUD,** for example "Next wave 0:20 — 4 × F-35C to the carrier".
- **Waves arrive at your bases** (carriers, airfields, giants) or at a map edge. If the base has been lost, the wave goes to another one; with no base left, it is lost.
- **Waves can be intercepted.** Enemy fighters and submarines can catch a wave arriving from the map edge.

### Big strikes are units

There are no support powers and no superweapons. Rocket Force batteries, B-1Bs and the arsenal ships are ordinary units: you order their strikes, they fire only at what friendly sensors track, and the target sees them coming only on its own sensors.

### Strategic sites

Named sites (airfields, ports, radar stations, the Penghu anchorage) belong to whoever dominates the air and sea around them for 15 minutes of game time. This uses today's air-share counter, applied to a zone.

A site gives a bonus, never units: faster turnaround (airfield), repairs (port), a wider picture (radar) or missile resupply (depot). That keeps your rule that units come only from the start force and the waves.

### Veterancy

- **Ranks:** Veteran, Elite and Heroic (one, two and three chevrons), earned by kills. Each rank adds hit chance and evasion and shortens turnaround.
- **Core force:** veterans who survive carry over to the next level of the campaign.

### Three-way fights

- **Everyone not on your side is hostile.** Missiles and fighters engage any enemy.
- **AI personalities:** Red swarms the nearest threat; Blue hunts high-value targets (carriers, radar planes, tankers); the Grey Team is a vulture that strikes whichever side is weakest or has just fought.
- **No ganging up:** an AI aims at most about half its strikes at the player unless the player is clearly the strongest.
- **Scripted truces** are set in a hostility table. Their number varies: one in the Blue campaign, two in Red's and one in the Grey Team's, and every truce breaks before the final battle.

### Winning and losing

The Objectives card lists the primary objectives (all required), bonus objectives (for medals), the lose conditions and the time left, with live progress. New objectives can appear mid-level, as in C&C. The debrief adds medals, promotions and the technology unlocked to today's results and casualty list.

All times in this outline are game time. At 1×, one hour of game time takes about 4 real minutes.

## Campaign structure

*(Diagram in the doc: three columns, Blue, Red and Grey Team, each with Act I (levels 1–4), Act II (5–8) and Act III (9–11), all leading into Level 12, the shared final battle in the Arctic. Truce levels: Blue 8, Red 7 and 10, Grey 9. The level names are in the campaign tables below.)*

Each campaign has 12 levels: three acts and the shared final battle. Act I (levels 1–4) teaches one system per level, two-sided for Blue and Red and three-way for the Grey Team. Act II (5–8) brings in the Grey Team's giants and spreads the war from the Indian Ocean to the Southern Ocean; Act III (9–11) is the side's big operation, and Level 12 is the final battle, in the Arctic.

**Where each level is fought.** No campaign visits a region twice, so every level has its own map. Level 11 of every campaign is in the Taiwan Strait, and the final battle is the only level in the Arctic.

| Level | Blue Team | Red Team | Grey Team |
| --- | --- | --- | --- |
| 1 | Luzon Strait | South China Sea | Yellow Sea |
| 2 | North Pacific | Luzon Strait | South China Sea |
| 3 | South China Sea | Yellow Sea | Luzon Strait |
| 4 | Yellow Sea | Australia and the Coral Sea | Philippine Sea and Guam |
| 5 | Australia and the Coral Sea | East China Sea and Okinawa | Strait of Malacca |
| 6 | Southern Japan | Strait of Malacca | Panama and the Caribbean |
| 7 | Indian Ocean | Horn of Africa and the Red Sea | Southern Ocean |
| 8 | Philippine Sea and Guam | Indian Ocean | East China Sea and Okinawa |
| 9 | Eastern Pacific | Philippine Sea and Guam | Central Pacific |
| 10 | Southern Ocean | South Pacific | Horn of Africa and the Red Sea |
| 11 | Taiwan Strait | Taiwan Strait | Taiwan Strait |
| 12 | Arctic and the Bering Strait | Arctic and the Bering Strait | Arctic and the Bering Strait |

Where two campaigns share a region, it is a different fight or the same fight from the other side, and never at the same level number before Level 11.

Between levels you keep your unlocks and your surviving veterans. As in C&C, a level must be won to move on, and any level can be replayed for medals and bonus objectives.

## Blue campaign

Blue gathers US, Taiwanese and Japanese forces from Alaska to Australia while Red probes Taiwan's outposts. Then the Grey Team strikes both fleets, the war spreads to the Indian and Southern Oceans, and Blue must stop the invasion of Taiwan before the final battle, on Alaska's doorstep. Blue has one truce, at Guam in Level 8.

| Level | Forces and deployment | Objectives | New tech |
| --- | --- | --- | --- |
| **1. First Contact** (Act I, Luzon Strait) | You, all at the start: Carrier Strike Group 5 (CVN, CG, 2 DDG), 8 F/A-18E, 1 E-2D in the Bashi Channel. Red in waves: 4 J-10C every 20 min (5 waves), 4 J-16 at 1:00 | Win: hold the air over the Bashi Channel 60% of the time for 3:00. Lose: the carrier sinks | F/A-18E/F, E-2D, carrier group, AMRAAM, SM-2, ESSM |
| **2. Eyes and Fuel** (Act I, North Pacific) | You: 1 E-3, 2 KC-135 and 4 F-22A at the start, flying the air bridge from Alaska; every 30 min, your pick of 2 F-22A or 2 F-35A from Alaska's bases. Red, all at once: 2 hunter packages of J-35s and J-15Ts from the Fujian, with a KJ-600 | Win: the E-3 and both tankers alive at 3:00. Bonus: shoot down the KJ-600. Lose: the E-3 is lost | F-22A, F-35A, E-3, KC-135 |
| **3. Island Shield** (Act I, South China Sea) | You, all at the start: Pratas Island's garrison with 2 Sky Bow batteries, 2 Kee Lung destroyers and 4 Cheng Kung frigates; 8 F-16V and 4 F-CK-1 from southern Taiwan every 40 min. Red in 3 waves an hour apart: 8 J-16 with YJ-83K, then 4 H-6J with an escort, then a CJ-10 strike | Win: Pratas's airstrip and radar still working at 3:00. Bonus: no F-16V lost. Lose: the radar is destroyed | Taiwan's forces: F-16V, F-CK-1, Sky Bow, Kee Lung destroyers, Cheng Kung frigates |
| **4. Lights Out on the Coast** (Act I, Yellow Sea) | You, all at the start: 4 EA-18G, 8 F/A-18E, 4 F-35C. Red: 2 HQ-9B batteries, 4 radars on the Shandong coast, 8 J-16, 2 J-16D | Win: destroy 4 radars and 2 HQ-9B batteries by 3:00. Bonus: no Growler lost | EA-18G, AARGM, F-35C |
| **5. Long Reach** (Act II, Australia and the Coral Sea) | You: 1 E-3, 2 KC-135 and 4 F-15EX at Darwin at the start; 2 B-1B with LRASM at 0:30 and 1:30. Red: a surface group (Type 055, 2 Type 052D, Type 054A) sailing into the Timor Sea. At 2:00 an unknown A380 launches F-20s and X-47Bs at your bombers | Win: sink the 055 and 2 escorts before they reach cruise-missile range of Darwin; then a new objective, bring both B-1Bs home. Lose: Darwin's runway is knocked out | B-1B, LRASM, JASSM-ER, F-15EX |
| **6. Northern Watch** (Act II, Southern Japan) | You, all at the start: the Izumo and Kaga with 20 F-35B, 4 Aegis destroyers, 2 E-767; 6 F-15J every 40 min from Kyushu. Red: the Liaoning group with 24 J-15, heading for the Osumi Strait. Grey: a CL-1201 shadowing from the east, striking whoever is losing | Win: sink the Liaoning or 3 of its escorts by 4:00. Bonus: keep the CL-1201 tracked for 30 min. Lose: both Izumo-class carriers out of action | Japan's forces: F-15J, F-35B, Izumo-class, Aegis destroyers, E-767 |
| **7. Two Carriers, One Torpedo** (Act II, Indian Ocean) | You, all at the start: 2 Virginia SSN, 1 Burke DDG with 2 MH-60R, 4 P-8A from Diego Garcia. Red: the Shandong group heading for Djibouti, with KQ-200 sub-hunters. Grey: an Ulyanovsk carrier strike group. The two also fight each other | Win: sink either carrier by 4:00. Bonus: sink both. Lose: both SSNs lost | Virginia SSN, Mk 48, Tomahawk, P-8A, MH-60R, Mk 54 |
| **8. Shield** (Act II, Philippine Sea and Guam) | You: Carrier Strike Group 1 with 12 F/A-18E, 4 F-35C and 1 E-2D; Andersen's 24 F-22A; 1 DDG with SM-3 every hour. Red: DF-26B salvos every 40 min and a Type 093. Grey: 2 arsenal ships, aimed by Yak-44Es, firing on you both. **Truce** from 2:00 to 3:00: Red holds fire while both of you hunt the arsenal ships | Win: the carrier and Andersen survive 4:00. Bonus: sink an arsenal ship during the truce. Lose: the carrier sinks or Andersen is knocked out | SM-6, SM-3 |
| **9. Pacific Crossing** (Act III, Eastern Pacific) | You, all at the start: Carrier Strike Groups 3 and 9 with Carrier Air Wings 9 and 11, sailing west from San Diego; KC-135s and 2 P-8A at 1:00. Red: 3 Type 093 lying in wait. Grey: a CL-1201 strike group attacking in waves | Win: both carriers reach the west edge by 4:00. Bonus: lose no ship. Lose: either carrier sinks | Carrier Strike Groups 3 and 9 |
| **10. Hunt the Floating Island** (Act III, Southern Ocean) | You: Carrier Strike Group 1 with Carrier Air Wing 2 at the start; 2 B-1B with LRASM every hour from Darwin. Grey: Habakkuk's group hiding among the icebergs, its air wing launching in waves of 30 | Win: sink 3 of Habakkuk's 6 arsenal ships by 4:00. Bonus: put Habakkuk out of action. Lose: the Carl Vinson sinks | TLAM-V, the Tomahawk that hits ships |
| **11. Falcon Sweep** (Act III, Taiwan Strait, full map) | You: Carrier Strike Groups 3, 5 and 9 and Taiwan's forces, with Kadena's, Andersen's and Japan's jets in waves, up to the on-map cap. Red: the full invasion force, its second echelon and the Rocket Force. Grey: CL-1201 and An-225 raids on whoever leads | Win: by T+6:00, Red has not landed 5,000 troops while holding the air more than 50% of the time. Lose: Red does both | FQ-42A and FQ-44A, Patriot, HF-2 and HF-3, HIMARS |
| **12. Final Battle** (Arctic and the Bering Strait) | Your veterans plus waves every 30 min, defending Alaska; both enemies at full strength | Win: destroy every command asset of Red and the Grey Team. Lose: all of yours are destroyed | Everything |

## Red campaign

Red pushes Blue back from the Yellow Sea to the Timor Sea and readies the landing. Then the Grey Team's ambushes force Red to fight two enemies from Malacca to Diego Garcia, and twice to make a deal with Blue, all the way to the beaches, then north to the Arctic. Red has two truces, at Djibouti in Level 7 and in the South Pacific in Level 10.

| Level | Forces and deployment | Objectives | New tech |
| --- | --- | --- | --- |
| **1. Southwest Corner** (Act I, South China Sea) | You, all at the start: 12 J-10C, 6 J-16, 1 KJ-500 over the waters between Hainan and Pratas. Blue in waves: Taiwan's F-16Vs and F-CK-1s, 4 every 30 min | Win: shoot down 10 fighters by 3:00. Lose: 8 of your jets lost | J-10C, J-16, KJ-500, PL-15, PL-10 |
| **2. Blind the Eagle** (Act I, Luzon Strait) | You: 4 J-16 with PL-17 at the start; 2 J-20 with 6 GJ-11 every 30 min. Blue: an E-3 and 3 KC-135 over the Bashi Channel, escorted by F-22As | Win: shoot down the E-3 and 2 tankers by 3:00. Bonus: lose no J-20 | J-20, GJ-11, PL-17 |
| **3. Coastal Shield** (Act I, Yellow Sea) | You: 3 HQ-9B batteries, 8 J-16, 8 J-10C, 2 J-16D and 1 KJ-500 guarding 3 airfields on the Shandong coast; every hour, your pick of 4 J-10C or another HQ-9B battery. Blue in 3 waves an hour apart: B-1Bs with JASSM-ER, Tomahawks, F-35As with AARGM | Win: 2 of your 3 airfields still working at 3:00. Lose: 2 airfields knocked out | HQ-9B, J-16D |
| **4. Wolves in the Timor Sea** (Act I, Australia and the Coral Sea) | You, all at the start: 4 Type 039A, 1 Type 093, 2 KQ-200. Blue: a convoy of 4 supply ships bound for Darwin, with 2 Burke destroyers and a Virginia SSN; 2 P-8A from Darwin at 1:00 | Win: sink 4 ships by 4:00. Bonus: sink the SSN. Lose: 3 submarines lost | Type 039A, Type 093, Yu-6 torpedo, KQ-200 |
| **5. Carrier Killer** (Act II, East China Sea and Okinawa) | You: 2 WZ-7, 8 H-6J, 8 J-16 at the start; a DF-21D salvo at 1:30. Blue: a carrier strike group off Okinawa and its air wing. At 1:00 an unknown CL-1201 launches YF-23s at your bombers | Win: put the carrier out of action by 4:00; then a new objective, bring 4 H-6Js home. Lose: every H-6J lost | H-6J, YJ-12, YJ-83K, DF-21D, WZ-7 |
| **6. Ghost Carrier** (Act II, Strait of Malacca) | You, all at the start: the Fujian group with 12 J-35, 12 J-15T and 4 KJ-600, escorting 4 tankers west. Grey: an Ulyanovsk carrier strike group lying in wait. Blue: a Virginia SSN hunting you both | Win: sink the Ulyanovsk by 4:00. Bonus: all 4 tankers through the strait. Lose: the Fujian sinks | Fujian, J-35, J-15T, KJ-600, Type 055, 052D, 054A, YJ-18, YJ-21, HHQ-9 |
| **7. Djibouti** (Act II, Horn of Africa and the Red Sea) | You, all at the start: the Djibouti base with 2 HQ-9B batteries; the Shandong group with 24 J-15 arrives at 0:30. Blue: a destroyer group and B-1Bs from Diego Garcia. Grey: an An-225 and 4 A380s raiding both. **Truce** from 1:30 to 3:00: you and Blue hold fire while both fight the raiders | Win: Djibouti's port and airfield still working at 4:00. Bonus: shoot down the An-225 during the truce. Lose: the port is destroyed | Shandong, J-15 |
| **8. Diego Garcia** (Act II, Indian Ocean) | You, all at the start: the Shandong group with 24 J-15, on from Djibouti, and a Type 093 with CJ-10 cruise missiles. Blue: Diego Garcia, with bombers and tankers on the ground, 8 F-35A and a Burke destroyer. Grey: raiders hitting whoever is winning | Win: knock out Diego Garcia's runway and fuel farm and destroy 4 bombers on the ground by 4:00. Bonus: lose no J-15. Lose: the Shandong sinks | CJ-10 |
| **9. Second Island Chain** (Act III, Philippine Sea and Guam) | You: Surface action group 1 at the start; DF-26B salvos every 30 min; 8 H-6J at 1:00. Blue: Andersen with 24 F-22A, a Burke destroyer group and B-1Bs. Grey: arsenal ships lurking east of Guam | Win: knock out Andersen's runway and fuel farm by 4:00. Bonus: sink 2 destroyers. Lose: both Type 055s sunk | Surface action groups, DF-26B |
| **10. Uneasy Alliance** (Act III, South Pacific) | You: the Liaoning group with 24 J-15, and Surface action group 2, hunting the Grey Team's atoll anchorage. Blue: a carrier strike group on the same hunt. Grey: Habakkuk's group at the anchorage. **Truce** from 0:30 to 3:00: you and Blue hold fire while both strike Habakkuk | Win: sink 3 arsenal ships by 4:00. Bonus: sink a Blue destroyer after the truce breaks. Lose: the Liaoning sinks | Liaoning |
| **11. Joint Island Landing** (Act III, Taiwan Strait, full map) | You: Red's force in the theatre up to the on-map cap: 3 carrier groups, 2 surface action groups, the air force, submarines, the Rocket Force and the landing force. Blue: full strength with Taiwan and Japan. Grey: CL-1201 and An-225 raids on your landing ships | Win: by T+6:00, 5,000 troops ashore and the air held more than 50% of the time. Lose: the landing fails | JH-7A, the landing force: Type 075 LHD, LPD, LST, RO-RO ferries |
| **12. Final Battle** (Arctic and the Bering Strait) | Your veterans plus waves every 30 min, flying from Russian airfields in Chukotka; both enemies at full strength | Win: destroy every command asset of Blue and the Grey Team. Lose: all of yours are destroyed | Everything |

## Grey Team campaign

From hidden ocean anchorages, the Grey Team tests its machines on both sides, strikes from Panama to Djibouti, gathers its fleets, seizes Penghu as a foothold and goes for total victory in the Arctic. It opens after you win the Blue or the Red campaign, so the third side is a mystery the first time you meet it. The Grey Team has one truce, with Red in Level 9.

| Level | Forces and deployment | Objectives | New tech |
| --- | --- | --- | --- |
| **1. First Flight** (Act I, Yellow Sea) | You, all at the start: 1 A380 with 2 F-20s and 2 X-47Bs, 2 YF-23. Enemies: a Red drone patrol (2 WZ-7, 4 GJ-11) and 2 Blue P-8As hunting submarines; fighters from both arrive at 1:30 | Win: shoot down 8 aircraft by 2:30 and lose none of yours. Lose: the A380 is lost | YF-23, F-20, X-47B, A380 and its trapeze, AIM-120D, AIM-9X |
| **2. Hit and Fade** (Act I, South China Sea) | You, all at the start: 4 F-16XL, 2 Mirage 4000, 2 Lavi, 2 Novi Avion. Blue: 2 KC-135 with an F-22A escort, out of the Philippines. Red: a KJ-500 with J-16s over the Paracel Islands | Win: shoot down 2 tankers and the KJ-500, then get 6 jets off the map edge by 3:00. Lose: fewer than 6 escape | F-16XL, Mirage 4000, Lavi, Novi Avion |
| **3. Third Party** (Act I, Luzon Strait) | You: a CL-1201 with 11 YF-23 and 11 Su-47 arrives at 0:45; 2 MiG 1.44 every 30 min. Red and Blue: 20 jets each, already fighting over the Bashi Channel | Win: each side has lost 15 units by 3:00. Bonus: the CL-1201 undamaged. Lose: the CL-1201 is lost | CL-1201 with its lasers and railgun, Su-47, MiG 1.44, PL-15, PL-10 |
| **4. Deep Water** (Act I, Philippine Sea and Guam) | You, all at the start: the K-278 Komsomolets and 2 Anchars, each with a Ka-29, over the Mariana Trench. Blue: a Virginia SSN, a Burke DDG and 2 P-8A from Guam. Red: 2 Type 039A, a Type 054A and a KQ-200 | Win: sink 4 ships or submarines by 4:00. Bonus: sink a submarine from each side. Lose: the K-278 is lost | K-278, Anchar, Ka-29, YJ-18, HHQ-16, HHQ-10 |
| **5. Sea Trials** (Act II, Strait of Malacca) | You, all at the start: Ulyanovsk carrier strike group 1 (the Ulyanovsk with its 40-aircraft wing, 2 arsenal ships, 4 Anchars) in the Andaman Sea. Red: a destroyer picket (2 Type 052D, 2 Type 054A) and a Type 093. Blue: a Virginia SSN and 2 P-8A from Singapore | Win: the Ulyanovsk and both arsenal ships through the strait into the South China Sea by 4:00. Bonus: sink 4 picket ships. Lose: the Ulyanovsk sinks | Ulyanovsk, Yak-141, Yak-44E, arsenal ship and its railguns, YJ-21, TLAM-V, SM-6, Navy TACMS |
| **6. Mriya Rising** (Act II, Panama and the Caribbean) | You: a CL-1201 with 11 YF-23 and 11 Su-47 at the start; every 30 min, your pick of 1 An-225 or 2 A380s, up to the group's 4 and 8. Blue: the Panama Canal, guarded by 8 F-35A and 2 Burke destroyers; 4 F-22A from the north at 1:30 | Win: destroy the locks at both ends of the canal and its 2 radars by 4:00. Bonus: lose no An-225. Lose: the CL-1201 is lost | An-225, KD-88, JSM, GBU-53, GBU-39 |
| **7. The Floating Island** (Act II, Southern Ocean) | You: Habakkuk with 24 X-32, 24 Mirage 4000, 12 MiG-29K and 4 EA-6B, 3 arsenal ships and 6 Anchars at the start; 4 Lavi or 4 Novi Avion every 30 min. Red: a surface action group and 2 Type 093 closing from the north. Blue: B-1B raids from Darwin every 40 min and a Virginia SSN. Red and Blue also fight each other | Win: Habakkuk survives 4:00. Bonus: sink a Type 055. Lose: Habakkuk sinks | Habakkuk and its railguns, X-32, MiG-29K, EA-6B ADVCAP, SM-3, ESSM, RAM, LRASM |
| **8. Lights Out** (Act II, East China Sea and Okinawa) | You: 4 MiG 1.44 with PL-17 and 4 YF-23 at the start; an A380 at 1:00. Blue: an E-767 and an E-2D off Okinawa, and Japan's radar sites on Miyako and Yonaguni. Red: 2 KJ-500 shadowing the Liaoning group | Win: shoot down 2 Blue and 2 Red radar planes and destroy the radar sites on Miyako and Yonaguni by 4:00 | PL-17, YJ-83K |
| **9. Three Fleets** (Act III, Central Pacific) | You, all at the start: Ulyanovsk carrier strike groups 1, 2 and 3, converging from three directions on a rally point west of Hawaii. Blue: 2 carrier strike groups from Pearl Harbor and B-1B raids. Red: a surface action group. **Truce** with Red until 2:30, while both of you fight Blue | Win: all 3 Ulyanovsks reach the rally point by 4:00. Bonus: sink a Blue carrier. Lose: 2 Ulyanovsks sunk | Ulyanovsk carrier strike groups 2 and 3 |
| **10. Arsenal Night** (Act III, Horn of Africa and the Red Sea) | You: 4 arsenal ships and 4 Yak-44E spotters in the Gulf of Aden, with 12 MiG-29K; a CL-1201 with 11 YF-23 and 11 Su-47 at 1:00. Blue: Camp Lemonnier in Djibouti, with 8 F-35A, and a Burke destroyer group offshore. Red: its Djibouti base, with 2 HQ-9B batteries and 2 Type 052D | Win: knock out both bases by 4:00: Camp Lemonnier's runway, Red's port and both fuel farms. Bonus: lose no arsenal ship. Lose: 3 arsenal ships lost | CPS |
| **11. Take Penghu** (Act III, Taiwan Strait) | You: Ulyanovsk carrier strike group 1 with Ka-29s and naval infantry, Habakkuk's air wing and a CL-1201 strike group. Red and Blue both contest Penghu | Win: by T+6:00, 800 naval infantry ashore and the air over Penghu held more than 50% of the time. Lose: the landing fails | Naval infantry |
| **12. Final Battle** (Arctic and the Bering Strait) | Your veterans plus waves every 30 min, coming down from the pack ice; both enemies at full strength | Win: destroy every command asset of Blue and Red. Lose: all of yours are destroyed | Everything |

## The final battle

Level 12 of every campaign is a three-way war in the Arctic, at the Bering Strait, the one region no other level visits, and it ends only when one side has destroyed the other two. Every side has all its technology, its veterans and a wave every 30 minutes, up to the on-map cap. Each has its reason to be there: Blue defends Alaska, Red pushes north to open the Arctic sea route, and the Grey Team falls back on the ice.

**The map.** The Bering Strait and the Chukchi Sea in July, from Anadyr in the west to Kotzebue in the east: the strait is open, but pack ice still lies across the north of the map. Blue holds western Alaska, with airfields at Nome and Kotzebue and radar sites at Tin City and Cape Lisburne. Russia lends Red its airfields across the strait, at Anadyr and Provideniya Bay, but stays out of the fight. Red's fleet comes up from the Bering Sea, and the Grey Team comes down from the edge of the ice. Little Diomede, in the middle of the strait, is contested and works as a radar site for whoever holds it.

**The ice.** Pack ice is new terrain, built with the Arctic theatre. Ships cannot enter it, except along an icebreaker's lane, and aircraft fly over it as usual. Submarines can slip under it, where only other submarines can find them, until they fire or come back out.

**Russian icebreakers.** At 3:00, two of Russia's Arktika-class nuclear icebreakers arrive for Red from the north-west, along the Chukotka coast. They are unarmed and count as Red units, so Blue and the Grey Team can sink them. Each cuts a lane through the pack at about 4 knots; ships of any side can use it, and it refreezes an hour later. That lets Red's ships reach the Grey Team through the ice, not only through the strait.

**Their cover.** Each icebreaker sails with a Type 052D destroyer and a Type 054A frigate close behind it in the lane, and a Type 093 searches under the ice ahead of them. J-16s from Anadyr and a KJ-500 patrol over the lanes while the icebreakers are in the ice, and the HQ-9B batteries in Chukotka cover the first stretch off the coast. Their heavy hulls take twice a destroyer's hits to sink. The escorts come from Red's surface action groups; the icebreakers add no strength points.

**Command assets** are this game's buildings. They are where waves arrive and where jets rearm, and destroying them is how you win.

| Side | Command assets |
| --- | --- |
| Blue Team | The 4 carriers and the airfields at Nome and Kotzebue; Blue's other squadrons fly in from the east edge, from Alaska's interior bases |
| Red Team | The 3 carriers, the airfields at Anadyr and Provideniya Bay, and a Rocket Force forward headquarters at Anadyr. From Russia's bases, Rocket Force batteries fire across the map and HQ-9B batteries guard the airfields |
| Grey Team | Habakkuk, the 3 Ulyanovsks and the 3 CL-1201s |

**Elimination.** When a side loses its last command asset, its waves stop and a 20-minute last-stand clock starts. When the clock runs out, or its last combat unit dies, the side is out and anything it has left withdraws. Nobody has to hunt down a last stray drone.

**Pacing**

- **0:00–1:00, opening.** Forces deploy and scout, and the first strikes go in.
- **Escalation.** Waves every 30 minutes to each side's surviving command assets, held back while a side is at the on-map cap.
- **8:00, the theatre runs dry.** Waves stop, so the war has to be finished with what is left. The last-stand clocks make sure it is.
- **The end.** The announcer calls each elimination ("Red Team has been eliminated"), and victory comes when two sides are out.

**Keeping it fair.** Each AI fights the other AI as well as you, choosing targets by threat, distance and opportunity. Both lean toward whichever side is ahead, which keeps a runaway leader, you included, under pressure. The no-ganging-up rule still applies, and any truce from the campaigns is over.

After a campaign, the final battle can be replayed at any time as a Total War skirmish (see Other modes). Once the world map exists, it can grow into a short Global War (see Taking the war worldwide).

## Taking the war worldwide

Yes, at two scales. Battles stay theatre-sized, about 570 by 400 nm like today's map, and a world map links them, as Command & Conquer 3: Kane's Wrath did with its turn-based Global Conquest mode ([source](https://en.wikipedia.org/wiki/Command_%26_Conquer_3:_Kane%27s_Wrath)).

**Why not one world-sized battlefield.** The world is about 38 of today's maps wide. A jet at 480 kt would need about 12 game hours to fly from San Diego to the Taiwan Strait, nearly 50 real minutes at 1×, and the simulation would have to step every unit on Earth at once.

**The world map: 19 regions**

| Region | Who starts there | What it adds |
| --- | --- | --- |
| Taiwan Strait | Red's mainland coast; Taiwan, under Blue's command | Today's battlefield and the invasion |
| East China Sea and Okinawa | Red's Zhejiang coast; Blue at Kadena and Japan's base at Naha | Today's Kadena theatre, extended west to Red's coast for Global War |
| Yellow Sea | Red at Qingdao and the Shandong coast | Red's North Sea Fleet and the Liaoning's home port |
| Southern Japan | Blue: Japan's Self-Defense Forces | An existing training theatre |
| Luzon Strait | Nobody; Taiwan's southern bases and northern Luzon on either side | The Bashi Channel, the gateway between the South China Sea and the Pacific |
| South China Sea | Red at Hainan and its Spratly island bases; Blue's Philippine partners | An existing training theatre |
| Philippine Sea and Guam | Blue at Andersen | An existing theatre; the carriers' sea |
| Central Pacific | Blue at Pearl Harbor | Blue's Pacific headquarters, a command asset |
| North Pacific | Blue's Alaskan air bases; Russia's Kamchatka bases, open to Red | Home of the F-22s and F-35As that fly to Kadena |
| Eastern Pacific | Blue at San Diego | Blue's home port, where new ships join the war |
| Australia and the Coral Sea | Blue at Darwin | A southern base for bombers and tankers |
| South Pacific | The Grey Team's atoll anchorages | Hide-and-seek with the Grey Team |
| Southern Ocean | The Grey Team's Habakkuk | Its lair: Habakkuk was first proposed as a ship made of ice, so it hides among the icebergs |
| Strait of Malacca | Nobody | Red's sea lane to the west; a chokepoint |
| Indian Ocean | Blue at Diego Garcia | Blue's bomber base |
| Horn of Africa and the Red Sea | Red's base and Blue's Camp Lemonnier, both in Djibouti | Red's overseas base, a few kilometres from Blue's |
| Panama and the Caribbean | Nobody | Blue's route from the Atlantic; a chokepoint |
| North Atlantic | Blue's Atlantic Fleet; Russia's Kola Peninsula bases, open to Red | Blue's reserve, many days from the fight |
| Arctic and the Bering Strait | Blue's airfields and radar sites in western Alaska; Russia's airfields in Chukotka, open to Red | The final battle, with pack ice; the short way between the Pacific and the Atlantic |

Five regions use theatres the training range already has (Taiwan Strait, East China Sea and Okinawa, Southern Japan, South China Sea, Philippine Sea and Guam); the other fourteen need new theatre maps, and the campaigns use thirteen of them. It is a sea and air war, so the interiors of the continents stay off the map.

**Global War: how it plays**

- **Turns.** Each turn is one day, and every side moves its task forces along routes between regions. A leg takes 1–5 turns: jets redeploy in 1–2 where they have bases or tankers, ships cover about 500 nm a day, Habakkuk crawls and the flying carriers are quickest.
- **Reinforcements keep your rule.** Each base sends a fixed package on a fixed schedule, for example a destroyer from San Diego every 3 days, 4 F-22s at Kadena every day, or 4 X-32s from Habakkuk every day. Lose the base and its packages stop.
- **Battles.** When rival task forces meet in a region, you fight it in real time on that region's theatre map with exactly the forces present, or auto-resolve it from the strength ratings. Battles between the two AIs always auto-resolve, and survivors and veterans return to the world map.
- **Chokepoints.** Holding Malacca, Panama, Bab-el-Mandeb or the Bering Strait slows or exposes rival packages that pass through. That is a bonus, never extra units.
- **Russian bases.** Red can stage through any of them, from Vladivostok and Kamchatka to Chukotka and the Kola Peninsula, to rearm, refuel and repair, so it can take the Arctic route into the North Atlantic. They send no packages and are not command assets, and Russia never fights.
- **Victory.** Destroy every command asset of both other sides, wherever it is. For Blue: Pearl Harbor, San Diego, Kadena, Andersen, Taiwan's air bases and its carriers. For Red: the mainland air bases, Rocket Force headquarters, Hainan, Djibouti and its carriers. For the Grey Team: Habakkuk, the 3 Ulyanovsks, the 3 CL-1201s and the atoll anchorages.
- **Length.** About 20–30 turns, with perhaps 6–10 battles played in real time. One review of Kane's Wrath put a single Global Conquest game at 3–4 hours even with most battles auto-resolved ([review](https://www.gamesradar.com/command-conquer-3-kanes-wrath-11/3)).

**What it changes in the campaigns**

- **No region twice in a campaign.** Every level of a campaign is fought in a different region, so the campaigns use 18 of the 19 regions and need thirteen new theatre maps, built with their levels ahead of the rest of Global War. Only the North Atlantic waits for Global War.
- **A world map between levels** shows how far the war has spread and where the next level is.
- **The finale, in two steps.** Ship Level 12 first as the single decisive battle outlined above. Once Global War works, Level 12 becomes a short Global War of about 10 turns, starting from the world the campaign left behind, so the all-out final battle spans the globe.

**What it adds to the code**

- **A world layer:** the map, routes and turns, a strategic AI for each side, auto-resolve from the strength ratings, and a world save. Today's five-day war already carries losses and missile stocks from day to day (CAMP), which is the seed of it.
- **Fourteen new theatres, thirteen of them built with the campaigns, the Arctic's with pack ice:** coastline data clipped to each one (public-domain and simplified, to keep the single file small), plus bases and each side's home positions in the theatre table (LAB\_TH).
- **No change to the battle simulation's scale,** so today's performance work still applies.
- **A ninth phase** in the build plan, after balance and performance.

## Objective types

Twelve objective types cover all 36 levels, and seven of them are built from things the game already tracks. Each level combines primary objectives (all required), bonus objectives (medals), lose conditions and a time limit. Triggers can add objectives mid-level, such as "bring the bombers home".

| Objective | What it asks | Built from | Levels |
| --- | --- | --- | --- |
| Hold the air | Hold the air over a zone for a share of the time | Today's air-share counter (S.leakMin), for any zone and side | Blue 1 and 11; Red 11; Grey 11 |
| Land or deny troops | Get N troops ashore, or keep the enemy under N | The landing (S.land, onShore) | Blue 11; Red 11; Grey 11 |
| Sink ships | Sink N ships of a type, or a named ship | The kill log | Blue 5, 6, 7 and 10; Red 4, 5, 6 and 10; Grey 4 |
| Destroy targets | Destroy named radars, batteries, launchers, runways or fuel farms | Today's strike targets | Blue 4; Red 8 and 9; Grey 6, 8 and 10 |
| Hunt support aircraft | Shoot down radar planes and tankers | Red's hunt plans (cmdPlanHunt) | Red 2; Grey 2 and 8; a bonus in Blue 2 |
| Protect a unit | Keep a named unit alive | New | Blue 2 and 8; Red 6; Grey 4 and 7 |
| Protect sites | Keep N of M sites working | New | Blue 3; Red 3 and 7 |
| Survive | Last until a set time | The clock | Blue 8; Red 7; Grey 7 |
| Kill count | Score N kills before your losses reach a limit | The debrief figures (battleResult) | Red 1; Grey 1 |
| Escort or escape | Get named units into a zone or off a map edge | New | Blue 5 and 9; Red 5; Grey 2, 5 and 9 |
| Make both pay | Each enemy side loses N units | The kill log, split by side (new) | Grey 3 |
| Eliminate | Destroy every command asset of a side | New | Every Level 12 |

## Army sizes, deployment and the reinforcement clock

Armies grow act by act, from about 15 units a side in Act I to the on-map cap in the invasions and the final battle. Each level decides whether its forces all start on the map or arrive on a clock.

| Stage | Units per side | Example |
| --- | --- | --- |
| Act I | 10–25 | First Contact: 13 Blue units against 24 Red jets arriving over 2 hours |
| Act II | 20–60 | Shield: a carrier group with 17 aircraft, Andersen's 24 F-22A and a DDG every hour |
| Act III | 60 up to the cap | Three Fleets: 3 Ulyanovsk carrier strike groups, with 21 ships and 132 aircraft |
| Invasions and the final battle | The cap: about 150 aircraft and 30 ships on the map at once | The full orders of battle (Blue 450 fighters, Red 360, Grey 392) feed the waves |

| Deployment | How it works | Best for |
| --- | --- | --- |
| All at the start | Everything is on the map at 0:00, and losses are permanent | Puzzle levels: strikes, escapes, hunts |
| Waves | A timetable: first arrival, interval, package, number of waves, arrival point | Defence, attrition, the final battle |
| Mixed | A start force plus waves | Escalating levels and the invasions |

**Reinforcement clock rules**

- **Warning, then arrival.** Each wave shows on the clock 15 minutes ahead, then the announcer calls it in: "Reinforcements have arrived: 4 × F-35C at the carrier."
- **Arrival points.** Waves arrive at a command asset or a map edge. If the asset is gone they divert, and with nowhere left they are lost.
- **Interception.** Waves coming in from a map edge can be caught on the way.
- **On-map cap.** Each side has at most about 150 aircraft (drones included) and 30 ships on the map at once. A wave waits in the queue until losses make room, which keeps three armies running smoothly on a tablet.
- **Difficulty** scales the AI's waves: Easy makes them 25% smaller; Hard makes them 25% bigger and 20% more frequent. This generalises today's RES setting for Red's second echelon.
- **Package choice in a few levels.** At some waves you pick one of two packages: 2 F-22A or 2 F-35A (Blue 2), 4 J-10C or an HQ-9B battery (Red 3), an An-225 or 2 A380s (Grey 6), 4 Lavi or 4 Novi Avion (Grey 7). It gives a taste of C&C's build sidebar without an economy.

## Balance of forces

All three sides now field about 1,450 strength points at full strength, so no side wins on numbers alone. The Grey Team's new fleets took it from 999 points to 1,447, and Blue and Red were scaled up to match: Blue from 846 to 1,447 and Red from 803 to 1,443.

*(Chart in the doc, from FORCES.oobStrength in forces-balance.js: strength points at full strength. Blue 1,447 (fighters 1,010, support 245, ships 192); Red 1,443 (828, 342, 273); Grey Team 1,447 (799, 176, 472). Before 3 December: Blue 846, Red 803, Grey Team 999.)*

Fighters went from 230 to 450 for Blue, from 204 to 360 for Red and from 300 to 392 for the Grey Team. The sides stay different at equal strength: 70% of Blue's points are fighters, a third of the Grey Team's are ships, and Red has the most support aircraft and drones.

**How strength is counted.** Each unit has strength points, like a C&C unit cost that is never spent. They are starting values to tune with test battles. Ground forces, landing ships, and the tankers and bombers each level sets are not counted.

| Class | Points per unit |
| --- | --- |
| Fighters | Stealth 3 (F-22A, F-35A/B/C, J-20, J-35, YF-23, X-32); advanced 2 (F/A-18E/F, F-15EX, F-15J, F-16V, J-16, J-10C, J-15, J-15T, Su-47, MiG 1.44, MiG-29K, Mirage 4000, F-16XL); light 1.5 (F-CK-1, F-20, Lavi, Novi Avion, Yak-141) |
| Support aircraft | Radar planes 3; jammers 2; strike jets and sub-hunting planes 1.5; combat drones 1; helicopters 0.5 |
| Ships and flying carriers | Habakkuk 20; CL-1201 15; arsenal ship 12; Nimitz, Fujian and Ulyanovsk 10; Shandong and Liaoning 8; Ticonderoga, Type 055 and Anchar 6; destroyers and nuclear submarines 5; Izumo-class 4; frigates, An-225s and diesel submarines 3; A380 2; corvettes 1 |

**What was added on 3 December**

| Side | Added |
| --- | --- |
| Grey Team | 2 more CL-1201 strike groups; 4 more arsenal ships and 8 more Anchars, to escort the two Ulyanovsks that used to sail with Habakkuk |
| Blue Team | Carrier Strike Groups 3 and 9; Andersen's 24 F-22A; Taiwan's air force from about 40 to 120; Japan's F-15Js from about 30 to 54 |
| Red Team | J-20 from 48 to 96 (with 288 GJ-11), J-16 from 60 to 96, J-10C from 24 to 96, J-16D from 6 to 12; 2 surface action groups; Type 039A from 12 to 18 |

**Blue against Red, from today's tests.** With Red's second echelon on, Red won 6 of 7 hands-off battles against a passive Blue, holding the air 56–89% of the time; without it, Red won none of 8. Played hands-off as Red, Red won about 1 in 3. These runs used the old forces, so every pairing needs testing again at the new strengths.

**How to keep it balanced without an economy**

1. **Equal strength budgets.** In a three-way level each side gets the same budget by default, and difficulty moves the AI's budget up or down.
2. **Tune the ratings, not the orders of battle.** If a unit wins too often, its points go up, so levels hand out fewer of it.
3. **Keep each side's limits.** Blue's readiness rates and distant bases, Red's weaker jets one for one, and the Grey Team's lack of land bases and slow Habakkuk keep the sides different at equal strength.
4. **Let the third party profit, within limits.** The Grey Team's AI strikes after Red and Blue have fought each other, and the lean-toward-the-leader rule stops any side from running away with the war.

**How we will know it is balanced**

- **AI-only runs:** 20 three-way final battles per setup, with fixed random seeds and no player. At Normal, each side should win 25–40% of them.
- **Scripted runs of every level,** playing the player's side with a simple script, as the handoff suggests.
- **Exchange ratios by pairing** (YF-23 against J-20, for example), logged in the debrief, to catch any unit that is far too strong or too weak.
- **A playtest of each campaign** at Normal, on a tablet and on a computer.

## Technology unlocks

Each campaign unlocks its side's units and weapons level by level, in the order of the New tech column in its table. Blue and Red follow the handoff's order: fighters and SAMs, then radar planes and tankers, jamming, ship strike, submarines, missile defence, drones and finally the full invasion, with Taiwan's and Japan's forces joining Blue in Levels 3 and 6. The Grey Team unlocks its giants one by one, from the A380 in Level 1 to Habakkuk in Level 7.

**Rules**

- **Unlocks stay unlocked** for the rest of that campaign. Replaying a level uses that level's own set, so balance holds.
- **Enemies are not limited by your unlocks.** Each level sets what the enemy fields, so a Blue player meets the arsenal ships in Level 8 long before anyone can command them.
- **Total War skirmish** has everything.
- **The Armory screen** between levels shows each new unit with its drawing and record, reusing the black-and-white renders from the In-Game Planes reference. The first time you meet an enemy type, it gets an intel card too.

**Fallbacks.** A unit whose weapon is still locked carries the older one, so no unit is ever unarmed.

| Locked weapon | Carried instead |
| --- | --- |
| SM-6 | SM-2 |
| LRASM | Harpoon |
| PL-17 | PL-15 |
| YJ-21 | YJ-18 |
| YJ-12 | YJ-83K |
| CPS | Navy TACMS |

**The Grey Team's missiles.** Every never-built design carries Red's or Blue's current missiles in place of the ones it was designed for, as forces-grey-team.js sets. In the Blue and Red campaigns the Grey Team always has them. In its own campaign each upgrade unlocks with the unit that first carries it, or later (KD-88 in Level 6, PL-17 and YJ-83K in Level 8); until then a design carries the missile it was built for, which the file keeps for this.

| Designed to carry | Carries in this game |
| --- | --- |
| R-77, R-73, R-37 | PL-15, PL-10, PL-17 |
| AIM-120, AIM-7 Sparrow, Super 530D | AIM-120D |
| AIM-9, Python 3, Magic 2 | AIM-9X |
| Kh-59M, Kh-31A | KD-88, YJ-83K |
| AGM-65 Maverick, AM39 Exocet | JSM, LRASM |
| Mk 82 and Mk 117 bombs | GBU-53, GBU-39 |
| Granit, Moskit | YJ-21, YJ-18 |
| Uragan, Kinzhal (ship SAMs) | HHQ-16, HHQ-10 |
| Tomahawk, SM-2 | TLAM-V, SM-6 |

## What makes it feel like Command & Conquer

Almost everything that makes C&C feel like C&C carries over. Base building and harvesting are dropped on purpose, and so, by your choice, are support powers, superweapons and heroes; the reinforcement clock and strategic sites take their place. The Work column says whether each piece reuses code the game already has.

| C&C feature | In this game | Work |
| --- | --- | --- |
| Faction campaigns with briefings | Three campaigns of 12 levels; a briefing screen per level with a map, objectives and intel (today's briefing screen, briefFor) | Adapt existing code |
| Objectives that change mid-mission | The Objectives card, with triggers that add new objectives (objHtml) | Adapt existing code |
| Base building and harvesting | Replaced by sorties, the reinforcement clock and strategic sites | Left out |
| Build sidebar | A command sidebar: your forces by tab and the wave clock (today's force tabs), with a package choice at a few waves | Adapt existing code |
| EVA announcer | Announcer lines for each side as text toasts now, voiced later (say, toast) | Adapt existing code |
| Radar minimap that needs a radar building | A minimap fed by your radar planes and radars | New |
| Fog of war | Strict for every side: each sees only its own sensors' picture, with last-seen markers (computeSeen, built for Blue today) | Adapt existing code |
| Superweapons with a public countdown | Left out by your choice; Rocket Force, B-1B and arsenal-ship strikes are ordinary units | Left out |
| Support powers | Left out by your choice | Left out |
| Veterancy chevrons | Ranks, and veterans who carry over between levels | New |
| Commando hero | Left out by your choice | Left out |
| Control groups and attack-move | Group buttons, the Sweep order, select-all-of-type (carrier-group selection exists) | New |
| Capturable tech buildings | Strategic sites that give bonuses | New |
| Score screen and medals | The debrief, with stars, kills, losses and promotions (aarHtml) | Adapt existing code |
| Skirmish against the AI | Total War: any side, two-way or three-way (built on the combined-arms mode) | Adapt existing code |
| Difficulty levels | Easy, Normal and Hard scale the AI's waves and aggression | New |
| Cutscenes | Illustrated briefing cards drawn with the game's own unit drawings | New |
| Music and sound | Text announcer first; voice, music and sound added later | New |
| Multiplayer | Out of scope | Left out |

## Other modes

The campaigns replace One battle and the Five-day war on the menus. Both return as free play once a campaign is won (Blue, Red or the Grey Team), beside the Total War skirmish and the final battle's replay; the quick tour of the controls, which started One battle, does not return. The tutorial and training range stay, so new players still learn the systems first.

| Mode | What it is |
| --- | --- |
| Campaigns | Blue and Red are open from the start; the Grey Team campaign opens once either is won |
| Total War | Skirmish: choose your side, the theatre, two-way or three-way, army size, deployment (all at the start or waves) and each AI's difficulty |
| Global War | The whole world: a turn-based map of 19 regions, with battles fought in real time or auto-resolved; destroy both other sides' command assets everywhere to win |
| Guided tutorial | Today's 9 Blue and 7 Red chapters, plus Grey Team chapters on trapeze launches, lasers and aiming the arsenal ships |
| Training range | Today's lessons and mini battles, plus Grey Team lessons |
| Saves | Campaign progress (unlocks, medals, veterans) kept on the device; today's 3 slots, autosave and .fsave export carry on for saves in mid-level; a Global War saves at the end of every turn |

## What has to change in the code

The biggest job is making the engine three-sided. Everything else is new data and new layers on top of the simulation that already exists.

| Change | What it involves | Risk |
| --- | --- | --- |
| A third side | Units get side 'grey', as the unit pack already marks every never-built design, whatever its country of origin. About 350 places test for a named side ('blue' or 'red'), and 111 more ask whether the player is Red (redPlay). The 41 that compare two units' sides already work | High |
| Blue commands Taiwan and Japan | Taiwan's and Japan's forces, AI allies today (the ROC and JP pools), become Blue units the player commands, and their bases become Blue command assets | Medium |
| A sensor picture per side | The picture is built for Blue only (blueSensors, S.seen, blueSees), and Red's tracks are worked out separately (redTrack). Each side needs its own, and Blue's view of Red's command decisions goes | High |
| Messages and debrief for each viewer | Message kinds are written from Blue's view and flipped for Red (say, sayBlue); the debrief pairs two sides (pair, RV) | Medium |
| Hostility table | One hostile(a, b) check driven by a table, so a truce can start and end at set times | Low |
| Level loader | A LEVELS table drives newGame and spawns forces from data, by group from the orders of battle (FORCES.oob), reusing the mini-battle builders (labBattleBuild, labCombinedBuild) and theatres (LAB\_TH, which needs a home for the third side and thirteen new theatres) | Medium |
| Objective evaluator | Replaces the fixed WIN rule in checkEnd and battleResult, and drives the Objectives card | Medium |
| Wave scheduler | Merges Blue's relief sorties (S.inbound) and Red's second echelon (stepRsqReserve) into one timetable per side, with the HUD clock, the package choice and the on-map cap | Medium |
| Tech filter | Filters TYPE and WPN by the level's unlocks, with fallbacks and the Grey Team's old loads | Low |
| Grey Team units | Brings the unit pack (forces-units.js, forces-flying-carriers.js, forces-new-units.js, forces-grey-team.js, forces-balance.js, forces-railguns.js) into TYPE and WPN, with new mechanics: trapeze launch and recovery, drone racks, lasers, the railguns (airborne on the CL-1201, heavy on the ships), the remotely aimed arsenal ships, Habakkuk and the Ulyanovsks as bases. The CL-1201 and Habakkuk have loads in the pack but are not yet units | High |
| Grey AI commander | A Grey commander built on the patterns of stepCommand and stepBlueCmd, with vulture targeting. Both existing AIs must also learn to handle a second enemy | High |
| Campaign layer | Level select, progress kept on the device, veterans carried over, the Armory screen | Low |
| Interface | Layouts for tablet and computer screens, with mouse, keyboard and touch input; command sidebar, wave clock, control groups, rank chevrons; every unit drawn in its team's colour, the Grey Team in violet | Medium |
| Performance | Three armies at once, from orders of battle up to twice today's: the on-map cap, spatial grids for aircraft and missile scans, and batched sprite drawing (the handoff's §7.4 list) | High |
| Map | Extend the map east for the Grey Team's ocean | Low |
| Sea ice | Pack ice for the Arctic theatre: ships cannot enter it, and a submarine under it is hidden from all but other submarines; icebreakers cut lanes through it that refreeze an hour later | Medium |
| Russian bases | A Russian base that Red uses counts as Red's for every rule; Russia has no units of its own | Low |

A level would be one data object. The Grey Team's Level 9, with its truce, would read:

```js
{ id:'G9', name:'Three Fleets', player:'grey', act:3, theatre:'central-pacific',
  sides:['grey', 'red', 'blue'],                        // everyone hostile to everyone…
  truces:[{a:'grey', b:'red', from:0, until:150}],      // …except Grey and Red until 2:30
  start:{grey:{groups:['g-uly1', 'g-uly2', 'g-uly3']},  // groups from FORCES.oob
         blue:{groups:['b-csg3', 'b-csg9']},
         red:{groups:['r-sag1']}},
  waves:{blue:[{at:60, every:60, units:{B1B:2}}]},
  win:[{type:'reach', units:{ULY:3}, zone:'rally', by:240}],
  bonus:[{type:'sinkShips', cls:'CVN', n:1}],
  lose:[{type:'unitsLost', cls:'ULY', n:2}],
  unlocks:['g-uly2', 'g-uly3'] }
```

## Build plan

| Phase | What it delivers | Gate to pass before the next phase |
| --- | --- | --- |
| 0. Three-sided core | Side 'grey', hostile(a, b), a sensor picture per side | A three-way skirmish of existing units runs a 2-hour soak without errors |
| 1. Level loader and objectives | LEVELS table, forces from data, objective evaluator | Blue 1 and Red 1 play from start to finish |
| 2. Waves and the command sidebar | Wave scheduler, wave clock, sidebar, control groups | Blue 2 runs on waves, with its clock on the HUD |
| 3. Grey Team units and AI | Unit pack in TYPE and WPN, trapeze, lasers, Grey AI | Grey Team levels 1 to 4 are playable |
| 4. Campaign layer | Tech filter, Armory, saved progress, veterans | Act I is complete for all three sides |
| 5. Content | All 36 levels, with 13 new theatres and sea ice | Every level ends with a result in hands-off and scripted test runs |
| 6. C&C polish | Ranks, announcer, medals, briefing cards | A playtest on a tablet and a computer finds no blocking problems |
| 7. Balance and performance | Strength ratings, on-map caps, spatial grids, batching | The final battle holds its frame rate at 4× on a mid-range tablet |
| 8. Global War | World map, turns, auto-resolve, the last theatre | A 20-turn Global War plays from start to finish |

The three-sided core goes first because every other piece touches it, and it is the riskiest change. Each phase keeps the handoff's working rules: work on a copy, edit by exact search-and-replace, syntax-check after every patch, and test headless with Playwright, including the existing tutorial and training range. Global War comes last, because it needs the strength ratings and working theatre battles; the thirteen new theatres the campaigns use are built earlier, with the levels.

## Your decisions

Your answers of 2 and 3 December 2026, all now worked into this outline.

| Decision | Your answer |
| --- | --- |
| Game file | A new file that starts as a copy, so Falcon Sweep stays playable |
| Title | Divide & Conquer: Indo-Pacific |
| Name of the third side | Grey Team, drawn in violet |
| Unit colours | One colour a side, from `FORCES.TEAMS`: Blue `#8FB9CE`, Red `#E8825C`, Grey `#B79BEA`. Every unit, ship, battery and weapon is drawn in its team's colour, whatever palette its own drawing was made in |
| Place names | Real names everywhere, story text included |
| Levels per campaign | 12 per side, 36 in all, the final battles included |
| When the Grey Team campaign opens | After the Blue or Red campaign is won |
| Veterans | Carry over from level to level |
| Scripted truces | Yes, and the number varies by campaign |
| Wave packages | A choice of two packages in only a few levels |
| Strategic sites | Yes, bonuses only |
| Support powers and superweapons | Neither |
| Pause | Pause and give orders |
| Grey Team flagship base | Habakkuk |
| Grey Team forces | Three Ulyanovsk carrier strike groups, Habakkuk's super carrier group and three CL-1201 strike groups; every never-built design stays Grey |
| Grey Team missiles | Upgraded to Red's and Blue's current missiles |
| Taiwan and Japan | Count toward Blue, commanded by the Blue player |
| Strength of the three sides | Blue and Red scaled up to match the Grey Team |
| Balancing three-way battles | Equal strength budgets, shifted by difficulty |
| CL-1201 load | 11 YF-23 and 11 Su-47, from your updated unit file |
| Going worldwide | A world map and Global War over map-sized battles |
| Campaign finale | A single battle first; a short Global War once that mode exists |
| One battle and Five-day war | Off the menus; back as free play once a campaign is won, without the quick tour (decided 5 December 2026) |
| Fog of war | Strict for every side; Blue no longer sees Red's command decisions |
| Hero units | None |
| Sound | Text announcer now, voice and sound later |
| Regions | No region twice in a campaign, so each level feels different |
| Platform | Tablet and computer, not phone |
| Final battle | In the Arctic, at the Bering Strait |
| Russian bases | Red can use any Russian base or asset, in any level; no Russian forces fight |
| Russian icebreakers | Two in the final battle, arriving mid-battle with an escort and air cover |
| Ship railguns | Heavy railguns on Habakkuk and the arsenal ships |

**Assumptions to confirm**

- **Three Ulyanovsks in all.** I read "three Ulyanovsk carriers" as the total, so the two that sailed with Habakkuk now lead carrier strike groups 2 and 3, and Habakkuk's group has none.
- **Each CL-1201 strike group keeps 4 An-225s and 8 A380s,** as forces-grey-team.js has it, so the Grey Team has 12 An-225s and 24 A380s.
- **Each CL-1201 carries 11 YF-23 and 11 Su-47,** as the same file has it, not the 8 and 8 you answered on 2 December.
- **Where the extra strength comes from.** Blue gets two more carrier strike groups, Andersen, and Taiwan and Japan at fuller strength; Red gets a bigger air force, two surface action groups and more submarines. Other mixes could reach the same totals.
- **Truces:** one for Blue, two for Red and one for the Grey Team.
- **No region twice, per campaign.** Two campaigns can share a region, but no campaign returns to one. Level 11 stays in the Taiwan Strait for all three, and the final battle goes to the Arctic.
- **The Arctic means the Bering Strait.** The final battle is fought where the Pacific meets the Arctic Ocean, in July. The strait is open then, but pack ice still lies across the north. Out on the polar ice, the fleets would find almost no open water.
- **Russian assets mean what the bases hold.** Runways, ports, fuel, munitions and repairs. Russian ships and aircraft take no part, except two unarmed icebreakers in the final battle, and Blue and the Grey Team can strike Red at Russian bases.
- **The levels already set Red's forces.** Only the final battle needed Russian bases, so no other level changed. Total War and Global War use them wherever the map has Russian territory.
- **Two levels move to the East China Sea.** With the final battle gone from it, Red's Carrier Killer and the Grey Team's Lights Out move there from Southern Japan. That keeps today's Kadena theatre in the campaigns.
- **Railguns on two ship types.** I read "the ships" as Habakkuk (4 railguns) and the arsenal ships, whose two mounts I had read as 155 mm guns (2 each). The Ulyanovsks and Anchars could get them too.
- **Strength ratings unchanged.** Habakkuk (20) and the arsenal ship (12) already rate as the strongest ships. If the Phase 7 runs show the railguns tip the balance, Blue and Red scale up, as you decided for the Grey Team.

## Sources

- Operation\_Falcon\_Sweep.html, the game file (unit tables, theatres, side checks and the systems named above)
- Operation Falcon Sweep handoff (architecture, balance notes and the proposed level schema)
- The unit pack: forces-units.js and forces-flying-carriers.js, forces-new-units.js (2 December) and forces-grey-team.js (3 December), with the stats, loads, orders of battle and the Grey Team's missile upgrades
- forces-balance.js (3 December), the balanced orders of battle and strength ratings behind this outline
- In-Game Planes, Ships and Equipment, the reference of every unit and drawing
- [Command & Conquer 3: Kane's Wrath](https://en.wikipedia.org/wiki/Command_%26_Conquer_3:_Kane%27s_Wrath), Wikipedia, on Global Conquest
- [Command & Conquer 3: Kane's Wrath review](https://www.gamesradar.com/command-conquer-3-kanes-wrath-11/3), GamesRadar, on how long a Global Conquest game runs
- [Carrier Strike Group 3](https://www.airpac.navy.mil/Organization/Carrier-Strike-Group-3), Naval Air Forces Pacific, on USS Abraham Lincoln and Carrier Air Wing 9
- [Carrier Air Wing 11](https://www.airpac.navy.mil/Organization/Carrier-Air-Wing-CVW-11/quot/About-Us/), Naval Air Forces Pacific, on Carrier Strike Group 9 and USS Theodore Roosevelt
- [Late July 2026 Arctic Sea Ice Update](https://alaskaclimate.substack.com/p/late-july-2026-arctic-sea-ice-update), an Alaska climate newsletter, on the pack ice north of 70°N around Alaska in late July
- [How climate change is affecting Alaska's military radar stations](https://www.npr.org/2019/02/25/697615977/how-climate-change-is-affecting-alaskas-military-radar-stations), NPR, on the Tin City and Cape Lisburne radar sites
- [Dong Feng-26 (DF-26)](https://missilethreat.csis.org/missile/dong-feng-26-df-26), CSIS Missile Threat, on its 4,000 km range and the anti-ship DF-26B
- [Yonaguni Detachment of the 53rd Warning Squadron](https://www.mod.go.jp/asdf/news/uploads/docs/20220401-2en.pdf), Japan Air Self-Defense Force, on the radar sites on Miyako and Yonaguni
- [Why Did China and Russia Stage a Joint Bomber Exercise near Alaska?](https://www.csis.org/analysis/why-did-china-and-russia-stage-joint-bomber-exercise-near-alaska), CSIS, on Chinese and Russian bombers flying from the same Russian base in July 2024
- [Chinese Air Force Deployment to Russian Arctic](https://roles.rcast.u-tokyo.ac.jp/en/publication/20240802), ROLES, University of Tokyo, on Chinese Y-20s seen at Anadyr
- [Provideniya Bay Airport](https://en.wikipedia.org/wiki/Provideniya_Bay_Airport), Wikipedia, on the Cold War fighter base closest to the United States
- [WNUS Rail Gun](https://navweaps.com/Weapons/WNUS_Rail_Gun.php), NavWeaps, on the 32 MJ railgun's range of about 110 nm and why the Navy cancelled it
- [The Navy Finally Pulls the Plug on the Railgun](https://www.military.com/daily-news/2021/07/02/navy-finally-pulls-plug-railgun.html), Military.com, on its Mach 7 rounds
