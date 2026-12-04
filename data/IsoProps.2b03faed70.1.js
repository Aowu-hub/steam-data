
/* ================= 🌳 IsoProps — shared 2.5D props on the IsoKit grid (ip-1 · ip-3, 🌳 IsoProps chat, 2026-11-17) =================
   ONE catalogue of houses · shops · trees · decor · landmarks drawn in code, that every IsoKit game picks from (🧳 Avateer · ⚔️ AvataRealm ·
   🏰 TD-Stories · 🏡 Family Room …). IsoKit = the engine (ground, camera, frame); IsoProps = the art on top. Plan: Drive "IsoProps — full plan.md".
   Page:  include('IsoProps') AFTER include('IsoKit'). Global `Props`. Pure canvas, no emoji in the art, no server tags in this file.
   Built from Test Harness/isoprops/kit (10_ip_head · 20_ip_core · 21_ip_catalogue · 28_ip_need · 29_ip_tools · 30_ip_api · 40_ip_town · 90_ip_export) by build_isoprops.py — never edit IsoProps.html by hand.
   📦 ip-4a ENGINE + ONE FILE PER LOOK (Aowu 2026-11-17 "engine + per-look"): this file = the engine + the 🏘️ village / 🌴 jungle starter set every look falls back to;
     each look is its own small file IsoLook_<name> (kit/looks/<name>.js): jungle (🇹🇭 inn · forge · plaza) · cherry · desert · snow · farm · grow · lava · coral · moon · castle.
     Pages still write ONLY include('IsoProps'), then   Props.need(['coral', 'castle'], start)   (or  await Props.need([...]) ) before using those looks / props.
     The 📲 offline app + the tests have every file inline → need() answers at once. Online the files load on demand (Code.gs INCLUDE_LAZY_ → Props.sources).
     A look / prop used before its file is there → ONE console warning (look falls back to the village buildings; Props.fileOf(key) names the file).
     🔁 ip-4a only: jungle + farm + grow still come with include('IsoProps') online too, until 🏰 TD-Stories + 🧳 Avateer call Props.need.
     Props.need(names, cb) · Props.has(name) · Props.files() (loaded) · Props.FILES (all) · Props.fileOf(key)
   🏰⚔️ ar-1 AVATAREALM SIDES (look files realm · raptor · bolt; Props.need(['raptor']) brings realm first — Props.DEPS):
     Props.AR = {TEAMS, TEAM_ORDER, TEAM_PAT, SLOTS, SLOT_ORDER, SIDES, BUILD_STEPS, FLOORS, key(side, slot), slotOf(key), sideOf(key), set(it, {team, build, kerb}, map)}
     a building = '<side>_<slot>' (raptor_house …, same foot + door for every side) · options {team: 'red' | any hex, build: 0 | 33 | 66 | 100, kerb: false}
     (= the same in pal) → 🎨 team colour + 🧵 team PATTERN on bands · banners · flags · ground kerb · 🏗️ the same model cut in scaffolding · cond 'ruined' = destroyed
     🪙 coinrock + 🧱 bricktree (states full · half · empty, recoloured by look.res) · 🟩 Props.AR.FLOORS[side].paint(g, q, s, i, j) = territory tile painter
   🧱 ar-4 WALLS · GATES · ⭐ SHRINE · 💎 GEM ORE (AvataRealm R2):
     a wall = ONE 1 × 1 piece per cell whose STATE = the neighbours it joins ('0' … '15', bits E 1 · S 2 · W 4 · N 8 — the model rebuilds per state)
     Props.AR.wall(map, side, i, j, {team, tall}) places one + re-joins the 4 cells round it · AR.wallLine(map, side, cells, {team, tall, towers: n}) ·
     AR.gate(map, side, i, j, {team, tall, state: 'closed' | 'open'}) (turn picked from the walls round it; open = walkable — WHO may pass is the game's rule) ·
     AR.wallOff(map, it) removes + re-joins · AR.rejoin / wallMask / wallKindOf / WALLS[side] = {wall, gate, tallwall, tallgate} · any side's walls join each other
     keys <side>_wall · <side>_gate · 🏯 <side>_tallwall (rampart + towers at corners · T · ends, v 1 = tower on a straight piece) · <side>_tallgate (gatehouse)
     same {team, build: 0 | 33 | 66 | 100} options + cond 'ruined' (broken, still blocks until wallOff)
     ⭐ realm_shrine (2 × 2, walk-on): {team} = owner (none = neutral) · {by, cap: 0–100} = who is capturing (ring fills, their flag climbs) → AR.set(it, {by, cap}, map)
     💎 gemore (1 × 1, blocks, states full · half · empty, v 0 crystal rock · 1 geode · 2 meteor chunk) — recoloured by the look's res.gem
     🧗 <side>_tallwall: it.stand = the rampart top (archers who "man the wall" stand here, z 30 px)
   🐾 ar-7 WILD REALM (AvataRealm R2b) — await Props.need(['wild']) (brings realm) · the skin follows the MAP look (jungle / raptor / lava / grow → vine cave ·
     coral → coral grotto · moon / bolt → crater burrow · any other look → old stone ruin; no look = the default jungle look) or {pal: {skin}} · nothing here draws a creature (CreatureKit does):
     🕳️ wild_den (2 × 2, door = the cave mouth) states sleep · awake · empty · claimed ({team} → a team totem)
     👑 wild_lair (3 × 3 landmark, WALK-ON arena, entrance [1.5, 3]) states sleep · awake · beaten — camera-side pillars stay low on every turn
     🏺 wild_relic (1 × 1 stand by the House) states empty · gold · silver · bronze · v 0 Dragon Heart · 1 Titan Tusk · 2 Phoenix Feather
     ✨ wild_drop (1 × 1 walk-on dropped relic) states gold · silver · bronze · v = relic · ⚠️ wild_warn (1 × 1 walk-on flat mark) states path · stomp, turn = direction
     🥚 wild_egg (1 × 1) states whole · crack · hatched ({team} = owner ring)
     overlays the GAME paints (to = (x, y, zPx) → [sx, sy], e.g. from V.toScreen): Props.AR.WILD.fightRing(g, to, cx, cy, r, zoom, {mode: awake | truce | heal | aurora, t})
       · beam(g, to, x, y, zoom, team, {t, fade, h, w}) · shield(g, to, cx, cy, r, zoom, {kind: aurora | team, team, t, fade}) · relic(g, x, y, k, kind, medal, lit) · SKIN · skinOf · RELICS · MEDAL

     🍳🍽️ ip-4b SIDES ① (AvataRealm matchup ①) — await Props.need(['kitchen', 'horde']) (each brings realm) · keys kitchen_<slot> · horde_<slot> (same 11 slots + footprints as raptor / bolt):
     🍳 Kitchen Crew on 🌸 cherry (food cart → diner → Grand Restaurant · Prep Kitchen · Scooter Garage · Crêpe-pan Launchpad · Soup Kitchen · Oven Works · Pepper-mill Tower · Apron Closet · Recipe Library · Pantry Cellar · Herb-garden Coop)
     🍽️ Hungry Horde on 🌾 farm (picnic tent → snack shack → Food Court · Queue Hall · Trolley Park · Balloon Stand · Tip-jar Booth · Buffet Depot · Giant Menu Board · Bib & Napkin Shop · Fortune-cookie Booth · Snack Stash · Pet Café)
     🪙🧱💎 OWN resource shapes <side>_coin · _brick · _gem (1 × 1, blocks, states full · half · empty): 🥚 egg basket · 🧂 spice sacks · 🍄 golden truffles / 🎟️ coupon booth · 🍪 cookie jar · 🍩 donut stack
       → Props.AR.resKey(side, 'coin' | 'brick' | 'gem') = the side's own key, else the shared coinrock · bricktree · gemore (Props.AR.RES_KEYS)
     own walls (low · gate · 🏯 tall · gatehouse) through Props.AR.wall / wallLine / gate · floors Props.AR.FLOORS.kitchen / horde → Iso.addTile(side + '_floor', …)
     shared painters for side files (Props._K.AR): tent (striped tent / canopy, any turn) · awning · tiles · checker · quadStripes · faceOf

     👹🦄 ip-4c SIDES ③ (AvataRealm matchup ③) — await Props.need(['monster', 'myth']) (each brings realm) · keys monster_<slot> · myth_<slot> (same 11 slots + footprints):
     👹 Monster Mash on 🌋 lava (Plank Shack → Crooked House → Haunted Manor · Lurk Lair · Howl Kennel · Bat Belfry · Slime Spa · Ogre Quarry · Eyeball Tower · Coffin Closet · Cauldron Crypt · Shadow Closet · Critter Cage)
     🦄 Myth Realm on 🏰 castle (Silk Tent → Marble Hall → Crystal Palace · Faun Grove · Unicorn Stable · Griffin Aerie · Phoenix Fountain · Golem Forge · Elf Watch Spire · Silk Loom · Star Observatory · Mist Grotto · Fairy-ring Glade)
     🪙🧱💎 OWN resources (Props.AR.resKey): 🟢 goo puddle · 🦴 bone bricks · 👻 ghost gems / ✨ pot of fairy gold · 🏛️ marble blocks · 🐉 dragon pearl · own walls + gates + 🏯 tall · floors Props.AR.FLOORS.monster / myth
     🐠☁️ ip-4d SIDES ⑤ (AvataRealm matchup ⑤ "Rain Check") — await Props.need(['reef', 'cloud']) (each brings realm) · keys reef_<slot> · cloud_<slot> (same 11 slots + footprints):
     🐠 Reef Riders on 🌊 coral (Clam Hut → Shell House → Coral Castle · Crab Barracks · Seahorse Corral · Flying-fish Spout · Anemone Spa · Whale Dock · Coral Lighthouse · Pearl Tailor · Bubble Temple · Kelp Cave · Turtle Pond)
     ☁️ Cloud Kingdom on ❄️ snow (Cloud Puff → Cloud Cottage → Rainbow Castle · Puff Barracks · Rainbow Stable · Windmill Perch · Sunbeam Spa · Thunderhead Forge · Lightning-rod Tower · Fog Tailor · Aurora Spire · Fog Bank · Weather-pet Roost)
     🪙🧱💎 OWN resources (Props.AR.resKey): 🫧 pearl oyster · 🪸 coral chunks · 💎 sea glass / 💧 rain barrel · ☁️ cloud bales · 🌈 rainbow shards · own walls + gates + 🏯 tall · floors Props.AR.FLOORS.reef / cloud
     🔮⚙️ ip-4e SIDES ⑥ (AvataRealm matchup ⑥ "Magic or Machine?") — await Props.need(['wizard', 'gear']) (each brings realm) · keys wizard_<slot> · gear_<slot> (same 11 slots + footprints):
     🔮 Spellwood on 🌴 jungle (Tree Stump → Mushroom House → Great Wizard Tree · Wand Grove · Carpet Loft · Owlery · Potion Hut · Cauldron Yard · Crystal Spire · Robe Room · Grand Library · Mushroom Ring · Familiar Burrow)
     ⚙️ Gearhaven on 🚀 moon (Tool Shed → Gear Workshop → Clock-tower Hall · Pogo Gym · Steam-bike Garage · Gyro Hangar · Wrench Clinic · Catapult Works · Periscope Tower · Goggle Shop · Tesla Workshop · Gear Tunnel · Clockwork Zoo)
     🪙🧱💎 OWN resources (Props.AR.resKey): 🌰 acorn basket · 🪵 mossy bricks · 🌙 moonstones / ⚙️ cog heap · 🟫 copper pipes · 🔋 crystal batteries · own walls + gates + 🏯 tall · floors Props.AR.FLOORS.wizard / gear
     🧸🐰 ip-4f SIDES ④ (AvataRealm matchup ④ "Under the Bed") — await Props.need(['toybox', 'dust']) (each brings realm) · keys toybox_<slot> · dust_<slot> (same 11 slots + footprints):
     🧸 Toybox Troop on the 🏘️ village (Shoebox → Block House → Block Castle · Toy-soldier Box · Rocking-horse Carousel · Paper-plane Runway · Plush Hospital · Train-set Depot · Jack-in-the-box Tower · Doll Wardrobe · Music Box · Puzzle Box · Teddy Kennel)
     🐰 Dust Bunny Gang on 🏜️ desert, dusty (Sock Pile → Slipper Hut → Laundry-basket Palace · Fluff Pile · Robo-vac Dock · Fan Perch · Cobweb Hammock · Sock Factory · Broom Tower · Lost & Found Box · Sneeze Shrine · Couch Crack · Mouse Hole)
     🪙🧱💎 OWN resources (Props.AR.resKey): 🪙 token bucket · 🧱 block stack · 🔮 marble bag / 🧶 lint heap · 🔘 button tin · 🧦 jewel sock · own walls + gates + 🏯 tall · floors Props.AR.FLOORS.toybox / dust
     🏺 ORIGIN RELICS (Aowu 2026-11-20 "each side one Relic that emphasizes its origins"): toybox_relic The First Teddy · dust_relic The Big Bunny Head — 2 × 2 landmark (kind landmark), states home · taken,
        🍂 / 🏚️, live · Props.AR.ORIGIN[side] = {key, name, icon(g, x, y, k, lit)} = the carried / dropped / HUD form (the 🏰⚔️ AvataRealm chat owns the rules)
     🏺 ip-4g ORIGIN RELICS ×12 (all sides now) — key <side>_relic in each side file (slot origin · kind landmark · 2 × 2, blocks · states home · taken · 🍂 / 🏚️ · live 2.4 s × 6):
        🦖 The Rex Skull (yawns) · 🤖 The First Robot Head (6 screen faces) · 🍳 The First Pan (the egg flips) · 🍽️ The Bottomless Plate (the cloche lifts) · 👹 The Grand Horned Head (the eye rolls)
        · 🦄 The Rainbow Horn (the rainbow climbs) · 🧸 The First Teddy · 🐰 The Big Bunny Head · 🐠 The Great Pearl (the clam breathes) · ☁️ The Sun-Cloud (the sun peeks) · 🔮 The Forest Crystal Ball
        (fireflies) · ⚙️ The First Cog (the clock ticks) — Props.AR.ORIGIN[side] = {key, name, icon(g, x, y, k, lit)} · Props.AR.ORIGIN_ORDER = that fixed 12-side order (HUD) ·
        Props.AR.origins() = the loaded relics in that order · 🏚️ ruined town = the plinth only, relic gone
     🌍 ip-6a ELEMENT TOUCH + 🧭 MOVE GATES + 💡 LAMPS + 🧱 LOOSE DROPS (Aowu 2026-11-20 "go" / "ok") — full doc at the top of the touch part (kit/32_ip_touch.js):
       def.touch = {fire: 'lit', water: 'out'} · Props.touch(it, el, map) → {changed, from, to, aim} · canTouch · touchable · touchOf · touchFx(g, view, it, p) (5 beats, TOUCH_MS 900,
       the old picture stays until the pop) · touchHint (groundFx ring + badge) · ELEMENTS + elementIcon (9: fire water nature earth wind zap light shadow ice + aliases)
       💡 every look's lamp (11) = Props.lamp(def): states lit (default) · out, the same touch rules, 💨 smoke when it goes out; lightOf() answers 0 while a lamp paints OUT
       🧭 def.gate glide · dig · climb · dive · grapple · hop, states grey · ready · Props.setGate(it, canUse, map) (opening plays the ✨ moment) · gates · MOVES + moveIcon
       — gate props live in IsoLook_trail (Props.need(['trail'])): gate_glide · 🧱 Props.addLoose(key, {name, h, paint(g, P, k, t, o)}) · drop(map, key, i, j) · pickUp(it, map)

     🌌 ip-7a WONDERS (Aowu 2026-11-20 18:15 + 23:11 "ok") — full doc at the top of the wonder part (kit/33_ip_wonder.js) · props in IsoLook_wonder (Props.need(['wonder'])):
       kind wonder (≤ 420 px) · wonder_spire 🗼 Song Spire (2 × 2, 400 px, states n0 … n7 + song) · wonder_engine 👽 Eclipse Engine (3 × 3, 300 px, asleep · awake · eclipse, 🌍 light / fire → awake · shadow → asleep)
       def.wonder = {power, family, kind, occupy, secs, saga, lean} (data — the game makes the rules) · Props.POWERS (13) · FAMILIES (7: see life boost guard move strike ally) · powerIcon (hexagon badges)
       Props.wonders(look, {all, basic, noFog}) · wonderOf · setCond(it, cond, map) · wonderAct(it, 'collapse' | 'reborn', map, {from}) · wonderFx(g, view, it, p, 'claim' | 'burst' | 'collapse' | 'reborn', {team, contest}) · wonderEnd
     🌌 ip-7c ALL 13 WONDERS LIVE (Aowu 2026-11-21 01:24 "go") — born split: IsoLook_wonder (🗼 👽) + IsoLook_wonder2 (🔥 wonder_phoenix · 🌫️ wonder_lighthouse · 🌀 wonder_echo ·
       ❄️ wonder_organ · ⏳ wonder_hourglass · 🌗 wonder_moongates + its small twin wonder_moongates_twin (no def.wonder, the game puts it by your 🏠) · 🔔 wonder_belltree) + IsoLook_wonder3
       (💧 wonder_falls · 🪐 wonder_orrery · 🌈 wonder_prism · 🥚 wonder_hatch) · Props.need(['wonder']) brings all three (Props.ALSO), DEPS wonder2 / wonder3 → wonder
       → every one of the 13 POWERS has its prop (Props.wonders(look, {all}) has no planned key left)
     🗼 ip-8 ⬆️ LOOKOUT TOWERS (Aowu 2026-11-22 00:20 + 00:5x "go", 🏰⚔️ AvataRealm R2.4 ask ①) — every side's <side>_tower has states watch (default = the old picture) · lookout (a taller top + its own gimmick):
       def.hs = {lookout: px} (only that state's picture grows, ≤ 170 = rule-6 row lookout) · def.stands[state] / def.eyes[state] → it.stand / it.eye (where it looks from, for a "👀 Spotted!" line) · def.upState
       Props.AR.lookout(it, step, map): false → watch · 0 / 33 / 66 → upgrading (the tower stands, only the NEW top is built) · true / 100 → done + it.morph (play Props.morphFx 1.2 s)
       Props.AR.watchSweep(g, view, it, r, t, {team, alpha, turns}) in groundFx = a team beam turning round the r-tile spot range (≤ 1.5 ms) · shared roll-out pieces K.AR.upRing · upScope · upParts · upCage · upJib
     🦘 ip-9 JUMP + 🇹🇭 ISLAND 1 + 🌍 TOUCH PROPS (Aowu 2026-11-27 09:18 + 09:52 "go", 🧳 Avateer Island 1 slice S1 online first) — full doc at the top of the touch part (kit/32_ip_touch.js):
       Props.MOVES.jump = the 7th move (+ its drawn badge) · def.hops = [[x, y, zPx], …] → Props.hops(it) = [{x, y, z}] in world units (turned with the prop, it.stand = hops[0])
       Props.hopHint(g, view, it, n, t, {color}) in airFx = the 🌱 Basic guide (dashed jump arc hop n−1 → n + landing ring; false when n is out of range) · def.wet = may stand on water / lava / moat
       def.noTouch = ['ruined', …] → canTouch / touch / touchable / touchHint do nothing in those conditions
       IsoLook_trail (Props.need(['trail'])): 🦘 gate_jump_stones · gate_jump_puddles (on land) · gate_jump_stumps · gate_jump_gap (+ gate_glide) — gate 'jump', grey → ready via Props.setGate
       IsoLook_touch (Props.need(['touch'])): 🪨 touch_boulder (whole → split by earth / zap → open by the GAME) · 🌑 touch_shadowbridge (hidden → shown by shadow, light hides; def.deck = walkable only when shown)
       IsoLook_isle1 (Props.need(['isle1']), set 🐘 Elephant Jungle, sits on 🌴 jungle; props never draw people — it.stand = where CreatureKit / AvatarKit stands them):
         il1_bathpond (calm · bath · nest) · il1_cookstation (cold · cooking) · il1_kruring (quiet · training) · il1_elephantyard (calm · feed) · il1_pethouse (empty · home) ·
         il1_cocoshack (open · closed) · il1_ricefield (young · gold · cut) · il1_paradestop (bare · roofed) · il1_deepstream (deep · gloop, 📏 depth pole at "too deep") · il1_fireflyarch (gate 'emote:dance', grey · ready)
       IsoLook_isle1b + IsoLook_isle1c (ip-10, slice S2 — Props.need(['isle1']) brings them, ALSO): 💧 il1_jewelspring (w0 … w5 gauge) · the 🦖 Ridge / 🤖 Works / ⚖️ border props · ⛴️ il1_ferrydock · the 🛕 River Temple shore
     🔔 ip-11 ⛩️ SKY SHRINE (Aowu 2026-11-27 21:04 "go" = X1–X9, 🧳 Avateer Island 1 slice S3 "Ring It Now") — NEW IsoLook_isle1d (set isle1, ALSO: Props.need(['isle1']) brings it):
         il1_greatbell (silent · hung · ringing) · il1_gongstore (cracked · taken · mended · sings) · il1_leafbell ×4 (silent · ring; v 0–3 = the note sash) · il1_hilltop (flat · stones · set; aim per state = the top stone) ·
         il1_paradebridge (bare · decked; kind landmark, def.deck = walkable only when decked) · il1_nightlantern (a lamp: lit · out — Props.touch(it, 'wind') blows it out with the 💨 moment)
       IsoLook_trail: ☁️ gate_jump_clouds (4 × 1, gate 'jump', 6 hops = 5 jumps; grey wobbles → ready settles in turn)
       🐘 the walking temple `elephant` = v2 EVERYWHERE (same key · foot 3 × 2 · h 186): faces the way it turns (4 pictures) · states plain (walks, 8 frames / 2.4 s) · silent (asleep) · ring (the 4 leaf-bells ring) · dry / ruined = SHAPES (ruined = gone to stone)
       🚇⛴️🦖🤖 ip-12 IsoLook_isle1e (S2b / S2c camp homes + crossings, set isle1, Props.need(['isle1']) brings it): il1_tunnelmouth (2 × 2 gate 'rep:works+1' grey · ready; stand = on the rails · stand2 = just inside) ·
         il1_ferryboat (1 × 1 MOVING raft moored · crossing — Props.item, never place) + Props.ferry {BERTH, FLOAT, berth(it), at(boat, A, B, p, o), rope(g, view, A, B, {t})} · il1_nesthut + il1_boltshed (2 × 2 homes plain · festival) ·
         il1_ferrydock + state 'away' (open, the raft is out on the river; closed / open unchanged)
       🌳🏠🐘🌾🏮⛏️⚖️ ip-13 IsoLook_isle1f (🏝️ islet landmarks + village homes, set isle1, Props.need(['isle1']) brings it): il1_greatmango (3 × 3 landmark ripe · green · bloom, block 'mid' = only the trunk;
         stand = the swing · stand2 = the shade spot) · il1_stilthouse (2 × 2 house home · quiet · festival, v0 Tum · v1 Lek; stand2 = the terrace) · il1_plinth (4 × 2 asleep · awake) +
         Props.plinth {TOP, top(it), put(it, 'elephant', o) = the elephant ON it (same turn, z 1 — draw it after the plinth), path(it) = the walk down the step} ·
         il1_paddy (1 × 1 young · gold · cut, joins in pal.join) + Props.paddy {field(map, cells, o), mask, rejoin, grow(items, st, map), off(map, it)} ·
         Props.string(g, view, A, B, {kind: lantern | flags | bulbs | garland, lit, t, sag, n, seed}) (airFx; .hang(it) · .chain · .KINDS) · il1_minemouth (2 × 2 gate 'key:mine' grey · ready) ·
         il1_splitline (1 × 1 walk-on split · healed; a row = one line) · engine: def.block 'mid' (only the inner cells block) · part option {under: true} (flat ground painted under the rim — joined tiles show no seam)
     🌍🧭👗 ip-6c TOUCH + GATES + MIRROR (Aowu 2026-11-28 12:55 "ok" + 13:30 "go") — IsoLook_touch = 8 · IsoLook_trail = 12 (Props.need(['touch']) / (['trail'])):
       touch (every one: def.noTouch ['ruined'] · touchPuff · touchAt · aim · stand): 💧 touch_seedbed (dry · full · frozen — water fills · ice freezes · fire melts · light dries) · 🌸 touch_flowerbed (bud · bloom — nature / light open · shadow / ice close) ·
         🌪️ touch_windmill (still · turning — wind / ice) · ⚡ touch_lamppost (off · on — zap on · water / ice off; NOT a 💡 fire lamp) · 🤖 touch_robotdoor (gate, off · on — zap opens = walkable at once, walkStates ['on']) ·
         ✨ touch_glyphstone (dim · glow — light / shadow) + ip-9's 🪨 touch_boulder · 🌑 touch_shadowbridge
       gates (kind gate, grey → ready by Props.setGate, badge stake, noRubble): ⛏️ gate_dig (aim = the hole) · 🧗 gate_climb (❄️ snow = a frozen fall; stand2 = the top) · 🤿 gate_dive (def.wet) ·
         🪝 gate_grapple (1 × 1 pillar, aim = the ring) · 🚀 gate_moonhop (move hop, def.hops 3 spots → Props.hops / hopHint) + ip-6a / 9 / 11's 🪁 glide + 6 🦘 jump gates
       👗 mirror_stand (1 × 1 thing plain · shine) · def.mirror = {at: [x, y, zPx], w, h} → it.mirror = {x, y, z, w, h, ax, n, see, dir} (turned; see = the glass faces you = turns 0 / 1) ·
         Props.mirrorDraw(g, view, it, paint, o) in airFx: clips to the glass, calls paint(g, {x, y, cx, cy, h, dir, zoom}) — the GAME paints its hero there, mirrored — then a sheen (+ cracks when dry); false when turned away · ruined · no mirror
       Props.bellBeat(g, view, it, n, t, {of: 3, dy, r, color}) in airFx = the 🌱 Basic beat helper for a rhythm puzzle: beat n glows at it.aim + 2 rings + the beat dots over the prop (true when a beat is lit)
     ⚓🛶 ip-14 DOCK STATES + ROWBOAT (Aowu 2026-11-28 14:41 "go", the 🧳 av-turn1p first arrival):
       village `dock` (engine, every map): states moored (default = today's picture byte for byte) · empty (the boat is away: cleat + slack line to a cork float · bucket + float in the boat's colour · a kingfisher dives the empty berth);
         it.stand = the deck end (step in / out) · it.aim = where the boat lies (= Props.rowboat.berth) · its cells walk the same in both states · Props.setState(dock, 'empty' | 'moored', map)
       🛶 rowboat (IsoLook_isle1e, set isle1, 1 × 1 MOVING thing, wet, never Props.place it — Props.item + your Iso items): states moored (sail up, oars shipped, bow line) · rowing (sail furled, 2 strokes a loop, bow wave, wake);
         v 0–2 = the dock boat's colours · 16 ways = 4 turns × 4 sub-headings (look.hd via pal {hd}, each baked + rimmed) · live 12 frames / 1.6 s · dry aground (mast snapped) · ruined half sunk
         engine: def.low = extra px UNDER a picture (the rowboat's wake / mud bar; the anchor stays — like def.wide on the sides)
       Props.rowboat {BERTH, STROKE, PERIOD, WAYS, berth(dock) → {x, y, z, a}, at(boat, x, y, a, {state}) → the same boat (nearest of 16, sets stand · aim · heading),
         stroke(t) → {n, a, dip, pull}, rider(boat, paint) → an Iso item after the boat: paint(g, {x, y, zoom, dir, pull, seat}) = YOUR hero in the seat, clipped above the near rim (none when ruined)}
     🗾🥁🍵 ip-15 IsoLook_isle2 = 🧳 Avateer ISLAND 2 Cherry Mountain (Aowu 2026-11-28 17:20 "go"; born split = one file per island, set isle2, every prop on the 🌸 cherry look, no DEPS):
       a map calls Props.need(['cherry', 'isle2']) (cherry = the blossoms / machiya / stone lanterns the islets also use) · Japanese things stay respectful (R1: the yagura is never a shrine, no ema, no tomoe, no words in the art)
       il2_drumtower (3 × 3 landmark h 170, block 'mid' = only the middle cell blocks, v0 cedar · v1 vermilion): a summer-festival drum tower on a round stone dance floor, 7 BEAT STONES round the floor + 7 pips on the drum rim;
         states b0 … b6 (= Props.setState(it, 'b' + beats) as each 🥁 beat comes back; the 🌑 shadow wisp grows with the beats, petals drift UP) · awake (the big DON: all lit, lanterns + chimes alive, petals fall DOWN)
         it.stand = the ladder foot · it.stand2 = on the deck before the drum (play the beat) · it.aim = the drum skin
       il2_teahouse (2 × 2 building h 92, door [1, 2], v0 Obaa Hana's · v1 the terraces' thatched tea hut): states home (default, kettle steams) · quiet (the extra cup cold) · soaked (drips, puddles, cushions drying) · dusk (lanterns lit, the extra cup GONE + a new height mark)
         it.stand = before the bench · it.stand2 = on the veranda by the kettle (where Hana pours) · it.aim = the extra cup (🍵 Ask Hana) — the cherry look's generic `teahouse` stays for towns
     🌸 ip-18 (Aowu 2026-12-04 09:31 "go all" = IP-18p Q1–Q10 ⭐, plan §78) — 🔥 touch_coals (1 × 1) + touch_coalring (3 × 3, NEW block 'ring' = only the 8 outer cells block, the centre stays free)
       in IsoLook_touch (🧳 Pudding's 💦 spot: hot BLOCKS · out = walkStates · 💧 water hot → out · 🔥 fire out → hot · 🏚️ ruined = noTouch) · 🌀 Spellspin BLOOM pieces in their land's look file:
       🍎 appletree (farm: blossom · fruit) · 🌵 desertbloom (bud · bloom) + 🌉 wadibridge (desert) · ❄️ frostflowers (closed · open) + 🌉 snowbridge (snow) · 🌉 driftbridge (coral) — bridges = deck ['down'], walkable water
       📦 born split: IsoPropsBloom.html (comes with include('IsoProps'), right after it) = 🌸 Props.BLOOM · Props.bloom(land) · Props.addBloom(land, rows) · Props.list({set: land, tag: 'bloom'}) (small → big, lantern last)
       · ✨ Props.appear(it, {kind, basic}) + Props.appearFx(g, view, it, p) (organic · building · bridge · lamp, 🌱 Basic × 0.6) · 🍂→🌿 Props.wake(it, M) + Props.wakeFx (colour wave, 900 ms)
     🌾 ip-17 IsoLook_isle2 + the Island 2 roll-out pins 9–15 🍵 Blossom Terraces (Aowu 2026-12-04 08:37 "go" = IP-17p Q1–Q10 ⭐, plan §76):
       il2_riceterrace (3 × 2, the ONE terrace: grey · wet · planted · gold; stand = below the front wall · aim = the top step) · il2_ricechute (1 × 3 top end: empty · flowing · rivet;
         stand = the hopper · stand2 = the chute's foot) · il2_windflag (1 × 1, calm · breeze · gust = the streamer turns UP = the updraft, glide now) · il2_highpine (2 × 2, bell · empty · shiny;
         stand2 = the low landing pad · aim = the Crowlet nest) · il2_haypile (1 × 1 walk-on, block false: neat · flop) · il2_compost (2 × 1, empty · fed · sprout; stand2 = the Sproutling spot) ·
         il2_ricepot (1 × 1, raw · bubble · ready; stand2 = Oni-giri's crouch) · il2_petalring (1 × 1 fly-through, block false: wait · passed)
     🔄 ip-17 iso-turn: Props.view(it, k) = the prop as a camera turned k quarter turns sees it (rebuilt with turn + 3k, cached in it._tpc = IsoKit's turnPicOf cache) ·
       Props.hit / Props.seeThrough read where + what a turned IsoKit view DREW (it._sx / _sy / _pic, depth it._v) — taps + see-through are right on every view
     🗾 ip-16 IsoLook_isle2 + the Island 2 roll-out pins 1–8 (Aowu 2026-11-28 18:28 "go" = IP-16p R1–R9 ⭐, plan §74):
       ⛩️ Petal Harbor: il2_wishboard (2 × 1, w0 · w1 · w2 · w3 = YOUR kind wishes il2.s4 · star = 🎋 Star Night; stand = before it · aim = the middle string; a bamboo rack, never an ema) ·
         il2_deerpath (3 × 1 gate 'emote:bow' grey · ready, walkable when ready — Props.setGate(it, bowed, map); stand = the bow stone · stand2 = Shikabow's spot) ·
         il2_steppond (2 × 2 gate 'pet:spray' = Pudding's spray, a 💧 gauge: grey · s1 · s2 (Props.setState per sprinkle) · ready (Props.setGate(it, true) + ✨); stand = the front edge · aim = the top basin) ·
         il2_paradeend (4 × 2, def.wet + deck: decked · welcome; the Cherry Mountain end of il1_paradebridge; stand = the landing = step-off point · aim = into the clouds)
       🏔️ Summit: il2_sunrisecave (3 × 2, asleep · peek · mist · dawn; stand = the apron · stand2 = Pudding's warm rock · aim = the crack) · il2_peekfan (2 × 1, open · shut · glow; IsoProps draws the fan,
         CreatureKit draws Hinata: stand = just behind it · stand2 = in front (tilt the mirror) · aim = the top edge = her rise meter) · il2_twilightbridge (4 × 2, def.wet + deck: day · warn · clash · calm;
         stand = the sun end · stand2 = the moon end · aim = the middle) · il2_cloudstair (2 × 2, closed · rumble · open = the cloud steps spiral round the pad; stand2 = the first step · aim = the top step) ·
         🪑 il2_drumtower def.stand3 → it.stand3 = Hana's drum-roof seat on the front roof slope under the hoop hook (w1 · w7 Brothers' Beat; data only, the tower's pictures unchanged)
     ⚓ ip-15 the village dock's moored mast stands on the FORE thwart (x 1.47 = the 🛶 rowboat's u +0.27) → the swap at the berth is seamless (only the dock's moored pictures changed; empty + Props.rowboat.berth the same)
       🍂 rule 14b (ip-11): every 🍂 dry AND 🏚️ ruined picture changes the OUTLINE, not only the colours (fallen / missing / broken / torn pieces) — every look test checks the alpha mask

   🔍 ip-5 DIFFS (for 🔍 Pokadif's photo hunt — any game): which changes of ANY prop are fair for spot-the-difference (≥ 45 changed px at the zoom you paint at)
     Props.diffs(key, {turn, look, cond, v, state, text, pal, k: zoom, kinds}) → [{by: 'state' | 'v' | 'text' | 'gone' | 'turn' | 'cond', a, b, level: 'bold' | 'quiet' | 'auto', name,
       px, box, c, r, ok, A, B, moves}] — take only ok ones; A / B = the options to paint each side (B null = gone); box / c / r = the poke circle in the A picture's frame (anchor-based)
     a prop's own def.diffs list says what it MAY change (graded by hand); without it: every state + variant (+ one sign letter) is measured · every prop also offers gone · turn · cond
     Props.diffPair(key, optsA, optsB | null) → {px, box, c, r} · Props.DIFF_MIN = 45 · bake fair pictures at DPR 1 · count changed pixels outside ALL poke circles (neighbours share pixels)
   🕵️ ip-5 DETECTIVE TOWN — await Props.need(['detective']) · look 'detective' (a world look: Props.town(map, {look: 'detective'}) works) · keys det_*:
     det_agency (smithy) · det_museum (inn) · det_kiosk (stall) · det_clueboard (qboard) · det_clockpost (well) · det_gaslamp (lantern) · det_tape (fence) · det_crates · det_signpost ·
     det_townhouse (stilt + homes) · det_cottage · det_mansion 3 × 3 · det_lighthouse · det_clocktower · det_prints (walk-on) · det_bike · det_catwall · det_basket · det_plane · det_hedge · det_planter

   📏 THE 13 RULES (every prop, every chat — a game that adds its own prop follows them too)
     1 🧱 corners follow the grid: anything with corners is built from iso parts in the prop's own footprint frame (x 0…w, y 0…d tiles, z px)
     2 ☀️ same light as the tiles: top +25 % · LEFT face (+y) +12 % · RIGHT face (+x) −16 %
     3 🎨 one palette (Props.MAT + the map look's colours, one accent per region)      4 ✏️ ONE rim #2A1C14 1.5 px made at bake — painters draw no rim
     5 🌳 organic = billboards on a 2 : 1 shadow (long round things lie along the grid)
     6 📐 heights at zoom 1: deco ≤ 24 · post / sign / small thing ≤ 50 · bush 20–36 · tree 50–90 · house 70–110 · big building ≤ 140 · landmark ≤ 200
     7 🏷️ no emoji in prop art (signs are drawn, words in Fredoka)     8 ⚡ baked once per zoom step (+ a tiny optional live layer)     9 🎈 Sky Pop mood
    10 🧩 variants by seed     11 🚪 front = +y (door side); turn 0–3 REBUILDS the model (never a mirrored picture)
    12 🧍 walkers on prop maps = Iso.avatar(who, {size: 0.6}) (≈ 48 px) → doors ≈ 42 px     13 🫥 a tall prop over a walker's pixels fades to 45 %
    14 🍂 every prop handles every CONDITION (🌿 fresh · 🍂 dry · 🏚️ ruined · games add more): its own version (def.conds[key] / build() reading look.cond)
       or the shared fallback (colour grade · cracks · holes · boarded windows · sagging roofs · rubble · bare trees · twig bushes · wilted plants · still live layer)
   14b 🍂 dry / 🏚️ ruined = SHAPES, not colour only (ip-11, Aowu 2026-11-27): the alpha mask of dry AND ruined differs from fresh in every state (fallen / missing / broken / torn / stone pieces)

   CATALOGUE  Props.SETS {jungle, village, temple, bits, landmark, cherry, desert, snow, farm, grow, inns} · Props.list({set, kind, tag}) → [{key, name, set, kind, foot, h, variants, block, door, tags, live}]
   LOOKS      Props.LOOKS {jungle, cherry, desert, snow (+ farm · lava · coral · moon · castle from their look files)} · Props.addLook(key, {name, walls[], roofs[], trim, accent, stilts, curve, flat, snow}, base)
              a map picks ONE look; every building re-skins itself from it (a NEW shape → register your own prop with Props.add)
              ip-3: looks {jungle, cherry, desert, snow, farm}; a look may also carry swap {palm: 'datepalm', …} (its own trees) + roles {home: [...], …} (its own town)
   CONDITIONS Props.CONDS {fresh, dry, ruined} · Props.addCondition(key, {name, icon, sat, light, tint, tintA, leaves, crack, holes, boarded, sag, rubble, still}, base)
              WHAT HAPPENED here — stacks with the look (snow + ruined = frozen ruins): pass {cond: 'dry'} to pic / item / place / town
              the GROUND follows too: Iso.map({theme: Props.ground('meadow', 'ruined')}) (straw / ash grass, murky water — via IsoKit's public Iso.addTheme)
   PICTURES   Props.pic(key, {v, turn, look, pal, t}) → an Iso picture (Iso.drawPic / Iso.frame copy it; baked per zoom step)
              Props.canvas(key, {v, turn, look, k: zoom, s: device scale, rim}) → a plain canvas (cards, sheets, thumbnails)
   ON A MAP   it = Props.item(key, i, j, {v, turn, look, z}) → an IsoKit item {x: i, y: j (= the footprint's BACK corner), w, d, pic, alpha} — push it into
              your Iso.frame items; the footprint sort works for free
              it = Props.place(map, key, i, j, {v, turn, look}) → the same item + its footprint cells blocked (door cell + walk-on props stay walkable);
              null when it doesn't fit · Props.fits(map, key, i, j, {turn}) → true | false · Props.remove(map, it) → frees the cells
              it.door = {i, j, out: {i, j}} (inside the doorway / the cell in front of it) for walkers that go in
              Props.at(map, i, j) → the placed prop on a cell · Props.hit(view, items, px, py) → the prop whose PAINTED pixels are under a tap (roofs too)
   STATES     (ip-3b) a prop with def.states rebuilds per state like a turn: {state} in pic / item / place → it.state · Props.setState(it, state, map) flips a placed one · Props.setBusy(it, on) (ip-10) = a hero stands on it (jump gates hide their badge stake) · def.stand2 → it.stand2 (ip-10) · def.stand3 → it.stand3 (ip-16)
              in place (picture + map cells): 🚪 farmgate open · closed · new · 🌉 plankbridge down · lifted (def.deck: down = the water under it walkable) ·
              🌾 haybale whole · flat (def.walkStates: flat = walk-on) · 🎃 pumpkinpile 1 … 12 · Props.stateOf(key, s) → the state it would get
   WORDS      (ip-3b) a prop with def.text draws a short word at bake: {text: 'BANK →'} (≤ 10 letters, emoji dropped — rule 7) → it.text · 🪧 farmsign
   ANCHORS    (ip-3b) def.stand / def.aim = [x, y, zPx] → it.stand / it.aim = {x, y, z (levels, ground included)} — where a hero stands ON a tower prop and where
              its shots start (🏚️ barn2 deck · farmhouse porch roof · barn hayloft door) · it.mid = the footprint centre
              Props.ring(view, it, range, {g, color, fill, dash}) → {x, y, rx, ry, has(x, y)} the range circle round it.aim (draws when given g = groundFx's context)
   GROWING    (ip-3c) 🌱 set grow: growmush · growcorn · growsun · growpepper · growpump — ONE prop per plant line, the state IS the stage:
              '1' seed · '2' sprout · '3' young · '4a' / '5a' branch ① grown / giant · '4b' / '5b' branch ② (each a new SHAPE — 🐣 morph rule, branch = SkillKit colour)
              {stage: 1–5, branch: 'a' | 'b'} in pic / item / place / canvas → it.stage · it.branch · it.grow {line, cost, names, col, colHex, h}
              Props.grow(it, stage, branch, map) grows a placed one in place (it.aim moves to the new top, it.morph = {from, to, t0}) ·
              Props.stages(key) → [{state, stage, branch, name, col, colHex, h, aim}] · Props.morphFx(g, view, it, p, {flash}) = the ✨ morph moment
              (white silhouette swells → sparkles + confetti in the branch colour; p 0 → 1 over 1.2 s, 🌱 Basic 0.6 s + flash: false) · live layer only when grown
   COUNTRIES  (ip-3c) every look has its OWN inn + smithy (same footprints → same town plan): 🌴 jungle = Thai teak sala + bamboo forge · 🌸 cherry = ryokan +
              katana forge · 🏜️ desert = caravanserai + dome kiln · ❄️ snow = chalet lodge + turf-roof forge · 🌾 farm = country inn + horseshoe forge (look.swap)
   SLOW CELLS (ip-3b) def.cost → place sets the IsoKit cell cost (🕳️ mudpit · 🐷 pigpen = 3, walkers wade slowly); remove puts the old cost back
   EVERY FRAME Props.seeThrough(view, items, walkers) → 🫥 rule 13 (call when a walker moves) · Props.tick(items, t) → the live layer (palm sway,
              flags, smoke, boat bob, elephant steps); it stands still when Iso.budget.fx is low
   WARM       Props.warm(items, view, {onProgress}) → Promise (bakes every prop picture for this zoom step with a loading bar)
   YOUR OWN   Props.add(set, key, {name, kind, foot: [w, d], h, variants, block: true | false | 'posts', door: [dx, dy], organic, tags, live,
              build(B, v, look)}) — B.box · B.roof · B.drum · B.cone · B.flat · B.door · B.win · B.decal · B.bill · B.custom (a MODEL, not a painter:
              that is what makes turn + look work) · Props.check(key) → {ok, problems[]} (size rule, clipping, rim, bake time) */
(function(){
'use strict';
/* ---------- 🖌️ small drawing helpers (from the Avateer R0a painters; no emoji, no page state) ---------- */
const TAU = Math.PI * 2, FONT = "'Fredoka', 'Baloo 2', 'Nunito', sans-serif";
function rgb(h){ const n = parseInt(String(h).replace('#', ''), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function sh(h, f){ if(String(h).indexOf('rgb') === 0){ const m = String(h).match(/\d+/g); h = '#' + ((1 << 24) + (+m[0] << 16) + (+m[1] << 8) + +m[2]).toString(16).slice(1); }
  const c = rgb(h), m = v => Math.max(0, Math.min(255, Math.round(f >= 0 ? v + (255 - v) * f : v * (1 + f)))); return 'rgb(' + m(c[0]) + ',' + m(c[1]) + ',' + m(c[2]) + ')'; }
function rgba(h, a){ const c = rgb(h); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
// ONE-PIECE parts: fills only here (the bake draws the ONE silhouette rim)
function piece(g, parts, rim, rw){ g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
  if(rw > 0){ g.strokeStyle = rim; g.lineWidth = rw * 2; parts.forEach(p => { if(p.noRim) return; g.beginPath(); p.path(g); g.stroke(); }); }
  parts.forEach(p => { g.beginPath(); p.path(g); if(p.fill){ g.fillStyle = typeof p.fill === 'function' ? p.fill(g) : p.fill; g.fill(); } if(p.after) p.after(g); }); g.restore(); }
function lin(g, x0, y0, x1, y1, stops){ const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach((c, i) => gr.addColorStop(Array.isArray(c) ? c[0] : i / Math.max(1, stops.length - 1), Array.isArray(c) ? c[1] : c)); return gr; }
function rad(g, x, y, r0, r1, stops){ const gr = g.createRadialGradient(x, y, r0, x, y, r1); stops.forEach((c, i) => gr.addColorStop(Array.isArray(c) ? c[0] : i / Math.max(1, stops.length - 1), Array.isArray(c) ? c[1] : c)); return gr; }
function glow(g, x, y, r, col, a){ g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(g, x, y, 0, r, [[0, rgba(col, a == null ? 0.55 : a)], [1, rgba(col, 0)]]); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.restore(); }
function star(g, x, y, r1, r2, n, rot){ n = n || 5; rot = rot == null ? -Math.PI / 2 : rot; for(let i = 0; i < n * 2; i++){ const r = i % 2 ? r2 : r1, a = rot + i * Math.PI / n; i ? g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); }
function rr(g, x, y, w, h, r){ r = Math.min(r, w / 2, h / 2); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function ell(g, x, y, rx, ry, rot){ g.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot || 0, 0, TAU); }
function rnd(seed){ let s = seed >>> 0 || 1; return () => { s = Math.imul(s ^ (s >>> 15), 2246822507) ^ Math.imul(s ^ (s >>> 13), 3266489909); s ^= s >>> 16; return (s >>> 0) / 4294967296; }; }
let TEXT_USED = false;   // set while a prop paints words → that picture is re-baked once the web font has landed
function txt(g, s, x, y, o){ o = o || {}; TEXT_USED = true; g.save(); const fam = o.font ? o.font + ', ' + FONT : FONT; g.font = (o.w || 700) + ' ' + (o.size || 16) + 'px ' + fam; g.textAlign = o.align || 'left'; g.textBaseline = o.base || 'alphabetic';
  if(o.stroke){ g.lineJoin = 'round'; g.strokeStyle = o.stroke; g.lineWidth = o.sw || 4; g.strokeText(s, x, y); }
  g.fillStyle = o.col || '#2B2D42'; g.fillText(s, x, y); g.restore(); }
function card(g, x, y, w, h, o){ o = o || {}; g.save(); if(o.shadow !== false){ g.shadowColor = 'rgba(0,0,0,0.18)'; g.shadowBlur = o.blur || 14; g.shadowOffsetY = 4; }
  g.fillStyle = o.fill || '#fff'; g.beginPath(); rr(g, x, y, w, h, o.r == null ? 16 : o.r); g.fill(); g.shadowColor = 'transparent';
  if(o.line){ g.strokeStyle = o.line; g.lineWidth = o.lw || 2; g.stroke(); } g.restore(); }
const PD = {TAU, rgb, sh, rgba, piece, lin, rad, glow, star, rr, ell, rnd, txt, card};
/* ---------- 🧱 core: model builder · turner · renderer (one light recipe) · footprint shadow · looks · registry · bake ---------- */
const D = PD, RIM = '#2A1C14', HTW = 32, HTH = 16;
const LIGHT = {top: 0.25, L: 0.12, R: -0.16};
const EDGE = 'rgba(42,28,20,0.26)';
const MAT = {wood: '#C99257', plank: '#E2B07A', thatch: '#E3BE6A', clay: '#E2553A', stone: '#BDB6A2', iron: '#8E8A82', cloth: '#F4EFE4', dark: '#5A3418',
  leaf: '#4CB13A', water: '#5EC3EA', gold: '#F2B731', red: '#D83A34', teal: '#2EC4B6', white: '#FFFFFF', glass: '#FFE58A'};
function lit(c){ if(c && typeof c === 'object') return c; const m = MAT[c] || c; return {top: sh(m, LIGHT.top), L: sh(m, LIGHT.L), R: sh(m, LIGHT.R), base: m}; }

/* ---------- 🔄 turns: model frame → world frame (footprint stays at 0..W × 0..Dd) ---------- */
const NRM = {front: [0, 1], right: [1, 0], back: [0, -1], left: [-1, 0]};
function turner(w, d, turn){ turn = ((turn | 0) % 4 + 4) % 4;
  const f = [(x, y) => [x, y], (x, y) => [y, w - x], (x, y) => [w - x, d - y], (x, y) => [d - y, x]][turn];
  const n = [(a, b) => [a, b], (a, b) => [b, -a], (a, b) => [-a, -b], (a, b) => [-b, a]][turn];
  return {turn, W: turn % 2 ? d : w, D: turn % 2 ? w : d, pt: f, nrm: n}; }
function sideOf(n){ return n[1] > 0.5 ? 'L' : n[0] > 0.5 ? 'R' : null; }   // only the +y (L) and +x (R) faces can be seen

/* ---------- 🧱 the model builder (what a prop's build() receives) ---------- */
function builder(){ const parts = []; const B = {parts,
  box(x, y, z, w, d, h, c, o){ const p = Object.assign({t: 'box', x, y, z, w, d, h, c, decals: []}, o || {}); parts.push(p); return p; },
  // decal on a box side: s = front|right|back|left · a = where along that side it starts (tiles, model frame) · aw = width (tiles) · z0, h = px
  decal(b, s, a, aw, z0, h, fill, o){ b.decals.push(Object.assign({s, a, aw, z0, h, fill}, o || {})); return B; },
  door(b, s, a, aw, h, o){ return B.decal(b, s, a, aw, 0, h || 26, MAT.dark, Object.assign({k: 'door'}, o)); },
  win(b, s, a, aw, z0, h, o){ return B.decal(b, s, a, aw, z0, h || 11, MAT.glass, Object.assign({k: 'win'}, o)); },
  roof(x, y, z, w, d, rh, c, o){ const p = Object.assign({t: 'roof', x, y, z, w, d, rh, c, ridge: 'x', ov: 0.16, kind: 'gable'}, o || {}); parts.push(p); return p; },
  drum(cx, cy, z, r, h, c, o){ const p = Object.assign({t: 'drum', x: cx, y: cy, z, r, h, c}, o || {}); parts.push(p); return p; },
  cone(cx, cy, z, r, h, c, o){ const p = Object.assign({t: 'cone', x: cx, y: cy, z, r, h, c}, o || {}); parts.push(p); return p; },
  flat(x, y, w, d, c, o){ const p = Object.assign({t: 'flat', x, y, w, d, c, z: 0, layer: -9}, o || {}); parts.push(p); return p; },
  // billboard at a model point: paint(g, sx, sy, k, t, v) in screen space (organic things, creatures, flags, glows)
  bill(x, y, z, paint, o){ const p = Object.assign({t: 'bill', x, y, z: z || 0, paint}, o || {}); parts.push(p); return p; },
  // custom painter in world space: draw(g, P, k, t) where P(x, y, z) → screen point of a MODEL point (turn applied)
  custom(x, y, draw, o){ const p = Object.assign({t: 'custom', x, y, z: 0, draw}, o || {}); parts.push(p); return p; },
}; return B; }

/* ---------- 🖌️ painting ---------- */
function poly(g, pts){ g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); }
function face(g, pts, fill, k, edge){ poly(g, pts); g.fillStyle = fill; g.fill(); if(edge !== false){ g.lineJoin = 'round'; g.strokeStyle = EDGE; g.lineWidth = Math.max(0.8, 1 * k); g.stroke(); } }
function render(g, model, o){ // o: {ox, oy, k, turn, t, v, w, d, cond}
  const C14 = o.cond && o.cond.key !== 'fresh' ? o.cond : null;   // 🍂 rule 14: the shared fallback for corners (cracks · holes · boards · sag)
  const k = o.k, T = turner(o.w, o.d, o.turn), V = (x, y, z) => [o.ox + (x - y) * HTW * k, o.oy + (x + y) * HTH * k - (z || 0) * k];
  const P = (x, y, z) => { const q = T.pt(x, y); return V(q[0], q[1], z); };
  const rect = p => { const a = T.pt(p.x, p.y), b = T.pt(p.x + p.w, p.y + p.d); return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])]; };
  const key = p => { let cx, cy; if(p.t === 'box' || p.t === 'roof' || p.t === 'flat'){ const r = rect(p); cx = (r[0] + r[2]) / 2; cy = (r[1] + r[3]) / 2; } else { const q = T.pt(p.x, p.y); cx = q[0]; cy = q[1]; } return Math.round(((p.layer || 0) * 100 + cx + cy + (p.dz || 0)) * 1000) / 1000; };
  const list = model.parts.map((p, i) => ({p, i, k: key(p)})).sort((a, b) => a.k - b.k || (a.p.z || 0) - (b.p.z || 0) || a.i - b.i);   // same spot → lower part first
  const QL = (pts, u, w) => [pts[0][0] + (pts[1][0] - pts[0][0]) * u + (pts[3][0] - pts[0][0]) * w + (pts[0][0] - pts[1][0] + pts[2][0] - pts[3][0]) * u * w,
    pts[0][1] + (pts[1][1] - pts[0][1]) * u + (pts[3][1] - pts[0][1]) * w + (pts[0][1] - pts[1][1] + pts[2][1] - pts[3][1]) * u * w];   // bilinear point on a face (u along, w across)
  function crack(F, R, len){ let u = 0.18 + R() * 0.64, w = 0.02; g.save(); g.strokeStyle = 'rgba(42,28,20,0.62)'; g.lineWidth = 1.15 * k; g.lineJoin = 'round'; g.beginPath(); let q = F(u, w); g.moveTo(q[0], q[1]);
    const n = 3 + (R() * 2 | 0); for(let i = 0; i < n; i++){ u = Math.max(0.05, Math.min(0.95, u + (R() - 0.5) * 0.16)); w += len / n * (0.7 + R() * 0.6); q = F(u, Math.min(0.96, w)); g.lineTo(q[0], q[1]); } g.stroke(); g.restore(); }
  function hole(F, R, rafters, big){ const sz = big || 1, cu = 0.26 + R() * 0.48, cw = 0.3 + R() * 0.32, n = 8; g.save(); g.beginPath();
    for(let i = 0; i < n; i++){ const a = i / n * TAU, r = 0.5 + R() * 0.6, q = F(cu + Math.cos(a) * 0.15 * r * sz, cw + Math.sin(a) * 0.24 * r * sz); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }
    g.closePath(); g.fillStyle = 'rgba(30,20,14,0.86)'; g.fill(); g.clip();
    if(rafters){ g.strokeStyle = '#A27A4E'; g.lineWidth = 2.2 * k; [-0.06, 0.06].forEach(du => { const a = F(cu + du, cw - 0.3), b = F(cu + du, cw + 0.3); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }); }
    g.restore(); }
  // rain stains running down from the top · dirt + dust creeping up from the ground
  function stains(F, R, n){ for(let i = 0; i < n; i++){ const u = 0.1 + R() * 0.8, w = 0.05 + R() * 0.04, L = 0.35 + R() * 0.45, a = F(u, 0), b = F(u, L), gr = g.createLinearGradient(a[0], a[1], b[0], b[1]);
      gr.addColorStop(0, 'rgba(40,30,22,0.34)'); gr.addColorStop(1, 'rgba(40,30,22,0)'); g.fillStyle = gr; g.beginPath(); [F(u - w / 2, 0), F(u + w / 2, 0), F(u + w * 0.3, L), F(u - w * 0.3, L)].forEach((q, j) => j ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fill(); } }
  function dirt(F, a){ const t = F(0.5, 0.45), b = F(0.5, 1), gr = g.createLinearGradient(t[0], t[1], b[0], b[1]); gr.addColorStop(0, 'rgba(120,88,50,0)'); gr.addColorStop(1, 'rgba(120,88,50,' + a + ')');
    g.fillStyle = gr; g.beginPath(); [F(0, 0.45), F(1, 0.45), F(1, 1), F(0, 1)].forEach((q, j) => j ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fill(); }
  let idx = 0;
  list.forEach(({p}) => { const R14 = C14 ? rnd(((o.v | 0) + 1) * 7919 + (idx++) * 104729 + 17) : null;
    if(p.t === 'flat'){ const r = rect(p), C = lit(p.c); face(g, [V(r[0], r[1], 0.5), V(r[2], r[1], 0.5), V(r[2], r[3], 0.5), V(r[0], r[3], 0.5)], p.fill || C.top, k); return; }
    if(p.t === 'box'){ const r = rect(p), C = lit(p.c), z0 = p.z, z1 = p.z + p.h;
      const FL = [V(r[0], r[3], z1), V(r[2], r[3], z1), V(r[2], r[3], z0), V(r[0], r[3], z0)], FR = [V(r[2], r[3], z1), V(r[2], r[1], z1), V(r[2], r[1], z0), V(r[2], r[3], z0)];
      face(g, [V(r[0], r[3], z0), V(r[2], r[3], z0), V(r[2], r[3], z1), V(r[0], r[3], z1)], C.L, k);
      face(g, [V(r[2], r[1], z0), V(r[2], r[3], z0), V(r[2], r[3], z1), V(r[2], r[1], z1)], C.R, k);
      if(p.top !== false) face(g, [V(r[0], r[1], z1), V(r[2], r[1], z1), V(r[2], r[3], z1), V(r[0], r[3], z1)], p.topFill || C.top, k);
      if(p.trim){ g.strokeStyle = 'rgba(42,28,20,0.22)'; g.lineWidth = 1 * k; for(let zz = z0 + p.trim; zz < z1 - 2; zz += p.trim){ g.beginPath(); const a = V(r[0], r[3], zz), b = V(r[2], r[3], zz), c = V(r[2], r[1], zz); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.stroke(); } }
      p.decals.forEach(dc => { const n = T.nrm(NRM[dc.s][0], NRM[dc.s][1]), side = sideOf(n); if(!side) return;
        // the decal's two ends on its side (model frame) → world
        const along = dc.s === 'front' || dc.s === 'back' ? (u => [u, dc.s === 'front' ? p.y + p.d : p.y]) : (u => [dc.s === 'right' ? p.x + p.w : p.x, u]);
        const e0 = along(dc.a), e1 = along(dc.a + dc.aw), A = T.pt(e0[0], e0[1]), Bq = T.pt(e1[0], e1[1]);
        const fill = side === 'L' ? sh(dc.fill, 0.04) : sh(dc.fill, -0.12), zb = z0 + dc.z0, zt = zb + dc.h;
        if(C14 && C14.boarded && (dc.k === 'win' || dc.k === 'door') && !p.keep){ const Q = (u, v) => V(A[0] + (Bq[0] - A[0]) * u, A[1] + (Bq[1] - A[1]) * u, zb + dc.h * v);
          face(g, [Q(0, 0), Q(1, 0), Q(1, dc.k === 'door' ? 0.82 : 1), Q(0.5, 1), Q(0, dc.k === 'door' ? 0.82 : 1)], '#3A2A20', k);   // dark, empty
          g.save(); g.strokeStyle = '#A27A4E'; g.lineCap = 'butt'; g.lineWidth = (dc.k === 'door' ? 3 : 2.4) * k; [[0.02, 0.22, 0.98, 0.78], [0.02, 0.8, 0.98, 0.3]].slice(0, dc.k === 'door' ? 1 : 2).forEach(b => { const a = Q(b[0], b[1]), c2 = Q(b[2], b[3]); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(c2[0], c2[1]); g.stroke(); }); g.restore(); return; }
        if(dc.k === 'door'){ const pts = [V(A[0], A[1], zb), V(Bq[0], Bq[1], zb), V(Bq[0], Bq[1], zt - dc.h * 0.18), V((A[0] + Bq[0]) / 2, (A[1] + Bq[1]) / 2, zt), V(A[0], A[1], zt - dc.h * 0.18)];
          face(g, pts, fill, k); g.fillStyle = MAT.gold; const kn = V(A[0] + (Bq[0] - A[0]) * 0.78, A[1] + (Bq[1] - A[1]) * 0.78, zb + dc.h * 0.45); g.beginPath(); g.arc(kn[0], kn[1], 1.4 * k, 0, TAU); g.fill(); return; }
        face(g, [V(A[0], A[1], zb), V(Bq[0], Bq[1], zb), V(Bq[0], Bq[1], zt), V(A[0], A[1], zt)], fill, k);
        if(dc.k === 'win'){ g.strokeStyle = 'rgba(42,28,20,0.35)'; g.lineWidth = 1 * k; const m0 = V((A[0] + Bq[0]) / 2, (A[1] + Bq[1]) / 2, zb), m1 = V((A[0] + Bq[0]) / 2, (A[1] + Bq[1]) / 2, zt); g.beginPath(); g.moveTo(m0[0], m0[1]); g.lineTo(m1[0], m1[1]); g.stroke();
          const sill = [V(A[0], A[1], zb), V(Bq[0], Bq[1], zb)]; g.strokeStyle = sh(MAT.wood, -0.3); g.lineWidth = 1.6 * k; g.beginPath(); g.moveTo(sill[0][0], sill[0][1]); g.lineTo(sill[1][0], sill[1][1]); g.stroke(); }
        if(dc.paint) dc.paint(g, (u, v) => V(A[0] + (Bq[0] - A[0]) * u, A[1] + (Bq[1] - A[1]) * u, zb + v), k, side); });
      if(C14 && !p.keep && p.h >= 12){ const big = p.h >= 22 && r[2] - r[0] >= 0.6, bigR = p.h >= 22 && r[3] - r[1] >= 0.6, fL = (u, w) => QL(FL, u, w), fR = (u, w) => QL(FR, u, w);
        if(z0 <= 8){ dirt(fL, 0.22 + 0.25 * C14.crack); dirt(fR, 0.22 + 0.25 * C14.crack); }
        if(C14.holes){ stains(fL, R14, big ? 3 : 1); stains(fR, R14, bigR ? 2 : 1); }
        if(C14.holes && big && R14() < 0.9) hole(fL, R14, true, 1.25); if(C14.holes && bigR && R14() < 0.6) hole(fR, R14, true, 1.1);
        if(R14() < C14.crack) crack((u, w) => QL(FL, u, w), R14, 0.55 + R14() * 0.3); if(R14() < C14.crack * 0.8) crack((u, w) => QL(FR, u, w), R14, 0.45 + R14() * 0.3); }
      return; }
    if(p.t === 'roof'){ const r = rect(p), C = lit(p.c), ov = p.ov, x0 = r[0] - ov, y0 = r[1] - ov, x1 = r[2] + ov, y1 = r[3] + ov, z = p.z, zr = p.z + p.rh * (C14 && !p.keep ? 1 - 0.12 * (C14.sag || 0) : 1);
      let ridge = p.ridge; if(T.turn % 2) ridge = ridge === 'x' ? 'y' : 'x';
      if(p.kind === 'hip'){ const ax = (x0 + x1) / 2, ay = (y0 + y1) / 2, a = V(ax, ay, zr);
        face(g, [V(x0, y1, z), V(x1, y1, z), a], C.L, k); face(g, [V(x1, y0, z), V(x1, y1, z), a], C.R, k);
        if(C14 && C14.holes && !p.keep && p.rh >= 14){ const b0 = V(x0, y1, z), b1 = V(x1, y1, z); hole((u, w) => { const e = [b0[0] + (b1[0] - b0[0]) * u, b0[1] + (b1[1] - b0[1]) * u]; return [e[0] + (a[0] - e[0]) * w * 0.8, e[1] + (a[1] - e[1]) * w * 0.8]; }, R14, true); } }
      else if(ridge === 'x'){ const ym = (y0 + y1) / 2, SL = [V(x0, ym, zr), V(x1, ym, zr), V(x1, y1, z), V(x0, y1, z)]; face(g, SL, C.L, k);
        if(C14 && C14.holes && !p.keep && p.rh >= 14){ hole((u, w) => QL(SL, u, w), R14, true, 1.35); if(x1 - x0 > 1.4) hole((u, w) => QL(SL, u, w), R14, true, 0.9); } face(g, [V(x1, y0, z), V(x1, y1, z), V(x1, ym, zr)], p.gable ? lit(p.gable).R : C.R, k);
        if(p.stripes){ g.strokeStyle = 'rgba(42,28,20,0.13)'; g.lineWidth = 1.1 * k; for(let i = 1; i < p.stripes; i++){ const u = x0 + (x1 - x0) * i / p.stripes, q1 = V(u, ym, zr), q2 = V(u, y1, z); g.beginPath(); g.moveTo(q1[0], q1[1]); g.lineTo(q2[0], q2[1]); g.stroke(); } } }
      else { const xm = (x0 + x1) / 2, SR = [V(xm, y1, zr), V(xm, y0, zr), V(x1, y0, z), V(x1, y1, z)]; face(g, [V(xm, y0, zr), V(xm, y1, zr), V(x1, y1, z), V(x1, y0, z)], C.R, k);
        if(C14 && C14.holes && !p.keep && p.rh >= 14){ hole((u, w) => QL(SR, u, w), R14, true, 1.35); if(y1 - y0 > 1.4) hole((u, w) => QL(SR, u, w), R14, true, 0.9); } face(g, [V(x0, y1, z), V(x1, y1, z), V(xm, y1, zr)], p.gable ? lit(p.gable).L : C.L, k);
        if(p.stripes){ g.strokeStyle = 'rgba(42,28,20,0.13)'; g.lineWidth = 1.1 * k; for(let i = 1; i < p.stripes; i++){ const u = y0 + (y1 - y0) * i / p.stripes, q1 = V(xm, u, zr), q2 = V(x1, u, z); g.beginPath(); g.moveTo(q1[0], q1[1]); g.lineTo(q2[0], q2[1]); g.stroke(); } } }
      if(p.finials){ g.fillStyle = MAT.gold; const ends = ridge === 'x' ? [V(x0, (y0 + y1) / 2, zr), V(x1, (y0 + y1) / 2, zr)] : [V((x0 + x1) / 2, y0, zr), V((x0 + x1) / 2, y1, zr)];
        ends.forEach((e, i) => { g.beginPath(); g.moveTo(e[0], e[1]); g.quadraticCurveTo(e[0] + (i ? 7 : -7) * k, e[1] - 8 * k, e[0] + (i ? 3 : -3) * k, e[1] - 13 * k); g.lineTo(e[0], e[1] - 4 * k); g.closePath(); g.fill(); }); }
      return; }
    if(p.t === 'drum' || p.t === 'cone'){ const q = T.pt(p.x, p.y), c = V(q[0], q[1], p.z), rx = p.r * HTW * k * Math.SQRT2, ry = rx / 2, C = lit(p.c);
      const gr = g.createLinearGradient(c[0] - rx, 0, c[0] + rx, 0); gr.addColorStop(0, C.L); gr.addColorStop(0.45, sh(C.base, 0.05)); gr.addColorStop(1, C.R);
      if(p.t === 'drum'){ const h = p.h * k; g.beginPath(); g.ellipse(c[0], c[1], rx, ry, 0, 0, Math.PI); g.lineTo(c[0] - rx, c[1] - h); g.ellipse(c[0], c[1] - h, rx, ry, 0, Math.PI, 0, true); g.closePath(); g.fillStyle = gr; g.fill(); g.strokeStyle = EDGE; g.lineWidth = k; g.stroke();
        if(p.rings){ g.strokeStyle = 'rgba(42,28,20,0.2)'; for(let i = 1; i < p.rings; i++){ g.beginPath(); g.ellipse(c[0], c[1] - h * i / p.rings, rx, ry, 0, 0, Math.PI); g.stroke(); } }
        if(p.top !== false){ g.beginPath(); g.ellipse(c[0], c[1] - h, rx, ry, 0, 0, TAU); g.fillStyle = p.topFill || C.top; g.fill(); g.strokeStyle = EDGE; g.stroke(); }
        if(C14 && !p.keep && p.h >= 14 && R14() < C14.crack) crack((u, w) => [c[0] - rx * 0.8 + rx * 1.6 * u, c[1] - h + (h + ry) * w], R14, 0.6); }
      else { const a = [c[0], c[1] - p.h * k]; g.beginPath(); g.moveTo(c[0] - rx, c[1]); g.ellipse(c[0], c[1], rx, ry, 0, Math.PI, 0, true); g.lineTo(a[0], a[1]); g.closePath(); g.fillStyle = gr; g.fill(); g.strokeStyle = EDGE; g.lineWidth = k; g.stroke();
        if(p.stripes){ g.strokeStyle = 'rgba(42,28,20,0.14)'; for(let i = 1; i < p.stripes; i++){ const u = -1 + 2 * i / p.stripes; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(c[0] + u * rx, c[1] + Math.sqrt(1 - u * u) * ry); g.stroke(); } } }
      return; }
    if(p.t === 'bill'){ const q = T.pt(p.x, p.y), s = V(q[0], q[1], p.z); p.paint(g, s[0], s[1], k, o.t || 0, o.v || 0, T); return; }
    if(p.t === 'custom'){ p.draw(g, P, k, o.t || 0, T); return; }
  });
}
// ground shadow: footprint diamond (corners) or a 2 : 1 ellipse inside the footprint (organic)
function footShadow(g, ox, oy, k, W, Dd, organic, a){ const V = (x, y) => [ox + (x - y) * HTW * k, oy + (x + y) * HTH * k];
  g.fillStyle = 'rgba(30,40,20,' + (a || 0.2) + ')';
  if(organic){ const c = V(W / 2, Dd / 2), r = Math.min(W, Dd) * 0.5 * HTW * k * Math.SQRT2 * 0.92; g.beginPath(); g.ellipse(c[0], c[1], r, r / 2, 0, 0, TAU); g.fill(); return; }
  const e = 0.1; poly(g, [V(-e, -e + 0.15), V(W + e + 0.18, -e + 0.15), V(W + e + 0.18, Dd + e + 0.22), V(-e, Dd + e + 0.22)]); g.fill(); }

/* ---------- 🗺️ map looks: every map can re-skin the same models (Aowu 2026-11-17 14:17: new maps will need their own town / house tweaks) ----------
   A look = palette + small shape switches that EVERY prop reads (walls, roofs, trim, accent, snow caps, lanterns…). A map picks a look by key,
   a game can register its own with addLook(key, {...}, base); a map that needs a NEW shape registers its own prop with add() (same rules). */
// look fields: name · walls[] · roofs[] · trim · accent · stilts · curve · flat · snow (snow caps on every silhouette) ·
//   swap {key: otherKey} (ip-3: a jungle palm on a desert map draws as a date palm — organic props follow the look) · roles {…} (ip-3: the town's homes / shops / trees for this look)
const LOOKS = {};
function addLook(key, o, base){ LOOKS[key] = Object.assign({}, LOOKS[base || 'jungle'] || {}, o, {key}); return LOOKS[key]; }
addLook('jungle', {name: 'Jungle', walls: ['#E8B979', '#D9C7A0', '#F0CFA0', '#C9DDB0'], roofs: ['#E2553A', '#E3BE6A', '#2EC4B6'], trim: '#5A3418', accent: '#E2553A', stilts: true});
addLook('cherry', {name: 'Cherry', walls: ['#FFF3E8', '#F7E1D3', '#FBE9EE', '#EFE6D8'], roofs: ['#3E4A6B', '#B5172A', '#5A6E8C'], trim: '#3B2A2A', accent: '#FF8FB0', stilts: false, curve: true});
addLook('desert', {name: 'Desert', walls: ['#E9C891', '#F2D8A8', '#DDB37A', '#EBCB9C'], roofs: ['#D98E4A', '#C46F3A', '#E9C891'], trim: '#7A4A22', accent: '#2EC4B6', stilts: false, flat: true});
addLook('snow', {name: 'Snow', walls: ['#B98A5E', '#A5764C', '#C99A6C', '#9C6E46'], roofs: ['#5A6E8C', '#7A4A3A', '#3E5A4A'], trim: '#4A2E1C', accent: '#5EC3EA', stilts: false, snow: true});

/* ---------- 🍂 rule 14 — CONDITIONS (Aowu 2026-11-17 16:21 "dry branch, apocalypse, no life feeling … add little by little with a rule") ----------
   A condition = WHAT HAPPENED here (🌿 fresh · 🍂 dry · 🏚️ ruined …); it stacks with the map look (WHERE we are): snow + ruined = frozen ruins.
   Every prop handles every condition: its own version (def.conds[key] for organic painters, or build() reading look.cond) OR this shared fallback —
   colour grade (sat · light · tint) · cracks + holes on boxes / roofs / drums · boarded windows + doors · sagging roofs · rubble at the walls ·
   trees → bare branches (dry keeps a few brown leaves, ruined = snapped) · bushes → twigs · plants → wilted tufts · the live layer stands still.
   A game adds its own with Props.addCondition(key, {…}, base) — every old prop follows it through the fallback, nothing breaks. */
const CONDS = {};
function addCondition(key, o, base){ CONDS[key] = Object.assign({key, name: key, icon: '', sat: 1, light: 0, tint: null, tintA: 0, leaves: 1, crack: 0, holes: 0, boarded: 0, broken: 0, sag: 0, rubble: 0, still: false},
  base ? CONDS[base] : {}, o, {key}); return CONDS[key]; }
addCondition('fresh', {name: 'Fresh', icon: '🌿'});
addCondition('dry', {name: 'Dry', icon: '🍂', sat: 0.5, light: -0.05, tint: '#C9A26A', tintA: 0.2, leaves: 0.3, crack: 0.35, still: true});
addCondition('ruined', {name: 'Ruined', icon: '🏚️', sat: 0.28, light: -0.14, tint: '#8A7A6A', tintA: 0.22, leaves: 0, crack: 1, holes: 1, boarded: 1, broken: 1, sag: 1, rubble: 1, still: true});
/* 🌿 ip-10p3 'old' = an OLD ruin (Island 1 River Temple first, any look): moss on every top edge, vines hanging from some of them, roots creeping up from the foot —
   painted ONTO the baked body (source-atop: the silhouette + rim never grow). Stacks with the look (jungle + old) like every condition (rule 14). Moves in the live layer (still false). */
function mossOver(body, n, seed, hb){ const w = body.width, h = body.height, hh = hb > 0 ? hb : h; if(!w || !h || n < 1) return;   /* ⚓🛶 ip-14: hb = the picture's height without def.low (blobs scatter the same) */ const R = rnd(seed), mk = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const cap = mk(), cg = cap.getContext('2d'); cg.drawImage(body, 0, 0); cg.globalCompositeOperation = 'source-in'; cg.fillStyle = '#FFFFFF'; cg.fillRect(0, 0, w, h); cg.globalCompositeOperation = 'destination-out'; cg.drawImage(body, 0, Math.max(3, Math.round(n * 2.1)));
  const ms = mk(), mg = ms.getContext('2d'), COL = ['#4E7E32', '#6A9A40', '#86B04E', '#5A8A38'], NB = Math.round(w * hh / (n * n * 1.6));
  for(let i = 0; i < NB; i++){ mg.fillStyle = COL[i % 4]; mg.beginPath(); mg.arc(R() * w, R() * hh, n * (0.8 + R() * 1.3), 0, TAU); mg.fill(); }
  mg.globalCompositeOperation = 'destination-in'; mg.drawImage(cap, 0, 0);
  const bg = body.getContext('2d'); bg.save(); bg.setTransform(1, 0, 0, 1, 0, 0); bg.globalCompositeOperation = 'source-atop'; bg.globalAlpha = 0.9; bg.drawImage(ms, 0, 0); bg.globalAlpha = 1;
  const dC = cg.getImageData(0, 0, w, h).data, dB = bg.getImageData(0, 0, w, h).data, step = Math.max(3, Math.round(n * 2.2)), tops = [], feet = [];
  for(let x = step; x < w - step; x += step){ let t = -1, f = -1; for(let y = 0; y < h; y++){ if(t < 0 && dC[(y * w + x) * 4 + 3] > 128) t = y; if(dB[(y * w + x) * 4 + 3] > 128) f = y; } if(t >= 0) tops.push([x, t]); if(f >= 0) feet.push([x, f]); }
  // vines: hang from about one top point in four
  bg.lineCap = 'round'; tops.forEach(([x, y], i) => { if(R() > 0.45) return; const L = n * (6 + R() * 12), sw = (R() - 0.5) * n * 1.6; bg.strokeStyle = '#3E6A28'; bg.lineWidth = Math.max(1.2, n * 0.55);
    bg.beginPath(); bg.moveTo(x, y + n * 0.6); bg.quadraticCurveTo(x + sw, y + L * 0.5, x + sw * 0.4, y + L); bg.stroke();
    for(let s = 1; s <= 4; s++){ const f = s / 5, px = x + sw * (2 * f * (1 - f)) + sw * 0.4 * f * f, py = y + L * f, side = s % 2 ? 1 : -1; bg.fillStyle = s % 2 ? '#5A9A3A' : '#7AB04A'; bg.beginPath(); bg.ellipse(px + side * n * 0.8, py, n * 1.05, n * 0.55, side * 0.6, 0, TAU); bg.fill(); } });
  // roots: creep up from the foot (about one in five)
  feet.forEach(([x, y]) => { if(R() > 0.32) return; const L = n * (4 + R() * 7), sw = (R() - 0.5) * n * 2.4; bg.strokeStyle = '#7A5A3A'; bg.lineWidth = Math.max(1.4, n * 0.8);
    bg.beginPath(); bg.moveTo(x - n, y); bg.quadraticCurveTo(x + sw, y - L * 0.6, x + sw * 0.3, y - L); bg.stroke(); bg.lineWidth = Math.max(0.8, n * 0.3); bg.beginPath(); bg.moveTo(x + sw * 0.5, y - L * 0.5); bg.lineTo(x + sw * 0.5 + n * 1.4, y - L * 0.35); bg.stroke(); });
  bg.restore(); }
addCondition('old', {name: 'Old', icon: '🕰️', sat: 0.62, light: -0.04, tint: '#7A8A62', tintA: 0.24, leaves: 1, crack: 0.5, still: false, post: (body, o) => mossOver(body, o.n, o.seed, o.hb)});
function condOf(c){ c = typeof c === 'string' ? CONDS[c] : c; return c && c.key !== 'fresh' ? c : null; }
// 🎨 colour grade of a whole picture body (alpha kept)
function grade(body, c){ if(!c) return; const w = body.width, h = body.height, tmp = document.createElement('canvas'); tmp.width = w; tmp.height = h; const tg = tmp.getContext('2d'); tg.drawImage(body, 0, 0);
  if(c.sat < 1){ tg.globalCompositeOperation = 'saturation'; tg.globalAlpha = 1 - c.sat; tg.fillStyle = '#808080'; tg.fillRect(0, 0, w, h); }
  if(c.tint && c.tintA){ tg.globalCompositeOperation = 'multiply'; tg.globalAlpha = c.tintA; tg.fillStyle = c.tint; tg.fillRect(0, 0, w, h); }
  if(c.light){ tg.globalCompositeOperation = c.light < 0 ? 'multiply' : 'screen'; tg.globalAlpha = Math.abs(c.light) * 2; tg.fillStyle = c.light < 0 ? '#6A6A6A' : '#FFFFFF'; tg.fillRect(0, 0, w, h); }
  tg.globalAlpha = 1; tg.globalCompositeOperation = 'destination-in'; tg.drawImage(body, 0, 0);
  const bg = body.getContext('2d'); bg.save(); bg.setTransform(1, 0, 0, 1, 0, 0); bg.globalCompositeOperation = 'copy'; bg.drawImage(tmp, 0, 0); bg.restore(); }
// ❄️ a look with snow caps the TOP of every silhouette (trees too — "looks reach the trees")
function snowcap(body, n){ n *= 1.35; const w = body.width, h = body.height, cap = document.createElement('canvas'); cap.width = w; cap.height = h; const cg = cap.getContext('2d');
  cg.drawImage(body, 0, 0); cg.globalCompositeOperation = 'source-in'; cg.fillStyle = '#F7FBFF'; cg.fillRect(0, 0, w, h); cg.globalCompositeOperation = 'destination-out'; cg.drawImage(body, 0, Math.max(2, Math.round(n)));
  const bg = body.getContext('2d'); bg.save(); bg.setTransform(1, 0, 0, 1, 0, 0); bg.drawImage(cap, 0, 0); bg.restore(); }
// 🧱 rubble at the foot of a ruined building's front walls
function rubble(g, ox, oy, k, W, Dd, seed){ const R = rnd(seed), V = (x, y, z) => [ox + (x - y) * HTW * k, oy + (x + y) * HTH * k - (z || 0) * k];
  const cols = ['#BDB6A2', '#9C9480', '#C99257', '#8A5A2B', '#A9A291'];
  for(let n = 0; n < 12; n++){ const front = R() < 0.6, u = 0.06 + R() * 0.88, x = front ? u * W : W - 0.04 - R() * 0.14, y = front ? Dd - 0.04 - R() * 0.14 : u * Dd, s = 0.06 + R() * 0.09, hz = 3 + R() * 5;
    const c = cols[(R() * cols.length) | 0], a = V(x - s, y, 0), b = V(x, y + s, 0), c2 = V(x + s, y, 0), top = V(x, y, hz);
    g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c2[0], c2[1]); g.lineTo(top[0] + s * 9 * k, top[1]); g.lineTo(top[0] - s * 7 * k, top[1] - 1 * k); g.closePath(); g.fillStyle = sh(c, R() < 0.5 ? 0.12 : -0.12); g.fill(); g.strokeStyle = EDGE; g.lineWidth = 0.8 * k; g.stroke(); }
  const u = 0.2 + R() * 0.4, p0 = V(u * W, Dd + 0.08, 0), p1 = V(u * W + 0.5, Dd + 0.02, 14);   // one fallen plank leaning on the wall
  g.strokeStyle = '#8A6A44'; g.lineWidth = 3.4 * k; g.lineCap = 'butt'; g.beginPath(); g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]); g.stroke(); g.strokeStyle = 'rgba(42,28,20,0.4)'; g.lineWidth = 0.8 * k; g.stroke(); }

/* ---------- 🌳 organic props + their shared condition fallback (bare tree · twig bush · wilted tuft) ---------- */
function bareTree(g, x, y, k, h, v, c){ const R = rnd(31 + v * 97), H = h * 0.94, bark = c && c.broken ? '#6E5E50' : '#7E5A3A', ends = [];
  g.save(); g.translate(x, y); g.scale(k, k); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = bark; g.fillStyle = bark;
  const snap = c && c.broken, T0 = snap ? H * 0.5 : H * 0.42;
  g.beginPath(); g.moveTo(-6, 0); g.quadraticCurveTo(-4, -T0 * 0.5, -2.6, -T0); if(snap){ g.lineTo(-1, -T0 - 6); g.lineTo(0.6, -T0 + 1); g.lineTo(2, -T0 - 8); g.lineTo(3, -T0 - 1); } else g.lineTo(2.6, -T0);
  g.quadraticCurveTo(4, -T0 * 0.5, 6, 0); g.lineTo(10, 2); g.lineTo(4, -3); g.lineTo(-4, -3); g.lineTo(-10, 2); g.closePath(); g.fill();
  function br(x0, y0, ang, len, w, d){ const x1 = x0 + Math.sin(ang) * len, y1 = y0 - Math.cos(ang) * len; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0);
    g.quadraticCurveTo(x0 + Math.sin(ang) * len * 0.5 + (R() - 0.5) * 5, y0 - Math.cos(ang) * len * 0.5, x1, y1); g.stroke();
    if(d > 0){ const n = 2 + (R() < 0.35 ? 1 : 0); for(let i = 0; i < n; i++) br(x1, y1, ang + (i - (n - 1) / 2) * 0.75 + (R() - 0.5) * 0.35, len * (0.6 + R() * 0.14), Math.max(1.2, w * 0.6), d - 1); } else ends.push([x1, y1]); }
  if(snap){ br(-1.5, -T0 * 0.72, -0.9, H * 0.2, 3, 1); br(1.5, -T0 * 0.55, 1.1, H * 0.14, 2.4, 0); }
  else { const L = H * 0.27; br(-1.5, -T0 + 2, -0.45, L, 4.2, 2); br(1.5, -T0 + 2, 0.5, L * 0.95, 4, 2); br(0, -T0, 0.05, L * 1.05, 3.4, 2); }
  const lv = c ? c.leaves : 0; if(lv > 0){ const cols = ['#C98A3A', '#B5652A', '#D9A441', '#9C6A2E']; ends.forEach(([ex, ey], i) => { if(R() > lv * 1.6) return; g.fillStyle = cols[i % cols.length]; for(let n = 0; n < 3; n++){ g.beginPath(); ell(g, ex + (R() - 0.5) * 7, ey + (R() - 0.5) * 6, 3, 2, R() * 3); g.fill(); } }); }
  g.restore(); }
function bareBush(g, x, y, k, h, v, c){ const R = rnd(53 + v * 31), H = h * (c && c.broken ? 0.55 : 0.85); g.save(); g.translate(x, y); g.scale(k, k); g.lineCap = 'round'; g.strokeStyle = '#8A6A44';
  for(let i = 0; i < 11; i++){ const a = (i / 10 - 0.5) * 2.2 + (R() - 0.5) * 0.2, L = H * (0.6 + R() * 0.45), x1 = Math.sin(a) * L, y1 = -Math.cos(a) * L * 0.95; g.lineWidth = 1.8; g.beginPath(); g.moveTo((R() - 0.5) * 6, 0); g.quadraticCurveTo(x1 * 0.4, y1 * 0.6, x1, y1); g.stroke();
    if(R() < 0.6){ g.lineWidth = 1.1; g.beginPath(); g.moveTo(x1 * 0.7, y1 * 0.7); g.lineTo(x1 * 0.7 + Math.sin(a + 0.8) * 6, y1 * 0.7 - Math.cos(a + 0.8) * 6); g.stroke(); } }
  if(c && c.leaves > 0){ g.fillStyle = '#C98A3A'; for(let n = 0; n < 5; n++){ g.beginPath(); ell(g, (R() - 0.5) * H * 1.1, -R() * H * 0.8, 2.6, 1.8, R() * 3); g.fill(); } }
  g.restore(); }
function wiltTuft(g, x, y, k, h, v, c){ const R = rnd(71 + v * 13); g.save(); g.translate(x, y); g.scale(k, k); g.lineCap = 'round';
  for(let i = 0; i < 7; i++){ const bx = (R() - 0.5) * 30, by = (R() - 0.5) * 10, s = R() < 0.5 ? 1 : -1, L = 6 + R() * 4; g.strokeStyle = '#9A8048'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx + s * 2, by - L, bx + s * 5, by - L * 0.55); g.stroke();
    g.fillStyle = c && c.broken ? '#6E5E50' : '#A86A3A'; g.beginPath(); ell(g, bx + s * 5, by - L * 0.5, 1.8, 1.4); g.fill(); }
  g.restore(); }
const FALLBACK = {tree: bareTree, bush: bareBush, tuft: wiltTuft};
function deadOf(def){ if(def.dead) return def.dead; if(def.kind === 'tree') return 'tree'; if(def.kind === 'bush') return 'bush'; if(def.tags.indexOf('plant') >= 0) return 'tuft'; return 'keep'; }
// an organic prop = a billboard at the footprint centre; paint(g, x, y, k, t, v, look) — the condition is handled here (own def.conds[key] first)
function organic(set, key, o, fn){ const def = add(set, key, Object.assign({organic: true, kind: 'tree'}, o));
  def.build = (B, v, L) => B.bill(def.foot[0] / 2, def.foot[1] / 2, 0, (g, x, y, k, t) => { const c = L.cond;
    if(c){ const own = def.conds && (def.conds[c.key] || def.conds['*']); if(own) return own(g, x, y, k, t, v, c, L);
      const dead = deadOf(def); if(dead !== 'keep' && c.leaves < 1) return FALLBACK[dead](g, x, y, k, def.h, v, c); }
    fn(g, x, y, k, t, v, L); });
  return def; }

/* ---------- 📚 catalogue ---------- */
const SETS = {}, DEFS = {};
function addSet(key, o){ SETS[key] = Object.assign({key, props: []}, o); return SETS[key]; }
function add(set, key, def){ def = Object.assign({key, set, kind: 'building', foot: [1, 1], h: 40, variants: 1, block: true, turns: 4, organic: false, tags: []}, def); DEFS[key] = def; (SETS[set] || addSet(set, {name: set})).props.push(key); return def; }
/* 🌳 IsoProps — starter catalogue draft (IP-0). Every prop follows the 13 rules: corners = iso parts on the grid, tile light,
   one silhouette rim (from the bake — painters here draw NO rim of their own), organic = billboards on a 2 : 1 shadow, drawn signs (no emoji),
   variants by seed, a front (+y) that turn 0–3 repaints. Walkers on prop maps = Iso.avatar size 0.6 (≈ 48 px at zoom 1) → doors ≈ 42 px. */
(function(){   // 📚 starter catalogue (IP-0 drafts → ip-1)
'use strict';
const K = {add, addSet, MAT, DEFS, organic}, D = PD, M = K.MAT, TAU = Math.PI * 2, sh = D.sh;
const S = (set, o) => K.addSet(set, o);
S('jungle', {name: 'Jungle', icon: '🌴', accent: '#4CB13A'});
S('village', {name: 'Village', icon: '🏘️', accent: '#E2553A'});
S('temple', {name: 'Temple', icon: '🛕', accent: '#F2B731'});
S('bits', {name: 'Game bits', icon: '🎯', accent: '#3A8DFF'});
S('landmark', {name: 'Landmark', icon: '🐘', accent: '#9B5DE5'});
const piece = (g, parts) => D.piece(g, parts, '#000', 0);   // no own rim: the bake draws ONE silhouette rim
const mid = (def) => [def.foot[0] / 2, def.foot[1] / 2];

/* ================= 🌴 jungle (organic = billboards) ================= */
function palm(g, x, y, k, t, v){ const lean = [0, 0.12, -0.1][v % 3], sw = Math.sin(t * 1.5) * 0.05; g.save(); g.translate(x, y); g.scale(k, k);
  piece(g, [{path: g => { g.moveTo(-3, 0); g.quadraticCurveTo(-6 + lean * 40, -34, 4 + lean * 60, -66); g.lineTo(9 + lean * 60, -65); g.quadraticCurveTo(lean * 40, -34, 3, 0); g.closePath(); }, fill: g => D.lin(g, -4, 0, 6, 0, ['#D9A26A', '#8A5A2B'])}]);
  g.strokeStyle = 'rgba(42,28,20,0.22)'; g.lineWidth = 1; for(let i = 1; i < 7; i++){ const yy = -i * 9; g.beginPath(); g.moveTo(-3 + lean * i * 8, yy); g.lineTo(5 + lean * i * 8, yy - 2); g.stroke(); }
  g.translate(6 + lean * 60, -66); g.rotate(sw);
  for(let i = 0; i < 7; i++){ const a = -Math.PI / 2 + (i - 3) * 0.55; piece(g, [{path: g => { g.moveTo(0, 0); g.quadraticCurveTo(Math.cos(a - 0.3) * 20, Math.sin(a - 0.3) * 20 - 7, Math.cos(a) * 33, Math.sin(a) * 28 + 9); g.quadraticCurveTo(Math.cos(a + 0.3) * 17, Math.sin(a + 0.3) * 17, 0, 0); }, fill: i % 2 ? '#4CB13A' : '#62CC4C'}]); }
  g.fillStyle = '#7A4A22'; [[-2, 3], [3, 4], [0, 6]].forEach(p => { g.beginPath(); D.ell(g, p[0], p[1], 3, 3); g.fill(); }); g.restore(); }
function canopy(g, x, y, k, c, s, fruit, seed){ g.save(); g.translate(x, y); g.scale(k * s, k * s);
  piece(g, [{path: g => { g.moveTo(-6, 0); g.lineTo(-3.5, -30); g.lineTo(3.5, -30); g.lineTo(6, 0); g.closePath(); g.moveTo(-6, 0); g.lineTo(-11, 2); g.lineTo(-4, -5); g.moveTo(6, 0); g.lineTo(11, 2); g.lineTo(4, -5); }, fill: '#8A5A2B'},
    {path: g => { [[-13, -36, 14], [11, -38, 14], [0, -52, 17], [-7, -29, 12], [9, -27, 11]].forEach(p => { g.moveTo(p[0] + p[2], p[1]); g.arc(p[0], p[1], p[2], 0, TAU); }); }, fill: g => D.rad(g, -5, -54, 3, 38, [c[2], c[0], c[1]])}]);
  g.fillStyle = 'rgba(255,255,255,0.2)'; g.beginPath(); D.ell(g, -5, -56, 9, 4.5, -0.3); g.fill();
  if(fruit){ const r = D.rnd(seed || 5); for(let i = 0; i < 6; i++){ g.fillStyle = r() < 0.5 ? '#FFB21A' : '#FF8A2A'; g.beginPath(); D.ell(g, (r() - 0.5) * 36, -(26 + r() * 30), 3.2, 3.9); g.fill(); g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); D.ell(g, (r() - 0.5) * 2, 0, 0, 0); } }
  g.restore(); }
const HUES = [['#3FA34D', '#2E8540', '#5CC062'], ['#58B83F', '#3C8F2C', '#7DD05A'], ['#2F9A6A', '#22764F', '#4FC08A']];
function banana(g, x, y, k, t){ g.save(); g.translate(x, y); g.scale(k, k);
  for(let i = 0; i < 6; i++){ const a = -Math.PI / 2 + (i - 2.5) * 0.5; piece(g, [{path: g => { g.moveTo(0, 0); g.quadraticCurveTo(Math.cos(a) * 11 - 6, Math.sin(a) * 26, Math.cos(a) * 20, Math.sin(a) * 33); g.quadraticCurveTo(Math.cos(a) * 13 + 6, Math.sin(a) * 19, 0, 0); }, fill: i % 2 ? '#7FD35A' : '#5DC94A'}]); }
  g.fillStyle = '#FFD23F'; [[4, -14], [7, -12], [5, -10]].forEach(p => { g.beginPath(); D.ell(g, p[0], p[1], 2.2, 4.4, 0.5); g.fill(); }); g.restore(); }
function bamboo(g, x, y, k, c){ g.save(); g.translate(x, y); g.scale(k, k); const snap = c && c.broken;   /* ip-3: c = 🍂 condition → straw canes, no leaves · ruined = snapped */
  [[-7, 50], [0, 62], [7, 44], [-2, 36]].forEach((b, i) => { const H = snap ? b[1] * [0.45, 0.6, 0.35, 0.5][i] : b[1]; piece(g, [{path: g => { if(snap){ g.moveTo(b[0] - 2.6, 0); g.lineTo(b[0] - 2.6, -H); g.lineTo(b[0], -H - 4); g.lineTo(b[0] + 2.6, -H + 1); g.lineTo(b[0] + 2.6, 0); g.closePath(); } else D.rr(g, b[0] - 2.6, -H, 5.2, H, 2); }, fill: c ? '#CDB872' : '#8FCB4A'}]);
    g.strokeStyle = c ? 'rgba(120,96,50,0.55)' : 'rgba(60,90,30,0.55)'; g.lineWidth = 1; for(let yy = -8; yy > -H; yy -= 10){ g.beginPath(); g.moveTo(b[0] - 2.6, yy); g.lineTo(b[0] + 2.6, yy); g.stroke(); } if(!c){ g.fillStyle = '#6FCB4A'; g.beginPath(); D.ell(g, b[0] + 5, -b[1] + 5, 5.5, 2.2, -0.5); g.fill(); } });
  g.restore(); }
function bush(g, x, y, k, v){ const c = HUES[v % 3]; g.save(); g.translate(x, y); g.scale(k, k);
  piece(g, [{path: g => { [[-10, -9, 10], [9, -10, 10], [0, -17, 12]].forEach(p => { g.moveTo(p[0] + p[2], p[1]); g.arc(p[0], p[1], p[2], 0, TAU); }); g.rect(-18, -9, 36, 9); }, fill: g => D.rad(g, -4, -22, 2, 24, [c[2], c[0], c[1]])}]);
  if(v % 2){ g.fillStyle = '#FF8FB0'; [[-8, -14], [6, -19], [10, -7]].forEach(p => { g.beginPath(); D.ell(g, p[0], p[1], 2.4, 2.4); g.fill(); }); } g.restore(); }
function rock(g, x, y, k, v){ g.save(); g.translate(x, y); g.scale(k, k); const sz = [1, 0.8, 1.15][v % 3];
  piece(g, [{path: g => { g.moveTo(-17 * sz, 0); g.quadraticCurveTo(-19 * sz, -14 * sz, -6 * sz, -20 * sz); g.quadraticCurveTo(8 * sz, -24 * sz, 15 * sz, -12 * sz); g.quadraticCurveTo(20 * sz, -3 * sz, 16 * sz, 0); g.closePath(); }, fill: g => D.lin(g, -16, -20, 16, 0, ['#D6D0C2', '#A9A291', '#857E6E'])}]);
  g.fillStyle = 'rgba(255,255,255,0.3)'; g.beginPath(); D.ell(g, -6 * sz, -15 * sz, 5 * sz, 2.4 * sz, -0.3); g.fill(); g.fillStyle = '#6BBB4C'; g.beginPath(); D.ell(g, 8 * sz, -15 * sz, 5 * sz, 2.2 * sz); g.fill(); g.restore(); }
function flowers(g, x, y, k, v){ const r = D.rnd(11 + v * 7), cols = [['#FF8FB0', '#FFD23F'], ['#FFFFFF', '#FF7A5A'], ['#B48CFF', '#FFD23F'], ['#FF5A5A', '#FFFFFF']][v % 4];
  for(let i = 0; i < 6; i++){ const xx = x + (r() - 0.5) * 30 * k, yy = y + (r() - 0.5) * 12 * k; g.strokeStyle = '#4CA83A'; g.lineWidth = 1.2 * k; g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx, yy - 7 * k); g.stroke();
    g.fillStyle = cols[i % 2]; g.beginPath(); for(let p = 0; p < 5; p++){ const a = p * TAU / 5; D.ell(g, xx + Math.cos(a) * 2 * k, yy - 8 * k + Math.sin(a) * 1.6 * k, 1.6 * k, 1.3 * k); } g.fill(); g.fillStyle = '#FFB21A'; g.beginPath(); D.ell(g, xx, yy - 8 * k, 1 * k, 1 * k); g.fill(); } }
const bill = (fn) => (B, v, pal, def) => B.bill(def.foot[0] / 2, def.foot[1] / 2, 0, (g, x, y, k, t) => fn(g, x, y, k, t, v));
const addOrganic = (set, key, o, fn) => K.organic(set, key, o, fn);   // ip-3: the core wrapper handles 🍂 conditions (own def.conds or the shared fallback)
addOrganic('jungle', 'palm', {name: 'Palm', h: 82, variants: 3, tags: ['tree', 'beach']}, (g, x, y, k, t, v) => palm(g, x, y, k, t, v));
addOrganic('jungle', 'jtree', {name: 'Jungle tree', h: 72, variants: 3, tags: ['tree']}, (g, x, y, k, t, v) => canopy(g, x, y, k, HUES[v % 3], 1.08));
addOrganic('jungle', 'mango', {name: 'Mango tree', h: 78, variants: 2, tags: ['tree', 'fruit']}, (g, x, y, k, t, v) => canopy(g, x, y, k, ['#4CA83A', '#2E7A26', '#7CCB55'], 1.12, true, 3 + v));
addOrganic('jungle', 'banana', {name: 'Banana', h: 36, kind: 'bush', tags: ['plant', 'fruit']}, (g, x, y, k, t) => banana(g, x, y, k, t));
addOrganic('jungle', 'bamboo', {name: 'Bamboo', h: 64, tags: ['plant']}, (g, x, y, k) => bamboo(g, x, y, k)).conds = {'*': (g, x, y, k, t, v, c) => bamboo(g, x, y, k, c)};
addOrganic('jungle', 'bush', {name: 'Bush', h: 30, kind: 'bush', variants: 4, tags: ['plant']}, (g, x, y, k, t, v) => bush(g, x, y, k, v));
addOrganic('jungle', 'rock', {name: 'Rock', h: 24, kind: 'deco', variants: 3, tags: ['stone']}, (g, x, y, k, t, v) => rock(g, x, y, k, v));
addOrganic('jungle', 'flowers', {name: 'Flowers', h: 12, kind: 'deco', variants: 4, block: false, shadowA: 0.08, tags: ['plant']}, (g, x, y, k, t, v) => flowers(g, x, y, k, v));
// a log is round but LONG → it lies along the grid and turns with it (custom painter in model space)
(function(){ const def = K.add('jungle', 'log', {name: 'Log', foot: [1, 1], h: 16, kind: 'deco', organic: true, tags: ['wood']});
  def.build = (B) => B.custom(0.5, 0.5, (g, P, k) => { const a = P(0.16, 0.5, 7), b = P(0.84, 0.5, 7), r = 7 * k, ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    g.save(); g.translate(a[0], a[1]); g.rotate(ang); const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    g.fillStyle = D.lin(g, 0, -r, 0, r, ['#C99257', '#8A5A2B']); g.beginPath(); g.moveTo(0, -r); g.lineTo(L, -r); g.lineTo(L, r); g.lineTo(0, r); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(42,28,20,0.25)'; g.lineWidth = k; g.beginPath(); g.moveTo(4 * k, -r * 0.3); g.lineTo(L - 6 * k, -r * 0.2); g.stroke();
    const cap = Math.cos(ang) > 0 ? L : 0; g.fillStyle = '#E8C08A'; g.beginPath(); D.ell(g, cap, 0, r * 0.45, r); g.fill(); g.strokeStyle = 'rgba(138,90,43,0.6)'; g.beginPath(); D.ell(g, cap, 0, r * 0.22, r * 0.5); g.stroke();
    g.fillStyle = '#6BBB4C'; g.beginPath(); D.ell(g, L * 0.4, -r, 4 * k, 2 * k); g.fill(); g.restore(); }); })();

/* ================= 🏘️ village (corners on the grid) ================= */
(function(){ const def = K.add('village', 'stilt', {name: 'Stilt house', foot: [2, 2], h: 100, variants: 6, door: [1, 2], tags: ['house', 'home']});
  def.build = (B, v, L) => { const wall = L.walls[v % L.walls.length], roof = L.roofs[v % L.roofs.length], lift = L.stilts ? 14 : 0;
    if(lift){ [[0.18, 0.18], [1.66, 0.18], [0.18, 1.66], [1.66, 1.66]].forEach(p => B.box(p[0], p[1], 0, 0.16, 0.16, 14, L.trim));
      B.box(0.85, 1.82, 0, 0.42, 0.34, 4, M.plank); B.box(0.85, 1.82, 4, 0.42, 0.18, 4, M.plank); B.box(0.85, 1.82, 8, 0.42, 0.06, 6, M.plank); }   // steps up to the door
    else B.box(0.1, 0.1, 0, 1.8, 1.8, 4, M.stone);
    const b = B.box(0.15, 0.15, lift || 4, 1.7, 1.7, 46, wall, {trim: 9});
    B.door(b, 'front', 0.86, 0.4, 40, {fill: L.trim}); B.win(b, 'front', 0.3, 0.32, 18, 13); if(v % 2) B.win(b, 'front', 1.4, 0.26, 18, 13); B.win(b, 'right', 0.45, 0.34, 18, 13); B.win(b, 'right', 1.1, 0.3, 18, 13); B.win(b, 'back', 0.6, 0.4, 18, 13);
    const z = (lift || 4) + 46;
    if(L.flat){ B.box(0.1, 0.1, z, 1.8, 1.8, 6, roof, {trim: 0}); B.box(0.25, 0.25, z + 6, 0.5, 0.5, 10, wall); B.drum(1.4, 1.4, z + 6, 0.2, 12, L.accent, {topFill: sh(L.accent, 0.3)}); return; }
    B.roof(0.15, 0.15, z, 1.7, 1.7, L.curve ? 30 : 34, roof, {stripes: L.curve ? 0 : 7, ov: L.curve ? 0.28 : 0.2, ridge: v % 2 ? 'y' : 'x', finials: !!L.curve});
    if(L.snow) B.custom(1, 1, (g, P, k) => { const r = v % 2 ? 'y' : 'x', a = 0.15 - 0.2, b2 = 1.85 + 0.2; g.fillStyle = '#F7FBFF'; g.beginPath();
      if(r === 'x'){ [P(a, 1, z + 34), P(b2, 1, z + 34), P(b2, 1.35, z + 22), P(a, 1.35, z + 22)].forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); }
      else { [P(1, a, z + 34), P(1, b2, z + 34), P(1.35, b2, z + 22), P(1.35, a, z + 22)].forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); }
      g.closePath(); g.fill(); }, {layer: 3}); }; })();
(function(){ const def = K.add('village', 'inn', {name: 'Inn', foot: [3, 2], h: 112, door: [1, 2], tags: ['house', 'big', 'rest']});
  def.build = (B) => { const b = B.box(0.12, 0.12, 0, 2.76, 1.76, 52, M.wood, {trim: 10});
    B.door(b, 'front', 1.25, 0.46, 42); B.win(b, 'front', 0.35, 0.4, 20, 14); B.win(b, 'front', 2.1, 0.4, 20, 14); B.win(b, 'right', 0.45, 0.36, 20, 14); B.win(b, 'right', 1.05, 0.36, 20, 14); B.win(b, 'back', 1.2, 0.4, 20, 14);
    B.roof(0.12, 0.12, 52, 2.76, 1.76, 42, M.thatch, {stripes: 9, ov: 0.24});
    B.box(2.2, 0.35, 66, 0.3, 0.3, 40, M.stone, {layer: 1, dz: -3});   // chimney
    B.custom(1.48, 2, (g, P, k) => { const a = P(1.05, 1.92, 58), b2 = P(1.95, 1.92, 58), c = P(1.5, 1.92, 58); g.strokeStyle = '#5A3418'; g.lineWidth = 1.4 * k; g.beginPath(); g.moveTo(a[0], a[1] - 6 * k); g.lineTo(c[0], c[1] - 10 * k); g.lineTo(b2[0], b2[1] - 6 * k); g.stroke();
      const w = 34 * k, h = 16 * k; D.card(g, c[0] - w / 2, c[1] - 6 * k, w, h, {fill: '#FFF6E4', r: 4 * k, shadow: false, line: '#5A3418', lw: 1.4 * k}); D.txt(g, 'INN', c[0], c[1] + 6.5 * k, {size: 10.5 * k, align: 'center', col: '#2A1C14', w: 700}); }, {layer: 2}); }; })();
(function(){ const def = K.add('village', 'stall', {name: 'Market stall', foot: [2, 1], h: 58, door: [1, 1], tags: ['shop']});
  def.build = (B, v) => { const aw = ['#2EC4B6', '#E2553A', '#9B5DE5'][v % 3];
    [[0.1, 0.08], [1.78, 0.08], [0.1, 0.78], [1.78, 0.78]].forEach(p => B.box(p[0], p[1], 0, 0.12, 0.12, 46, M.dark));
    const c = B.box(0.12, 0.2, 0, 1.76, 0.66, 20, M.wood, {trim: 7});
    B.custom(1, 0.5, (g, P, k) => { const goods = [[0.4, '#FF5A5A', 'ball'], [0.75, '#FFB21A', 'ball'], [1.05, '#6BC95A', 'ball'], [1.35, '#3A8DFF', 'pot'], [1.62, '#B8BCC6', 'shield']];
      goods.forEach(gd => { const p = P(gd[0], 0.55, 24); g.fillStyle = gd[1]; g.strokeStyle = 'rgba(42,28,20,0.5)'; g.lineWidth = k;
        if(gd[2] === 'ball'){ for(let i = 0; i < 3; i++){ g.beginPath(); D.ell(g, p[0] + (i - 1) * 3.5 * k, p[1] - (i === 1 ? 3 : 0) * k, 3.2 * k, 3 * k); g.fill(); g.stroke(); } }
        else if(gd[2] === 'pot'){ g.beginPath(); D.ell(g, p[0], p[1] - 3 * k, 4 * k, 4.4 * k); g.fill(); g.stroke(); g.fillStyle = '#E8E1D2'; g.fillRect(p[0] - 1.5 * k, p[1] - 11 * k, 3 * k, 4 * k); }
        else { g.beginPath(); g.moveTo(p[0] - 5 * k, p[1] - 10 * k); g.lineTo(p[0] + 5 * k, p[1] - 10 * k); g.lineTo(p[0] + 4 * k, p[1] - 2 * k); g.lineTo(p[0], p[1] + 1 * k); g.lineTo(p[0] - 4 * k, p[1] - 2 * k); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#F2B731'; g.fillRect(p[0] - 0.8 * k, p[1] - 9 * k, 1.6 * k, 8 * k); } }); }, {layer: 1});
    B.custom(1, 0.5, (g, P, k) => { const z0 = 44, z1 = 56, n = 8; for(let i = 0; i < n; i++){ const u0 = -0.05 + 2.1 * i / n, u1 = -0.05 + 2.1 * (i + 1) / n;
        const pts = [P(u0, 0.0, z1), P(u1, 0.0, z1), P(u1, 1.02, z0), P(u0, 1.02, z0)]; g.beginPath(); pts.forEach((q, j) => j ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fillStyle = i % 2 ? '#FFFFFF' : aw; g.fill(); g.strokeStyle = 'rgba(42,28,20,0.18)'; g.lineWidth = k; g.stroke();
        const a = P(u0, 1.02, z0), b = P(u1, 1.02, z0); g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 6 * k, b[0], b[1]); g.closePath(); g.fill(); } }, {layer: 3}); }; })();
(function(){ const def = K.add('village', 'smithy', {name: 'Blacksmith', foot: [2, 2], h: 104, door: [0.86, 2], tags: ['shop', 'forge']});
  def.build = (B) => { const b = B.box(0.12, 0.12, 0, 1.76, 1.76, 44, M.stone, {trim: 11});
    B.decal(b, 'front', 0.55, 0.62, 0, 30, '#2B2D42', {paint: (g, Q, k) => { const f = Q(0.5, 6); D.glow(g, f[0], f[1], 20 * k, '#FF7A2E', 0.75); g.fillStyle = '#FF9A3E'; g.beginPath(); D.ell(g, f[0], f[1] + 2 * k, 9 * k, 4 * k); g.fill(); }});
    B.win(b, 'right', 0.5, 0.4, 18, 12);
    B.roof(0.12, 0.12, 44, 1.76, 1.76, 30, '#5A5470', {kind: 'hip', ov: 0.18});
    B.box(1.2, 0.25, 50, 0.36, 0.36, 46, M.stone, {layer: 1, trim: 8});
    B.box(0.55, 1.95, 0, 0.36, 0.22, 10, M.dark, {layer: 1}); B.box(0.5, 1.95, 10, 0.46, 0.22, 6, M.iron, {layer: 1});   // anvil out front
    B.custom(1.4, 0.4, (g, P, k, t) => { const c = P(1.38, 0.43, 100); g.fillStyle = 'rgba(220,220,228,0.75)'; for(let i = 0; i < 3; i++){ g.beginPath(); D.ell(g, c[0] + i * 4 * k, c[1] - i * 9 * k - ((t || 0) * 10 % 6) * k, (4 + i * 2) * k, (3 + i) * k); g.fill(); } }, {layer: 4}); }; })();
(function(){ const def = K.add('village', 'qboard', {name: 'Quest board', foot: [1, 1], h: 48, tags: ['quest']});
  def.build = (B) => { [0.12, 0.8].forEach(x => B.box(x, 0.45, 0, 0.1, 0.1, 40, M.dark));
    const b = B.box(0.08, 0.5, 14, 0.86, 0.1, 24, M.wood);
    B.decal(b, 'front', 0.16, 0.2, 9, 11, '#FFF3DC'); B.decal(b, 'front', 0.42, 0.22, 5, 13, '#FFF3DC'); B.decal(b, 'front', 0.7, 0.18, 10, 10, '#FFF3DC');
    B.box(0.02, 0.48, 38, 0.98, 0.16, 4, M.clay);
    B.custom(0.5, 0.6, (g, P, k) => { const c = P(0.5, 0.6, 52); D.card(g, c[0] - 8 * k, c[1] - 12 * k, 16 * k, 16 * k, {fill: '#FFC21A', r: 8 * k, shadow: false}); D.txt(g, '!', c[0], c[1] + 1.5 * k, {size: 13 * k, align: 'center', col: '#fff', w: 800, font: '"Baloo 2"'}); }, {layer: 2}); }; })();
(function(){ const def = K.add('village', 'well', {name: 'Well', foot: [1, 1], h: 56, tags: ['water']});
  def.build = (B) => { B.drum(0.5, 0.5, 0, 0.36, 16, M.stone, {rings: 2, topFill: '#3A8FBF'});
    [[0.2, 0.46], [0.74, 0.46]].forEach(p => B.box(p[0], p[1], 14, 0.07, 0.07, 26, M.dark, {layer: 1}));
    B.roof(0.16, 0.3, 40, 0.68, 0.4, 14, M.clay, {layer: 2, ov: 0.08}); }; })();
// 💡 ip-6a LAMP: 🔥 fire / ✨ light / ⚡ zap light it · 💧 water / 🌪️ wind / ❄️ ice put it out (lit = the old picture + a flame, old maps stay lit) — same states + rules as every look's lamp (Props.lamp)
(function(){ const def = K.add('village', 'lantern', {name: 'Lantern post', foot: [1, 1], h: 50, kind: 'post', block: false, tags: ['light', 'night', 'lamp'],
    states: ['lit', 'out'], state: 'lit', lamp: {on: 'lit', off: 'out'}, liveStates: ['lit'], live: {period: 1.2, frames: 6},
    touch: {fire: 'lit', light: 'lit', zap: 'lit', water: 'out', wind: 'out', ice: 'out'}, touchPuff: {out: 'smoke'}, noTouch: ['ruined'],   /* 🚫 ip-9 (§50 Q3) */
    diffs: [{by: 'state', a: 'lit', b: 'out', level: 'bold', name: 'lantern lit / out'}]});
  const ph = (t, p) => ((t || 0) / p) * TAU;
  def.build = (B, v, L) => { const c = L.cond, lv = (L.state || 'lit') === 'lit' ? (!c ? 1 : c.broken ? 0 : 0.5) : 0, on = lv > 0;
    B.box(0.44, 0.44, 0, 0.12, 0.12, 40, M.dark); B.box(0.36, 0.36, 0, 0.28, 0.28, 4, M.stone);
    B.box(0.41, 0.41, 36, 0.18, 0.18, 10, on ? (lv === 1 ? '#FFD23F' : '#E6C27A') : '#56607A', {topFill: '#5A3418'});
    // the glow is an fx part (painted AFTER the rim) — inside the body the baked rim followed the glow's soft edge = a dark ring
    if(on){ B.custom(0.5, 0.5, (g, P, k, t) => { const q = P(0.5, 0.5, 41); D.glow(g, q[0], q[1], 16 * k * (1 + 0.07 * Math.sin(ph(t, 1.2)) + 0.04 * Math.cos(ph(t, 1.2))), '#FFD23F', 0.45 * lv); }, {fx: true, layer: 8});
      // the flame inside the glass: a teardrop that leans + stretches (two phases so no two frames match)
      B.custom(0.5, 0.5, (g, P, k, t) => { const q = P(0.5, 0.5, 39), a = ph(t, 1.2), lean = (1.1 * Math.sin(a) + 0.5 * Math.cos(2 * a + 1)) * k, hh = (5.4 + 0.9 * Math.cos(a) + 0.4 * Math.sin(3 * a)) * k;
        g.fillStyle = '#FF9A2A'; g.beginPath(); g.moveTo(q[0] - 2.4 * k, q[1]); g.quadraticCurveTo(q[0] - 2.6 * k, q[1] - hh * 0.6, q[0] + lean, q[1] - hh); g.quadraticCurveTo(q[0] + 2.6 * k, q[1] - hh * 0.6, q[0] + 2.4 * k, q[1]); g.quadraticCurveTo(q[0], q[1] + 1.6 * k, q[0] - 2.4 * k, q[1]); g.fill();
        g.fillStyle = '#FFF6C8'; g.beginPath(); g.ellipse(q[0] + lean * 0.4, q[1] - hh * 0.32, 1.1 * k, hh * 0.34, 0, 0, TAU); g.fill();
        // 🦋 the gimmick: a tiny moth loops the warm glass (only while lit, fresh)
        if(lv === 1){ const ma = ph(t, 1.2), mx = q[0] + Math.cos(ma) * 9 * k, my = q[1] - 6 * k + Math.sin(ma) * 3.5 * k + Math.sin(2 * ma) * 1.2 * k, wf = Math.abs(Math.sin(ma * 3 + 0.4));
          g.fillStyle = '#FFFFFF'; g.strokeStyle = 'rgba(42,28,20,0.7)'; g.lineWidth = 0.7 * k; [-1, 1].forEach(sd => { g.beginPath(); g.ellipse(mx + sd * 2 * k, my - 0.5 * k, 2.3 * k, (0.8 + 1.6 * wf) * k, sd * 0.5, 0, TAU); g.fill(); g.stroke(); });
          g.fillStyle = '#6E5A44'; g.beginPath(); g.ellipse(mx, my, 0.8 * k, 1.7 * k, 0, 0, TAU); g.fill(); } }, {fx: true, layer: 9}); }
    else { // out: cold glass, a dark wick, a cool reflection (ruined: a cracked pane)
      B.custom(0.5, 0.5, (g, P, k) => { const q = P(0.5, 0.5, 38); g.strokeStyle = '#2A2A30'; g.lineWidth = 1.2 * k; g.lineCap = 'round'; g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(q[0] + 0.6 * k, q[1] - 3 * k); g.stroke();
        const r = P(0.41, 0.59, 44), r2 = P(0.41, 0.59, 38); g.strokeStyle = 'rgba(220,236,255,0.55)'; g.lineWidth = 1.3 * k; g.beginPath(); g.moveTo(r[0] + 1.6 * k, r[1]); g.lineTo(r2[0] + 1.6 * k, r2[1]); g.stroke();
        if(c && c.broken){ g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 0.9 * k; g.beginPath(); const w = P(0.59, 0.5, 42); g.moveTo(w[0] - 3 * k, w[1] - 2 * k); g.lineTo(w[0], w[1]); g.lineTo(w[0] + 2 * k, w[1] - 3 * k); g.moveTo(w[0], w[1]); g.lineTo(w[0] - 1 * k, w[1] + 3 * k); g.stroke(); } }, {layer: 3}); } }; })();
(function(){ const def = K.add('village', 'fence', {name: 'Fence', foot: [2, 1], h: 20, kind: 'fence', tags: ['wall']});
  def.build = (B) => { [0.05, 0.65, 1.25, 1.85].forEach(x => B.box(x, 0.45, 0, 0.1, 0.1, 20, M.wood)); B.box(0.02, 0.47, 7, 1.96, 0.06, 4, M.plank, {dz: 0.01}); B.box(0.02, 0.47, 14, 1.96, 0.06, 4, M.plank, {dz: 0.01}); }; })();
(function(){ const def = K.add('village', 'crates', {name: 'Crates', foot: [1, 1], h: 32, kind: 'thing', variants: 3, tags: ['cargo']});
  def.build = (B, v) => { const plank = c => ({trim: 6}); if(v === 0){ B.box(0.12, 0.3, 0, 0.5, 0.5, 16, M.plank, plank()); B.box(0.55, 0.1, 0, 0.38, 0.38, 12, M.plank, plank()); B.box(0.2, 0.36, 16, 0.36, 0.36, 12, M.wood, plank()); }
    else if(v === 1){ B.box(0.2, 0.2, 0, 0.6, 0.6, 18, M.wood, plank()); B.drum(0.78, 0.78, 0, 0.13, 14, '#B07842', {rings: 2}); }
    else { B.box(0.1, 0.1, 0, 0.4, 0.4, 14, M.plank, plank()); B.box(0.5, 0.5, 0, 0.42, 0.42, 14, M.plank, plank()); B.box(0.5, 0.1, 0, 0.4, 0.38, 12, M.wood, plank()); } }; })();
(function(){ const def = K.add('village', 'signpost', {name: 'Signpost', foot: [1, 1], h: 46, kind: 'post', block: false, tags: ['way']});
  def.build = (B) => { B.box(0.46, 0.46, 0, 0.09, 0.09, 42, M.dark);
    B.custom(0.5, 0.5, (g, P, k) => { [[[0.5, 0.5, 34], [1.05, 0.5, 34], '#E2B07A'], [[0.5, 0.5, 24], [0.5, 1.05, 24], '#C99257']].forEach(s => { const a = P(...s[0]), b = P(...s[1]), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, h = 5 * k;
      const tip = [b[0] + ux * 6 * k, b[1] + uy * 6 * k]; g.beginPath(); g.moveTo(a[0], a[1] - h); g.lineTo(b[0], b[1] - h); g.lineTo(tip[0], tip[1]); g.lineTo(b[0], b[1] + h); g.lineTo(a[0], a[1] + h); g.closePath(); g.fillStyle = s[2]; g.fill(); g.strokeStyle = 'rgba(42,28,20,0.3)'; g.lineWidth = k; g.stroke();
      g.fillStyle = '#5A3418'; for(let i = 1; i <= 3; i++){ g.beginPath(); g.arc(a[0] + dx * i / 4, a[1] + dy * i / 4, 1.3 * k, 0, TAU); g.fill(); } }); }, {layer: 1}); }; })();
/* 🛶 ip-14p · the dock with its boat AWAY (state 'empty') — same posts + deck, the boat's berth is open water now:
   a cleat on the deck end + the slack mooring line trailing into the water to a cork float (float + the bailing bucket = the boat's colour, v 0 red · 1 teal · 2 gold),
   a coil of spare rope, a soft dark ring where the hull lay · ✨ a kingfisher on the far post bobs, DIVES into the empty berth, splash ring, flies back up; the float bobs, the line sways.
   🍂 dry = low water: a mud bank under the berth, mud lines on the posts, a deck plank GONE (a gap) + it lies on the mud, the float stranded · 🏚️ ruined = the right half fell in:
   2 posts snapped, the deck ends in a broken plank hanging into murky water, no line, no bucket. Props never draw people: it.stand = the deck end (step into the boat). */
function dockEmpty(B, v, L){ const c = L.cond, dry = !!(c && c.key === 'dry'), ruined = !!(c && c.broken), still = !!(c && c.still), HULL = ['#E2553A', '#2EC4B6', '#FFB21A'][v % 3], PER = Math.PI;
  const ln = (g, a, b) => { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }, ph = t => still ? 0.6 : (t || 0) / PER * TAU, cyc = t => still ? 0.2 : ((((t || 0) / PER) % 1) + 1) % 1;
  // the berth: a soft dark ring where the hull lay (dry = a cracked mud bank · ruined = murky water)
  B.custom(1.025, 1.45, (g, P, k) => { const ring = (cx, cy, rx, ry, z) => { g.beginPath(); for(let i = 0; i <= 20; i++){ const a = i / 20 * TAU, q = P(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, z); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); } g.closePath(); };
    if(dry){ ring(1.0, 1.42, 0.98, 0.5, 0); g.fillStyle = '#A88458'; g.fill(); g.strokeStyle = 'rgba(70,46,24,0.55)'; g.lineWidth = 0.8 * k; [[0.3, 1.3, 0.55, 1.5], [0.7, 1.6, 0.95, 1.35], [1.2, 1.3, 1.45, 1.6], [1.55, 1.55, 1.8, 1.4]].forEach(s => ln(g, P(s[0], s[1], 0), P(s[2], s[3], 0)));
      ring(1.0, 1.42, 0.98, 0.5, 0); g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 1 * k; g.stroke(); return; }
    ring(1.03, 1.45, 0.86, 0.33, 0); g.fillStyle = ruined ? 'rgba(70,80,50,0.45)' : 'rgba(20,60,90,0.2)'; g.fill(); }, {layer: -2, under: true});
  // posts (ruined: the 2 right posts snapped short, one leaning) — a light mud line on the posts when dry
  [[0.1, 0.1], [0.1, 0.8], [1.8, 0.1], [1.8, 0.8]].forEach((p, i) => { const broke = ruined && i >= 2; B.box(p[0], p[1], -6, 0.12, 0.12, broke ? (i === 2 ? 9 : 5) : 16, M.dark); if(dry) B.box(p[0] - 0.005, p[1] - 0.005, -6, 0.13, 0.13, 3, '#B89A6A'); });
  // the deck: one plank box (fresh / old) · dry = a gap where a plank fell out · ruined = only the left half stands
  if(ruined) B.box(0, 0.05, 6, 1.12, 0.95, 4, M.plank, {trim: 0});
  else if(dry){ B.box(0, 0.05, 6, 1.12, 0.95, 4, M.plank, {trim: 0}); B.box(1.32, 0.05, 6, 0.68, 0.95, 4, M.plank, {trim: 0}); }
  else B.box(0, 0.05, 6, 2, 0.95, 4, M.plank, {trim: 0});
  B.custom(1, 0.5, (g, P, k, t) => { const a = ph(t);
    if(ruined){ // the broken end: a plank slab hanging from the deck edge down into the water + a snapped stub sticking up
      const q = [P(1.12, 0.12, 9), P(1.12, 0.95, 9), P(1.62, 0.9, -1), P(1.6, 0.18, -2)]; g.beginPath(); q.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fillStyle = sh(M.plank, -0.12); g.fill();
      g.strokeStyle = 'rgba(42,28,20,0.3)'; g.lineWidth = 0.7 * k; for(let s = 1; s < 4; s++){ const f = s / 4; ln(g, [q[0][0] + (q[1][0] - q[0][0]) * f, q[0][1] + (q[1][1] - q[0][1]) * f], [q[3][0] + (q[2][0] - q[3][0]) * f, q[3][1] + (q[2][1] - q[3][1]) * f]); }
      const s0 = P(1.86, 0.86, 5), s1 = P(1.98, 0.7, 19); g.strokeStyle = sh(M.dark, 0.1); g.lineWidth = 3 * k; g.lineCap = 'round'; ln(g, s0, s1);
      // 2 splintered planks snapped UP at the break (they reach the skyline from every side — rule 14b)
      [[0.3, 22, 0.16], [0.68, 17, -0.12]].forEach(([y, zt, lean]) => { const q2 = [P(1.0, y - 0.06, 10), P(1.0, y + 0.06, 10), P(1.12 + lean, y + 0.08, zt), P(1.12 + lean, y - 0.04, zt + 3)]; g.beginPath(); q2.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fillStyle = sh(M.plank, -0.04); g.fill(); }); return; }
    // the cleat on the deck end + a coil of spare rope + the bailing bucket (the boat's colour)
    const cl = P(1.66, 0.88, 10); g.fillStyle = '#4A3A2A'; g.fillRect(cl[0] - 3.2 * k, cl[1] - 2 * k, 6.4 * k, 2 * k); g.fillRect(cl[0] - 0.9 * k, cl[1] - 3.6 * k, 1.8 * k, 3.6 * k);
    const co = P(0.42, 0.62, 10); g.strokeStyle = '#C9A06A'; g.lineWidth = 1.2 * k; for(let s = 0; s < 3; s++){ g.beginPath(); g.ellipse(co[0], co[1] - s * 1.2 * k, (5 - s * 0.6) * k, (2.4 - s * 0.3) * k, 0, 0, TAU); g.stroke(); }
    if(!dry){ const bu = P(0.86, 0.36, 10); g.fillStyle = '#B07842'; g.beginPath(); g.moveTo(bu[0] - 3.6 * k, bu[1] - 7 * k); g.lineTo(bu[0] + 3.6 * k, bu[1] - 7 * k); g.lineTo(bu[0] + 2.8 * k, bu[1]); g.lineTo(bu[0] - 2.8 * k, bu[1]); g.closePath(); g.fill();
      g.fillStyle = HULL; g.fillRect(bu[0] - 3.3 * k, bu[1] - 5 * k, 6.6 * k, 1.8 * k); g.fillStyle = '#5A3418'; g.beginPath(); g.ellipse(bu[0], bu[1] - 7 * k, 3.6 * k, 1.3 * k, 0, 0, TAU); g.fill();
      g.strokeStyle = '#5A3418'; g.lineWidth = 0.8 * k; g.beginPath(); g.ellipse(bu[0], bu[1] - 8.5 * k, 3 * k, 3 * k, 0, Math.PI, TAU); g.stroke(); }
    // the slack mooring line: cleat → down into the water → the cork float (dry: lying on the mud, the float stranded)
    const fl = dry ? P(1.3, 1.62, 1) : P(1.36 + Math.sin(a) * 0.02, 1.52, 1 + Math.sin(a * 2) * 0.8), mid = dry ? P(1.5, 1.2, 1) : P(1.52, 1.18, 3 + Math.sin(a) * 1.2);
    g.strokeStyle = '#C9A06A'; g.lineWidth = 1.5 * k; g.lineCap = 'round'; g.beginPath(); g.moveTo(cl[0], cl[1] - 2 * k); g.quadraticCurveTo(mid[0], mid[1] + 6 * k, fl[0], fl[1] - 2 * k); g.stroke();
    if(dry){ const wp = [P(0.18, 0.12, 10), P(0.18, 0.26, 10), P(0.95, 0.28, 19), P(0.95, 0.14, 19)]; g.beginPath(); wp.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fillStyle = sh(M.plank, 0.06); g.fill();   // a sun-warped plank curling UP off the deck (skyline, rule 14b)
      const pl = [P(0.82, 1.5, 0.5), P(1.3, 1.38, 0.5), P(1.32, 1.5, 0.5), P(0.84, 1.62, 0.5)]; g.beginPath(); pl.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fillStyle = sh(M.plank, -0.08); g.fill(); }   // the plank that fell out
    g.fillStyle = HULL; g.beginPath(); g.ellipse(fl[0], fl[1] - 2 * k, 3.4 * k, 2.4 * k, 0, 0, TAU); g.fill(); g.fillStyle = '#FFF3DC'; g.fillRect(fl[0] - 3.4 * k, fl[1] - 2.6 * k, 6.8 * k, 1.2 * k); }, {layer: 1});
  // ✨ the kingfisher on the far-right post: bobs its head → DIVES into the empty berth → splash → flies back up (fresh / old only)
  if(dry || ruined) return;
  B.custom(1.86, 0.86, (g, P, k, t) => { const u = cyc(t), perch = P(1.86, 0.86, 18), pool = P(1.15, 1.46, 0); let x, y, wing = 0, dive = 0;
    if(u < 0.5){ x = perch[0]; y = perch[1] - (Math.sin(u * TAU * 2) > 0.6 ? 1 : 0) * k; } else if(u < 0.67){ const f = (u - 0.5) / 0.17; x = perch[0] + (pool[0] - perch[0]) * f; y = perch[1] + (pool[1] - perch[1]) * f * f; dive = 1; }
    else if(u < 0.84){ x = pool[0]; y = pool[1] + 2 * k; dive = 2; } else { const f = (u - 0.84) / 0.16; x = pool[0] + (perch[0] - pool[0]) * f; y = pool[1] + (perch[1] - pool[1]) * f - Math.sin(f * Math.PI) * 14 * k; wing = 1; }
    if(dive === 2) return;   // under water — the splash shows (fx)
    g.save(); g.translate(x, y); if(dive) g.rotate(0.9);
    g.fillStyle = '#2A8FD8'; g.beginPath(); g.ellipse(0, -4 * k, 3.4 * k, 2.6 * k, 0, 0, TAU); g.fill(); g.fillStyle = '#E8823A'; g.beginPath(); g.ellipse(0.6 * k, -2.8 * k, 2.4 * k, 1.5 * k, 0, 0, TAU); g.fill();
    g.fillStyle = '#2A8FD8'; g.beginPath(); g.arc(2.6 * k, -6.4 * k, 2 * k, 0, TAU); g.fill(); g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(3.3 * k, -6.8 * k, 0.6 * k, 0, TAU); g.fill();
    g.fillStyle = '#2B2D42'; g.beginPath(); g.moveTo(4.2 * k, -6.8 * k); g.lineTo(7.6 * k, -6 * k); g.lineTo(4.2 * k, -5.6 * k); g.closePath(); g.fill();
    if(wing){ g.fillStyle = '#1E6FB0'; g.beginPath(); g.ellipse(-1 * k, -7 * k, 4 * k, 1.4 * k, -0.6, 0, TAU); g.fill(); } g.fillStyle = '#1E6FB0'; g.beginPath(); g.moveTo(-3 * k, -4 * k); g.lineTo(-6 * k, -2.6 * k); g.lineTo(-3 * k, -3 * k); g.closePath(); g.fill(); g.restore(); }, {layer: 3});
  // ✨ fx (no rim): the splash ring where it dives + 2 slow ripple rings where the hull lay
  B.custom(1.025, 1.45, (g, P, k, t) => { const u = cyc(t), ripple = (q, r, al) => { g.save(); g.globalAlpha = al; g.strokeStyle = '#FFFFFF'; g.lineWidth = 1.2 * k; g.beginPath(); g.ellipse(q[0], q[1], r * k, r * 0.5 * k, 0, 0, TAU); g.stroke(); g.restore(); };
    for(let i = 0; i < 2; i++){ const f = (u + i / 2) % 1; ripple(P(0.95, 1.48, 0), 8 + f * 20, 0.45 * (1 - f)); }
    if(u > 0.64 && u < 0.95){ const f = (u - 0.64) / 0.31, q = P(1.15, 1.46, 0); ripple(q, 3 + f * 14, 0.9 * (1 - f)); g.fillStyle = 'rgba(255,255,255,' + (0.9 * (1 - f)).toFixed(3) + ')'; for(let d = 0; d < 5; d++){ const an = d * 1.25 + 0.4, r = f * 9 * k; g.beginPath(); g.arc(q[0] + Math.cos(an) * r, q[1] - Math.abs(Math.sin(an)) * r * 1.4 - f * (1 - f) * 16 * k, 1.5 * k, 0, TAU); g.fill(); } } }, {fx: true, layer: 9}); }
(function(){ const def = K.add('village', 'dock', {name: 'Dock + boat', foot: [2, 2], h: 34, kind: 'bridge', block: false, tags: ['water', 'boat'],
    states: ['moored', 'empty'], state: 'moored', stand: [1.62, 0.86, 10], aim: [1.025, 1.45, 8]});   /* 🛶 ip-14p dock states */ // moored = the boat tied up (the old picture) · empty = the boat is away (🛶 Props.rowboat in IsoLook_isle1e)
  def.build = (B, v, L) => { if(L && L.state === 'empty'){ dockEmpty(B, v, L); return; } [[0.1, 0.1], [0.1, 0.8], [1.8, 0.1], [1.8, 0.8]].forEach(p => B.box(p[0], p[1], -6, 0.12, 0.12, 16, M.dark));
    B.box(0, 0.05, 6, 2, 0.95, 4, M.plank, {trim: 0});
    B.custom(1, 1.45, (g, P, k, t) => { const bob = Math.sin((t || 0) * 2) * 1.2, z = 3 + bob, x0 = 0.2, x1 = 1.85, ym = 1.45, N = 14;
      const u2x = u => x0 + (x1 - x0) * u, wid = u => 0.27 * Math.pow(Math.sin(Math.PI * u), 0.7), lift = u => 7 * Math.pow(Math.abs(2 * u - 1), 3);
      const rim = side => { const a = []; for(let i = 0; i <= N; i++){ const u = i / N; a.push(P(u2x(u), ym + side * wid(u), z + 6 + lift(u))); } return a; };
      const keel = []; for(let i = 0; i <= N; i++){ const u = i / N; keel.push(P(u2x(u), ym + wid(u) * 0.35, z - 3 + lift(u) * 0.8)); }
      const L = rim(1), R = rim(-1), path = pts => { g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); };
      path(R.concat(L.slice().reverse())); g.fillStyle = '#7A4A22'; g.fill();                                   // inside of the boat
      for(let i = 3; i < N; i += 4){ const u = i / N; const a = P(u2x(u), ym - wid(u) * 0.9, z + 5), b = P(u2x(u), ym + wid(u) * 0.9, z + 5); g.strokeStyle = '#C99257'; g.lineWidth = 2.4 * k; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }   // seats
      path(L.concat(keel.slice().reverse())); g.fillStyle = D.sh(['#E2553A', '#2EC4B6', '#FFB21A'][v % 3], 0.12); g.fill(); g.strokeStyle = 'rgba(42,28,20,0.3)'; g.lineWidth = k; g.stroke();   // outer hull (left-lit)
      g.strokeStyle = '#FFF3DC'; g.lineWidth = 1.6 * k; g.beginPath(); L.forEach((q, i) => i ? g.lineTo(q[0], q[1] + 2.5 * k) : g.moveTo(q[0], q[1] + 2.5 * k)); g.stroke();
      /* ⚓ ip-15: the mast stands on the FORE thwart = where the 🛶 rowboat has it (u +0.27), so the swap at the berth is seamless */
      const m = P(1.47, ym, z + 5); g.strokeStyle = '#5A3418'; g.lineWidth = 2 * k; g.beginPath(); g.moveTo(m[0], m[1]); g.lineTo(m[0], m[1] - 30 * k); g.stroke();
      g.fillStyle = '#FFFFFF'; g.beginPath(); g.moveTo(m[0] + 1.5 * k, m[1] - 29 * k); g.quadraticCurveTo(m[0] + 17 * k, m[1] - 18 * k, m[0] + 1.5 * k, m[1] - 6 * k); g.closePath(); g.fill(); g.strokeStyle = 'rgba(42,28,20,0.3)'; g.lineWidth = k; g.stroke(); }, {layer: 1}); }; def.variants = 3; })();
(function(){ const def = K.add('village', 'bridge', {name: 'Rope bridge', foot: [3, 1], h: 30, kind: 'bridge', block: false, tags: ['bridge']});
  def.build = (B) => { [[0.05, 0.1], [0.05, 0.82], [2.83, 0.1], [2.83, 0.82]].forEach(p => B.box(p[0], p[1], 0, 0.12, 0.12, 26, M.dark));
    for(let i = 0; i < 12; i++){ const x = 0.18 + i * 0.22, sag = Math.sin(Math.PI * (i + 0.5) / 12) * 5; B.box(x, 0.16, -sag, 0.17, 0.72, 3, i % 3 ? M.plank : M.wood, {dz: -0.5}); }
    B.custom(1.5, 0.5, (g, P, k) => { [0.16, 0.86].forEach(y => { g.strokeStyle = '#8A5A2B'; g.lineWidth = 1.6 * k; g.beginPath(); for(let i = 0; i <= 16; i++){ const x = 0.11 + 2.78 * i / 16, z = 22 - Math.sin(Math.PI * i / 16) * 7, q = P(x, y, z); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); } g.stroke();
      g.lineWidth = k; for(let i = 1; i < 8; i++){ const x = 0.11 + 2.78 * i / 8, s0 = Math.sin(Math.PI * i / 8), a = P(x, y, 22 - s0 * 7), b = P(x, y, -s0 * 5 + 3); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); } }); }, {layer: 2}); }; })();

/* ================= 🛕 temple ================= */
(function(){ const def = K.add('temple', 'prang', {name: 'Boss temple', foot: [3, 3], h: 160, kind: 'landmark', door: [1.5, 3], tags: ['boss', 'temple']});
  def.build = (B) => { const st = '#CBBE9E';
    const a = B.box(0.05, 0.05, 0, 2.9, 2.9, 14, st, {trim: 7}); B.box(0.4, 0.4, 14, 2.2, 2.2, 14, st, {trim: 7}); const c = B.box(0.75, 0.75, 28, 1.5, 1.5, 22, st, {trim: 11});
    B.box(1.25, 2.95, 0, 0.5, 0.05, 2, st);
    B.decal(c, 'front', 1.22, 0.56, 0, 18, '#2B1D14', {k: 'door', paint: (g, Q, k) => { const f = Q(0.5, 10); D.glow(g, f[0], f[1], 26 * k, '#9B5DE5', 0.55); }}); B.decal(c, 'right', 1.25, 0.5, 0, 18, '#2B1D14', {k: 'door'});
    B.drum(1.5, 1.5, 50, 0.6, 22, st, {rings: 2}); B.drum(1.5, 1.5, 72, 0.5, 20, st, {rings: 2}); B.drum(1.5, 1.5, 92, 0.38, 18, st, {rings: 2}); B.cone(1.5, 1.5, 110, 0.3, 30, st, {stripes: 5});
    B.bill(1.5, 1.5, 138, (g, x, y, k) => { g.fillStyle = '#F2B731'; g.beginPath(); g.moveTo(x - 2.5 * k, y + 2 * k); g.lineTo(x, y - 22 * k); g.lineTo(x + 2.5 * k, y + 2 * k); g.closePath(); g.fill(); g.beginPath(); D.ell(g, x, y - 23 * k, 2.6 * k, 2.6 * k); g.fill(); }, {layer: 1});
    B.bill(0.45, 2.55, 14, (g, x, y, k) => { g.fillStyle = '#4CB13A'; g.beginPath(); D.ell(g, x, y, 7 * k, 3 * k, 0.3); g.fill(); }, {layer: 1}); B.bill(2.4, 0.6, 28, (g, x, y, k) => { g.fillStyle = '#5DC94A'; g.beginPath(); D.ell(g, x, y, 6 * k, 2.6 * k, -0.3); g.fill(); }, {layer: 1}); }; })();
(function(){ const def = K.add('temple', 'shrine', {name: 'Spirit shrine', foot: [1, 1], h: 64, tags: ['temple', 'small']});
  def.build = (B) => { B.box(0.36, 0.36, 0, 0.28, 0.28, 4, M.stone); B.box(0.45, 0.45, 4, 0.1, 0.1, 22, M.white);
    B.box(0.2, 0.2, 26, 0.6, 0.6, 4, M.white); const h = B.box(0.27, 0.27, 30, 0.46, 0.46, 16, '#FFF3DC'); B.door(h, 'front', 0.15, 0.16, 12, {fill: '#C0392B'});
    B.roof(0.27, 0.27, 46, 0.46, 0.46, 10, M.red, {ov: 0.08, gable: M.gold, finials: true}); B.roof(0.32, 0.32, 54, 0.36, 0.36, 9, '#2E8F86', {ov: 0.05, finials: true, layer: 1}); }; })();
(function(){ const def = K.add('temple', 'stairs', {name: 'Stone stairs', foot: [1, 2], h: 26, kind: 'thing', block: false, tags: ['path', 'climb']});
  def.build = (B) => { for(let i = 0; i < 5; i++) B.box(0.05, 0.05 + i * 0.38, 0, 0.9, 0.4, 24 - i * 5, '#CBBE9E', {dz: i * 0.01}); }; })();
(function(){ const def = K.add('temple', 'guardian', {name: 'Lion guardian', foot: [1, 1], h: 58, tags: ['statue', 'temple']});
  def.build = (B) => { B.box(0.15, 0.15, 0, 0.7, 0.7, 16, '#CBBE9E', {trim: 8});
    B.bill(0.5, 0.5, 16, (g, x, y, k) => { g.save(); g.translate(x, y); g.scale(k, k); const st = g => D.lin(g, -14, -40, 14, 0, ['#E4DCC6', '#B8AC8E']);
      piece(g, [{path: g => { D.rr(g, -12, -16, 24, 16, 6); }, fill: st}, {path: g => { D.ell(g, 0, -28, 13, 13); }, fill: st}, {path: g => { for(let i = 0; i < 9; i++){ const a = i * TAU / 9; g.moveTo(Math.cos(a) * 16, -28 + Math.sin(a) * 16); g.arc(Math.cos(a) * 12, -28 + Math.sin(a) * 12, 5, 0, TAU); } }, fill: '#D9CDAE'}, {path: g => D.ell(g, 0, -27, 10, 10), fill: st}]);
      g.fillStyle = '#2A1C14'; [-4, 4].forEach(ex => { g.beginPath(); D.ell(g, ex, -30, 1.8, 2.2); g.fill(); }); g.strokeStyle = 'rgba(42,28,20,0.5)'; g.lineWidth = 1.2; g.beginPath(); g.arc(0, -24, 3.5, 0.2, Math.PI - 0.2); g.stroke(); g.fillStyle = '#F2B731'; g.beginPath(); D.ell(g, 0, -13, 3, 3); g.fill(); g.restore(); }); }; })();
(function(){ const def = K.add('temple', 'gate', {name: 'Temple gate', foot: [3, 1], h: 88, kind: 'gate', door: [1.5, 1], block: 'posts', tags: ['temple', 'entrance']});
  def.build = (B) => { [0.1, 2.5].forEach(x => { B.box(x, 0.25, 0, 0.4, 0.5, 8, '#CBBE9E'); B.box(x + 0.06, 0.31, 8, 0.28, 0.38, 52, M.red, {trim: 13}); });
    const lt = B.box(0.05, 0.22, 60, 2.9, 0.56, 8, M.red); B.decal(lt, 'front', 1.05, 0.9, 1.5, 5, M.gold); B.roof(0.05, 0.22, 68, 2.9, 0.56, 16, '#2E8F86', {ov: 0.1, finials: true, gable: M.gold}); }; })();
(function(){ const def = K.add('temple', 'bell', {name: 'Temple bell', foot: [1, 1], h: 56, tags: ['temple', 'sound']});
  def.build = (B) => { [[0.12, 0.45], [0.8, 0.45]].forEach(p => B.box(p[0], p[1], 0, 0.1, 0.1, 46, M.red)); B.box(0.06, 0.42, 46, 0.88, 0.16, 6, M.dark);
    B.bill(0.5, 0.5, 44, (g, x, y, k) => { g.save(); g.translate(x, y); g.scale(k, k); g.strokeStyle = '#5A3418'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 4); g.stroke();
      piece(g, [{path: g => { g.moveTo(-3, 4); g.quadraticCurveTo(-9, 8, -10, 22); g.lineTo(10, 22); g.quadraticCurveTo(9, 8, 3, 4); g.closePath(); }, fill: g => D.lin(g, -10, 0, 10, 0, ['#F6C95A', '#C98A1E', '#8E5E12'])}]);
      g.strokeStyle = 'rgba(42,28,20,0.3)'; g.beginPath(); g.moveTo(-9, 16); g.lineTo(9, 16); g.stroke(); g.restore(); }, {layer: 1}); }; })();

/* ================= 🎯 game bits ================= */
(function(){ const def = K.add('bits', 'stop', {name: 'Stop pad', foot: [1, 1], h: 40, kind: 'thing', block: false, variants: 3, tags: ['path', 'quest']});
  def.build = (B, v) => { B.drum(0.5, 0.5, 0, 0.36, 4, v === 1 ? '#FFE58A' : '#E8E1D2'); B.box(0.46, 0.46, 4, 0.08, 0.08, 34, M.dark);
    B.bill(0.5, 0.5, 36, (g, x, y, k) => { const col = ['#3A8DFF', '#4CC764', '#FF5A5A'][v % 3]; g.beginPath(); g.moveTo(x + 1.5 * k, y); g.lineTo(x + 22 * k, y + 5 * k); g.lineTo(x + 1.5 * k, y + 12 * k); g.closePath(); g.fillStyle = col; g.fill();
      D.txt(g, String(v + 1), x + 9 * k, y + 9.5 * k, {size: 9 * k, align: 'center', col: '#fff', w: 700}); if(v === 1){ g.fillStyle = '#FFC21A'; g.beginPath(); D.star(g, x, y + 30 * k, 5 * k, 2.2 * k); g.fill(); } }, {layer: 1}); }; })();
(function(){ const def = K.add('bits', 'chest', {name: 'Brain chest', foot: [1, 1], h: 34, kind: 'thing', variants: 2, tags: ['reward', 'puzzle']});
  def.build = (B, v) => { const b = B.box(0.2, 0.3, 0, 0.6, 0.4, 14, '#B07842'); B.decal(b, 'front', 0.44, 0.12, 6, 7, M.gold); B.decal(b, 'right', 0.3, 0.06, 0, 14, M.gold); B.decal(b, 'front', 0.22, 0.05, 0, 14, M.gold); B.decal(b, 'front', 0.73, 0.05, 0, 14, M.gold);
    B.roof(0.2, 0.3, 14, 0.6, 0.4, 8, '#C99257', {ov: 0.02, ridge: 'x', kind: 'gable'});
    if(v === 1) B.bill(0.5, 0.5, 30, (g, x, y, k) => { D.glow(g, x, y, 18 * k, '#9B5DE5', 0.55); g.save(); g.translate(x, y - 6 * k); g.scale(k, k); g.fillStyle = '#B48CFF'; g.strokeStyle = 'rgba(42,28,20,0.5)'; g.lineWidth = 1;   // a drawn puzzle piece
      g.beginPath(); g.moveTo(-6, -6); g.lineTo(-2, -6); g.arc(0, -7, 2.4, Math.PI, 0); g.lineTo(6, -6); g.lineTo(6, -2); g.arc(7, 0, 2.4, -Math.PI / 2, Math.PI / 2); g.lineTo(6, 6); g.lineTo(-6, 6); g.closePath(); g.fill(); g.stroke(); g.restore(); }, {layer: 1}); }; })();
(function(){ const SIDES = ['#E2553A', '#3A8DFF', '#4CC764', '#FFB21A', '#9B5DE5', '#2EC4B6', '#FF7AB6', '#7D8AA0'];
  const def = K.add('bits', 'campflag', {name: 'Camp flag', foot: [1, 1], h: 50, kind: 'post', block: false, variants: 8, tags: ['side', 'camp']});
  def.build = (B, v) => { B.drum(0.5, 0.5, 0, 0.16, 5, M.stone); B.box(0.47, 0.47, 5, 0.06, 0.06, 44, M.dark);
    B.bill(0.5, 0.5, 47, (g, x, y, k, t) => { const w = Math.sin((t || 0) * 4) * 2 * k; g.beginPath(); g.moveTo(x + 1.5 * k, y); g.quadraticCurveTo(x + 12 * k, y - 3 * k + w, x + 26 * k, y + 3 * k); g.lineTo(x + 19 * k, y + 8 * k); g.lineTo(x + 26 * k, y + 14 * k); g.quadraticCurveTo(x + 12 * k, y + 12 * k - w, x + 1.5 * k, y + 15 * k); g.closePath(); g.fillStyle = SIDES[v % 8]; g.fill();
      g.fillStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); D.star(g, x + 11 * k, y + 7.5 * k, 4.2 * k, 1.9 * k); g.fill(); }, {layer: 1}); }; })();
(function(){ const def = K.add('bits', 'marker', {name: 'Warning marker', foot: [1, 1], h: 34, kind: 'thing', block: false, tags: ['danger', 'event']});
  def.build = (B) => { B.flat(0.08, 0.08, 0.84, 0.84, '#FFD23F', {fill: 'rgba(255,90,90,0.28)'}); B.drum(0.5, 0.5, 0, 0.26, 4, '#5A5470');
    B.bill(0.5, 0.5, 6, (g, x, y, k) => { D.glow(g, x, y - 14 * k, 18 * k, '#FF5A5A', 0.4); g.beginPath(); g.moveTo(x, y - 28 * k); g.lineTo(x + 13 * k, y - 4 * k); g.lineTo(x - 13 * k, y - 4 * k); g.closePath(); g.fillStyle = '#FFD23F'; g.fill(); g.strokeStyle = '#E2553A'; g.lineWidth = 2 * k; g.stroke();
      D.txt(g, '!', x, y - 7.5 * k, {size: 15 * k, align: 'center', col: '#2A1C14', w: 800, font: '"Baloo 2"'}); }, {layer: 1}); }; })();

/* ================= 🐘 landmark ================= */
/* 🐘 ip-11 WALKING TEMPLE v2 (Aowu 2026-11-27 20:53: "it might need better design … ruin and dry should be properly ruined, no colour only") — same key / foot / h / tags.
   A big kind elephant (side view, a billboard — rule 5) carrying a small OLD Thai pavilion (sala, R1: no image inside, just an open pavilion): a red saddle
   cloth with a gold hem + tassels, a teak platform, red pillars, a 2-tier tiled roof with gold curled tips (chofa) and a gold finial, moss on the tiles (old).
   It faces the way +x points on screen (turn rebuilds: 4 pictures = left / right × toward / away; the away side shows the pavilion's closed back).
   states: plain (default: it WALKS — a diagonal step cycle, body bob, ear flap, trunk sway, tail swish) · silent (🇹🇭 S3 before M7, temples asleep: it stands,
   breathing slowly, trunk resting on the ground, eyes shut, ears down, a sleep bubble swells; 4 leaf-bells hang dull) · ring (after M7, temples.awake: it walks,
   trunk up, the 4 leaf-bells swing + ring — fx).  🍂 dry = dusty cracked skin, the cloth faded + torn, tiles missing, gold dulled, dust at the feet ·
   🏚️ ruined = it has gone to STONE (the lore's "went still"): grey cracked stone + moss, a broken trunk + tusk, the pavilion collapsed (a pillar snapped,
   the roof slid half off, the top tier + finial gone), vines, grass at the feet. Both stand still. */
(function(){ const def = K.add('landmark', 'elephant', {name: 'Walking temple', foot: [3, 2], h: 186, kind: 'landmark', organic: true, wide: 20, tags: ['creature', 'temple', 'boss']});
  const PER = 2.4, lerp = (a, b, f) => a + (b - a) * f, bz = (p0, p1, p2, p3, f) => { const u = 1 - f; return [u * u * u * p0[0] + 3 * u * u * f * p1[0] + 3 * u * f * f * p2[0] + f * f * f * p3[0], u * u * u * p0[1] + 3 * u * u * f * p1[1] + 3 * u * f * f * p2[1] + f * f * f * p3[1]]; };
  const ov = (g, x, y, rx, ry, rot, col) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot || 0, 0, TAU); g.fill(); };
  const ln = (g, a, b) => { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
  def.build = (B, v, L) => { const S = (L && L.state) || 'plain', c = L && L.cond, ruined = !!(c && c.broken), dry = !!(c && c.key === 'dry'), still = !!(c && c.still) || ruined, bells = S !== 'plain';
    const SKIN = ruined ? ['#B4B0A6', '#9C988E', '#7E7A70'] : dry ? ['#D4CAB8', '#BCB09C', '#9A8E7C'] : ['#BEB8D6', '#A29CBC', '#827C9E'];
    const CLOTH = dry ? '#C49484' : ruined ? '#8E7A70' : '#D8333A', GOLD = dry || ruined ? '#C8B07A' : '#F2BE2A', ROOF = dry ? '#D8A88A' : ruined ? '#A08A7A' : '#E0603A', ROOF2 = dry ? '#A8C0A8' : ruined ? '#8A9488' : '#2E9C88', PIL = dry ? '#C08878' : ruined ? '#8A7A70' : '#B8302E', WOOD = dry ? '#B89A78' : ruined ? '#8A7E70' : '#8A5A34';
    B.bill(1.5, 1, 0, (g, X, Y, k, t, vv, T) => { const q0 = T.pt(0, 0), q1 = T.pt(1, 0), dx = (q1[0] - q1[1]) - (q0[0] - q0[1]), dy = (q1[0] + q1[1]) - (q0[0] + q0[1]), f = dx >= 0 ? 1 : -1, away = dy < 0;
      const live = !still, p = live ? ((t || 0) / PER) * TAU : 0, walk = live && S !== 'silent', asleep = S === 'silent', bob = walk ? -Math.abs(Math.sin(p)) * 1.6 : 0, br = asleep && live ? Math.sin(p) * 0.9 : 0;
      g.save(); g.translate(X, Y + 4 * k); g.scale(k * 1.12 * f, k * 1.12); const hx = x => x * f;   // hx: a local x that must stay on the SCREEN-left (the light side) whichever way it faces
      // ground shadow is the kit's (rule 5) · dust (dry) / grass tufts (ruined) at the feet
      if(dry){ g.fillStyle = 'rgba(200,180,140,0.55)'; [[-40, -2, 10], [26, -1, 12], [-8, 0, 8]].forEach(([x, y, r]) => { g.beginPath(); g.ellipse(x, y, r, r * 0.35, 0, 0, TAU); g.fill(); }); }
      // legs: far pair first (darker), then body, then near pair · diagonal gait (front-far with back-near)
      const leg = (x, ph, far) => { const lift = walk ? Math.max(0, Math.sin(p + ph)) * 7 : 0, sw = walk ? Math.cos(p + ph) * 4.5 : 0, x0 = x + sw, top = -40 + bob, col = far ? SKIN[2] : SKIN[1];
        g.fillStyle = col; g.beginPath(); g.moveTo(x - 9, top); g.lineTo(x + 9, top); g.lineTo(x0 + 9, -6 - lift); g.quadraticCurveTo(x0 + 9.6, -lift, x0 + 4, -lift); g.lineTo(x0 - 5, -lift); g.quadraticCurveTo(x0 - 9.6, -lift, x0 - 9, -6 - lift); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(42,28,20,0.18)'; g.lineWidth = 0.8; [-16, -11].forEach(y => { g.beginPath(); g.moveTo(x0 - 7, y - lift); g.quadraticCurveTo(x0, y + 1.6 - lift, x0 + 7, y - lift); g.stroke(); });
        if(dry){ g.strokeStyle = 'rgba(90,70,50,0.4)'; [[-30, 4], [-22, -3]].forEach(([y, d]) => ln(g, [x0 + d - 3, y - lift], [x0 + d + 3, y + 3 - lift])); }
        if(!far){ g.fillStyle = ruined ? '#C8C2B4' : '#F4ECD8'; [-4, 0.5, 5].forEach(nx => { g.beginPath(); g.arc(x0 + nx, -1.2 - lift, 2, Math.PI, TAU); g.fill(); }); } };
      leg(28, 0, true); leg(-34, Math.PI, true);
      // tail (swishes) — far side of the body, before it
      { const sw = walk ? Math.sin(p * 2) * 5 : asleep ? 1 : 0, a = [-54, -64 + bob], e = [-60 + sw, -36 + bob]; g.strokeStyle = SKIN[2]; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(-62, -54 + bob, e[0], e[1]); g.stroke();
        if(!ruined){ g.fillStyle = '#4A4458'; g.beginPath(); g.ellipse(e[0], e[1] + 3, 2.4, 4.4, 0.2 * (sw / 5), 0, TAU); g.fill(); } }
      // the BODY: a big rounded barrel, lighter on top (vertical light, no mirroring problem), a soft highlight on the screen-left shoulder
      const by = -60 + bob; g.fillStyle = D.lin(g, 0, by - 30, 0, by + 30, [SKIN[0], SKIN[1], SKIN[2]]); g.beginPath(); g.ellipse(-6, by, 51, 29 + br, 0, 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.16)'; g.beginPath(); g.ellipse(hx(-22), by - 12, 22, 9, 0, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(42,28,20,0.16)'; g.lineWidth = 0.9; [[-44, -48], [-50, -36]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y + bob + 60 - 60, 9, -0.6, 0.6); g.stroke(); });
      // HEAD (+ cheek), the near EAR (flaps), the trunk, the tusk, the eye
      const hd = asleep ? 4 : 0, hy = -72 + bob + hd; g.fillStyle = D.lin(g, 0, hy - 22, 0, hy + 22, [SKIN[0], SKIN[1]]); g.beginPath(); g.arc(46, hy, 22, 0, TAU); g.fill(); ov(g, 56, hy + 10, 14, 12, 0, SKIN[1]);
      ov(g, 47, hy - 14, 12, 6, -0.2, 'rgba(255,255,255,0.14)');
      // the trunk: plain = hangs + sways · ring = curled UP (happy) · silent = resting on the ground in a curl · ruined = broken off half way
      { const sw = walk ? Math.sin(p) * 3 : 0, b0 = [62, hy + 6];
        const P3 = S === 'ring' && !ruined && !dry ? [[80, hy + 4], [100, hy - 14 + sw], [92, hy - 30 + sw]] : asleep ? [[72, hy + 30], [70, -4], [86, -3]] : [[78, hy + 18], [72 + sw, -24], [82 + sw, -12]];
        const n = ruined ? 8 : 16; for(let i = 0; i <= n; i++){ const ff = i / 16, q = bz(b0, P3[0], P3[1], P3[2], ff), r = lerp(9.5, 4.2, ff); g.fillStyle = i % 2 ? SKIN[1] : D.sh(SKIN[1], 0.04); g.beginPath(); g.arc(q[0], q[1], r, 0, TAU); g.fill(); }
        g.strokeStyle = 'rgba(42,28,20,0.22)'; g.lineWidth = 0.8; for(let i = 2; i < n; i += 2){ const ff = i / 16, q = bz(b0, P3[0], P3[1], P3[2], ff), r = lerp(9.5, 4.2, ff); g.beginPath(); g.moveTo(q[0] - r * 0.7, q[1] - r * 0.2); g.quadraticCurveTo(q[0], q[1] + r * 0.4, q[0] + r * 0.7, q[1] - r * 0.2); g.stroke(); }
        if(ruined){ const q = bz(b0, P3[0], P3[1], P3[2], 0.5); g.fillStyle = SKIN[2]; g.beginPath(); g.moveTo(q[0] - 6, q[1] - 2); g.lineTo(q[0] - 2, q[1] + 4); g.lineTo(q[0] + 1, q[1] - 1); g.lineTo(q[0] + 4, q[1] + 5); g.lineTo(q[0] + 6, q[1] - 2); g.closePath(); g.fill();
          g.fillStyle = SKIN[1]; g.beginPath(); g.ellipse(84, -4, 7, 3.4, 0.3, 0, TAU); g.fill(); g.strokeStyle = 'rgba(42,28,20,0.4)'; ln(g, [80, -5], [86, -3]); }
        else { const e = bz(b0, P3[0], P3[1], P3[2], 1); ov(g, e[0], e[1], 4.4, 3.6, 0, D.sh(SKIN[1], -0.06)); ov(g, e[0] + 0.8, e[1] + 0.6, 1.6, 1.2, 0, '#5A5470'); } }
      // tusk (ruined: a broken stub)
      g.fillStyle = ruined ? '#C8C2B4' : '#FFF8E8'; g.beginPath(); g.moveTo(60, hy + 13); if(ruined){ g.lineTo(65, hy + 15); g.lineTo(64, hy + 19); g.lineTo(59, hy + 17); } else { g.quadraticCurveTo(70, hy + 18, 76, hy + 15); g.quadraticCurveTo(70, hy + 22, 59, hy + 18); } g.closePath(); g.fill();
      // the ear (near side) — flaps on the walk, droops asleep
      { const fl = walk ? Math.sin(p * 2) * 0.1 : 0, dr = asleep ? 0.16 : 0; g.save(); g.translate(38, hy - 4); g.rotate(fl + dr); g.fillStyle = D.lin(g, -20, -18, 6, 24, [SKIN[0], SKIN[1], SKIN[2]]);
        g.beginPath(); g.moveTo(2, -16); g.bezierCurveTo(-14, -22, -28, -10, -24, 8); g.bezierCurveTo(-22, 22, -8, 26, 2, 18); g.quadraticCurveTo(6, 4, 2, -16); g.closePath(); g.fill();
        g.fillStyle = ruined ? 'rgba(80,90,60,0.3)' : 'rgba(230,170,190,0.35)'; g.beginPath(); g.moveTo(-1, -10); g.bezierCurveTo(-12, -14, -20, -6, -18, 6); g.bezierCurveTo(-16, 16, -8, 18, -1, 13); g.closePath(); g.fill();
        if(dry){ g.strokeStyle = 'rgba(90,70,50,0.4)'; g.lineWidth = 0.8; ln(g, [-20, -2], [-14, 4]); ln(g, [-18, 10], [-12, 8]); } g.restore(); }
      // the eye: open (kind, lashes) · asleep (a closed arc) · ruined = a carved shut line
      { const ex = 55, ey = hy - 6; if(asleep || ruined){ g.strokeStyle = ruined ? 'rgba(42,28,20,0.5)' : '#2A1C14'; g.lineWidth = 1.5; g.lineCap = 'round'; g.beginPath(); g.arc(ex, ey - 1, 3.2, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); [-0.3, 0.3].forEach(a => ln(g, [ex + Math.cos(Math.PI / 2 + a) * 3.2, ey - 1 + Math.sin(Math.PI / 2 + a) * 3.2], [ex + Math.cos(Math.PI / 2 + a) * 5, ey - 1 + Math.sin(Math.PI / 2 + a) * 5])); }
        else { ov(g, ex, ey, 3.4, 3.9, 0, '#FFFFFF'); ov(g, ex + 0.6, ey + 0.4, 2.2, 2.6, 0, '#2A1C14'); ov(g, ex + 1.3, ey - 0.6, 0.8, 0.8, 0, '#FFFFFF'); g.strokeStyle = '#2A1C14'; g.lineWidth = 1; g.lineCap = 'round'; [[-2.6, -3.6, -4, -5.8], [0, -4.2, 0.4, -6.6], [2.4, -3.6, 4, -5.4]].forEach(([a, b, c2, d]) => ln(g, [ex + a, ey + b], [ex + c2, ey + d])); }
        if(!ruined && !asleep) ov(g, ex + 4, ey + 8, 3, 1.6, 0, 'rgba(240,140,160,0.35)'); }
      // near legs (over the body)
      leg(-18, 0, false); leg(36, Math.PI, false);
      // 🪨 ruined: stone cracks + moss blotches all over the body
      if(ruined){ g.strokeStyle = 'rgba(42,28,20,0.45)'; g.lineWidth = 1; [[[-30, -76], [-24, -66], [-28, -56], [-20, -46]], [[10, -82], [14, -70], [8, -62]], [[40, -84], [44, -74]], [[-50, -60], [-44, -52]]].forEach(pts => { g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); });
        [[-36, -84, 9, 4], [6, -88, 7, 3], [30, -48, 6, 3], [-10, -34, 8, 3], [48, -92, 6, 3]].forEach(([x, y, rx, ry], i) => ov(g, x, y, rx, ry, 0.2, i % 2 ? '#6E9A44' : '#5E8A38')); }
      // ── the PAVILION on its back ──
      const py = -88 + bob, tilt = ruined ? -0.2 : 0;
      // saddle cloth (gold hem + 3 tassels) · dry = faded + a torn notch · ruined = mostly gone, a stone ledge
      if(!ruined){ g.fillStyle = CLOTH; g.beginPath(); g.moveTo(-40, py + 2); g.lineTo(30, py); g.lineTo(32, py + 28); for(let i = 0; i <= 6; i++){ const x = 32 - i * 12, w = i % 2 ? 3 : 0; g.lineTo(x, py + 30 + w); } if(dry){ g.lineTo(-14, py + 26); g.lineTo(-18, py + 31); } g.lineTo(-42, py + 30); g.closePath(); g.fill();
        g.strokeStyle = GOLD; g.lineWidth = 2.4; g.beginPath(); g.moveTo(32, py + 26); g.lineTo(-42, py + 28); g.stroke(); g.fillStyle = GOLD; for(let i = 0; i < 9; i++) ov(g, 28 - i * 8.6, py + 21, 1.3, 1.3, 0, GOLD);
        [-30, -6, 18].forEach(x => { g.strokeStyle = GOLD; g.lineWidth = 1; ln(g, [x, py + 30], [x, py + 36]); g.fillStyle = dry ? '#C8A080' : '#F2BE2A'; g.beginPath(); g.moveTo(x - 2.4, py + 35); g.lineTo(x + 2.4, py + 35); g.lineTo(x + 1.4, py + 41); g.lineTo(x - 1.4, py + 41); g.closePath(); g.fill(); }); }
      // platform (teak planks)
      g.save(); g.translate(-6, py); g.rotate(tilt); g.fillStyle = WOOD; g.fillRect(-30, -6, 56, 7); g.fillStyle = D.sh(WOOD, 0.14); g.fillRect(-30, -6, 56, 2.2); g.strokeStyle = 'rgba(42,28,20,0.25)'; g.lineWidth = 0.6; for(let x = -22; x < 26; x += 8) ln(g, [x, -6], [x, 1]);
      // the back wall (away = closed, toward = an open arch with a small hanging bell inside — no image)
      const PH = 30; g.fillStyle = dry ? '#E8D8C0' : ruined ? '#9A948A' : '#FFF0D8'; g.fillRect(-26, -6 - PH, 48, PH);
      if(!away && !ruined){ g.fillStyle = '#5A3A2A'; g.beginPath(); g.moveTo(-8, -6); g.lineTo(-8, -26); g.quadraticCurveTo(2, -36, 12, -26); g.lineTo(12, -6); g.closePath(); g.fill(); g.strokeStyle = GOLD; g.lineWidth = 1.4; g.stroke(); g.strokeStyle = '#3A2A1A'; g.lineWidth = 0.6; ln(g, [2, -30], [2, -24]); ov(g, 2, -21, 2.6, 3, 0, GOLD); }
      else if(!ruined){ g.strokeStyle = 'rgba(42,28,20,0.22)'; g.lineWidth = 0.7; [-14, -2, 10].forEach(x => g.strokeRect(x - 4, -30, 8, 18)); }
      // pillars (3) + a low carved rail · ruined = the right pillar snapped
      [-26, -2, 22].forEach((x, i) => { const top = ruined && i === 2 ? -18 : -6 - PH - 2; g.fillStyle = PIL; g.fillRect(x - 2.6, top, 5.2, -6 - top + 1); g.fillStyle = GOLD; g.fillRect(x - 3.4, -8, 6.8, 2.4); if(!(ruined && i === 2)) g.fillRect(x - 3.4, top, 6.8, 2.4);
        else { g.fillStyle = '#3A2A20'; g.beginPath(); g.moveTo(x - 2.6, top); g.lineTo(x - 1, top - 3); g.lineTo(x + 1, top + 1); g.lineTo(x + 2.6, top - 2); g.lineTo(x + 2.6, top); g.fill(); } });
      if(!ruined){ g.strokeStyle = GOLD; g.lineWidth = 1.2; ln(g, [-26, -14], [22, -14]); g.lineWidth = 0.7; for(let x = -22; x < 22; x += 4) ln(g, [x, -14], [x, -7]); }
      // the 2-tier ROOF with gold curled tips (chofa) + gold edge + a finial · moss (old) · dry = tiles missing · ruined = slid half off, top tier gone
      const RT = -6 - PH - 2; g.save(); if(ruined){ g.translate(-24, RT); g.rotate(-0.34); g.translate(18, -RT + 8); }
      const tier = (y0, h, xl, xr, il, ir, col, edge) => { g.fillStyle = col; g.beginPath(); g.moveTo(xl, y0); g.quadraticCurveTo(lerp(xl, il, 0.5) + 2, y0 - h * 0.4, il, y0 - h); g.lineTo(ir, y0 - h); g.quadraticCurveTo(lerp(xr, ir, 0.5) - 2, y0 - h * 0.4, xr, y0); g.closePath(); g.fill();
        g.fillStyle = edge; g.fillRect(xl + 2, y0 - 2.6, xr - xl - 4, 2.6); g.strokeStyle = 'rgba(42,28,20,0.18)'; g.lineWidth = 0.6; for(let i = 1; i < 6; i++){ const ff = i / 6; ln(g, [lerp(xl, il, 0.15) + (xr - xl) * ff * 0.9, y0 - 3], [lerp(il, ir, ff), y0 - h + 1]); }
        g.strokeStyle = GOLD; g.lineWidth = 1.4; g.beginPath(); g.moveTo(xl, y0); g.quadraticCurveTo(lerp(xl, il, 0.5) + 2, y0 - h * 0.4, il, y0 - h); g.moveTo(xr, y0); g.quadraticCurveTo(lerp(xr, ir, 0.5) - 2, y0 - h * 0.4, ir, y0 - h); g.stroke();
        g.lineWidth = 2; g.lineCap = 'round'; [[xl, -1], [xr, 1]].forEach(([x, s]) => { g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo(x + s * 5, y0 - 1, x + s * 6, y0 - 7); g.quadraticCurveTo(x + s * 6.5, y0 - 10, x + s * 4, y0 - 10); g.stroke(); });
        if(dry){ g.fillStyle = 'rgba(60,40,30,0.55)'; [[0.3, 0.5], [0.62, 0.3], [0.45, 0.75]].forEach(([fx, fy]) => g.fillRect(lerp(xl, xr, fx) - 2.5, y0 - h * fy - 2, 5, 4)); } };
      tier(RT, 16, -40, 36, -26, 22, ROOF, ROOF2); if(!ruined){ tier(RT - 14, 15, -30, 26, -16, 12, ROOF2, ROOF); g.fillStyle = GOLD; [[-6, 3.4], [-12, 3], [-17, 2.4]].forEach(([y, r]) => ov(g, -2, RT - 29 + y + 6, r, r * 0.8, 0, GOLD)); g.beginPath(); g.moveTo(-3.4, RT - 38); g.lineTo(-2, RT - 56); g.lineTo(-0.6, RT - 38); g.closePath(); g.fill(); }
      if(!dry){ [[-30, RT - 4, 6], [16, RT - 8, 5], [-12, RT - 20, 4]].forEach(([x, y, r], i) => { if(ruined && i === 2) return; ov(g, x, y, r, r * 0.4, 0.2, i % 2 ? '#5E8A38' : '#6A9A40'); }); }
      g.restore();
      // ruined: vines hanging off the platform + the fallen top tier on the ground is gone (no clutter) · old (fresh): 2 short vines too
      if(!dry){ g.strokeStyle = '#4E8A30'; g.lineWidth = 1.1; [[-24, ruined ? 22 : 10], [14, ruined ? 18 : 8]].forEach(([x, l]) => { g.beginPath(); g.moveTo(x, 1); g.quadraticCurveTo(x + 2, 1 + l / 2, x - 1, 1 + l); g.stroke(); for(let i = 1; i <= l / 6; i++) ov(g, x + (i % 2 ? 1.6 : -1.6), 1 + i * 6, 2, 1.1, i % 2 ? 0.5 : -0.5, '#5EA03A'); }); }
      // 🔔 the 4 leaf-bells (silent / ring) under the roof tips
      if(bells && !ruined) leafBells(g, S === 'ring' && live ? t : null, S === 'ring' && !dry, [[-40, RT + 2, 1.1], [36, RT + 2, 1.1], [-30, RT - 12, 0.9], [26, RT - 12, 0.9]]);
      g.restore();
      if(ruined){ g.fillStyle = '#6EA040'; g.strokeStyle = '#5E9036'; g.lineWidth = 1.2; [[-46, 0], [-14, 0], [30, 0], [50, 0]].forEach(([x]) => [-0.5, 0, 0.5].forEach(s => ln(g, [x, 0], [x + s * 4, -6]))); }
      g.restore(); });
    // fx (after the rim): ring = sound rings off the 2 lower leaf-bells · silent = a sleep bubble swells at the trunk tip and pops (live)
    if(!still && (S === 'ring' || S === 'silent')) B.custom(1.5, 1, (g, P, k, t, vv, T) => { const c0 = P(1.5, 1, 0), u = ((((t || 0) / PER) % 1) + 1) % 1, kk = k * 1.12, q0 = P(0, 0, 0), q1 = P(1, 0, 0), f = q1[0] - q0[0] >= 0 ? 1 : -1;
      if(S === 'ring'){ [[-40, -120], [36, -120]].forEach(([bx, by], i) => { const ff = (u + i * 0.5) % 1, X = c0[0] + bx * kk * f, Y = c0[1] + 4 * k + (by + 14) * kk; g.strokeStyle = 'rgba(255,226,120,' + ((1 - ff) * 0.85).toFixed(3) + ')'; g.lineWidth = (1.8 - ff) * k;
        [-1, 1].forEach(s => { g.beginPath(); g.ellipse(X, Y, (4 + ff * 14) * kk, (2.6 + ff * 8) * kk, 0, s > 0 ? -0.8 : Math.PI - 0.8, s > 0 ? 0.8 : Math.PI + 0.8); g.stroke(); }); }); return; }
      const X = c0[0] + 92 * kk * f, Y = c0[1] + 4 * k - 10 * kk, r = (1.5 + u * 5) * kk; g.fillStyle = 'rgba(255,255,255,' + (0.85 * (u < 0.9 ? 1 : (1 - u) * 10)).toFixed(3) + ')'; g.strokeStyle = 'rgba(42,28,20,0.35)'; g.lineWidth = 0.6 * k;
      g.beginPath(); g.arc(X, Y - u * 8 * kk, r, 0, TAU); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.arc(X - r * 0.35, Y - u * 8 * kk - r * 0.35, r * 0.25, 0, TAU); g.fill(); }, {fx: true, layer: 9}); };
  // 🔔 the 4 LEAF-BELLS (in the painter's own unit space): silent = dull green, hanging still · ring = warm gold, they swing + the leaves flutter
  function leafBells(g, t, on, AT){ const R = on ? ['#E8B878', '#B8803E', '#6E4A1E'] : ['#9AB0A0', '#6E8A7C', '#46584E']; AT.forEach(([bx, by, s], i) => {
    const a = t == null ? 0 : (t / PER) * TAU * 2 + i * 1.3, sw = t == null ? 0 : Math.sin(a) * 0.25, lf = t == null ? 0.05 : Math.sin(a * 2 + 0.6) * 0.5; g.save(); g.translate(bx, by); g.scale(s, s); g.rotate(sw);
    g.strokeStyle = R[2]; g.lineWidth = 0.9; g.beginPath(); g.moveTo(0, -1); g.lineTo(0, 1.5); g.stroke(); g.fillStyle = D.lin(g, -3.4, 0, 3.4, 0, R); g.beginPath(); g.moveTo(-1.4, 1.4); g.quadraticCurveTo(-2.4, 1.6, -2.4, 3.4); g.bezierCurveTo(-2.5, 5.4, -3.4, 6.6, -3.6, 7.6); g.lineTo(3.6, 7.6); g.bezierCurveTo(3.4, 6.6, 2.5, 5.4, 2.4, 3.4); g.quadraticCurveTo(2.4, 1.6, 1.4, 1.4); g.closePath(); g.fill();
    g.fillStyle = R[2]; g.beginPath(); D.ell(g, 0, 7.6, 3.6, 0.9); g.fill(); g.fillStyle = 'rgba(255,255,255,' + (on ? 0.4 : 0.15) + ')'; g.beginPath(); D.ell(g, -1, 4.2, 0.7, 1.9); g.fill();
    g.strokeStyle = '#5A4630'; g.lineWidth = 0.5; g.beginPath(); g.moveTo(0, 8); g.lineTo(0, 11); g.stroke(); g.translate(0, 11); g.rotate(lf); g.fillStyle = D.lin(g, -2.6, 0, 2.6, 0, R); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-3.4, 0.5, -3.3, 4.6, 0, 8); g.bezierCurveTo(3.3, 4.6, 3.4, 0.5, 0, 0); g.fill();
    g.strokeStyle = R[2]; g.lineWidth = 0.5; g.beginPath(); g.moveTo(0, 0.4); g.lineTo(0, 9.4); g.stroke(); g.restore(); }); }
})();
/* 🎬 live layer (rule 8): period = the painter's own t cycle → Props.tick picks one of 6 baked frames */
[['palm', 2 * Math.PI / 1.5], ['smithy', 0.6], ['dock', Math.PI], ['campflag', Math.PI / 2], ['elephant', 2 * Math.PI / 1.6]].forEach(([k, p]) => { K.DEFS[k].live = {period: p, frames: 6}; });
/* 🐘 ip-11 walking temple v2: plain (walks) · silent (asleep, breathing — 🇹🇭 S3 before M7) · ring (after M7: Props.setState(it, 'ring')) · 8 frames / 2.4 s */
Object.assign(K.DEFS.elephant, {states: ['plain', 'silent', 'ring'], state: 'plain', liveStates: ['plain', 'silent', 'ring'], live: {period: 2.4, frames: 8}, diffs: [{by: 'state', a: 'silent', b: 'ring', level: 'small', name: 'sleeping temple / ringing leaf-bells'}, {by: 'state', a: 'plain', b: 'silent', level: 'small', name: 'walking / asleep'}]});
})();
/* 📦 ip-4a LOOK FILES — IsoProps = the ENGINE (rules · builder · light · rim · 🍂 conditions · place / town / grow · the 🏘️ village + 🌴 jungle
   starter set every look falls back to) + ONE small file per look: IsoLook_<name>.html (Aowu 2026-11-17 21:5x "engine + per-look").
   Pages still write ONLY include('IsoProps'). Then:
     Props.need(['coral', 'castle'], start)   → downloads just those look files (once), then start(ok); also returns a Promise(ok).
                                               Already there (the 📲 offline app + the tests inline every file) → start(true) at once.
     Props.sources({coral: {src, alt, integrity}, …})   ← written by Code.gs include('IsoProps') online (INCLUDE_LAZY_), never by a page
     Props.has('coral') · Props.files() → {coral: 'ip-4a', …} (what is loaded) · Props.FILES (every look file there is) · Props.fileOf('machiya') → 'cherry'
   A look or a prop used before its file is there → ONE clear console warning (the look falls back to the village buildings; an unknown prop
   still throws as before, now with the file to ask for). 🔁 One round only (ip-4a): jungle + farm + grow still come with include('IsoProps')
   online too, until 🏰 TD-Stories + 🧳 Avateer call Props.need — then they go on demand like the rest. */
const FILES = ['jungle', 'cherry', 'desert', 'snow', 'farm', 'grow', 'lava', 'coral', 'moon', 'castle', 'realm', 'raptor', 'bolt', 'wild', 'kitchen', 'horde', 'monster', 'myth', 'reef', 'cloud', 'wizard', 'gear', 'detective', 'toybox', 'dust', 'trail', 'touch', 'isle1', 'isle1b', 'isle1c', 'isle1d', 'isle1e', 'isle1f', 'isle2', 'wonder', 'wonder2', 'wonder3'];
/* 🏰⚔️ ar-1: a look file may NEED another first (AvataRealm sides build on realm = teams · slots · 🏗️ site · 🪙🧱 · 🟩 floors).
   Props.need(['raptor']) loads realm first by itself. Team / build / kerb may be passed as plain options: Props.pic(key, {team: 'red', build: 33})
   = {pal: {team: 'red', build: 33}} (same picture, same cache). */
const DEPS = {raptor: ['realm'], bolt: ['realm'], wild: ['realm'], kitchen: ['realm'], horde: ['realm'], monster: ['realm'], myth: ['realm'], reef: ['realm'], cloud: ['realm'], wizard: ['realm'], gear: ['realm'], toybox: ['realm'], dust: ['realm'], wonder2: ['wonder'], wonder3: ['wonder'], isle1b: ['isle1'], isle1c: ['isle1'], isle1d: ['isle1'], isle1e: ['isle1'], isle1f: ['isle1']};   // 🐾 ar-7: the Wild Realm file builds on realm too · 🍳🍽️ ip-4b: the 2 sides of matchup ① · 👹🦄 ip-4c: matchup ③
/* 🌌 ip-7c: a look file may bring OTHER files with it (born split, plan §43 B5): Props.need(['wonder']) loads IsoLook_wonder (🗼 👽 + the contract's
   first two) AND IsoLook_wonder2 (🔥 🌫️ 🌀 ❄️ ⏳ 🌗 🔔) + IsoLook_wonder3 (💧 🪐 🌈 🥚) → all 13 wonders, no game code changes. need(['wonder2']) alone brings wonder first (DEPS). */
/* 🗾 ip-15: Island 2 is its own file too — IsoLook_isle2 (set isle2, on the 🌸 cherry look). Props.need(['cherry', 'isle2']) = the island's props + the cherry trees / tea bushes. */
const ALSO = {wonder: ['wonder2', 'wonder3'], isle1: ['isle1b', 'isle1c', 'isle1d', 'isle1e', 'isle1f']};   // 🇹🇭 ip-10: Island 1 is born split too — need(['isle1']) brings IsoLook_isle1b (slice S2 camps + ⚖️ border) + IsoLook_isle1c (🛕 River Temple shore + ferry) + 🔔 ip-11: IsoLook_isle1d (slice S3 ⛩️ Sky Shrine) + 🚇 ip-12: IsoLook_isle1e (S2b / S2c camp homes + crossings: tunnel mouth · ferry boat · nest hut · bolt shed); each alone brings isle1 first (DEPS)
const HAVE = {}, SRC = {}, WAIT = {}, WARNED = {};
let FILE_OF = {};   // prop key → look file (filled at build time: Props._fileMap)
function warnOnce(id, msg){ if(WARNED[id]) return; WARNED[id] = 1; try { console.warn('🌳 IsoProps: ' + msg); } catch(e){} }
function loaded(name, round){ HAVE[name] = round || true; const w = WAIT[name]; delete WAIT[name]; if(w) w.forEach(f => f(true)); }
function sources(map){ Object.keys(map || {}).forEach(k => { SRC[k] = map[k]; }); return Object.assign({}, SRC); }
function has(name){ return !!HAVE[name]; }
function fileOf(key){ return FILE_OF[key] || null; }
function loadOne(name, done){
  if(HAVE[name]) return done(true);
  const dep = (DEPS[name] || []).filter(d => !HAVE[d]);   // 🏰⚔️ ar-1: its base file first (one after the other)
  if(dep.length) return loadOne(dep[0], ok => ok ? loadOne(name, done) : (warnOnce('dep:' + name, 'IsoLook_' + name + ' needs IsoLook_' + dep[0] + ' (it did not load)'), done(false)));
  if(WAIT[name]) return WAIT[name].push(done);
  const s = SRC[name];
  if(!s){ warnOnce('src:' + name, FILES.indexOf(name) < 0 ? 'no look file "' + name + '" (files: ' + FILES.join(', ') + ')'
    : 'the look file "' + name + '" has no source here — add IsoLook_' + name + ' to Code.gs INCLUDE_ALSO_ / INCLUDE_LAZY_ (IsoProps)'); return done(false); }
  WAIT[name] = [done];
  const fail = () => { const w = WAIT[name] || []; delete WAIT[name]; warnOnce('fail:' + name, 'IsoLook_' + name + ' did not load (site + backup copy)'); w.forEach(f => f(false)); };
  const tag = (url, next) => { if(!url) return next(); const el = document.createElement('script'); el.charset = 'utf-8'; el.async = false;
    if(s.integrity){ el.integrity = s.integrity; el.crossOrigin = 'anonymous'; }
    el.onload = () => { if(!HAVE[name]) next(); }; el.onerror = () => { if(el.parentNode) el.parentNode.removeChild(el); next(); };
    el.src = url; (document.head || document.documentElement).appendChild(el); };
  tag(s.src, () => tag(s.alt, fail));
}
function need(names, cb){
  const asked = [].concat(names == null ? [] : names).map(String).filter((n, i, a) => n && a.indexOf(n) === i);
  const also = asked.reduce((a, n) => a.concat(ALSO[n] || []), []).filter((n, i, a) => asked.indexOf(n) < 0 && a.indexOf(n) === i);   // 🌌 ip-7c: brought along, best effort (a miss warns, never fails the call)
  return new Promise(res => { let left = asked.length + also.length, ok = true; const fin = () => { if(typeof cb === 'function') cb(ok); res(ok); };
    if(!left) return fin(); asked.forEach(n => loadOne(n, r => { ok = ok && r; if(--left === 0) fin(); })); also.forEach(n => loadOne(n, () => { if(--left === 0) fin(); })); });
}
// a look asked for by name whose file is not there yet → one warning (it falls back to the village buildings until the file is loaded)
function wantLook(look){ if(look && FILES.indexOf(look) >= 0 && !HAVE[look]) warnOnce('look:' + look, 'look "' + look + '" is not loaded — call Props.need([\'' + look + '\'], start) first (until then it falls back to the village buildings)'); }
// a look that does not exist yet (its file is not loaded) is dropped for this call → the village look, and pictures are cached as that (never a stale 'lava' picture)
const PAL_OPTS = ['team', 'build', 'kerb', 'by', 'cap'];   // 🏰⚔️ ar-1: plain options that really live in the look palette · ar-4: ⭐ shrine capture {by, cap}
function palIn(o){ if(!o || !PAL_OPTS.some(k => o[k] !== undefined)) return o; const pal = Object.assign({}, o.pal); o = Object.assign({}, o);
  PAL_OPTS.forEach(k => { if(o[k] !== undefined){ pal[k] = o[k]; delete o[k]; } }); o.pal = pal; return o; }
function lookIn(o){ o = palIn(o); if(o && o.look){ wantLook(o.look); if(!LOOKS[o.look]){ o = Object.assign({}, o); delete o.look; } } return o; }
// an unknown prop key: name the file it lives in when we know it
function noProp(key){ const f = FILE_OF[key]; if(f && !HAVE[f]) return new Error('IsoProps: prop "' + key + '" lives in IsoLook_' + f + ' — call Props.need([\'' + f + '\'], start) first');
  return new Error('IsoProps: no prop "' + key + '"'); }
/* 🧰 IsoProps TOOLS (ip-4, 🌳 IsoProps chat) — small shared painters every LOOK file uses (Props._K.T): dome · frustum · puffs · bubbles · bang · innBoard ·
   glowAt · halo (✨ fx glow painted after the rim) · anvil · porthole · ports · archDoor · F (whole-face decal) · line · polyP · ph (live phase) · lightOf (🍂 light level) */
let LAMP_OUT = false;   // 🌍 ip-6a: true while paint() draws a lamp prop (def.lamp) in its OFF state — every lightOf() says 0
const TOOLS = (function(){
const M = MAT, S2 = Math.SQRT2;
const vis = (T, nx, ny) => sideOf(T.nrm(nx, ny));
const F = (b, s) => s === 'front' || s === 'back' ? [b.x, b.w] : [b.y, b.d];   // a decal over a whole face (decal 'a' is a MODEL coordinate, not 0..1)
const line = (g, a, b) => { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
const polyP = (g, pts) => { g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); };
const ph = (t, period) => ((t || 0) / period) * TAU;   // live phase: use sin θ + cos θ together (a sin 2θ alone repeats inside one period → equal frames)
const lightOf = c => LAMP_OUT ? 0 : !c ? 1 : c.broken ? 0 : 0.5;     // 🍂 a light: fresh full · dry dim · ruined out · 🌍 ip-6a: a lamp in its 'out' state = 0

/* ---------- shared painters (world space through P, or screen space at a model point) ---------- */
// a dome sitting on z (2 : 1 base ellipse), light from the upper left like the tiles
function dome(g, P, k, cx, cy, z, r, h, col, o){ o = o || {}; const c = P(cx, cy, z), rx = r * HTW * k * S2, ry = rx / 2, hh = h * k, C = lit(col);
  g.beginPath(); g.moveTo(c[0] + rx, c[1]); g.ellipse(c[0], c[1], rx, ry, 0, 0, Math.PI, false); g.ellipse(c[0], c[1], rx, hh, 0, Math.PI, TAU, false); g.closePath();
  g.fillStyle = D.rad(g, c[0] - rx * 0.35, c[1] - hh * 0.62, 1, rx * 1.5, [[0, o.hi || C.top], [0.45, C.L], [1, C.R]]); g.fill(); g.strokeStyle = 'rgba(42,28,20,0.26)'; g.lineWidth = k; g.stroke(); return {c, rx, ry, hh}; }
// a cut cone (volcano, fountain tiers, tower bases): bottom radius r0 → top r1 over h px
function frustum(g, P, k, cx, cy, z, r0, r1, h, col, o){ o = o || {}; const c0 = P(cx, cy, z), c1 = [c0[0], c0[1] - h * k], a = r0 * HTW * k * S2, b = r1 * HTW * k * S2, C = lit(col);
  g.beginPath(); g.ellipse(c0[0], c0[1], a, a / 2, 0, 0, Math.PI); g.lineTo(c1[0] - b, c1[1]); g.ellipse(c1[0], c1[1], b, b / 2, 0, Math.PI, 0, true); g.closePath();
  const gr = g.createLinearGradient(c0[0] - a, 0, c0[0] + a, 0); gr.addColorStop(0, C.L); gr.addColorStop(0.45, sh(C.base, 0.05)); gr.addColorStop(1, C.R); g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(42,28,20,0.26)'; g.lineWidth = k; g.stroke();
  if(o.top !== false){ g.beginPath(); g.ellipse(c1[0], c1[1], b, b / 2, 0, 0, TAU); g.fillStyle = o.topFill || C.top; g.fill(); g.stroke(); } return {c0, c1, a, b}; }
function puffs(g, x, y, k, t, o){ o = o || {}; const p = (t || 0) / (o.period || 1.4) % 1; g.fillStyle = o.col || 'rgba(255,255,255,0.72)';
  for(let i = 0; i < (o.n || 3); i++){ const f = (i + p) / (o.n || 3); g.beginPath(); D.ell(g, x + Math.sin(f * 6 + i) * 2.6 * k + f * (o.drift || 4) * k, y - f * (o.rise || 18) * k, ((o.r || 2) + f * 3.2) * k, ((o.r || 2) * 0.8 + f * 2.2) * k); g.fill(); } }
function bubbles(g, x, y, k, t, o){ o = o || {}; const p = (t || 0) / (o.period || 1.6) % 1; g.strokeStyle = 'rgba(255,255,255,0.9)'; g.fillStyle = 'rgba(200,245,255,0.35)'; g.lineWidth = 0.9 * k;
  for(let i = 0; i < (o.n || 4); i++){ const f = (i / (o.n || 4) + p) % 1, r = (1.2 + i % 3 * 0.7 + f) * k; g.beginPath(); g.arc(x + Math.sin(f * 7 + i * 2) * 3 * k + (i - 1.5) * 2 * k, y - f * (o.rise || 26) * k, r, 0, TAU); g.fill(); g.stroke(); } }
// the "!" a quest board carries (drawn — rule 7)
function bang(g, x, y, k, o){ o = o || {}; D.txt(g, '!', x, y + (o.size || 12) * 0.36 * k, {size: (o.size || 12) * k, align: 'center', col: o.col || '#FFFFFF', w: 800, font: '"Baloo 2"'}); }
// INN board hanging from two ropes at a model point on the front (shape per country)
function innBoard(B, x, y, z, o){ o = o || {}; B.custom(x, y, (g, P, k, t, T) => { if(!vis(T, 0, 1) && !o.any) return; const c = P(x, y, z), w = (o.w || 32) * k, h = (o.h || 14) * k, top = c[1] - 4 * k, x0 = c[0] - w / 2;
  g.strokeStyle = o.rope || '#3A2A20'; g.lineWidth = 1.1 * k; line(g, [x0 + w * 0.15, c[1] - 9 * k], [x0 + w * 0.15, top]); line(g, [x0 + w * 0.85, c[1] - 9 * k], [x0 + w * 0.85, top]);
  g.fillStyle = o.fill || '#FFF6E4'; g.beginPath();
  if(o.shape === 'shell'){ g.moveTo(x0, top + h * 0.2); g.quadraticCurveTo(c[0], top - h * 0.8, x0 + w, top + h * 0.2); g.lineTo(x0 + w * 0.9, top + h); g.lineTo(x0 + w * 0.1, top + h); g.closePath(); }
  else if(o.shape === 'panel'){ D.rr(g, x0, top, w, h, h / 2); }
  else if(o.shape === 'shield'){ g.moveTo(x0, top); g.lineTo(x0 + w, top); g.lineTo(x0 + w, top + h * 0.6); g.quadraticCurveTo(x0 + w, top + h, c[0], top + h * 1.3); g.quadraticCurveTo(x0, top + h, x0, top + h * 0.6); g.closePath(); }
  else D.rr(g, x0, top, w, h, 3 * k);
  g.fill(); if(o.edge){ g.strokeStyle = o.edge; g.lineWidth = 1.3 * k; g.stroke(); }
  D.txt(g, 'INN', c[0], top + h * 0.5 + 3.6 * k, {size: (o.size || 10) * k, align: 'center', col: o.ink || '#2A1C14', w: 700}); }, {layer: o.layer == null ? 4 : o.layer});
  if(o.glow) halo(B, x, y, z, (o.w || 32) * 0.7, o.glow, 0.3, {dy: (o.h || 14) / 2 - 4}); }
function glowAt(B, x, y, z, r, col, a, layer){ B.custom(x, y, (g, P, k) => { const c = P(x, y, z); D.glow(g, c[0], c[1], r * k, col, a == null ? 0.7 : a); }, {fx: true, layer: layer == null ? 9 : layer}); }
// ✨ a glow at a model point (+ screen offset in px at zoom 1, + an optional pulse / bob by time) — {fx: true}: painted AFTER the rim, so a big glow never makes a dark halo
function halo(B, x, y, z, r, col, a, o){ o = o || {}; B.custom(x, y, (g, P, k, t) => { const c = P(x, y, z), f = o.pulse ? o.pulse(t || 0) : 1, dy = o.dyT ? o.dyT(t || 0) : 0; D.glow(g, c[0] + (o.dx || 0) * k, c[1] + ((o.dy || 0) + dy) * k, r * k * f, col, a); }, {fx: true, layer: 9}); }
function anvil(B, x, y, col){ B.box(x, y, 0, 0.3, 0.2, 8, col || M.wood, {layer: 1}); B.box(x - 0.04, y - 0.02, 8, 0.38, 0.24, 5, M.iron, {layer: 1}); }
// a round window (porthole) on a face at u (0..1 along), z — drawn as a 2 : 1-ish ellipse leaning with the face
function porthole(g, Q, k, u, z, r, rim, glass){ const c = Q(u, z), q = Q(u + 0.08, z), dx = q[0] - c[0], dy = q[1] - c[1], ang = Math.atan2(dy, dx);
  g.save(); g.translate(c[0], c[1]); g.transform(1, Math.tan(ang), 0, 1, 0, 0); g.fillStyle = rim; g.beginPath(); D.ell(g, 0, 0, r * k * 0.8, r * k); g.fill(); g.fillStyle = glass; g.beginPath(); D.ell(g, 0, 0, r * k * 0.58, r * k * 0.74); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); D.ell(g, -r * k * 0.2, -r * k * 0.25, r * k * 0.16, r * k * 0.22); g.fill(); g.restore(); }
// an arched doorway painted on a face (for round / stone things): the Q of a decal
function archDoor(fill, frame){ return (g, Q, k) => { const a = Q(0, 0), b = Q(1, 0), top = Q(0.5, 30), sp = Q(0, 20), sq = Q(1, 20);
  g.fillStyle = fill; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(sp[0], sp[1]); g.quadraticCurveTo(top[0] - (b[0] - a[0]) * 0.5, top[1] + (b[1] - a[1]) * 0.1, top[0], top[1]); g.quadraticCurveTo(top[0] + (b[0] - a[0]) * 0.5, top[1] - (b[1] - a[1]) * 0.1, sq[0], sq[1]); g.lineTo(b[0], b[1]); g.closePath(); g.fill();
  if(frame){ g.strokeStyle = frame; g.lineWidth = 2 * k; g.stroke(); } }; }
const ports = (list, rim, c) => (g, Q, k) => list.forEach(([u, z, r]) => porthole(g, Q, k, u, z, r || 5, rim, c ? (c.broken ? '#2A2A30' : '#8A9AA0') : '#9EE8F2'));
return {vis, F, line, polyP, ph, lightOf, dome, frustum, puffs, bubbles, bang, innBoard, glowAt, halo, anvil, porthole, archDoor, ports};
})();
/* ---------- 🖼️ pictures: model → canvas with ONE silhouette rim (zoom k, device scale s) ---------- */
// geometry at zoom 1: the picture is (W + Dd)·32 + 2·MX wide; anchor = the footprint's BACK corner (= IsoKit item x, y)
const MX = 34, MT = 26, MB = 12;
// ⚓🛶 ip-14 def.low = extra px UNDER the picture (a wake / mud bar that spreads below the footprint) — the anchor stays, only that prop's canvas grows
// 🗼 ip-8 def.hs = {state: px} = a state that stands TALLER than def.h (a tower's lookout top) — only that state's picture grows; every other state keeps def.h
function hOf(def, st){ return def.hs && st != null && def.hs[st] != null ? def.hs[st] : def.h; }
function geom(def, turn, st){ const T = turner(def.foot[0], def.foot[1], turn), W = T.W, Dd = T.D, top = hOf(def, st) + MT + (def.over || 0);
  return {W, Dd, w: (W + Dd) * HTW + 2 * MX + (def.wide || 0) * 2, h: top + (W + Dd) * HTH + MB + (def.low || 0), ax: Dd * HTW + MX + (def.wide || 0), ay: top}; }
const hasDoc = typeof document !== 'undefined';
function mkCanvas(w, h){ const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; }
// 🗺️ a look may swap an organic prop for its own (palm → date palm on a desert map); a prop's own home look never swaps
function swapKey(key, look){ const L = LOOKS[look], d = DEFS[key]; if(!L || !L.swap || !d || d.look === look) return key; const k2 = L.swap[key]; return k2 && DEFS[k2] ? k2 : key; }
// 🔀 ip-3b STATES — a prop with def.states (['down', 'lifted'] · ['closed', 'open', 'new'] · [1 … 12]) REBUILDS its model per state, like a turn:
//   o.state picks one (unknown → def.state, else the first) · build(B, v, look) reads look.state · Props.setState(it, state, map) flips a placed one
function stateOf(def, s){ const S = def.states; if(!S) return null; if(s != null){ const i = S.indexOf(s), j = i < 0 ? S.indexOf(+s) : i; if(j >= 0) return S[j]; } return def.state != null ? def.state : S[0]; }
// 🪧 ip-3b TEXT — a prop with def.text draws a short word at bake (o.text, ≤ 10 letters, never emoji — rule 7); it re-bakes when the web font lands
const EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu;
function textOf(def, t){ if(def.text == null) return null; return String(t == null ? def.text : t).replace(EMOJI, '').trim().slice(0, 10) || String(def.text); }
// 🌱 ip-3c GROWING props (def.grow): the state IS the stage — '1' seed · '2' sprout · '3' young · '4a' / '5a' branch ① grown / giant · '4b' / '5b' branch ②.
//   {stage: 1–5, branch: 'a' | 'b' (also 1 | 2)} is sugar for that state in pic / item / place / canvas; stages 1–3 have no branch; 4–5 without a branch = 'a'
function branchOf(b){ return b === 'b' || b === 2 || b === '2' || b === 'B' ? 'b' : b == null ? null : 'a'; }
function growKey(def, stage, branch){ if(!def || !def.grow) return null; const n = Math.max(1, Math.min(def.grow.stages || 5, Math.round(+stage) || 1)); return n < (def.grow.branchAt || 4) ? String(n) : n + (branchOf(branch) || 'a'); }
function growInfo(def, st){ if(!def || !def.grow || st == null) return null; const s = String(st), n = parseInt(s, 10); return {stage: n, branch: s.length > 1 ? s.slice(1) : null}; }
function growOpt(def, o){ if(!def || !def.grow || !o || (o.stage == null && o.branch == null)) return o; const cur = growInfo(def, stateOf(def, o.state));
  return Object.assign({}, o, {state: growKey(def, o.stage != null ? o.stage : cur.stage, o.branch != null ? o.branch : cur.branch)}); }
// 🎬 the live layer only in the states that move (a growing plant sways once it is grown: def.liveStates)
function liveIn(def, st){ return !!def.live && (!def.liveStates || def.liveStates.indexOf(st) >= 0); }
// paint once (no cache): o = {v, turn, look, pal, t, k, s, rim, cond, state, text}
function paint(def, o){ o = o || {}; const turn = ((o.turn | 0) % 4 + 4) % 4, v = (o.v | 0) % Math.max(1, def.variants), s = o.s || 1, k = o.k || 1, G = geom(def, turn, stateOf(def, o.state));
  const t0 = performance.now(), cw = Math.ceil(G.w * k * s), ch = Math.ceil(G.h * k * s);
  const out = mkCanvas(cw, ch), og = out.getContext('2d'), body = mkCanvas(cw, ch), bg = body.getContext('2d');
  og.scale(s, s); footShadow(og, G.ax * k, G.ay * k, k, G.W, G.Dd, def.organic, def.shadowA);
  bg.scale(s, s); TEXT_USED = false; const cond = condOf(o.cond), model = builder(), look = Object.assign({}, LOOKS[o.look || def.look || 'jungle'] || LOOKS.jungle, o.pal || {}, {cond, state: stateOf(def, o.state), text: textOf(def, o.text)}, o.busy ? {busy: true} : {});   // 🦘 ip-10 (V7): L.busy = someone stands on it
  LAMP_OUT = !!(def.lamp && look.state === def.lamp.off);   // 🌍 ip-6a lamps: lightOf() = 0 in the off state, during build AND render
  def.build(model, v, look); const fxParts = model.parts.filter(p => p.fx); if(fxParts.length) model.parts = model.parts.filter(p => !p.fx); const underParts = model.parts.filter(p => p.under); if(underParts.length) model.parts = model.parts.filter(p => !p.under);   // 🌾 ip-13p2: {under: true} = flat GROUND paint under the rim (tiles that join show no seam)   // ✨ ip-4: glow parts {fx: true} are painted AFTER the rim (a big glow made a dark halo)
  const ro = {ox: G.ax * k, oy: G.ay * k, k, turn, t: cond && cond.still ? 0 : o.t || 0, v, w: def.foot[0], d: def.foot[1], cond}; render(bg, model, ro);
  if(cond && cond.rubble && !def.organic && def.block === true && def.kind !== 'thing' && def.kind !== 'fence' && !def.noRubble) rubble(bg, G.ax * k, G.ay * k, k, G.W, G.Dd, 97 + v * 13 + turn);
  grade(body, cond); if(cond && cond.post) cond.post(body, {n: 3 * k * s, k: k * s, seed: 31 + v * 13 + turn * 7, def, turn, hb: def.low ? body.height - Math.round(def.low * k * s) : 0}); if(look.snow && def.snowcap !== false) snowcap(body, 3 * k * s);   // 🌿 ip-10p3: cond.post (the 'old' moss)
  if(TEXT_USED) def._text = true; out._text = TEXT_USED;
  if(underParts.length){ const un = mkCanvas(cw, ch), ug = un.getContext('2d'); ug.scale(s, s); render(ug, {parts: underParts}, ro); grade(un, cond); og.setTransform(1, 0, 0, 1, 0, 0); og.drawImage(un, 0, 0); }   // 🌾 ip-13p2
  if(o.rim !== false){ const sil = mkCanvas(cw, ch), sg = sil.getContext('2d'); sg.drawImage(body, 0, 0); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = RIM; sg.fillRect(0, 0, cw, ch);
    const r = 1.5 * k * s; for(let i = 0; i < 8; i++){ const a = i * TAU / 8; og.setTransform(1, 0, 0, 1, 0, 0); og.drawImage(sil, Math.cos(a) * r, Math.sin(a) * r); } }
  og.setTransform(1, 0, 0, 1, 0, 0); og.drawImage(body, 0, 0);
  if(fxParts.length){ const fx = mkCanvas(cw, ch), fg = fx.getContext('2d'); fg.scale(s, s); render(fg, {parts: fxParts}, ro); og.drawImage(fx, 0, 0); }
  LAMP_OUT = false; out._ms = performance.now() - t0; out._g = G; out._k = k; out._s = s; out._pad = 0; return out; }
// cached canvas (cards, thumbnails, sheets) — a small LRU so a catalogue page never grows memory forever
const CACHE = new Map(), CACHE_MAX = 240;
function canvasOf(def, o){ o = lookIn(o || {}); if(o.look) def = DEFS[swapKey(def.key, o.look)]; o = growOpt(def, o); const id = [def.key, o.cond || '', o.turn | 0, (o.v | 0) % Math.max(1, def.variants), o.s || 1, o.k || 1, o.t || 0, o.rim === false ? 0 : 1, o.look || '', o.pal ? JSON.stringify(o.pal) : '', stateOf(def, o.state) == null ? '' : stateOf(def, o.state), textOf(def, o.text) || ''].join('|') + (o.busy ? '|busy' : '');
  let c = CACHE.get(id); if(c){ CACHE.delete(id); CACHE.set(id, c); return c; }
  c = paint(def, o); CACHE.set(id, c); if(CACHE.size > CACHE_MAX) CACHE.delete(CACHE.keys().next().value); return c; }
// an IsoKit picture (duck-types Iso.sprite: bake(step, lazy) → canvas with _s / _pad). Same prop + variant + turn + look = ONE shared picture.
const PICTS = new Map(), PICT_MAX = 600; let bakeT = 0, bakeN = 0;
function pic(key, o){ o = lookIn(o || {}); if(!DEFS[key]) throw noProp(key); if(o.look) key = swapKey(key, o.look); const def = DEFS[key]; o = growOpt(def, o);
  const turn = ((o.turn | 0) % 4 + 4) % 4, v = (o.v | 0) % Math.max(1, def.variants), look = o.look || def.look || 'jungle', cond = condOf(o.cond), t = cond && cond.still ? 0 : o.t || 0, st = stateOf(def, o.state), tx = textOf(def, o.text);
  const id = 'ip:' + key + ':' + turn + ':' + v + ':' + look + ':' + t + (cond ? ':' + cond.key : '') + (o.pal ? ':' + JSON.stringify(o.pal) : '') + (st != null ? ':s=' + st : '') + (tx != null ? ':w=' + tx : '') + (o.busy ? ':busy' : ''); let P = PICTS.get(id); if(P) return P;
  const G = geom(def, turn, st), po = {turn, v, look, t, pal: o.pal, cond: cond ? cond.key : null, state: st, text: tx}; if(o.busy) po.busy = true;
  P = {key: id, prop: key, w: G.w, h: G.h, ax: G.ax, ay: G.ay, by: new Map(), def, o: po};
  P.bake = (s, lazy) => { let c = P.by.get(s); if(c) return c;
    if(lazy && P.by.size){ const n = performance.now(); if(n - bakeT > 12){ bakeT = n; bakeN = 0; } if(bakeN >= 4) return P.by.values().next().value; }   // a few new bakes a frame; stretch the rest
    bakeN++; c = paint(def, Object.assign({}, po, {s, k: 1})); P.by.set(s, c); if(P.by.size > 3){ const first = P.by.keys().next().value; if(first !== s) P.by.delete(first); } return c; };
  PICTS.set(id, P); if(PICTS.size > PICT_MAX) PICTS.delete(PICTS.keys().next().value); return P; }
// 🔤 words on signs: bake again once the web font has landed (a picture baked with the fall-back font would keep it)
function fontsLanded(){ PICTS.forEach(P => { if(P.def._text) P.by.clear(); }); for(const [id, c] of [...CACHE]) if(c._text) CACHE.delete(id); MASKS.clear(); }
if(hasDoc && document.fonts){ try{ document.fonts.ready.then(fontsLanded); document.fonts.addEventListener('loadingdone', fontsLanded); }catch(e){} }

/* ---------- 🧍 on a map: items, footprints, doors ---------- */
function doorOf(def, T, i, j){ if(!def.door) return null; const p = T.pt(def.door[0], def.door[1]), W = T.W, Dd = T.D, e = 1e-6;
  const onY = Math.abs(p[1]) < e || Math.abs(p[1] - Dd) < e, s = onY ? (p[1] > Dd / 2 ? 1 : -1) : (p[0] > W / 2 ? 1 : -1);
  const a = Math.max(0, Math.min(Math.floor((onY ? p[0] : p[1]) + e), (onY ? W : Dd) - 1));
  const inn = onY ? [a, s > 0 ? Dd - 1 : 0] : [s > 0 ? W - 1 : 0, a], out = onY ? [a, s > 0 ? Dd : -1] : [s > 0 ? W : -1, a];
  return {i: i + inn[0], j: j + inn[1], out: {i: i + out[0], j: j + out[1]}}; }
// footprint cells in WORLD cells, each marked: does it block walkers?
function cellsOf(def, T, i, j){ const out = [], w = def.foot[0], d = def.foot[1];
  for(let mx = 0; mx < w; mx++) for(let my = 0; my < d; my++){ const q = T.pt(mx + 0.5, my + 0.5), a = i + Math.floor(q[0]), b = j + Math.floor(q[1]);
    const blk = def.block === true || (def.block === 'posts' && (mx === 0 || mx === w - 1)) || (def.block === 'mid' && mx > 0 && mx < w - 1 && my > 0 && my < d - 1) || (def.block === 'ring' && !(mx > 0 && mx < w - 1 && my > 0 && my < d - 1));   /* 🔥 ip-18: 'ring' = only the OUTER cells block (a coal ring round a free centre) */   /* 🌳 ip-13: 'mid' = only the inner cells block (a big tree's trunk — walk under the crown) */ out.push([a, b, blk]); }
  return out; }
// 🎯 ip-3b ANCHORS (TD-Stories book 2): def.stand = [x, y, zPx] where a hero stands ON the prop · def.aim = [x, y, zPx] where shots start (default = stand)
//   → it.stand / it.aim = {x, y, z} in WORLD units (z in IsoKit levels, 16 px each, ground height included), turned with the prop · it.mid = the footprint centre
function anchors(it, def, T){ const at = a => { const q = T.pt(a[0], a[1]); return {x: it.x + q[0], y: it.y + q[1], z: (it.z || 0) + (a[2] || 0) / 16}; };
  it.mid = {x: it.x + it.w / 2, y: it.y + it.d / 2, z: it.z || 0};
  const aim = (def.aims && it.state != null && def.aims[it.state]) || def.aim || def.stand;   // 🌱 ip-3c: a growing plant shoots from its top — def.aims[state]
  const stand = (def.stands && it.state != null && def.stands[it.state]) || def.stand, eye = def.eyes && it.state != null && def.eyes[it.state];   // 🗼 ip-8: def.stands[state] · def.eyes[state] → it.eye (where a lookout looks from)
  if(stand) it.stand = at(stand); if(aim) it.aim = at(aim); if(eye) it.eye = at(eye); if(def.stand2) it.stand2 = at(def.stand2); if(def.stand3) it.stand3 = at(def.stand3);   /* 🪑 ip-16: def.stand3 → it.stand3 (a 3rd anchor, turned like stand) */
  if(def.mirror){ const m = def.mirror, c = at(m.at), a0 = T.pt(m.at[0], m.at[1]), a1 = T.pt(m.at[0] + 1, m.at[1]), n1 = T.pt(m.at[0], m.at[1] + 1);   /* 👗 ip-6b3: def.mirror → it.mirror (the glass, turned with the prop) */
    const ax = [a1[0] - a0[0], a1[1] - a0[1]], nv = [n1[0] - a0[0], n1[1] - a0[1]]; it.mirror = {x: c.x, y: c.y, z: c.z, w: m.w || 0.5, h: m.h || 30, ax, n: nv, see: nv[0] + nv[1] > 0, dir: nv[0] - nv[1] > 0 ? 1 : -1}; }
  return it; }   // 🪺 ip-10 (U8): def.stand2 → it.stand2 (turned like stand)
function item(key, i, j, o){ o = lookIn(o || {}); if(!DEFS[key]) throw noProp(key); const asked = key; if(o.look) key = swapKey(key, o.look); const def = DEFS[key]; o = growOpt(def, o);
  const turn = ((o.turn | 0) % 4 + 4) % 4, T = turner(def.foot[0], def.foot[1], turn), v = (o.v | 0) % Math.max(1, def.variants), look = o.look || def.look || 'jungle', cond = condOf(o.cond);
  const it = {x: i, y: j, z: o.z || 0, w: T.W, d: T.D, pic: null, prop: key, asked, v, turn, look, cond: cond ? cond.key : null, pal: o.pal, tall: def.h >= 50, alpha: 1, door: doorOf(def, T, i, j),
    state: stateOf(def, o.state), text: textOf(def, o.text)}; if(o.busy) it.busy = true;
  const gi = growInfo(def, it.state); if(gi){ it.stage = gi.stage; it.branch = gi.branch; it.grow = def.grow; }
  anchors(it, def, T);
  const po = {turn, v, look, pal: o.pal, cond: it.cond, state: it.state, text: it.text}; if(it.busy) po.busy = true;
  if(liveIn(def, it.state) && !(cond && cond.still)){ const N = def.live.frames || 6; it.frames = []; for(let n = 0; n < N; n++) it.frames.push(pic(key, Object.assign({}, po, {t: Math.round(def.live.period * n / N * 1000) / 1000})));
    it.frames.forEach(P => { P.sib = it.frames; }); it.pic = it.frames[0]; }
  else it.pic = pic(key, po);
  return it; }
// 🌊 cells a prop may stand on: walkable ground; bridges + docks may also stand on water
function liquidAt(M, a, b){ const c = M.get(a, b); return !!c && (c.t === 'water' || c.t === 'moat' || c.t === 'lava'); }
function fits(M, key, i, j, o){ o = lookIn(o || {}); if(o.look && DEFS[key]) key = swapKey(key, o.look); const def = DEFS[key]; if(!def){ if(FILE_OF[key]) warnOnce('prop:' + key, noProp(key).message.replace('IsoProps: ', '')); return false; } const T = turner(def.foot[0], def.foot[1], o.turn), cells = cellsOf(def, T, i, j), occ = M._props || {};
  let h = null; for(const [a, b] of cells){ if(!M.inside(a, b)) return false; if(occ[b * M.w + a] && occ[b * M.w + a] !== o.ignore) return false;
    const c = M.get(a, b); if(c.t === 'void') return false; const wet = liquidAt(M, a, b);
    if(wet ? !(def.kind === 'bridge' || def.wet) : !M.walk(a, b)) return false;   // 🦘 ip-9: def.wet = may stand on water / lava / moat too (stepping stones over a river)
    const hh = wet ? 0 : c.h; if(h == null) h = hh; else if(hh !== h && !wet) return false; }   // flat ground only
  return true; }
function place(M, key, i, j, o){ o = lookIn(o || {}); if(!fits(M, key, i, j, o)) return null; const def = DEFS[o.look ? swapKey(key, o.look) : key], T = turner(def.foot[0], def.foot[1], o.turn); o = growOpt(def, o);
  const cells = cellsOf(def, T, i, j); let z = 0; cells.forEach(([a, b]) => { if(!liquidAt(M, a, b)) z = Math.max(z, M.get(a, b).h || 0); });
  const it = item(key, i, j, Object.assign({}, o, {z})); M._props = M._props || {}; it.cells = []; const walkNow = !!def.walkStates && def.walkStates.indexOf(it.state) >= 0;   // 🌾 a flattened bale / an open gate lets walkers through
  cells.forEach(([a, b, blk]) => { const k = b * M.w + a, isDoor = it.door && it.door.i === a && it.door.j === b, c0 = M.get(a, b), prev = c0.block || 0;
    M._props[k] = it; it.cells.push([a, b, prev, c0.cost]); if(blk && !walkNow && !isDoor && !liquidAt(M, a, b)) M.set(a, b, {block: 1});
    if(def.cost && !liquidAt(M, a, b)) M.set(a, b, {cost: def.cost}); });   // 🐷 ip-3b: mud slows walkers (IsoKit paths read the cost)
  it.map = M; deckCells(M, it, def); return it; }
// 🌉 ip-3b a DECK prop (plank bridge) makes the water under it walkable while its state is in def.deck ('down'); lifted → blocked again
function deckCells(M, it, def){ if(!def.deck || !it.cells) return; const on = def.deck.indexOf(it.state) >= 0; it.cells.forEach(([a, b]) => { if(liquidAt(M, a, b)) M.set(a, b, {block: on ? 0 : 1}); }); }
function remove(M, it){ if(!it || !it.cells) return; it.cells.forEach(([a, b, prev, cost]) => { const k = b * M.w + a; if(M._props && M._props[k] === it) delete M._props[k]; if(!M.inside(a, b)) return;
    if((M.get(a, b).block || 0) !== prev) M.set(a, b, {block: prev}); if(cost != null && M.get(a, b).cost !== cost) M.set(a, b, {cost}); }); it.cells = null; it.map = null; }
// 🔀 ip-3b flip a placed (or plain) item to another state in place: new picture(s), anchors, and its map cells (a lifted bridge blocks again)
// 🐞 ip-6: a placed BASE prop under a look that swaps it (village lantern on the default jungle look) must stay itself when it is rebuilt / repainted
function lookKeep(it){ return it.look && swapKey(it.prop, it.look) !== it.prop ? undefined : it.look; }
function setState(it, state, M){ const def = DEFS[it.prop]; if(!def || !def.states) return it; const st = stateOf(def, state); if(st === it.state) return it; M = M || it.map;
  const o = {v: it.v, turn: it.turn, look: lookKeep(it), z: it.z, cond: it.cond, pal: it.pal, state: st, text: it.text, busy: it.busy};
  const fresh = n => { ['frames', 'stand', 'aim', 'eye', 'stage', 'branch'].forEach(f => { if(!(f in n)) delete it[f]; }); };   // ip-3c: a stage without a live layer must not keep the old frames
  if(M && it.cells){ remove(M, it); const n = place(M, it.prop, it.x, it.y, o); if(n){ const keep = {alpha: it.alpha, role: it.role, popT: it.popT, morph: it.morph}; fresh(n); Object.assign(it, n, keep); it.cells.forEach(([a, b]) => { M._props[b * M.w + a] = it; }); return it; } }
  const n = item(it.prop, it.x, it.y, o); fresh(n); ['state', 'pic', 'frames', 'stand', 'aim', 'eye', 'mid', 'stage', 'branch'].forEach(f => { if(f in n) it[f] = n[f]; }); return it; }
// 🦘 ip-10 (V7) someone stands on the prop (it.stand / hops[0]) → it.busy + new pictures without whatever would hide them (the jump gates' badge stake). Same cells. Returns it.
function setBusy(it, on){ const def = DEFS[it.prop]; if(!def || !!it.busy === !!on) return it; if(on) it.busy = true; else delete it.busy;
  const n = item(it.prop, it.x, it.y, {v: it.v, turn: it.turn, look: lookKeep(it), z: it.z, cond: it.cond, pal: it.pal, state: it.state, text: it.text, busy: it.busy}); ['pic', 'frames'].forEach(f => { if(f in n) it[f] = n[f]; else delete it[f]; }); return it; }
// 🌱 ip-3c grow a placed (or plain) growing prop to a stage (1–5) on a branch ('a' | 'b', kept when left out): same footprint, new shape + aim;
//   it.morph = {from, to, t0} for the game's ✨ morph moment (Props.morphFx). Not a growing prop → unchanged. Returns it.
function grow(it, stage, branch, M){ const def = DEFS[it.prop]; if(!def || !def.grow) return it; const to = growKey(def, stage, branch != null ? branch : it.branch), from = it.state;
  if(to === from) return it; setState(it, to, M); it.morph = {from, to: it.state, t0: typeof performance !== 'undefined' ? performance.now() / 1000 : 0}; return it; }
// the stages of a growing prop as data (cards, upgrade sheets): [{state, stage, branch, name, col (SkillKit letter), colHex, h, aim}]
function stages(key){ const def = DEFS[key]; if(!def || !def.grow) return []; const G = def.grow;
  return def.states.map(st => { const i = growInfo(def, st); return {state: st, stage: i.stage, branch: i.branch, name: G.names[st], col: G.col[st] || null, colHex: G.colHex[st] || null, h: G.h[st], aim: def.aims ? def.aims[st].slice() : null}; }); }
// ✨ ip-3c the MORPH moment (🐣 rule): a white silhouette of the NEW shape swells, then bursts into sparkles + confetti in the branch colour.
//   Call in Iso.frame's overlay / airFx with p = 0 → 1 over the moment (rule: 1.2 s; 🌱 Basic 0.6 s with o.flash = false = no white flash). Returns p < 1.
const SIL = new WeakMap();
function morphFx(g, view, it, p, o){ o = o || {}; if(p < 0 || p >= 1) return false; const def = DEFS[it.prop]; if(!def) return false; const z = view.zoom, s = view.dpr || 1;
  const c = canvasOf(def, {v: it.v, turn: it.turn, look: it.look, cond: it.cond, state: it.state, text: it.text, k: z, s}), q = view.toScreen(it.x, it.y, it.z || 0), G = c._g;
  const x0 = q.x - G.ax * z, y0 = q.y - G.ay * z, w = c.width / s, h = c.height / s, gp = view.toScreen(it.x + it.w / 2, it.y + it.d / 2, it.z || 0), top = (G.ay - (def.grow ? def.grow.h[it.state] || def.h : hOf(def, it.state))) * z;
  const col = o.color || (def.grow && def.grow.colHex[it.state]) || '#FFD34D';
  if(o.flash !== false){ let W = SIL.get(c); if(!W){ W = mkCanvas(c.width, c.height); const wg = W.getContext('2d'); wg.drawImage(c, 0, 0); wg.globalCompositeOperation = 'source-in'; wg.fillStyle = '#FFFFFF'; wg.fillRect(0, 0, W.width, W.height); SIL.set(c, W); }
    const a = p < 0.45 ? 0.25 + 0.65 * p / 0.45 : 0.9 * (1 - (p - 0.45) / 0.55), sc = 1 + 0.2 * (p < 0.45 ? p / 0.45 : 1 - (p - 0.45) / 0.55);
    g.save(); g.globalAlpha = Math.max(0, a); g.translate(gp.x, gp.y); g.scale(sc, sc); g.translate(-gp.x, -gp.y); g.drawImage(W, x0, y0, w, h); g.restore(); }
  if(p >= 0.4){ const b = (p - 0.4) / 0.6, cy = y0 + (top + G.ay * z) / 2, R = (14 + 46 * b) * z, R2 = D.rnd(7 + (it.x * 31 + it.y * 17 | 0));
    g.save(); g.globalAlpha = 1 - b * b;
    for(let i = 0; i < 10; i++){ const a = i / 10 * TAU + 0.3, r = R * (0.75 + R2() * 0.4), x = gp.x + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.7, sz = (3 + R2() * 3) * z * (1 - b * 0.5);
      g.fillStyle = i % 3 ? '#FFF4B8' : '#FFFFFF'; g.beginPath(); D.star(g, x, y, sz, sz * 0.32, 4, b * 2); g.fill(); }
    for(let i = 0; i < 12; i++){ const a = R2() * TAU, r = R * (0.3 + R2() * 0.7), x = gp.x + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.6 + b * b * 18 * z;
      g.fillStyle = i % 2 ? col : '#FFD34D'; g.fillRect(x - 1.6 * z, y - 1 * z, 3.2 * z, 2 * z); }
    g.restore(); }
  return true; }
// 🎯 ip-3b range ring for tower placing: the ground circle of `range` tiles round it.aim (or the centre), as the screen ellipse of the view
//   → {x, y, rx, ry, cx, cy, range, has(x, y)}; with o.g (the groundFx / airFx context of Iso.frame) it also draws it (o.color, o.fill, o.dash, o.width)
function ring(view, it, range, o){ o = o || {}; const a = it.aim || it.mid || {x: it.x + it.w / 2, y: it.y + it.d / 2}, z = it.z || 0, c = view.toScreen(a.x, a.y, z), rx = range * HTW * Math.SQRT2 * view.zoom, ry = rx / 2;
  const R = {x: c.x, y: c.y, rx, ry, cx: a.x, cy: a.y, range, has: (x, y) => Math.hypot(x - a.x, y - a.y) <= range};
  if(o.g){ const g = o.g, col = o.color || '#FFC845'; g.save(); g.beginPath(); g.ellipse(c.x, c.y, rx, ry, 0, 0, TAU); g.fillStyle = o.fill || rgbaHex(col, 0.16); g.fill();
    g.setLineDash(o.dash || [10, 7]); g.lineWidth = o.width || 2.5; g.strokeStyle = col; g.stroke(); g.setLineDash([]); g.restore(); }
  return R; }
function rgbaHex(h, a){ return D.rgba(h, a); }
// which placed prop covers a cell (for taps)
function at(M, a, b){ return (M._props || {})[b * M.w + a] || null; }

/* ---------- 🫥 never lose your hero: a tall prop drawn AFTER a walker fades only when its PAINTED pixels cover the walker ---------- */
const MASKS = new Map();
// 🔄 ip-17 iso-turn: Props.view(it, k) = the prop as the camera turned k quarter turns (k = view.k, 0…3) sees it — the SAME prop REBUILT with turn + 3k (rule 11, never
//   a mirror), cached on the item in it._tpc (the very cache IsoKit's turnPicOf fills, so both share one copy) · view 0 = the item itself
function viewOf(it, k){ k = ((k | 0) % 4 + 4) % 4; if(!it || it.prop == null || !DEFS[it.prop]) return it || null; if(!k) return it;
  const C = it._tpc || (it._tpc = [null, null, null, null]), base = it.frames ? it.frames[0] : it.pic; let T = C[k];
  if(!T || T._of !== base){ T = item(it.prop, 0, 0, {v: it.v, turn: ((it.turn | 0) + 3 * k) % 4, look: it.look, cond: it.cond, pal: it.pal, state: it.state, text: it.text, busy: it.busy, z: it.z}); T._of = base; C[k] = T; }
  return T; }
// 🔄 ip-17: where + what an item was DRAWN on this view (a turned IsoKit view fills it._sx / _sy / _pic in Iso.frame) — hit / see-through read this, never the view-0 spot
function drawnOn(view, it){ if(view && view.th && it._pic && it._sx != null) return {x: it._sx, y: it._sy, pic: it._pic};
  const q = view.toScreen(it.x, it.y, it.z || 0); return {x: q.x, y: q.y, pic: it.pic}; }
function maskOf(it, PIC){ const P = PIC || it.pic; let m = MASKS.get(P.key); if(m) return m; const c = paint(DEFS[it.prop], Object.assign({}, P.o, {s: 0.5, k: 1})), w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data, a = new Uint8Array(w * h);
  for(let i = 0; i < w * h; i++) a[i] = d[i * 4 + 3] > 140 ? 1 : 0; m = {w, h, a, s: 0.5}; MASKS.set(P.key, m); if(MASKS.size > 300) MASKS.delete(MASKS.keys().next().value); return m; }
function covers(it, wk, view, hy){ const z = view.zoom, q = drawnOn(view, it), m = maskOf(it, q.pic), p = view.toScreen(wk.x, wk.y, wk.z || 0);   /* 🔄 ip-17: the drawn spot + picture */
  let hit = 0; for(const f of [0.25, 0.55, 0.85]){ const sx = p.x, sy = p.y - hy * f * z, u = Math.round(((sx - q.x) / z + q.pic.ax) * m.s), v = Math.round(((sy - q.y) / z + q.pic.ay) * m.s);
    if(u >= 0 && v >= 0 && u < m.w && v < m.h && m.a[v * m.w + u]) hit++; } return hit >= 1; }
function seeThrough(view, items, walkers, o){ o = o || {}; const a = o.alpha == null ? 0.45 : o.alpha, hy = o.h || 48; let n = 0;
  items.forEach(it => { if(!it.prop) return; it.alpha = 1; if(!it.tall) return;
    for(const w of walkers){ if((view && view.th && w._v && it._v ? w._v.dep < it._v.dep : Iso.drawOrder(w, it) < 0) && Math.abs(w.x - it.x - it.w / 2) < it.w / 2 + 3 && Math.abs(w.y - it.y - it.d / 2) < it.d / 2 + 3 && covers(it, w, view, hy)){ it.alpha = a; n++; break; } } });
  return n; }
// 👆 which prop is under a screen point (CSS px in the view) — by its PAINTED pixels, front-most first (tap a roof → that house)
function hit(view, items, px, py){ for(let n = items.length - 1; n >= 0; n--){ const it = items[n]; if(!it.prop || it.hidden) continue;
    const q = drawnOn(view, it), m = maskOf(it, q.pic), z = view.zoom, u = Math.round(((px - q.x) / z + q.pic.ax) * m.s), v = Math.round(((py - q.y) / z + q.pic.ay) * m.s);   /* 🔄 ip-17: the drawn spot + picture */
    if(u >= 0 && v >= 0 && u < m.w && v < m.h && m.a[v * m.w + u]) return it; }
  return null; }
// 🎬 the tiny live layer: palm sway · flags · smoke · boat bob · elephant steps (frames baked like any picture; still when the budget is low)
function tick(items, t){ const calm = typeof Iso !== 'undefined' && Iso.budget && Iso.budget.fx < 0.6;
  for(const it of items){ const tf = it.touchFx; if(tf && tf.old && nowS() - tf.t0 < TOUCH_MS * TOUCH_BEATS[1] / 1000){ it.pic = tf.old; continue; }   // 🌍 ip-6: the old look stays until the touch's contact pop
    if(!it.frames) continue; const L = DEFS[it.prop].live, N = it.frames.length; it.pic = calm ? it.frames[0] : it.frames[Math.floor(((t % L.period) + L.period) % L.period / L.period * N) % N]; } }
function warm(items, view, o){ const set = new Set(); items.forEach(it => { if(it.frames) it.frames.forEach(P => set.add(P)); else if(it.pic && it.prop) set.add(it.pic); }); return Iso.warm([...set], view, o || {}); }

/* ---------- 🍂 the ground follows the condition too (Aowu: "no life feeling" — a dead town on bright green grass is not dead) ----------
   Props.ground(theme, cond) → an IsoKit theme key '<theme>~<cond>' (grass → straw / ash, water → murky, snow → dirty) registered once with IsoKit's
   PUBLIC Iso.addTheme — IsoKit's own file is untouched. Use it when you make the map: Iso.map({theme: Props.ground('meadow', 'ruined'), …}).
   A condition may carry its own ground: addCondition(key, {ground: {grass: {top, top2, lip, side, deco}, …}}). */
const GROUND_FX = {
  dry: {grass: {top: '#CBBE70', top2: '#BDB062', lip: '#A89A52', deco: 'dot'}, flower: {top: '#CFC274', top2: '#C1B466', lip: '#A89A52', deco: 'dot'}, lawn: {top: '#C2B86E', top2: '#B4AA60'},
    water: {top: '#93B2A2', top2: '#84A494'}, moat: {top: '#93B2A2', top2: '#84A494'}, sand: {top: '#F2DDA8', top2: '#E8D096'}, dirt: {top: '#C9A672', top2: '#BC9864'}},
  ruined: {grass: {top: '#9C9486', top2: '#8E8678', lip: '#7C7468', side: '#6E6052', deco: 'crack'}, flower: {top: '#A0988A', top2: '#928A7C', lip: '#7C7468', side: '#6E6052', deco: 'crack'}, lawn: {top: '#98907F', top2: '#8A8272'},
    path: {top: '#B9AC94', top2: '#AB9E86'}, sand: {top: '#CEC2A2', top2: '#C2B694', deco: 'crack'}, dirt: {top: '#8E7C66', top2: '#82705A'}, stone: {top: '#A8A49C', top2: '#9A968E'},
    water: {top: '#6E7468', top2: '#62685C'}, moat: {top: '#6E7468', top2: '#62685C'}, snow: {top: '#D9D6D0', top2: '#CCC8C0', deco: 'crack'}},
};
const SNOWY = {dry: {}, ruined: {top: '#D9D6D0', top2: '#CCC8C0', lip: '#BDB8B0', deco: 'crack'}};
function ground(theme, cond){ theme = theme || 'meadow'; const c = condOf(cond); if(!c || typeof Iso === 'undefined' || !Iso.addTheme) return theme; const key = theme + '~' + c.key; if(Iso.THEMES[key]) return key;
  const base = Iso.THEMES[theme] || Iso.THEMES.meadow, kind = c.holes ? 'ruined' : 'dry', fx = c.ground || GROUND_FX[c.key] || GROUND_FX[kind], tile = {};
  const snowy = t => { const o = (base.tile || {})[t]; return !!o && !!o.top && parseInt(o.top.slice(1, 3), 16) > 215 && parseInt(o.top.slice(5, 7), 16) > 215; };   // a snow map's grass is white: it gets dirty, never straw
  const bare = t => { const o = (base.tile || {})[t]; if(!o || !o.top || snowy(t)) return false; const n = parseInt(o.top.slice(1), 16), r = n >> 16 & 255, gg = n >> 8 & 255, b = n & 255; return !(gg > r && gg > b); };   // ip-4: rock / dust ground (lava, moon) has no grass to dry out → keeps its own tiles
  Object.keys(fx).forEach(t => { if(bare(t) && !c.ground) return; tile[t] = Object.assign({}, (base.tile || {})[t] || {}, snowy(t) ? (c.ground ? fx[t] : SNOWY[kind]) : fx[t]); });
  Iso.addTheme(key, {tile, bg: kind === 'ruined' ? ['#9AA0A8', '#D8D4CE'] : ['#F2D8A8', '#FFF4DC']}, theme); return key; }

/* ---------- 📚 the catalogue as data + 📏 rule checks ---------- */
const KINDS = {deco: [0, 24], post: [0, 50], sign: [0, 50], thing: [0, 50], fence: [0, 50], bridge: [0, 50], bush: [20, 36], tree: [50, 90], building: [0, 140], gate: [0, 140], landmark: [0, 200], grow: [0, 110], wonder: [0, 420], lookout: [0, 170]};   /* 🗼 ip-8: a state in def.hs (a tower's lookout top) ≤ 170 */   // 🌌 ip-7a: wonder = very tall / logic-defying (rule 6 grows one row)
function sizeRange(def){ if(def.tags.indexOf('house') >= 0 && def.tags.indexOf('big') < 0) return [70, 110]; return KINDS[def.kind] || [0, 200]; }
function meta(def){ return {key: def.key, name: def.name, set: def.set, look: def.look || null, kind: def.kind, foot: def.foot.slice(), h: def.h, variants: def.variants, block: def.block, door: def.door || null, tags: def.tags.slice(), organic: !!def.organic, live: !!def.live,
  states: def.states ? def.states.slice() : null, state: def.states ? stateOf(def) : null, text: def.text == null ? null : def.text, stand: !!(def.stand || def.stands), aim: !!(def.aim || def.stand || def.aims), hs: def.hs ? Object.assign({}, def.hs) : null, eye: !!def.eyes, mirror: !!def.mirror, cost: def.cost || 1, deck: def.deck ? def.deck.slice() : null, grow: def.grow ? {line: def.grow.line, cost: def.grow.cost, stages: def.grow.stages, branchAt: def.grow.branchAt} : null}; }
function list(f){ f = f || {}; if(f.tag === 'bloom' && window.Props && window.Props._bloomList) return window.Props._bloomList(f);   /* 🌸 ip-18: the bloom pieces of a land, small → big (IsoPropsBloom.html) */ const keys = f.set ? (SETS[f.set] || {props: []}).props : Object.keys(DEFS);
  return keys.map(k => DEFS[k]).filter(d => (!f.kind || d.kind === f.kind) && (!f.tag || d.tags.indexOf(f.tag) >= 0)).map(meta); }
// a prop's rule check: size range for its kind · nothing clipped at any turn / variant · the rim is there · bake time
function check(key){ const def = DEFS[key], problems = []; if(!def) return {ok: false, problems: ['no prop ' + key]};
  const r = sizeRange(def); if(def.h < r[0] || def.h > r[1]) problems.push('height ' + def.h + ' outside ' + r[0] + '–' + r[1] + ' for a ' + (r[0] === 70 ? 'house' : def.kind));
  if(def.hs) Object.keys(def.hs).forEach(st => { const h = def.hs[st]; if(h < def.h || h > KINDS.lookout[1]) problems.push('state ' + st + ' height ' + h + ' outside ' + def.h + '–' + KINDS.lookout[1]); });
  const times = []; let rim = false;
  for(const state of (def.states || [null])) for(let turn = 0; turn < 4; turn++) for(let v = 0; v < def.variants; v++){ const c = paint(def, {turn, v, k: 1, s: 1, state}); times.push(c._ms);
    const g = c.getContext('2d'), W = c.width, H = c.height, d = g.getImageData(0, 0, W, H).data, A = (x, y) => d[(y * W + x) * 4 + 3];
    let edge = 0; for(let x = 0; x < W; x++){ if(A(x, 0) > 30) edge++; if(A(x, H - 1) > 30) edge++; } for(let y = 0; y < H; y++){ if(A(0, y) > 30) edge++; if(A(W - 1, y) > 30) edge++; }
    if(edge) problems.push('clipped at turn ' + turn + ' v' + v + (state != null ? ' state ' + state : '') + ' (' + edge + ' px on the edge)');
    if(!rim) for(let i = 0; i < d.length; i += 4) if(d[i + 3] > 200 && Math.abs(d[i] - 42) < 6 && Math.abs(d[i + 1] - 28) < 6 && Math.abs(d[i + 2] - 20) < 6){ rim = true; break; } }
  times.sort((x, y) => x - y); const ms = times[times.length >> 1];   // the usual bake (median — one slow frame of the browser is not the prop)
  if(!rim) problems.push('no rim'); if(ms > 12) problems.push('bake ' + ms.toFixed(1) + ' ms (> 12)');
  return {ok: !problems.length, problems, ms, msMax: times[times.length - 1]}; }
/* ---------- 🔍 ip-5 DIFFS — which changes of a prop are FAIR for spot-the-difference (🌳 IsoProps chat, 2026-11-20, for 🔍 Pokadif — and any game) ----------
   A prop may list what a game is allowed to change:  def.diffs = [{by: 'state', a, b, level: 'bold' | 'quiet', name} · {by: 'v', level, name} · {by: 'text', level, name}]
   (no list → every state vs its default + every variant vs v 0 + a text prop's one-letter change, level 'auto').
   EVERY prop also offers the generic changes (Aowu 11:41 "Pokadif can use any part of the iso"): 'gone' (the prop is there ↔ not there — also = 'extra' read the other way) ·
   'turn' (a building rebuilt facing the next way; moves: true when its footprint is not square) · 'cond' (fresh ↔ dry quiet · fresh ↔ ruined bold).
   Props.diffs(key, {turn, look, cond, v, state, text, pal, k: zoom, kinds: ['state', 'v', 'text', 'gone', 'turn', 'cond'], ground: [r, g, b]})
     → [{by, a, b, level, name, px, box: [x, y, w, h], c: [x, y], r, ok, A, B, moves}]   (px measured at the zoom k the game paints at; box / c / r in the A picture's frame
        from its anchor = Props.canvas(...)._g.ax / ay × k; ok = px ≥ Props.DIFF_MIN — a game takes only the ok ones; A / B = the options to paint each side)
   Props.diffPair(key, optsA, optsB | null) → {px, box, c, r}  ·  Props.DIFF_MIN = 45 (Pokadif's law: ≥ 45 changed px, nothing else changes)
   A pixel counts when, laid on the same ground colour, one colour channel moves ≥ 14 (Pokadif's quiet colour step ≈ ΔE 8–12 also counts). Results are cached. */
const DIFF_MIN = 45, DIFF_STEP = 14, DIFF_GROUND = [156, 203, 140], DIFF_CACHE = new Map();
function diffPix(cv){ return cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; }
function diffPair(key, A, B, ground){ const GR = ground || DIFF_GROUND, ca = canvasOf(DEFS[key], Object.assign({t: 0}, A, {s: 1})), cb = B ? canvasOf(DEFS[key], Object.assign({t: 0}, B, {s: 1})) : null;
  const k = (A && A.k) || 1, ga = ca._g, gb = cb ? cb._g : ga, ax = ga.ax * k, ay = ga.ay * k, bx = cb ? gb.ax * k : ax, by = cb ? gb.ay * k : ay;
  // one frame round both pictures, lined up on their anchors
  const ox = Math.max(ax, bx), oy = Math.max(ay, by), W = Math.ceil(ox + Math.max(ca.width - ax, cb ? cb.width - bx : 0)), H = Math.ceil(oy + Math.max(ca.height - ay, cb ? cb.height - by : 0));
  const da = diffPix(ca), db = cb ? diffPix(cb) : null, dxa = Math.round(ox - ax), dya = Math.round(oy - ay), dxb = Math.round(ox - bx), dyb = Math.round(oy - by);
  const at = (d, w, h, x, y) => { if(!d || x < 0 || y < 0 || x >= w || y >= h) return GR; const i = (y * w + x) * 4, a = d[i + 3] / 255; return [d[i] * a + GR[0] * (1 - a), d[i + 1] * a + GR[1] * (1 - a), d[i + 2] * a + GR[2] * (1 - a)]; };
  let px = 0, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1, sx = 0, sy = 0;
  for(let y = 0; y < H; y++) for(let x = 0; x < W; x++){ const p = at(da, ca.width, ca.height, x - dxa, y - dya), q = cb ? at(db, cb.width, cb.height, x - dxb, y - dyb) : GR;
    if(Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2])) >= DIFF_STEP){ px++; sx += x; sy += y; if(x < x0) x0 = x; if(y < y0) y0 = y; if(x > x1) x1 = x; if(y > y1) y1 = y; } }
  const box = px ? [x0 - ox, y0 - oy, x1 - x0 + 1, y1 - y0 + 1] : null;
  return {px, box, c: px ? [sx / px - ox, sy / px - oy] : null, r: box ? Math.max(13, Math.hypot(box[2], box[3]) / 2 + 3) : 0}; }
function oneLetter(s){ s = String(s); const i = s.length >> 1, ch = s[i], nx = ch === 'Z' ? 'Y' : ch === 'O' ? 'Q' : ch === 'E' ? 'F' : ch === 'I' ? 'L' : ch === 'S' ? '5' : String.fromCharCode(ch.charCodeAt(0) + 1); return s.slice(0, i) + nx + s.slice(i + 1); }
function diffList(def, o){ const out = [], base = {turn: o.turn | 0, look: o.look, cond: o.cond, pal: o.pal, k: o.k || 1}, st0 = stateOf(def, o.state), v0 = o.v | 0, side = (x) => Object.assign({}, base, {v: v0, state: st0, text: o.text}, x);
  const want = o.kinds || ['state', 'v', 'text', 'gone', 'turn', 'cond'], has = k => want.indexOf(k) >= 0, list = def.diffs || [];
  if(list.length) list.forEach(d => { if(!has(d.by)) return;
    if(d.by === 'state') out.push(Object.assign({}, d, {A: side({state: d.a}), B: side({state: d.b})}));
    else if(d.by === 'v') for(let v = 0; v < def.variants; v++){ if(v !== v0) out.push(Object.assign({}, d, {a: 'v' + v0, b: 'v' + v, A: side({}), B: side({v})})); }
    else if(d.by === 'text' && def.text != null){ const t0 = textOf(def, o.text); out.push(Object.assign({}, d, {a: t0, b: oneLetter(t0), A: side({text: t0}), B: side({text: oneLetter(t0)})})); } });
  else { if(def.states && has('state')) def.states.filter(s => s !== st0).forEach(s => out.push({by: 'state', a: st0, b: s, level: 'auto', name: 'state', A: side({}), B: side({state: s})}));
    if(has('v')) for(let v = 0; v < def.variants; v++){ if(v !== v0) out.push({by: 'v', a: 'v' + v0, b: 'v' + v, level: 'auto', name: 'variant', A: side({}), B: side({v})}); }
    if(def.text != null && has('text')){ const t0 = textOf(def, o.text); out.push({by: 'text', a: t0, b: oneLetter(t0), level: 'auto', name: 'sign word', A: side({text: t0}), B: side({text: oneLetter(t0)})}); } }
  if(has('gone')) out.push({by: 'gone', a: 'there', b: 'gone', level: 'bold', name: 'gone (or extra, the other way)', A: side({}), B: null});
  if(has('turn') && !def.organic && (def.turns || 4) > 1){ const t1 = ((o.turn | 0) + 1) % 4; out.push({by: 'turn', a: o.turn | 0, b: t1, level: 'bold', name: 'turned', A: side({}), B: side({turn: t1}), moves: def.foot[0] !== def.foot[1]}); }
  if(has('cond') && !o.cond) [['dry', 'quiet'], ['ruined', 'bold']].forEach(([c, lv]) => out.push({by: 'cond', a: 'fresh', b: c, level: lv, name: c === 'dry' ? 'dried up' : 'ruined', A: side({}), B: side({cond: c})}));
  return out; }
function diffs(key, o){ o = o || {}; let def = DEFS[key]; if(!def) throw noProp(key); if(o.look) def = DEFS[swapKey(key, o.look)] || def;
  const id = def.key + '|' + JSON.stringify(o); if(DIFF_CACHE.has(id)) return DIFF_CACHE.get(id).map(m => Object.assign({}, m));
  const res = diffList(def, o).map(d => { const m = diffPair(def.key, d.A, d.B, o.ground); return Object.assign({}, d, {px: m.px, box: m.box, c: m.c, r: m.r, ok: m.px >= DIFF_MIN}); });
  if(DIFF_CACHE.size > 400) DIFF_CACHE.clear(); DIFF_CACHE.set(id, res); return res.map(m => Object.assign({}, m)); }
/* ---------- 🌍 ip-6 ELEMENT TOUCH — an element touches a prop → the prop flips to another state (🧳 Avateer av-wear1 · Aowu 2026-11-20 16:59 "go") ----------
   def.touch = {fire: 'lit', water: 'unlit', wind: 'unlit'}   element → the state it gives (only when the prop is not in it yet)
             or {fire: {to: 'lit', from: ['unlit']}}          … only from those states
   Elements (FX Bible names + Avateer words): fire · water · nature · earth · wind · zap · light · shadow · ice  (aliases: bolt / lightning → zap · grow / plant → nature ·
     rock / stone → earth · air → wind · dark / night → shadow · frost / cold → ice)
   Props.canTouch(it, el)          → the state it would go to, or null
   Props.touch(it, el, map, o)     → {changed, el, from, to, aim}; flips with setState (cells too: a shown shadow bridge becomes walkable) + it.touchFx = {el, from, to, t0}
   Props.touchable(itemsOrMap, el) → the placed items this element would change (for hints / bots)
   Props.touchFx(g, view, it, p)   → the 5-beat moment, p = 0…1 over Props.TOUCH_MS (900 ms): ready · anticipation (the old look darkens, element motes gather in) · contact (white pop of the NEW look +
                                     an element ring) · follow-through (overshoot, element bits fly) · settle. Returns false when done. Draw it in airFx after the item. Props.tick keeps showing the OLD picture until the pop;
                                     the map cells (walk / block) flip at once.
   def.touchAt = [x, y, zPx] (footprint frame) where the element's motes gather (default: the middle, ¾ up)
   def.noTouch = ['ruined'] (ip-6b) → in those conditions canTouch / touch / touchHint do nothing
   Props.touchHint(g, view, it, el, t) → in groundFx: a soft element ring + a bobbing drawn element badge — "this reacts to fire" (only if canTouch)
   Props.ELEMENTS · Props.elementIcon(g, x, y, r, el, {dim}) — the 9 element badges drawn in code (rule 7: no emoji in prop art)
   🧭 MOVE GATES: def.gate = 'glide' | 'dig' | 'climb' | 'dive' | 'grapple' | 'hop' | 'jump' (ip-9), states ['grey', 'ready'] (grey = can't use it yet)
   Props.setGate(it, canUse, map) (opening plays the ✨ touch moment) · Props.gates(itemsOrMap, move) · Props.MOVES · Props.moveIcon(g, x, y, r, move, {dim})
   🦘 ip-9 JUMP GATES: def.hops = [[x, y, zPx], …] = the jump path in order (near bank → each stone → far bank, footprint frame like def.stand)
     Props.hops(it) → [{x, y, z}] in WORLD units, turned with the prop (it.stand = hops[0]) · Props.hopHint(g, view, it, n, t) in airFx (after the gate, so the arc shows over it) = the 🌱 Basic guide:
     a dotted jump arc from hop n−1 to hop n + a pulsing landing ring (the game adds its 👆 hand) — returns false when n is past the end
   👗 ip-6b3 MIRROR: def.mirror = {at: [x, y, zPx], w: tiles, h: px} (the glass on the FRONT plane) → it.mirror = {x, y, z, w, h, ax, n, see, dir} in WORLD units (z in levels), turned with the prop
     (see = the glass faces the camera: turns 0 / 1 · dir = −1 the glass looks screen-left, +1 screen-right) · Props.mirrorDraw(g, view, it, paint, o) in airFx after the prop: clips to the glass oval and
     calls paint(g, {x, y, cx, cy, h, dir, zoom}) (x, y = the glass bottom middle on screen, h = glass height px) — the GAME paints its hero there (mirrored), then a glass sheen + the cracks of a dry mirror
     go over it. Returns false when there is nothing to show (turned away · ruined = shattered · no it.mirror). */
const TOUCH_MS = 900;
const ELEMENTS = {fire: {name: 'Fire', col: '#FF6A1F', hi: '#FFD23F', deep: '#C2380E'}, water: {name: 'Water', col: '#2F9BFF', hi: '#BDE6FF', deep: '#1A5FB8'},
  nature: {name: 'Nature', col: '#3DBF5A', hi: '#C9F59A', deep: '#1F7E3A'}, earth: {name: 'Earth', col: '#B07A44', hi: '#F2CE8E', deep: '#6E4524'},
  wind: {name: 'Wind', col: '#4FD3C0', hi: '#E4FFF9', deep: '#1F8F86'}, zap: {name: 'Zap', col: '#FFC81A', hi: '#FFFBD0', deep: '#3D7BFF'},
  light: {name: 'Light', col: '#FFD86A', hi: '#FFFFFF', deep: '#E8A21A'}, shadow: {name: 'Shadow', col: '#7A5CE0', hi: '#D6CCFF', deep: '#3A2A80'},
  ice: {name: 'Ice', col: '#6FD0F5', hi: '#F2FDFF', deep: '#2F8DBA'}};
const EL_ALIAS = {bolt: 'zap', lightning: 'zap', electric: 'zap', thunder: 'zap', grow: 'nature', plant: 'nature', leaf: 'nature', rock: 'earth', stone: 'earth', air: 'wind',
  dark: 'shadow', night: 'shadow', moon: 'shadow', spirit: 'light', holy: 'light', frost: 'ice', cold: 'ice', snow: 'ice'};
function elOf(e){ e = String(e == null ? '' : e).toLowerCase(); return ELEMENTS[e] ? e : EL_ALIAS[e] || null; }
function touchRule(def, el){ const T = def && def.touch; if(!T || !el) return null; const r = T[el]; if(r == null) return null; return typeof r === 'object' ? {to: r.to, from: r.from || null} : {to: r, from: null}; }
// 🚫 ip-6b def.noTouch = ['ruined', …] — conditions where the element does nothing (a ruined shadow bridge never shows, so its cells never lie about being walkable)
function canTouch(it, el){ el = elOf(el); const def = it && DEFS[it.prop]; const r = touchRule(def, el); if(!r || !def.states) return null; if(def.noTouch && it.cond && def.noTouch.indexOf(it.cond) >= 0) return null; const cur = it.state != null ? it.state : stateOf(def), to = stateOf(def, r.to);
  if(to === cur || to !== r.to && String(to) !== String(r.to)) return null; if(r.from && r.from.map(String).indexOf(String(cur)) < 0) return null; return to; }
function nowS(){ return typeof performance !== 'undefined' ? performance.now() / 1000 : 0; }
function touch(it, el, M, o){ o = o || {}; el = elOf(el); const to = canTouch(it, el), from = it ? it.state : null, aim = it ? (it.aim || it.mid || {x: it.x + it.w / 2, y: it.y + it.d / 2, z: it.z || 0}) : null;
  if(to == null) return {changed: false, el, from, to: from, aim};
  const oldPic = it.pic; setState(it, to, M || it.map); it.touchFx = {el, from, to: it.state, t0: o.t0 != null ? o.t0 : nowS(), old: oldPic}; return {changed: true, el, from, to: it.state, aim}; }
// 💡 LAMPS (ip-6a): every lantern / lamp / torch of every look = states 'lit' (default — old maps stay lit) · 'out', the same touch rules,
//   a 💨 smoke curl when it goes out. K.lamp(def) in a look file; the off state needs no painter change: lightOf() answers 0 while it paints.
//   Same state names on every lamp, so a base 'lantern' a look swaps (village → Thai / stone / brass …) keeps its state.
const LAMP_TOUCH = {fire: 'lit', light: 'lit', zap: 'lit', water: 'out', wind: 'out', ice: 'out'};
function lamp(def, o){ o = o || {}; if(!def.states){ def.states = ['lit', 'out']; def.state = 'lit'; } def.lamp = {on: 'lit', off: 'out'};
  if(def.live && !def.liveStates) def.liveStates = ['lit']; def.touch = Object.assign({}, LAMP_TOUCH, o.touch || {}); def.touchPuff = Object.assign({out: 'smoke'}, o.touchPuff || {});
  if(!def.noTouch) def.noTouch = ['ruined'];   /* 🚫 ip-9 (§50 Q3): a ruined lamp refuses the touch (it used to flip to lit but stay dark) — noTouch: lamps */
  if(def.tags.indexOf('lamp') < 0) def.tags.push('lamp'); return def; }
function lamps(){ return Object.keys(DEFS).filter(k => DEFS[k].lamp); }
function itemsOf(x){ if(!x) return []; if(Array.isArray(x)) return x; const seen = new Set(); Object.values(x._props || {}).forEach(it => seen.add(it)); return [...seen]; }
function touchable(x, el){ return itemsOf(x).filter(it => canTouch(it, el) != null); }
function touchOf(key){ const def = DEFS[key]; if(!def || !def.touch) return null; const o = {}; Object.keys(def.touch).forEach(e => { o[e] = touchRule(def, e).to; }); return o; }
// 🎨 the 9 element badges (round chip + a drawn symbol) — r = radius in screen px
function elementIcon(g, x, y, r, el, o){ o = o || {}; el = elOf(el) || 'light'; const E = ELEMENTS[el], dim = !!o.dim, c = dim ? '#9AA0AC' : E.col, hi = dim ? '#E4E6EC' : E.hi, dp = dim ? '#6E7480' : E.deep;
  g.save(); g.translate(x, y); g.globalAlpha *= o.alpha == null ? 1 : o.alpha;
  g.fillStyle = RIM; g.beginPath(); g.arc(0, 0, r + 1.6, 0, TAU); g.fill();
  const gr = g.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r); gr.addColorStop(0, hi); gr.addColorStop(0.55, c); gr.addColorStop(1, dp); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
  const s = r / 10; g.fillStyle = '#FFFFFF'; g.strokeStyle = '#FFFFFF'; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 1.8 * s; g.beginPath();
  if(el === 'fire'){ g.moveTo(0, -6.5 * s); g.bezierCurveTo(4.5 * s, -2 * s, 5 * s, 2 * s, 3.2 * s, 4.6 * s); g.quadraticCurveTo(0, 7.2 * s, -3.2 * s, 4.6 * s); g.bezierCurveTo(-5 * s, 2 * s, -3 * s, -1 * s, -1 * s, -2.5 * s); g.quadraticCurveTo(-0.6 * s, 0.6 * s, 0.8 * s, 0.8 * s); g.quadraticCurveTo(1.6 * s, -3 * s, 0, -6.5 * s); g.fill();
    g.fillStyle = dim ? '#C9CCD4' : E.hi; g.beginPath(); g.ellipse(0.2 * s, 3.4 * s, 1.8 * s, 2.4 * s, 0, 0, TAU); g.fill(); }
  else if(el === 'water'){ g.moveTo(0, -6.6 * s); g.bezierCurveTo(3 * s, -2.6 * s, 5 * s, 0, 5 * s, 2.2 * s); g.arc(0, 2.2 * s, 5 * s, 0, Math.PI); g.bezierCurveTo(-5 * s, 0, -3 * s, -2.6 * s, 0, -6.6 * s); g.fill();
    g.fillStyle = dim ? '#C9CCD4' : E.col; g.beginPath(); g.ellipse(-1.8 * s, 2.4 * s, 1 * s, 1.8 * s, -0.4, 0, TAU); g.fill(); }
  else if(el === 'nature'){ g.moveTo(-5 * s, 5 * s); g.bezierCurveTo(-6 * s, -3 * s, 0, -7 * s, 6 * s, -6 * s); g.bezierCurveTo(6 * s, 1 * s, 1 * s, 6 * s, -5 * s, 5 * s); g.fill();
    g.strokeStyle = dim ? '#8A909C' : E.deep; g.lineWidth = 1.3 * s; g.beginPath(); g.moveTo(-5 * s, 5 * s); g.quadraticCurveTo(0, 0, 4 * s, -4 * s); g.stroke(); }
  else if(el === 'earth'){ g.moveTo(-6 * s, 3.6 * s); g.quadraticCurveTo(-6.4 * s, -3.4 * s, -1 * s, -5 * s); g.quadraticCurveTo(5.6 * s, -5.4 * s, 6 * s, 1 * s); g.quadraticCurveTo(6.2 * s, 5.4 * s, 0, 5.2 * s); g.quadraticCurveTo(-5 * s, 5.2 * s, -6 * s, 3.6 * s); g.fill();
    g.strokeStyle = dim ? '#8A909C' : E.deep; g.lineWidth = 1.3 * s; g.beginPath(); g.moveTo(-0.6 * s, -4.6 * s); g.lineTo(0.8 * s, -1.2 * s); g.lineTo(-1.2 * s, 1.4 * s); g.lineTo(0.4 * s, 4.6 * s); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.0)'; }
  else if(el === 'wind'){ g.fill(); g.beginPath(); [[-5.5, -3, 5, -3, 2.2], [-6, 0.6, 6.2, 0.6, 2.6], [-4.5, 4, 3, 4, 1.8]].forEach(([a, y0, b, y1, cr]) => { g.moveTo(a * s, y0 * s); g.lineTo(b * s, y1 * s); g.arc(b * s, (y1 - cr) * s, cr * s, Math.PI / 2, -Math.PI * 0.9, true); }); g.lineWidth = 1.9 * s; g.stroke(); }
  else if(el === 'zap'){ g.moveTo(1.6 * s, -7 * s); g.lineTo(-4 * s, 1 * s); g.lineTo(-0.4 * s, 1 * s); g.lineTo(-2 * s, 7 * s); g.lineTo(4.4 * s, -1.4 * s); g.lineTo(0.8 * s, -1.4 * s); g.closePath(); g.fill(); }
  else if(el === 'light'){ D.star(g, 0, 0, 7 * s, 2.6 * s, 4, 0); g.fill(); g.beginPath(); D.star(g, 4.6 * s, -4.6 * s, 2.4 * s, 0.9 * s, 4, 0); g.fill(); }
  else if(el === 'shadow'){ g.arc(0, 0, 6 * s, 0, TAU); g.fill(); g.fillStyle = dim ? '#9AA0AC' : E.col; g.beginPath(); g.arc(2.6 * s, -1.8 * s, 5.2 * s, 0, TAU); g.fill();
    g.fillStyle = '#FFFFFF'; g.beginPath(); D.star(g, 3.6 * s, 3.6 * s, 1.6 * s, 0.6 * s, 4, 0); g.fill(); }
  else if(el === 'ice'){ for(let i = 0; i < 3; i++){ const a = i * Math.PI / 3; g.moveTo(Math.cos(a) * 6.4 * s, Math.sin(a) * 6.4 * s); g.lineTo(-Math.cos(a) * 6.4 * s, -Math.sin(a) * 6.4 * s);
      [-1, 1].forEach(sg => { const bx = Math.cos(a) * 4 * s * sg, by = Math.sin(a) * 4 * s * sg; g.moveTo(bx, by); g.lineTo(bx + Math.cos(a + sg * 2.3) * 2.2 * s * sg, by + Math.sin(a + sg * 2.3) * 2.2 * s * sg); g.moveTo(bx, by); g.lineTo(bx + Math.cos(a - sg * 2.3) * 2.2 * s * sg, by + Math.sin(a - sg * 2.3) * 2.2 * s * sg); }); } g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,0.38)'; g.beginPath(); g.ellipse(-r * 0.32, -r * 0.48, r * 0.38, r * 0.18, -0.5, 0, TAU); g.fill();
  g.restore(); }
// 🧭 the 6 move-gate badges (Avateer §25 moves) — a rounded square plate, the move drawn on it; dim = can't use it yet (+ a little lock)
const MOVES = {glide: {name: 'Glide', col: '#2FBFB0', deep: '#16766E'}, dig: {name: 'Dig', col: '#C08A4A', deep: '#6E4524'}, climb: {name: 'Climb', col: '#E0913A', deep: '#8A4A14'},
  dive: {name: 'Dive', col: '#2F8BFF', deep: '#1A4FA0'}, grapple: {name: 'Grapple', col: '#8A6BE0', deep: '#4A3496'}, hop: {name: 'Moon hop', col: '#E85CA8', deep: '#8A2A60'},
  jump: {name: 'Jump', col: '#7CC43A', deep: '#3A7414'}};   // 🦘 ip-9: Avateer Island 1's move (the 7th)
function moveIcon(g, x, y, r, mv, o){ o = o || {}; const M0 = MOVES[mv] || MOVES.glide, dim = !!o.dim, c = dim ? '#A4A9B4' : M0.col, dp = dim ? '#6E7480' : M0.deep, s = r / 10;
  g.save(); g.translate(x, y); g.globalAlpha *= o.alpha == null ? 1 : o.alpha;
  g.fillStyle = RIM; g.beginPath(); D.rr(g, -r - 1.6, -r - 1.6, 2 * r + 3.2, 2 * r + 3.2, r * 0.5); g.fill();
  const gr = g.createLinearGradient(0, -r, 0, r); gr.addColorStop(0, dim ? '#C6CAD2' : D.sh(c, 0.28)); gr.addColorStop(1, dp); g.fillStyle = gr; g.beginPath(); D.rr(g, -r, -r, 2 * r, 2 * r, r * 0.42); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.3)'; g.beginPath(); D.rr(g, -r * 0.78, -r * 0.84, r * 1.56, r * 0.5, r * 0.25); g.fill();
  g.strokeStyle = '#FFFFFF'; g.fillStyle = '#FFFFFF'; g.lineWidth = 1.8 * s; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
  if(mv === 'glide'){ // a paraglider: a wide canopy, two lines, a little flyer
    g.moveTo(-7 * s, -2.4 * s); g.quadraticCurveTo(0, -9.4 * s, 7 * s, -2.4 * s); g.quadraticCurveTo(0, -6 * s, -7 * s, -2.4 * s); g.fill();
    g.lineWidth = 1 * s; g.beginPath(); g.moveTo(-6 * s, -2.6 * s); g.lineTo(0, 3.4 * s); g.lineTo(6 * s, -2.6 * s); g.moveTo(-2 * s, -5 * s); g.lineTo(0, 3.4 * s); g.lineTo(2 * s, -5 * s); g.stroke();
    g.beginPath(); g.arc(0, 3.6 * s, 1.7 * s, 0, TAU); g.fill(); g.lineWidth = 1.6 * s; g.beginPath(); g.moveTo(0, 5 * s); g.lineTo(0, 7.4 * s); g.stroke(); }
  else if(mv === 'dig'){ // a spade stuck in a mound of dirt
    g.ellipse(0, 5.4 * s, 7 * s, 2.6 * s, 0, Math.PI, 0); g.closePath(); g.fill(); g.lineWidth = 1.9 * s; g.beginPath(); g.moveTo(2.6 * s, -7 * s); g.lineTo(0.6 * s, -0.6 * s); g.stroke(); g.beginPath(); g.moveTo(1.4 * s, -7.4 * s); g.lineTo(3.8 * s, -6.6 * s); g.stroke();
    g.beginPath(); g.moveTo(-2.2 * s, -1.6 * s); g.lineTo(3.2 * s, 0); g.lineTo(1.6 * s, 4.4 * s); g.quadraticCurveTo(-1.6 * s, 4.2 * s, -2.2 * s, -1.6 * s); g.fill(); }
  else if(mv === 'climb'){ // a steep peak, a rope up its side, a flag on top
    g.moveTo(-7 * s, 6.4 * s); g.lineTo(-1.4 * s, -6 * s); g.lineTo(1 * s, -2.6 * s); g.lineTo(2.6 * s, -4.4 * s); g.lineTo(7 * s, 6.4 * s); g.closePath(); g.fill();
    g.strokeStyle = dp; g.lineWidth = 1.3 * s; g.setLineDash([1.4 * s, 1.2 * s]); g.beginPath(); g.moveTo(3.4 * s, 6 * s); g.lineTo(-0.4 * s, 2 * s); g.lineTo(1.6 * s, -0.6 * s); g.lineTo(-1.2 * s, -4.6 * s); g.stroke(); g.setLineDash([]);
    g.strokeStyle = '#FFFFFF'; g.lineWidth = 1 * s; g.beginPath(); g.moveTo(-1.4 * s, -6 * s); g.lineTo(-1.4 * s, -9.4 * s); g.stroke(); g.fillStyle = '#FFE08A'; g.beginPath(); g.moveTo(-1.4 * s, -9.4 * s); g.lineTo(2 * s, -8.4 * s); g.lineTo(-1.4 * s, -7.4 * s); g.closePath(); g.fill(); }
  else if(mv === 'dive'){ // a curved arrow diving into waves + a splash
    g.lineWidth = 2 * s; g.moveTo(-5.6 * s, -6.4 * s); g.quadraticCurveTo(2.6 * s, -7.4 * s, 1.4 * s, 0.6 * s); g.stroke();
    g.beginPath(); g.moveTo(-1.6 * s, -1.2 * s); g.lineTo(1.4 * s, 2.6 * s); g.lineTo(4.2 * s, -1 * s); g.fill();
    g.lineWidth = 1.6 * s; g.beginPath(); g.moveTo(-7 * s, 5 * s); for(let i = 0; i < 4; i++) g.quadraticCurveTo((-7 + i * 3.5 + 1.75) * s, (i % 2 ? 6.8 : 3.2) * s, (-7 + (i + 1) * 3.5) * s, 5 * s); g.stroke();
    [[-2.6, 1.6], [4.6, 2]].forEach(([a, b]) => { g.beginPath(); g.arc(a * s, b * s, 0.9 * s, 0, TAU); g.fill(); }); }
  else if(mv === 'grapple'){ g.lineWidth = 1.8 * s; g.moveTo(0, -6.8 * s); g.lineTo(0, 3 * s); g.stroke(); g.beginPath(); g.arc(0, -6.8 * s, 1.4 * s, 0, TAU); g.stroke();
    [-1, 1].forEach(sg => { g.beginPath(); g.moveTo(0, 3 * s); g.quadraticCurveTo(sg * 5.4 * s, 3.4 * s, sg * 5 * s, -1.4 * s); g.stroke(); g.beginPath(); g.moveTo(sg * 5 * s, -1.4 * s); g.lineTo(sg * 3.4 * s, 0.4 * s); g.stroke(); });
    g.lineWidth = 1.2 * s; g.setLineDash([1.6 * s, 1.2 * s]); g.beginPath(); g.moveTo(1.2 * s, -7.4 * s); g.bezierCurveTo(6 * s, -9 * s, 8 * s, -2 * s, 6.4 * s, 6.6 * s); g.stroke(); g.setLineDash([]); }
  else if(mv === 'hop'){ // a crescent moon, two rocks, a dotted jump arc between them
    g.arc(-3.4 * s, -4.6 * s, 3 * s, 0, TAU); g.fill(); g.fillStyle = dim ? '#A4A9B4' : c; g.beginPath(); g.arc(-2 * s, -5.6 * s, 2.6 * s, 0, TAU); g.fill(); g.fillStyle = '#FFFFFF';
    g.beginPath(); g.ellipse(-4.4 * s, 5.4 * s, 2.8 * s, 1.6 * s, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(4.6 * s, 5.6 * s, 2.4 * s, 1.4 * s, 0, 0, TAU); g.fill();
    g.setLineDash([1.5 * s, 1.6 * s]); g.lineWidth = 1.4 * s; g.beginPath(); g.moveTo(-4.4 * s, 3.6 * s); g.quadraticCurveTo(1.6 * s, -6.6 * s, 4.6 * s, 3.8 * s); g.stroke(); g.setLineDash([]); }
  else if(mv === 'jump'){ // 🦘 ip-9: a springy up-arrow leaving a squashed ground mark, two bounce ticks + one dotted hop below (≠ moon hop: no moon, no rocks)
    g.ellipse(0, 6.2 * s, 5 * s, 1.5 * s, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(0, -8.2 * s); g.lineTo(6 * s, -1.6 * s); g.lineTo(2.4 * s, -1.6 * s); g.quadraticCurveTo(2.6 * s, 1.6 * s, 1.6 * s, 3.4 * s);
    g.lineTo(-1.6 * s, 3.4 * s); g.quadraticCurveTo(-2.6 * s, 1.6 * s, -2.4 * s, -1.6 * s); g.lineTo(-6 * s, -1.6 * s); g.closePath(); g.fill();
    g.lineWidth = 1.5 * s; [-1, 1].forEach(sg => { g.beginPath(); g.moveTo(sg * 4.4 * s, 5 * s); g.lineTo(sg * 6.6 * s, 3.2 * s); g.stroke(); }); }
  if(dim){ const lx = r * 0.56, ly = r * 0.56, ls = r * 0.34; g.fillStyle = RIM; g.beginPath(); g.arc(lx, ly, ls * 1.25, 0, TAU); g.fill(); g.fillStyle = '#FFE08A'; g.fillRect(lx - ls * 0.62, ly - ls * 0.2, ls * 1.24, ls * 0.9);
    g.strokeStyle = '#FFE08A'; g.lineWidth = ls * 0.3; g.beginPath(); g.arc(lx, ly - ls * 0.22, ls * 0.42, Math.PI, 0); g.stroke(); }
  g.restore(); }
function gateOf(it){ const def = it && DEFS[it.prop]; return def && def.gate || null; }
// opening a gate plays the same 5-beat moment (✨ light) through it.touchFx — Props.touchFx draws it, Props.tick holds the grey look until the pop
function setGate(it, can, M, o){ if(!gateOf(it)) return it; o = o || {}; const from = it.state, oldPic = it.pic; setState(it, can ? 'ready' : 'grey', M || it.map);
  if(can && from !== it.state && o.fx !== false) it.touchFx = {el: elOf(o.el) || 'light', from, to: it.state, t0: o.t0 != null ? o.t0 : nowS(), old: oldPic}; return it; }
// 🦘 ip-9 the jump path of a jump gate in WORLD units (turned like it.stand) · the 🌱 Basic guide arc + landing ring for hop n
function hops(it){ const def = it && DEFS[it.prop]; if(!def || !def.hops) return []; const T = turner(def.foot[0], def.foot[1], it.turn || 0);
  return def.hops.map(a => { const q = T.pt(a[0], a[1]); return {x: it.x + q[0], y: it.y + q[1], z: (it.z || 0) + (a[2] || 0) / 16}; }); }
function hopHint(g, view, it, n, t, o){ o = o || {}; const H = hops(it); n = n == null ? 1 : n | 0; if(n < 1 || n >= H.length) return false; const z = view.zoom, col = o.color || MOVES.jump.col, pu = 0.5 + 0.5 * Math.sin((t || 0) * 5);
  const A = view.toScreen(H[n - 1].x, H[n - 1].y, H[n - 1].z), B = view.toScreen(H[n].x, H[n].y, H[n].z), lift = (26 + 8 * Math.hypot(H[n].x - H[n - 1].x, H[n].y - H[n - 1].y)) * z, mx = (A.x + B.x) / 2, my = Math.min(A.y, B.y) - lift;
  g.save(); g.lineCap = 'round'; g.setLineDash([5 * z, 5 * z]); g.lineDashOffset = -(t || 0) * 22 * z; g.lineWidth = 3 * z; g.strokeStyle = D.rgba('#FFFFFF', 0.9); g.beginPath(); g.moveTo(A.x, A.y); g.quadraticCurveTo(mx, my, B.x, B.y); g.stroke();
  g.lineWidth = 1.6 * z; g.strokeStyle = col; g.stroke(); g.setLineDash([]);
  const rx = (0.32 + 0.06 * pu) * HTW * Math.SQRT2 * z, ry = rx / 2; g.beginPath(); g.ellipse(B.x, B.y, rx, ry, 0, 0, TAU); g.fillStyle = D.rgba(col, 0.2 + 0.15 * pu); g.fill(); g.lineWidth = 2.4 * z; g.strokeStyle = col; g.stroke();
  g.beginPath(); g.ellipse(B.x, B.y, rx * 0.45, ry * 0.45, 0, 0, TAU); g.fillStyle = D.rgba('#FFFFFF', 0.55 + 0.3 * pu); g.fill();
  const u = 0.72, ax = (1 - u) * (1 - u) * A.x + 2 * u * (1 - u) * mx + u * u * B.x, ay = (1 - u) * (1 - u) * A.y + 2 * u * (1 - u) * my + u * u * B.y, an = Math.atan2(2 * (1 - u) * (my - A.y) + 2 * u * (B.y - my), 2 * (1 - u) * (mx - A.x) + 2 * u * (B.x - mx)); g.translate(ax, ay); g.rotate(an); g.fillStyle = '#FFFFFF'; g.beginPath(); g.moveTo(5 * z, 0); g.lineTo(-3 * z, -3.6 * z); g.lineTo(-3 * z, 3.6 * z); g.closePath(); g.fill(); g.strokeStyle = col; g.lineWidth = 1.2 * z; g.stroke();
  g.restore(); return true; }
// 🔔 ip-11 W5 the 🌱 Basic BEAT helper for a rhythm puzzle (the 🧳 chat runs the puzzle, IsoProps gives the glow) — call it in airFx after the bell:
//   beat n of N (o.of, default 3): the bell at it.aim glows + 2 rings roll out (t = seconds since the beat, the glow fades over 0.6 s) · N beat dots float above it
//   (done = gold · now = big + pulsing · to come = hollow) just over the prop's top (o.dy px to move them · o.r glow size · o.color). n 0 = only the dots (wait). Works on any prop with an aim (the Great Bell, a leaf-bell pillar, the gong).
function bellBeat(g, view, it, n, t, o){ o = o || {}; const a = it && (it.aim || it.mid); if(!a) return false; const N = o.of || 3, z = view.zoom, c = view.toScreen(a.x, a.y, a.z || 0), col = o.color || '#FFD24A'; n = n | 0;
  const u = Math.max(0, t || 0), f = Math.min(1, u / 0.6), pu = 0.5 + 0.5 * Math.sin(u * 8), on = n >= 1 && n <= N; g.save();
  if(on){ D.glow(g, c.x, c.y, (26 + 10 * (1 - f)) * z * (o.r || 1), col, 0.5 * (1 - 0.55 * f)); for(let r = 0; r < 2; r++){ const q = Math.min(1, u / 0.9 + r * 0.3); if(q >= 1) continue; g.strokeStyle = D.rgba(col, 0.9 * (1 - q)); g.lineWidth = (2.6 - 1.6 * q) * z; g.beginPath(); g.ellipse(c.x, c.y, (10 + q * 34) * z, (6 + q * 19) * z, 0, 0, TAU); g.stroke(); } }
  const def = DEFS[it.prop], dy = o.dy != null ? o.dy : Math.max(30, ((def && def.h) || 60) - ((a.z || 0) - (it.z || 0)) * 16 + 14), y = c.y - dy * z, w = 13 * z;   /* the dots float just over the prop's top */ for(let i = 1; i <= N; i++){ const x = c.x + (i - (N + 1) / 2) * w, now = i === n, done = i < n, r = (now ? 4.6 + 0.8 * pu : 3.4) * z;
    g.beginPath(); g.arc(x, y, r + 1.4 * z, 0, TAU); g.fillStyle = 'rgba(42,28,20,0.55)'; g.fill(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = done || now ? col : 'rgba(255,255,255,0.85)'; g.fill();
    if(now){ g.beginPath(); g.arc(x - r * 0.3, y - r * 0.3, r * 0.35, 0, TAU); g.fillStyle = 'rgba(255,255,255,0.8)'; g.fill(); } }
  g.restore(); return on; }
// 👗 ip-6b3 the game's reflection inside a mirror's glass (see the head doc) — o.alpha (default 0.9; a dry, cracked mirror 0.7) · o.sheen false = no sheen
function mirrorDraw(g, view, it, paint, o){ o = o || {}; const m = it && it.mirror; if(!m || !m.see || it.cond === 'ruined') return false; const z = view.zoom, N = 32, pts = [];
  for(let i = 0; i < N; i++){ const a = i / N * TAU, u = Math.cos(a) * m.w / 2, w = Math.sin(a) * m.h / 2, q = view.toScreen(m.x + m.ax[0] * u, m.y + m.ax[1] * u, m.z + w / 16); pts.push([q.x, q.y]); }
  const c = view.toScreen(m.x, m.y, m.z), bot = view.toScreen(m.x, m.y, m.z - m.h / 32), top = view.toScreen(m.x, m.y, m.z + m.h / 32), dry = it.cond === 'dry';
  g.save(); g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.clip();
  if(paint){ g.save(); g.globalAlpha *= o.alpha != null ? o.alpha : dry ? 0.7 : 0.9; paint(g, {x: bot.x, y: bot.y, cx: c.x, cy: c.y, h: bot.y - top.y, dir: m.dir, zoom: z}); g.restore(); }
  if(o.sheen !== false){ const L = top.y, H = bot.y - top.y, x0 = c.x - H * 0.4, gr = g.createLinearGradient(x0, L, x0 + H * 0.5, L + H); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.32)');
    gr.addColorStop(0.55, 'rgba(255,255,255,0.08)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(c.x - H, L, H * 2, H); }
  if(dry){ g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 0.9 * z; const s = H => [[0.3, -0.42], [0.05, -0.1], [0.22, 0.08], [-0.05, 0.4]].map(([a, b]) => [c.x + a * (bot.y - top.y) * 0.5 * -m.dir, c.y + b * (bot.y - top.y)]);
    const P2 = s(); g.beginPath(); P2.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.moveTo(P2[1][0], P2[1][1]); g.lineTo(P2[1][0] - 0.22 * (bot.y - top.y) * -m.dir, P2[1][1] + 0.06 * (bot.y - top.y)); g.stroke(); }
  g.restore(); return true; }
function gates(x, mv){ return itemsOf(x).filter(it => gateOf(it) && (!mv || gateOf(it) === mv)); }
// ✨ the 5-beat touch moment (FX Bible law: ready → anticipation → contact pop → follow-through → settle; one contact, calm = no flash)
const TOUCH_BEATS = [0.08, 0.3, 0.4, 0.78];   // ends of ready · anticipation · contact · follow-through (settle = the rest)
const TSIL = new WeakMap();
// the prop's SOLID shape only (alpha ≥ 50 %): soft glows / smoke in the picture must not become a ghost disk in the pop (Aowu: no odd dark / grey blobs)
function silOf(c, col){ let m = TSIL.get(c); if(!m){ m = {}; TSIL.set(c, m); } if(m[col]) return m[col]; const W = mkCanvas(c.width, c.height), wg = W.getContext('2d'); wg.drawImage(c, 0, 0);
  try { const d = wg.getImageData(0, 0, W.width, W.height), a = d.data; for(let i = 3; i < a.length; i += 4) a[i] = a[i] >= 128 ? 255 : 0; wg.putImageData(d, 0, 0); } catch(e){}
  wg.globalCompositeOperation = 'source-in'; wg.fillStyle = col; wg.fillRect(0, 0, W.width, W.height); m[col] = W; return W; }
function picCanvas(it, st, z, s){ const def = DEFS[it.prop]; return canvasOf(def, {v: it.v, turn: it.turn, look: it.look, cond: it.cond, pal: it.pal, state: st, text: it.text, k: z, s}); }
function touchFx(g, view, it, p, o){ o = o || {}; if(!it || p < 0 || p >= 1) return false; const def = DEFS[it.prop], T = it.touchFx || {}; if(!def) return false; const el = elOf(o.el || T.el) || 'light', E = ELEMENTS[el];
  const z = view.zoom, s = view.dpr || 1, calm = !!o.calm, [b1, b2, b3, b4] = TOUCH_BEATS, q = view.toScreen(it.x, it.y, it.z || 0), gp = view.toScreen(it.x + it.w / 2, it.y + it.d / 2, it.z || 0);
  const now = picCanvas(it, it.state, z, s), G = now._g, x0 = q.x - G.ax * z, y0 = q.y - G.ay * z, w = now.width / s, h = now.height / s, top = y0 + (G.ay - def.h) * z, cy = (top + gp.y) / 2;
  const fa = def.touchAt || [it.w / 2, it.d / 2, def.h * 0.78], fg0 = view.toScreen(it.x + fa[0], it.y + fa[1], it.z || 0), fx = {x: fg0.x, y: fg0.y - fa[2] * z}, R2 = D.rnd(11 + (it.x * 31 + it.y * 17 | 0)), drawAt = (cv, sc, sy, a) => { g.save(); g.globalAlpha = a; g.translate(gp.x, gp.y); g.scale(sc, sy); g.translate(-gp.x, -gp.y); g.drawImage(cv, x0, y0, w, h); g.restore(); };
  g.save();
  // ① ready + ② anticipation: the OLD look (still shown by Props.tick) darkens a little — the light draws IN before it bursts OUT — and motes of the element gather in
  if(p < b2 && T.from != null && T.from !== it.state){ const old = picCanvas(it, T.from, z, s), a2 = p < b1 ? 0 : (p - b1) / (b2 - b1);
    if(a2 > 0) drawAt(silOf(old, '#1E2238'), 1, 1, 0.26 * Math.sin(a2 * Math.PI / 2)); }
  if(p < b2){ const a = Math.min(1, p / b2), n = 9; for(let i = 0; i < n; i++){ const ang = i / n * TAU + R2() * 0.6, rr = (1 - a) * (34 + R2() * 18) * z + 3 * z, mx = fx.x + Math.cos(ang) * rr, my = fx.y + Math.sin(ang) * rr * 0.62;
      g.globalAlpha = (0.35 + 0.65 * a) * (1 - a * 0.4); g.fillStyle = i % 2 ? E.hi : E.col; g.beginPath(); g.arc(mx, my, (1.2 + a * 1.1) * z, 0, TAU); g.fill(); } g.globalAlpha = 1; }
  // ③ contact: ONE white pop of the NEW look + an element ring on the ground (no flash when calm)
  if(p >= b2 && p < b4){ const c = (p - b2) / (b4 - b2), pop = p < b3 ? (p - b2) / (b3 - b2) : 1 - (p - b3) / (b4 - b3);
    if(!calm) drawAt(silOf(now, '#FFFFFF'), 1 + 0.12 * Math.sin(Math.min(1, c * 1.6) * Math.PI), 1 + 0.12 * Math.sin(Math.min(1, c * 1.6) * Math.PI), 0.85 * Math.max(0, pop));
    drawAt(silOf(now, E.col), 1, 1, 0.22 * Math.max(0, pop));
    const rr = (10 + 52 * c) * z; g.globalAlpha = Math.max(0, 1 - c); g.strokeStyle = E.col; g.lineWidth = (3.5 - 2 * c) * z; g.beginPath(); g.ellipse(gp.x, gp.y, rr, rr / 2, 0, 0, TAU); g.stroke();
    g.strokeStyle = E.hi; g.lineWidth = 1.4 * z; g.beginPath(); g.ellipse(gp.x, gp.y, rr * 0.72, rr * 0.36, 0, 0, TAU); g.stroke(); g.globalAlpha = 1; }
  // ④ follow-through: element bits fly out and fall (each element its own bit) · ⑤ settle: a soft glow fades
  if(p >= b3){ const f = (p - b3) / (1 - b3), n = 12; for(let i = 0; i < n; i++){ const ang = R2() * TAU, sp = (20 + R2() * 34) * z, bx = gp.x + Math.cos(ang) * sp * f * 1.2, by = cy + Math.sin(ang) * sp * f * 0.7 - (el === 'fire' || el === 'light' || el === 'wind' ? 24 : -8) * z * f * f, sz = (2.6 + R2() * 2.2) * z * (1 - f * 0.6);
      g.globalAlpha = Math.max(0, 1 - f * f); g.fillStyle = i % 3 ? E.col : E.hi; g.beginPath();
      if(el === 'water' || el === 'ice'){ g.ellipse(bx, by, sz * 0.6, sz, 0, 0, TAU); } else if(el === 'nature'){ g.ellipse(bx, by, sz, sz * 0.45, ang + f * 3, 0, TAU); } else if(el === 'earth'){ g.rect(bx - sz * 0.6, by - sz * 0.6, sz * 1.2, sz * 1.2); }
      else if(el === 'zap' || el === 'light'){ D.star(g, bx, by, sz * 1.2, sz * 0.4, 4, f * 2); } else if(el === 'shadow'){ D.star(g, bx, by, sz, sz * 0.4, 4, 0); } else { g.arc(bx, by, sz * 0.8, 0, TAU); }
      g.fill(); }
    g.globalAlpha = Math.max(0, 0.5 * (1 - f)); D.glow(g, gp.x, cy, (26 + 20 * f) * z, E.col, 0.5); g.globalAlpha = 1;
    // 💨 def.touchPuff[newState] = 'smoke' (a lamp put out) · 'sparkle' (something switched on) — the prop's own little after-moment
    const puff = def.touchPuff && def.touchPuff[it.state]; if(puff === 'smoke'){ for(let i = 0; i < 3; i++){ const u = Math.max(0, f - i * 0.12); if(!u) continue; g.globalAlpha = Math.max(0, 0.6 * (1 - u)); g.fillStyle = '#D8DCE4';
        g.beginPath(); g.arc(gp.x + Math.sin(u * 5 + i) * 4 * z, top + 4 * z - u * 26 * z, (3 + u * 6) * z, 0, TAU); g.fill(); } g.globalAlpha = 1; }
    else if(puff === 'sparkle'){ for(let i = 0; i < 5; i++){ const ang = i / 5 * TAU + f * 2, rr = (8 + 18 * f) * z; g.globalAlpha = Math.max(0, 1 - f); g.fillStyle = '#FFFFFF'; g.beginPath(); D.star(g, gp.x + Math.cos(ang) * rr, top + Math.sin(ang) * rr * 0.5, 3 * z, 1 * z, 4, 0); g.fill(); } g.globalAlpha = 1; } }
  g.restore(); return true; }
// the "this reacts" hint, drawn in groundFx while the player holds that element (a soft pulsing ring + a bobbing badge over the prop's aim)
function touchHint(g, view, it, el, t, o){ o = o || {}; el = elOf(el); if(canTouch(it, el) == null) return false; const E = ELEMENTS[el], def = DEFS[it.prop], z = view.zoom, gp = view.toScreen(it.x + it.w / 2, it.y + it.d / 2, it.z || 0);
  const pu = 0.5 + 0.5 * Math.sin((t || 0) * 4), rx = (Math.max(it.w, it.d) * 0.5 + 0.28 + 0.1 * pu) * HTW * Math.SQRT2 * z, ry = rx / 2;
  g.save(); g.beginPath(); g.ellipse(gp.x, gp.y, rx, ry, 0, 0, TAU); g.fillStyle = D.rgba(E.col, 0.18 + 0.12 * pu); g.fill(); g.setLineDash([7 * z, 5 * z]); g.lineDashOffset = -(t || 0) * 18 * z; g.lineWidth = 2.6 * z; g.strokeStyle = D.rgba(E.col, 0.85); g.stroke(); g.setLineDash([]);
  if(o.badge !== false){ const by = gp.y - (def.h + 16 + 3 * Math.sin((t || 0) * 3)) * z; elementIcon(g, gp.x, by, 8 * z, el, {alpha: 0.85 + 0.15 * pu}); }
  g.restore(); return true; }
/* ---------- 🧱 ip-6 LOOSE items on the ground (🧳 Avateer drops: wr_<slot>_<piece> · aw_<type>_lying) ----------
   Props.addLoose(key, {name, h ≤ 24, variants, paint(g, P, k, t, {v, look, cond, pal})})  → a kind 'loose' prop: 1 × 1, walk-on, never blocks, lies ALONG the grid (P = model → screen,
     so turn 0–3 turns it like a log, rule 5), the kit's one rim + ground shadow at bake. Owner chat paints it; the tier light pillar + the 🧲 hop stay on the game side (Motion.fx).
   Props.drop(map, key, i, j, {turn, v, pal}) → the item (it.loose = true, it.dropT) on a free walk-on cell, or null · Props.pickUp(it, map) → takes it off the map (it.loose = false) */
KINDS.loose = [0, 24];
function addLoose(key, o){ o = o || {}; const def = add(o.set || 'loose', key, {name: o.name || key, foot: [1, 1], h: Math.min(24, o.h || 12), kind: 'loose', block: false, variants: o.variants || 1, tags: ['loose'].concat(o.tags || []), shadowA: o.shadowA});
  def.build = (B, v, L) => { B.custom(0.5, 0.5, (g, P, k, t) => o.paint(g, P, k, t, {v, look: L, cond: L.cond, pal: L}), {layer: 1}); }; return def; }
function drop(M, key, i, j, o){ o = o || {}; const def = DEFS[key]; if(!def || def.kind !== 'loose') return null; const it = place(M, key, i, j, o); if(!it) return null; it.loose = true; it.dropT = nowS(); return it; }
function pickUp(it, M){ if(!it) return it; remove(M || it.map, it); it.loose = false; return it; }
/* ---------- 🌌 ip-7a WONDERS — the wonder contract (🌳 IsoProps chat, Aowu 2026-11-20 18:15 + 23:03 + 23:11 "ok P3 let the AvataRealm decide") ----------
   A wonder = a very tall / logic-defying prop, kind 'wonder' (rule 6: ≤ 420 px at zoom 1). The props live in IsoLook_wonder (await Props.need(['wonder'])).
   IsoProps gives the PIECES; each game makes its own RULES (🏰⚔️ AvataRealm: occupy time · collapse · rebirth · how many per map — its call, plan §41b).
   def.wonder = {power, family, kind: 'once' | 'timed' | 'aura', occupy: s, secs: s, saga, lean: [look …]}   data only, never acted on by the kit
   Props.POWERS   the 13 powers of the pool (key → {name, family, kind, occupy, secs, prop, lean, saga, sum}) — `prop` = the wonder that carries it (11 are pictures still to come, IP-7b)
   Props.FAMILIES the 7 power families {see, life, boost, guard, move, strike, ally} → {name, col, hi, deep, needsFog} (see = 👁️ fog powers: 🌱 Basic has no fog)
   Props.powerIcon(g, x, y, r, familyOrPower, {dim, alpha})   a drawn hexagon badge per family (rule 7: no emoji) — r = radius in CSS px
   Props.wonderOf(itOrKey)  → {key, name, power, powerName, family, kind, occupy, secs, looks, saga, sum} or null
   Props.wonders(look?, {all, basic, noFog})  → the pool that is LOADED (the map look's lean first, then the 🎵 saga ones, then the rest) · all: + the planned ones (key null, planned: true) ·
                                         basic: no 👁️ see family · noFog: no power that only lifts fog (fog: true = Full Map Reveal + Fog Lifter)
   Props.setCond(it, cond, map)  → flips a placed (or plain) item to another 🍂 condition in place (new picture, same cells) — e.g. 'ruined' = a collapsed wonder, null = fresh again
   Props.wonderAct(it, moment, map, {from, team})  → starts a moment that CHANGES the item: 'collapse' (→ cond ruined) · 'reborn' (→ fresh, from = {x, y} where the motes start) ·
                                         'burst' / 'claim' change nothing. Sets it.wonderFx = {moment, t0, ms, …}; returns the length in ms.
   Props.wonderFx(g, view, it, p, moment?, {team, contest, t, from, calm})  → draw in airFx after the items; false when done (p ≥ 1). moment defaults to it.wonderFx.moment.
       'claim'    p = the capture FILL 0…1 (not time): a ring 2 tiles round the footprint, the filled arc in the team colour, the power badge at its front; contest = ⚔️ crossed sparks, the arc stops
       'burst'    p over WONDER_MS.burst (1.2 s), 5 beats: ready · anticipation (family motes gather, the wonder takes the family colour) · CONTACT (white pop + ground ring + the power badge
                  pops out) · follow-through (the badge rises, rays + motes fly out) · settle
       'collapse' p over WONDER_MS.collapse (1.4 s): the old picture shakes while the magic escapes upward → CONTACT at 42 %: it slumps into the ground, a dust ring + stones → the 🏚️ ruined
                  picture is the item from contact on (the fx hides the item until then: it.hidden)
       'reborn'   p over WONDER_MS.reborn (1.6 s): motes fly from o.from (or fall from the sky) to the spot → CONTACT at 45 %: a light column → the wonder rises out of the ground (clipped from the
                  base up) → settle; the item is hidden until the rise is done
   Every glow is painted live here (never baked → no dark rim ring, ip-6a rule). Moments are FX Bible beats (F-laws: anticipation → contact → follow-through → settle, events on contact). */
const WONDER_MS = {burst: 1200, collapse: 1400, reborn: 1600};
const WONDER_BEATS = {burst: [0.08, 0.3, 0.4, 0.78], collapse: [0.06, 0.42, 0.5, 0.85], reborn: [0.06, 0.45, 0.55, 0.86]};   // ends of ready · anticipation · contact · follow-through
const FAMILIES = {see: {name: 'See', col: '#36B8F0', hi: '#C8F1FF', deep: '#16608E', needsFog: true}, life: {name: 'Life', col: '#FF5A7A', hi: '#FFD3DC', deep: '#A8203C'},
  boost: {name: 'Boost', col: '#FFAE1F', hi: '#FFEAA8', deep: '#B0640A'}, guard: {name: 'Guard', col: '#6F86FF', hi: '#D8DEFF', deep: '#3442A8'},
  move: {name: 'Move', col: '#B07CFF', hi: '#E8DAFF', deep: '#6436B0'}, strike: {name: 'Strike', col: '#FF6A3D', hi: '#FFD4BE', deep: '#A8341A'},
  ally: {name: 'Ally', col: '#3FC16A', hi: '#CBF2D6', deep: '#1E7A3E'}};
// the 13 powers (plan §41b table, Aowu 23:11 P2 ⭐) — occupy / secs are only the starting idea; the game decides (P3 → 🏰⚔️ chat)
const POWERS = {
  rally: {name: 'Rally Song', family: 'boost', kind: 'timed', occupy: 25, secs: 45, prop: 'wonder_spire', saga: true, lean: [], sum: 'all your units +25 % speed + hit'},
  reveal: {name: 'Full Map Reveal', family: 'see', kind: 'timed', occupy: 30, secs: 20, prop: 'wonder_engine', saga: true, fog: true, lean: ['moon'], sum: 'the whole map lit, no fog'},
  ping: {name: 'Echo Ping', family: 'see', kind: 'timed', occupy: 20, secs: 45, prop: 'wonder_echo', saga: true, lean: [], sum: 'every enemy hero shows as a ping every 5 s'},
  feather: {name: 'Phoenix Feather', family: 'life', kind: 'once', occupy: 30, secs: 180, prop: 'wonder_phoenix', lean: ['lava'], sum: 'your hero comes back once at full health'},
  foglift: {name: 'Fog Lifter', family: 'see', kind: 'aura', occupy: 15, secs: 90, prop: 'wonder_lighthouse', fog: true, lean: ['coral'], sum: 'no fog in a big circle round it'},
  frost: {name: 'Frost Hymn', family: 'guard', kind: 'timed', occupy: 25, secs: 30, prop: 'wonder_organ', lean: ['snow'], sum: 'every enemy unit 30 % slower'},
  sandclock: {name: 'Sand Clock', family: 'boost', kind: 'timed', occupy: 20, secs: 45, prop: 'wonder_hourglass', lean: ['desert'], sum: 'your build + train timers twice as fast'},
  gatelink: {name: 'Gate Link', family: 'move', kind: 'timed', occupy: 20, secs: 60, prop: 'wonder_moongates', lean: ['cherry'], sum: 'your units step between this gate and your house'},
  grove: {name: 'Grove Heal', family: 'life', kind: 'timed', occupy: 20, secs: 20, prop: 'wonder_belltree', lean: ['jungle'], sum: 'heals your units + buildings 40 %'},
  plenty: {name: 'Rain of Plenty', family: 'boost', kind: 'timed', occupy: 20, secs: 40, prop: 'wonder_falls', lean: ['coral', 'farm'], sum: 'your gatherers bring double'},
  meteor: {name: 'Meteor Call', family: 'strike', kind: 'once', occupy: 30, secs: 0, prop: 'wonder_orrery', lean: ['moon'], sum: '3 cartoon meteors on a spot you pick'},
  prism: {name: 'Prism Shield', family: 'guard', kind: 'timed', occupy: 25, secs: 30, prop: 'wonder_prism', lean: ['castle', 'snow'], sum: 'a rainbow dome on your house + buildings near it'},
  wild: {name: 'Wild Call', family: 'ally', kind: 'timed', occupy: 25, secs: 60, prop: 'wonder_hatch', lean: ['farm', 'jungle'], sum: 'a friendly map creature joins your side'}};
const POWER_ORDER = Object.keys(POWERS);
function famOf(x){ if(FAMILIES[x]) return x; if(POWERS[x]) return POWERS[x].family; return 'boost'; }
// the 7 family badges — a HEXAGON plate (elements = round, moves = rounded square, powers = hexagon: three kinds you can tell apart at a glance)
function powerIcon(g, x, y, r, f, o){ o = o || {}; f = famOf(f); const F = FAMILIES[f], dim = !!o.dim, c = dim ? '#9AA0AC' : F.col, hi = dim ? '#E4E6EC' : F.hi, dp = dim ? '#6E7480' : F.deep, s = r / 10;
  const hex = rr => { g.beginPath(); for(let i = 0; i < 6; i++){ const a = -Math.PI / 2 + i * TAU / 6; i ? g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : g.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); };
  g.save(); g.translate(x, y); g.globalAlpha *= o.alpha == null ? 1 : o.alpha; g.lineJoin = 'round';
  g.fillStyle = RIM; hex(r + 1.8); g.fill();
  const gr = g.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r * 1.05); gr.addColorStop(0, hi); gr.addColorStop(0.55, c); gr.addColorStop(1, dp); g.fillStyle = gr; hex(r); g.fill();
  g.fillStyle = '#FFFFFF'; g.strokeStyle = '#FFFFFF'; g.lineCap = 'round'; g.lineWidth = 1.8 * s; g.beginPath();
  if(f === 'see'){ g.moveTo(-6.4 * s, 0); g.quadraticCurveTo(0, -6.6 * s, 6.4 * s, 0); g.quadraticCurveTo(0, 6.6 * s, -6.4 * s, 0); g.fill();
    g.fillStyle = dim ? '#8A909C' : F.deep; g.beginPath(); g.arc(0, 0, 2.9 * s, 0, TAU); g.fill(); g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(-1 * s, -1 * s, 1 * s, 0, TAU); g.fill(); }
  else if(f === 'life'){ g.moveTo(0, 6 * s); g.bezierCurveTo(-7.6 * s, 0.6 * s, -5 * s, -6.6 * s, 0, -2.6 * s); g.bezierCurveTo(5 * s, -6.6 * s, 7.6 * s, 0.6 * s, 0, 6 * s); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.0)'; }
  else if(f === 'boost'){ g.lineWidth = 2.3 * s; [[-1.2, 4.6], [3.6, 9.4]].forEach(([a, b]) => { g.moveTo(-5 * s, b * s - 4.4 * s); g.lineTo(0, a * s - 4.4 * s); g.lineTo(5 * s, b * s - 4.4 * s); }); g.stroke(); }
  else if(f === 'guard'){ g.moveTo(0, -6.4 * s); g.lineTo(5.6 * s, -4.2 * s); g.quadraticCurveTo(5.6 * s, 3.6 * s, 0, 6.6 * s); g.quadraticCurveTo(-5.6 * s, 3.6 * s, -5.6 * s, -4.2 * s); g.closePath(); g.fill();
    g.strokeStyle = dim ? '#8A909C' : F.deep; g.lineWidth = 1.3 * s; g.beginPath(); g.moveTo(0, -4.4 * s); g.lineTo(0, 4.4 * s); g.moveTo(-3.6 * s, -1.2 * s); g.lineTo(3.6 * s, -1.2 * s); g.stroke(); }
  else if(f === 'move'){ g.lineWidth = 1.9 * s; for(let i = 0; i <= 40; i++){ const a = i / 40 * Math.PI * 3.4, rr = 0.6 * s + i / 40 * 5.8 * s; i ? g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : g.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.stroke(); }
  else if(f === 'strike'){ g.arc(2 * s, 2 * s, 3.4 * s, 0, TAU); g.fill(); g.lineWidth = 1.6 * s; g.beginPath(); [[-1.4, 0.4, -6.4, -4.6], [0.8, -1.6, -3.6, -6.4], [-2.2, 3, -6.4, 0.4]].forEach(([a, b, c2, d]) => { g.moveTo(a * s, b * s); g.lineTo(c2 * s, d * s); }); g.stroke(); }
  else if(f === 'ally'){ g.ellipse(0, 2.6 * s, 3.6 * s, 3 * s, 0, 0, TAU); g.fill(); [[-4.6, -1.6], [-1.7, -4.6], [1.7, -4.6], [4.6, -1.6]].forEach(([a, b]) => { g.beginPath(); g.ellipse(a * s, b * s, 1.5 * s, 1.9 * s, a * 0.08, 0, TAU); g.fill(); }); }
  g.fillStyle = 'rgba(255,255,255,0.36)'; g.beginPath(); g.ellipse(-r * 0.3, -r * 0.5, r * 0.36, r * 0.16, -0.5, 0, TAU); g.fill();
  g.restore(); }
function wonderOf(x){ const key = typeof x === 'string' ? x : x && x.prop, def = DEFS[key]; if(!def || !def.wonder) return null; const W = def.wonder, P = POWERS[W.power] || {};
  return {key, name: def.name, power: W.power, powerName: P.name || W.power, family: famOf(W.family || P.family), kind: W.kind || P.kind || 'timed', occupy: W.occupy != null ? W.occupy : P.occupy,
    secs: W.secs != null ? W.secs : P.secs, looks: (W.lean || P.lean || []).slice(), saga: !!(W.saga != null ? W.saga : P.saga), fog: !!(W.fog != null ? W.fog : P.fog), sum: P.sum || ''}; }
function wonders(look, o){ if(look && typeof look === 'object'){ o = look; look = o.look; } o = o || {};
  const have = Object.keys(DEFS).filter(k => DEFS[k].wonder && DEFS[k].kind === 'wonder').map(wonderOf), seen = {}; have.forEach(w => { seen[w.power] = 1; });
  let out = have.slice(); if(o.all) POWER_ORDER.forEach(p => { if(seen[p]) return; const P = POWERS[p];
    out.push({key: null, planned: true, prop: P.prop, name: P.name, power: p, powerName: P.name, family: P.family, kind: P.kind, occupy: P.occupy, secs: P.secs, looks: P.lean.slice(), saga: !!P.saga, fog: !!P.fog, sum: P.sum}); });
  if(o.basic) out = out.filter(w => !FAMILIES[w.family].needsFog);
  if(o.noFog) out = out.filter(w => !w.fog);   // 🏰⚔️ ar-wonders-p2 ask: a map with no fog leaves 👁️ Fog Lifter + ☀️ Full Map Reveal out (Echo Ping stays)
  out.forEach(w => { w.lean = !!look && w.looks.indexOf(look) >= 0; });
  const rank = w => (w.lean ? 0 : w.saga ? 1 : 2) * 100 + POWER_ORDER.indexOf(w.power);
  return out.sort((a, b) => rank(a) - rank(b)); }
// 🍂 flip a placed (or plain) item to another condition in place (rule 14) — same footprint, new picture(s); live frames stop when the condition is still
function setCond(it, cond, M){ const def = DEFS[it.prop]; if(!def) return it; const c = condOf(cond), key = c ? c.key : null; if(key === (it.cond || null)) return it; M = M || it.map;
  const o = {v: it.v, turn: it.turn, look: lookKeep(it), z: it.z, cond: key, pal: it.pal, state: it.state, text: it.text};
  if(M && it.cells){ remove(M, it); const n = place(M, it.prop, it.x, it.y, o); if(n){ const keep = {alpha: it.alpha, role: it.role, popT: it.popT, morph: it.morph, wonderFx: it.wonderFx, hidden: it.hidden};
      if(!('frames' in n)) delete it.frames; Object.assign(it, n, keep); it.cells.forEach(([a, b]) => { M._props[b * M.w + a] = it; }); return it; } }
  const n = item(it.prop, it.x, it.y, o); if(!('frames' in n)) delete it.frames; ['cond', 'pic', 'frames'].forEach(f => { if(f in n) it[f] = n[f]; }); return it; }
function wonderAct(it, moment, M, o){ o = o || {}; if(!it || !DEFS[it.prop]) return 0; const ms = WONDER_MS[moment] || 0, W = {moment, t0: nowS(), ms, team: o.team, from: o.from || null, oldCond: it.cond || null};
  if(moment === 'collapse'){ setCond(it, 'ruined', M); it.hidden = true; }
  else if(moment === 'reborn'){ setCond(it, o.cond || null, M); it.hidden = true; }
  it.wonderFx = W; return ms; }
function wonderEnd(it){ if(!it) return it; it.hidden = false; it.wonderFx = null; return it; }
function teamCol(t){ if(!t) return '#FFD23F'; if(/^#/.test(t)) return t; const T = window.Props && Props.AR && Props.AR.TEAMS; return T && T[t] || {blue: '#2A6BFF', red: '#E3283A', gold: '#FFC81A', green: '#17A653', purple: '#A43BEA', orange: '#FF7A12'}[t] || '#FFD23F'; }
// the item's picture (any condition / state) at this zoom, its screen box, and handy points
function wPic(view, it, cond, t){ const def = DEFS[it.prop], z = view.zoom, s = view.dpr || 1, c = canvasOf(def, {v: it.v, turn: it.turn, look: it.look, cond, pal: it.pal, state: it.state, text: it.text, k: z, s, t: t || 0}),
    G = c._g, q = view.toScreen(it.x, it.y, it.z || 0), gp = view.toScreen(it.x + it.w / 2, it.y + it.d / 2, it.z || 0), x0 = q.x - G.ax * z, y0 = q.y - G.ay * z, w = c.width / s, h = c.height / s;
  const aimZ = def.aim ? def.aim[2] : def.h * 0.8;
  return {c, x0, y0, w, h, gp, z, top: y0 + (G.ay - def.h) * z, aim: {x: gp.x, y: gp.y - aimZ * z}, rx: (Math.max(it.w, it.d) * 0.5 + 0.3) * HTW * Math.SQRT2 * z}; }
function wonderFx(g, view, it, p, moment, o){ if(moment && typeof moment === 'object'){ o = moment; moment = null; } o = o || {}; const W = it && it.wonderFx || {}; moment = moment || W.moment;
  if(!it || !DEFS[it.prop] || !moment) return false; const def = DEFS[it.prop], info = wonderOf(it) || {family: 'boost'}, F = FAMILIES[info.family], z = view.zoom, t = o.t != null ? o.t : nowS(), calm = !!o.calm;
  if(moment === 'claim') return claimFx(g, view, it, p, info, F, o, t);
  if(p < 0) return true;
  if(p >= 1){ if(moment === 'collapse' || moment === 'reborn') it.hidden = false; return false; }
  const [b1, b2, b3, b4] = WONDER_BEATS[moment], R2 = D.rnd(7 + (it.x * 37 + it.y * 11 | 0)), ease = u => 1 - Math.pow(1 - Math.max(0, Math.min(1, u)), 3);
  g.save();
  if(moment === 'burst'){ const P = wPic(view, it, it.cond, 0), ax = P.aim.x, ay = P.aim.y, drawAt = (cv, sc, a) => { g.save(); g.globalAlpha = a; g.translate(P.gp.x, P.gp.y); g.scale(sc, sc); g.translate(-P.gp.x, -P.gp.y); g.drawImage(cv, P.x0, P.y0, P.w, P.h); g.restore(); };
    if(p < b2){ const a = Math.max(0, (p - b1) / (b2 - b1)); if(a > 0) drawAt(silOf(P.c, F.col), 1, 0.32 * Math.sin(a * Math.PI / 2));
      for(let i = 0; i < 12; i++){ const ang = i / 12 * TAU + R2() * 0.5 + p * 3, rr = (1 - a) * (60 + R2() * 30) * z + 4 * z; g.globalAlpha = 0.3 + 0.7 * a; g.fillStyle = i % 2 ? F.hi : F.col;
        g.beginPath(); g.arc(ax + Math.cos(ang) * rr, ay + Math.sin(ang) * rr * 0.7, (1.4 + a * 1.4) * z, 0, TAU); g.fill(); } g.globalAlpha = 1; }
    if(p >= b2 && p < b4){ const c = (p - b2) / (b4 - b2), pop = p < b3 ? (p - b2) / (b3 - b2) : 1 - (p - b3) / (b4 - b3);
      if(!calm) drawAt(silOf(P.c, '#FFFFFF'), 1 + 0.05 * Math.sin(Math.min(1, c * 1.6) * Math.PI), 0.8 * Math.max(0, pop)); drawAt(silOf(P.c, F.col), 1, 0.3 * Math.max(0, pop));
      const rr = P.rx * (0.6 + 1.2 * c); g.globalAlpha = Math.max(0, 1 - c); g.strokeStyle = F.col; g.lineWidth = (4 - 2.4 * c) * z; g.beginPath(); g.ellipse(P.gp.x, P.gp.y, rr, rr / 2, 0, 0, TAU); g.stroke();
      g.strokeStyle = F.hi; g.lineWidth = 1.5 * z; g.beginPath(); g.ellipse(P.gp.x, P.gp.y, rr * 0.74, rr * 0.37, 0, 0, TAU); g.stroke(); g.globalAlpha = 1;
      if(o.team){ g.globalAlpha = Math.max(0, 0.8 - c); g.strokeStyle = teamCol(o.team); g.lineWidth = 3 * z; g.beginPath(); g.ellipse(P.gp.x, P.gp.y, rr * 1.15, rr * 0.575, 0, 0, TAU); g.stroke(); g.globalAlpha = 1; } }
    if(p >= b2){ const f = (p - b2) / (1 - b2), rise = ease(f) * 54 * z, sc = p < b3 ? 0.4 + 0.9 * (p - b2) / (b3 - b2) : 1.3 - 0.3 * Math.min(1, (p - b3) / (b4 - b3)), fade = p < b4 ? 1 : 1 - (p - b4) / (1 - b4), iy = ay - rise;
      g.save(); g.globalCompositeOperation = 'lighter'; for(let r = 0; r < 10; r++){ const an = r / 10 * TAU + f * 1.4, r0 = 14 * z * sc, r1 = (24 + 30 * f) * z; g.strokeStyle = D.rgba(F.hi, 0.55 * fade); g.lineWidth = 2.2 * z;
        g.beginPath(); g.moveTo(ax + Math.cos(an) * r0, iy + Math.sin(an) * r0); g.lineTo(ax + Math.cos(an) * r1, iy + Math.sin(an) * r1); g.stroke(); } g.restore();
      D.glow(g, ax, iy, 30 * z * sc, F.col, 0.55 * fade);
      if(p >= b3) for(let i = 0; i < 14; i++){ const ang = R2() * TAU, sp = (30 + R2() * 46) * z, u = (p - b3) / (1 - b3); g.globalAlpha = Math.max(0, 1 - u * u); g.fillStyle = i % 3 ? F.col : F.hi;
        g.beginPath(); D.star(g, ax + Math.cos(ang) * sp * u, ay + Math.sin(ang) * sp * u * 0.7 - 18 * z * u, (2.4 + R2() * 2) * z * (1 - u * 0.5), 0.9 * z, 4, u * 2); g.fill(); }
      g.globalAlpha = 1; powerIcon(g, ax, iy, 11 * z * sc, info.family, {alpha: fade}); } }
  else if(moment === 'collapse'){ const old = wPic(view, it, W.oldCond != null ? W.oldCond : null, 0), gx = old.gp.x, gy = old.gp.y;
    it.hidden = p < b2;
    if(p < b2){ const a = Math.max(0, (p - b1) / (b2 - b1)), amp = a * a * 2.6 * z, dx = Math.sin(t * 61) * amp, dy = Math.cos(t * 47) * amp * 0.5;
      g.drawImage(old.c, old.x0 + dx, old.y0 + dy, old.w, old.h); g.globalAlpha = 0.34 * a; g.drawImage(silOf(old.c, '#1E2238'), old.x0 + dx, old.y0 + dy, old.w, old.h); g.globalAlpha = 1;
      for(let i = 0; i < 10; i++){ const f = (a * 1.6 + i / 10) % 1, mx = gx + (R2() - 0.5) * old.rx * 1.4, my = old.top + (old.gp.y - old.top) * (0.25 + 0.6 * R2()) - f * 50 * z;   // the magic escapes UP
        g.globalAlpha = Math.sin(f * Math.PI) * a; g.fillStyle = i % 2 ? '#FFF4C8' : F.hi; g.beginPath(); D.star(g, mx, my, 2.6 * z, 0.9 * z, 4, f * 3); g.fill(); } g.globalAlpha = 1; }
    if(p >= b2 && p < b3){ const u = (p - b2) / (b3 - b2), sy = 1 - 0.45 * ease(u); g.save(); g.globalAlpha = 1 - u; g.translate(gx, gy); g.scale(1 + 0.08 * u, sy); g.translate(-gx, -gy); g.drawImage(old.c, old.x0, old.y0, old.w, old.h); g.restore(); }
    if(p >= b2){ const f = (p - b2) / (1 - b2), rr = old.rx * (0.7 + 1.1 * ease(f));
      g.globalAlpha = Math.max(0, 0.8 - f); g.strokeStyle = '#D8CDB8'; g.lineWidth = (5 - 3 * f) * z; g.beginPath(); g.ellipse(gx, gy, rr, rr / 2, 0, 0, TAU); g.stroke();
      for(let i = 0; i < 9; i++){ const ang = i / 9 * TAU + R2() * 0.4, d0 = old.rx * (0.55 + 0.75 * ease(f)), px = gx + Math.cos(ang) * d0, py = gy + Math.sin(ang) * d0 * 0.5 - f * 16 * z;
        g.globalAlpha = Math.max(0, 0.7 * (1 - f)); g.fillStyle = i % 2 ? '#E4DACA' : '#C8BCA6'; g.beginPath(); g.arc(px, py, (5 + 9 * f) * z, 0, TAU); g.fill(); }
      for(let i = 0; i < 6; i++){ const ang = R2() * TAU, sp = (20 + R2() * 30) * z, u = Math.min(1, f * 1.4), bx = gx + Math.cos(ang) * sp * u, by = gy - 30 * z * Math.sin(u * Math.PI) + Math.sin(ang) * sp * u * 0.4;
        g.globalAlpha = Math.max(0, 1 - f); g.fillStyle = sh('#9A8E7C', -0.06 * i); g.beginPath(); g.rect(bx - 2.4 * z, by - 2.4 * z, 4.8 * z, 4.8 * z); g.fill(); } g.globalAlpha = 1; } }
  else if(moment === 'reborn'){ const P = wPic(view, it, it.cond, 0), gx = P.gp.x, gy = P.gp.y, col = '#B79CFF', hi = '#F1E8FF', fs = W.from || o.from ? view.toScreen((W.from || o.from).x, (W.from || o.from).y, 0) : null;
    it.hidden = p < b4;
    if(p < b2){ const a = Math.max(0, (p - b1) / (b2 - b1)), ea = ease(a); for(let i = 0; i < 14; i++){ const lag = i / 14 * 0.35, u = Math.max(0, Math.min(1, (a - lag) / (1 - lag))), eu = ease(u);
        let mx, my; if(fs){ const sx = fs.x + (R2() - 0.5) * 30 * z, sy0 = fs.y - 20 * z, peak = Math.min(sy0, gy) - (80 + R2() * 40) * z; mx = sx + (gx - sx) * eu; my = (1 - eu) * (1 - eu) * sy0 + 2 * (1 - eu) * eu * peak + eu * eu * (gy - 30 * z); }
        else { mx = gx + (R2() - 0.5) * 60 * z * (1 - eu); my = gy - (240 * (1 - eu) + 30) * z; }
        const ma = (p < b1 ? p / b1 : 1) * (0.55 + 0.45 * Math.sin(u * Math.PI)); g.globalAlpha = ma; D.glow(g, mx, my, 9 * z, col, 0.55); g.fillStyle = i % 2 ? hi : '#FFFFFF'; g.beginPath(); D.star(g, mx, my, (3.2 + 1.8 * Math.sin(u * Math.PI)) * z, 1.1 * z, 4, u * 4); g.fill(); }
      g.globalAlpha = 1; if(ea > 0.6){ const pr = (ea - 0.6) / 0.4; g.globalAlpha = 0.5 * pr; g.strokeStyle = col; g.lineWidth = 2 * z; g.setLineDash([5 * z, 4 * z]); g.beginPath(); g.ellipse(gx, gy, P.rx, P.rx / 2, 0, 0, TAU); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; } }
    if(p >= b2){ const f = (p - b2) / (1 - b2), up = p < b3 ? (p - b2) / (b3 - b2) : 1, fade = p < b4 ? 1 : 1 - (p - b4) / (1 - b4), colH = (DEFS[it.prop].h + 40) * z * ease(up), cw = P.rx * 0.9;
      g.save(); g.globalCompositeOperation = 'lighter'; const lg = g.createLinearGradient(0, gy, 0, gy - colH); lg.addColorStop(0, D.rgba(hi, 0.7 * fade)); lg.addColorStop(0.7, D.rgba(col, 0.35 * fade)); lg.addColorStop(1, D.rgba(col, 0));
      g.fillStyle = lg; g.beginPath(); g.ellipse(gx, gy, cw, cw / 2, 0, 0, Math.PI); g.lineTo(gx - cw * 0.7, gy - colH); g.lineTo(gx + cw * 0.7, gy - colH); g.closePath(); g.fill(); g.restore();
      const rr = P.rx * (0.8 + 0.9 * ease(Math.min(1, f * 2))); g.globalAlpha = Math.max(0, 1 - f * 1.6); g.strokeStyle = hi; g.lineWidth = 3 * z; g.beginPath(); g.ellipse(gx, gy, rr, rr / 2, 0, 0, TAU); g.stroke(); g.globalAlpha = 1;
      if(p >= b3){ const u = ease((p - b3) / (b4 - b3)), bot = P.y0 + P.h, cut = bot - (bot - P.top + 8 * z) * u - 4 * z;   // the wonder rises out of the ground, base first
        g.save(); g.beginPath(); g.rect(P.x0 - 4, cut, P.w + 8, bot - cut + 4); g.clip(); g.drawImage(P.c, P.x0, P.y0 + (1 - u) * 24 * z, P.w, P.h); g.globalAlpha = 0.7 * (1 - u); g.drawImage(silOf(P.c, '#FFFFFF'), P.x0, P.y0 + (1 - u) * 24 * z, P.w, P.h); g.restore();
        for(let i = 0; i < 8; i++){ const sx = gx + (R2() - 0.5) * P.rx * 1.6, sy0 = gy - (R2() * (DEFS[it.prop].h * u)) * z; g.globalAlpha = Math.max(0, 1 - u) * 0.9; g.fillStyle = '#FFFFFF'; g.beginPath(); D.star(g, sx, sy0, 2.4 * z, 0.8 * z, 4, u * 3); g.fill(); } g.globalAlpha = 1; }
      if(p >= b4){ const u = (p - b4) / (1 - b4); for(let i = 0; i < 6; i++){ const ang = i / 6 * TAU + u * 2, r2 = (12 + 26 * u) * z; g.globalAlpha = 1 - u; g.fillStyle = hi; g.beginPath(); D.star(g, gx + Math.cos(ang) * r2 * 2, P.top + 20 * z + Math.sin(ang) * r2, 3 * z, 1 * z, 4, 0); g.fill(); } g.globalAlpha = 1; } } }
  g.restore(); return true; }
// ⏱️ claim: the capture ring (p = how full, 0…1) — the game owns the timer; contest = enemies in the ring (paused, crossed sparks)
function claimFx(g, view, it, p, info, F, o, t){ const z = view.zoom, gp = view.toScreen(it.x + it.w / 2, it.y + it.d / 2, it.z || 0), ringT = o.ring != null ? o.ring : 2, rx = (Math.max(it.w, it.d) * 0.5 + ringT) * HTW * Math.SQRT2 * z, ry = rx / 2;
  const col = teamCol(o.team), pf = Math.max(0, Math.min(1, p || 0)), a0 = -Math.PI / 2, a1 = a0 + pf * TAU, pu = 0.5 + 0.5 * Math.sin(t * 4), full = pf >= 1;
  g.save(); g.lineCap = 'round';
  g.beginPath(); g.ellipse(gp.x, gp.y, rx, ry, 0, 0, TAU); g.fillStyle = D.rgba(col, full ? 0.16 + 0.08 * pu : 0.07); g.fill();
  g.strokeStyle = 'rgba(30,34,56,0.45)'; g.lineWidth = 7 * z; g.stroke(); g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 1.2 * z; g.setLineDash([3 * z, 9 * z]); g.stroke(); g.setLineDash([]);
  if(pf > 0){ g.beginPath(); g.ellipse(gp.x, gp.y, rx, ry, 0, a0, a1); g.strokeStyle = o.contest ? D.rgba(col, 0.55 + 0.25 * pu) : col; g.lineWidth = 5.4 * z; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 1.6 * z; g.stroke();
    const hx = gp.x + Math.cos(a1) * rx, hy = gp.y + Math.sin(a1) * ry;
    if(o.contest){ g.strokeStyle = '#FFFFFF'; g.lineWidth = 2.2 * z; const s = (5 + 2 * pu) * z; g.beginPath(); g.moveTo(hx - s, hy - s); g.lineTo(hx + s, hy + s); g.moveTo(hx + s, hy - s); g.lineTo(hx - s, hy + s); g.stroke();
      g.fillStyle = '#FF5A3D'; for(let i = 0; i < 4; i++){ const an = t * 9 + i * TAU / 4, r2 = (7 + 3 * pu) * z; g.beginPath(); D.star(g, hx + Math.cos(an) * r2, hy + Math.sin(an) * r2, 2.2 * z, 0.7 * z, 4, an); g.fill(); } }
    else if(!full) D.glow(g, hx, hy, 9 * z, col, 0.7); }
  if(full){ g.globalAlpha = 0.6 + 0.4 * pu; g.strokeStyle = '#FFFFFF'; g.lineWidth = 1.6 * z; g.beginPath(); g.ellipse(gp.x, gp.y, rx * 0.9, ry * 0.9, 0, 0, TAU); g.stroke(); g.globalAlpha = 1; }
  const bx = gp.x, by = gp.y + ry, br = 12 * z;   // the power badge at the ring's front, its own small fill ring round it
  g.beginPath(); g.arc(bx, by, br + 4 * z, 0, TAU); g.fillStyle = 'rgba(30,34,56,0.55)'; g.fill();
  if(pf > 0){ g.beginPath(); g.arc(bx, by, br + 3 * z, -Math.PI / 2, -Math.PI / 2 + pf * TAU); g.strokeStyle = col; g.lineWidth = 2.6 * z; g.stroke(); }
  powerIcon(g, bx, by, br, info.family, {dim: !full && !o.bright});
  g.restore(); return true; }
/* ---------- 🏘️ town helper (ip-2): one call lays out a whole village on an IsoKit map ----------
   T = Props.town(map, {set: 'village', size: 'hamlet' | 'village' | 'town', seed, look, roads: 'auto' | 'cross' | 'ring' | 'street',
                        area: {i, j, w, d}, avoid: [[i, j]], roles: {inn: 'myInn', …}, trees: 0–2, roadTile: 'path', plazaTile: 'stone'})
     → {items, plaza: {i, j, w, d}, roads: [[i, j]], doors: [{i, j, out, key, role}], exits: [{i, j}], spawn: {x, y}, missed: [], style, seed, count}
   Props.town.remove(map, T) → props gone, ground tiles + blocked cells back to how they were.
   🎲 roads 'auto' (Aowu 2026-11-17 "D — not all towns are perfect, mix and match"): each seed mixes the styles inside ONE town —
   a straight main road meets a bendy lane, short alleys branch off, a ring road may have a gap, houses sit a step back now and then.
   🏘️ TOWN RULES  T1 every door is reachable from the plaza · T2 doors face a road (or a short front path) · T3 one free tile between buildings ·
   T4 tall buildings at the back (top of the screen), small ones in front · T5 trees at the edges, never on a road / the plaza / a door's front ·
   T6 same seed = same town, a look only re-skins it · T7 hamlet ≤ 60 items · village ≤ 120 · town ≤ 200 */
const TOWN_SIZES = {
  hamlet:  {n: 14, plaza: 3, homes: [4, 6],   shops: 1, inn: 0, smith: 0, temple: 0, spokes: [2, 3], alleys: [0, 1], cap: 60},
  village: {n: 20, plaza: 4, homes: [7, 10],  shops: 2, inn: 1, smith: 1, temple: 0, spokes: [3, 4], alleys: [1, 2], cap: 120},
  town:    {n: 28, plaza: 5, homes: [12, 18], shops: 4, inn: 1, smith: 1, temple: 1, spokes: [4, 4], alleys: [3, 6], cap: 200, wide: true}};
const TOWN_ROLES = {village: {centre: 'well', light: 'lantern', board: 'qboard', inn: 'inn', smith: 'smithy', shop: 'stall', home: 'stilt', fence: 'fence',
  cargo: 'crates', sign: 'signpost', dock: 'dock', shrine: 'shrine', bell: 'bell', statue: 'guardian',
  tall: ['palm', 'jtree', 'mango', 'bamboo', 'jtree', 'palm'], small: ['bush', 'bush', 'banana', 'flowers', 'flowers', 'rock', 'log']}};
const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
function town(M, o){ o = o || {}; wantLook(o.look); const seed = o.seed == null ? 1 : (o.seed | 0), R = rnd(seed * 7919 + 101), chance = p => R() < p, pick = a => a[Math.floor(R() * a.length)];
  const shuf = a => { for(let n = a.length - 1; n > 0; n--){ const m = Math.floor(R() * (n + 1)), t = a[n]; a[n] = a[m]; a[m] = t; } return a; };   /* never sort(() => R() − 0.5): a random comparator made the same seed give two towns */
  const between = (a, b) => a + Math.floor(R() * (b - a + 1)), sizeKey = TOWN_SIZES[o.size] ? o.size : 'village', SZ = TOWN_SIZES[sizeKey];
  const look = o.look || 'jungle', cond = o.cond || null, roles = Object.assign({}, TOWN_ROLES[o.set] || TOWN_ROLES.village, (LOOKS[look] || {}).roles || {}, o.roles || {}), roadT = o.roadTile || 'path', plazaT = o.plazaTile || 'stone';
  const A = o.area || {i: 1, j: 1, w: M.w - 2, d: M.h - 2}, K = (i, j) => j * M.w + i, avoid = new Set((o.avoid || []).map(c => K(c[0], c[1])));
  const T = {seed, size: sizeKey, style: '', items: [], roads: [], plaza: null, doors: [], exits: [], spawn: null, missed: [], tiles: [], count: {homes: 0, shops: 0, trees: 0, deco: 0}};
  const inA = (i, j) => i >= A.i && j >= A.j && i < A.i + A.w && j < A.j + A.d;
  const ROAD = new Set(), PLAZA = new Set(), BLD = new Set(), FRONT = new Set(), RESERVE = new Set(), prev = new Map();
  let H0 = 0;
  const free = (i, j, any) => M.inside(i, j) && (any || inA(i, j)) && !avoid.has(K(i, j)) && M.get(i, j).t !== 'void' && M.walk(i, j) && !at(M, i, j) && (M.get(i, j).h | 0) === H0;
  const wet = (i, j) => M.inside(i, j) && liquidAt(M, i, j);
  const open = (i, j) => free(i, j) && !RESERVE.has(K(i, j)) && !ROAD.has(K(i, j)) && !PLAZA.has(K(i, j)) && !FRONT.has(K(i, j));   /* a free spot for a little thing: off every road, the plaza and door fronts */
  function paint(i, j, t, cost){ const k = K(i, j); if(!prev.has(k)){ const c = M.get(i, j); prev.set(k, {i, j, t: c.t, cost: c.cost}); } M.set(i, j, {t, cost}); }
  function road(i, j){ const k = K(i, j); if(ROAD.has(k) || PLAZA.has(k)) return; ROAD.add(k); T.roads.push([i, j]); paint(i, j, roadT, 0.6); }
  function add(key, i, j, po, role){ const it = place(M, key, i, j, Object.assign({look, cond}, po || {})); if(!it) return null;
    if(role !== 'tree' && role !== 'plant' && it.cells.some(([a, b]) => !inA(a, b) && !liquidAt(M, a, b))){ remove(M, it); return null; }   /* only trees may grow outside the town's area */ it.role = role || ''; T.items.push(it); return it; }
  function drop(it){ remove(M, it); const n = T.items.indexOf(it); if(n >= 0) T.items.splice(n, 1); it.cells = null; }

  /* ⛲ 1. the plaza — a little off-centre, sometimes not square (no town is perfect) */
  const pw = Math.max(3, SZ.plaza + (chance(0.3) ? -1 : 0)), pd = Math.max(3, pw + (chance(0.45) ? (chance(0.5) ? 1 : -1) : 0));
  const cx = A.i + Math.floor(A.w / 2) + Math.round((R() - 0.5) * A.w * 0.16), cy = A.j + Math.floor(A.d / 2) + Math.round((R() - 0.5) * A.d * 0.16);
  H0 = M.inside(cx, cy) ? (M.get(cx, cy).h | 0) : 0;
  let P = null; for(let r = 0; r <= 5 && !P; r++) for(let dy = -r; dy <= r && !P; dy++) for(let dx = -r; dx <= r && !P; dx++){ if(Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
    const i0 = cx + dx - (pw >> 1), j0 = cy + dy - (pd >> 1); let ok = true; for(let a = -1; a <= pw && ok; a++) for(let b = -1; b <= pd && ok; b++){ const fi = i0 + a, fj = j0 + b, edge = a < 0 || b < 0 || a === pw || b === pd;
      if(!(edge ? M.inside(fi, fj) && !wet(fi, fj) : free(fi, fj))) ok = false; }
    if(ok) P = {i: i0, j: j0, w: pw, d: pd}; }
  if(!P){ T.missed.push('plaza'); return finish(); }
  T.plaza = P; for(let a = 0; a < P.w; a++) for(let b = 0; b < P.d; b++){ PLAZA.add(K(P.i + a, P.j + b)); paint(P.i + a, P.j + b, plazaT, 0.5); }
  const PC = {i: P.i + (P.w - 1) / 2, j: P.j + (P.d - 1) / 2};

  /* 🛤️ 2. roads — a lane walker that may bend (a sideways step = a staircase lane on the diamond grid) */
  function lane(i, j, d, lo){ lo = lo || {}; const [di, dj] = DIRS[d], cells = []; let steps = 0, last = -9, why = 'len';
    while(steps < (lo.len || 99)){ const ni = i + di, nj = j + dj;
      if(!free(ni, nj, lo.any) && !(ROAD.has(K(ni, nj)))){ why = !M.inside(ni, nj) ? 'map' : wet(ni, nj) ? 'water' : !inA(ni, nj) ? 'edge' : 'blocked'; break; }
      i = ni; j = nj; if((ROAD.has(K(i, j)) || PLAZA.has(K(i, j))) && steps > 0 && lo.join !== false){ why = 'join'; break; }
      cells.push([i, j]); steps++;
      if(lo.bend && steps - last > 2 && R() < lo.bend){ const s = lo.side || (R() < 0.5 ? 1 : -1), si = i - dj * s, sj = j + di * s; if(free(si, sj, lo.any)){ i = si; j = sj; cells.push([i, j]); last = steps; } } }
    cells.forEach(c => road(c[0], c[1]));
    if(lo.wide && cells.length){ const s = R() < 0.5 ? 1 : -1; cells.forEach(([a, b]) => { const wi = a - dj * s, wj = b + di * s; if(free(wi, wj)) road(wi, wj); }); }
    return {cells, end: [i, j], d, why}; }
  // a door on each plaza side (its middle, nudged ±1)
  const sideStart = d => { const [di, dj] = DIRS[d]; let i, j; if(di){ i = di > 0 ? P.i + P.w - 1 : P.i; j = P.j + Math.max(0, Math.min(P.d - 1, (P.d >> 1) + between(-1, 1))); }
    else { j = dj > 0 ? P.j + P.d - 1 : P.j; i = P.i + Math.max(0, Math.min(P.w - 1, (P.w >> 1) + between(-1, 1))); } return [i, j]; };
  const ends = [];
  let style = o.roads && o.roads !== 'auto' ? o.roads : pick(['cross', 'cross', 'ring', 'street', 'street']); T.style = style;
  const order = shuf([0, 1, 2, 3]);
  if(style === 'cross'){ const n = between(SZ.spokes[0], SZ.spokes[1]);
    order.slice(0, n).forEach((d, k) => { const [i, j] = sideStart(d); ends.push(lane(i, j, d, {bend: k === 0 ? 0 : 0.22, wide: SZ.wide && k < 2})); }); }
  else if(style === 'street'){ const ax = chance(0.5) ? 0 : 1;
    [ax, ax + 2].forEach((d, k) => { const [i, j] = sideStart(d); ends.push(lane(i, j, d, {bend: 0.3, wide: SZ.wide})); });
    if(SZ.spokes[1] >= 4 && chance(0.6)){ const d = ax + 1 + (chance(0.5) ? 2 : 0), [i, j] = sideStart(d % 4); ends.push(lane(i, j, d % 4, {bend: 0.25, len: between(3, 6)})); } }
  else { const r = 2 + (sizeKey === 'town' ? 1 : 0) + (chance(0.4) ? 1 : 0), gap = between(0, 3), skip = chance(0.6) ? Math.floor(R() * 4) : -1;
    const x0 = P.i - r, y0 = P.j - r, x1 = P.i + P.w - 1 + r, y1 = P.j + P.d - 1 + r, ring = [];
    for(let x = x0; x <= x1; x++) ring.push([x, y0, 3]); for(let y = y0; y <= y1; y++) ring.push([x1, y, 0]); for(let x = x1; x >= x0; x--) ring.push([x, y1, 1]); for(let y = y1; y >= y0; y--) ring.push([x0, y, 2]);
    const cut = (x, y) => (x === x0 || x === x1) && (y === y0 || y === y1) && chance(0.5);   // corners cut round now and then
    ring.forEach(([x, y, side]) => { if(side === skip && gap){ const mid = side % 2 ? (x0 + x1) >> 1 : (y0 + y1) >> 1, at2 = side % 2 ? x : y; if(Math.abs(at2 - mid) < gap) return; }
      if(cut(x, y)) return; if(free(x, y)) road(x, y); });
    order.slice(0, between(2, 4)).forEach(d => { const [i, j] = sideStart(d); const L = lane(i, j, d, {join: false, bend: 0.15, len: r + 1});
      ends.push(lane(L.end[0], L.end[1], d, {bend: 0.25})); }); }
  // 🎲 mix: short alleys off any road (any style) — the "this and that" of a real town
  function growAlley(){ const pool = T.roads.filter(([a, b]) => Math.abs(a - PC.i) + Math.abs(b - PC.j) > 3 && inA(a, b)); if(!pool.length) return null;
    for(let n = 0; n < 8; n++){ const [a, b] = pick(pool), d = Math.floor(R() * 4), [di, dj] = DIRS[d]; if(!free(a + di, b + dj) || ROAD.has(K(a + di, b + dj)) || !free(a + 2 * di, b + 2 * dj)) continue;
      const L = lane(a, b, d, {bend: 0.35, len: between(3, 6), join: true}); L.cells.forEach(([x, y]) => RESERVE.add(K(x, y))); if(L.cells.length >= 2) return L; }
    return null; }
  for(let n = between(SZ.alleys[0], SZ.alleys[1]); n > 0; n--) growAlley();
  T.style = style + '+alleys';
  // roads that reach the town's edge carry on to the map edge (the way in) → an exit
  ends.forEach(L => { if(L.why === 'edge'){ T.exits.push({i: L.end[0], j: L.end[1], d: L.d}); const out = lane(L.end[0], L.end[1], L.d, {any: true, bend: 0.2, join: false});
      out.cells.forEach(([a, b]) => { RESERVE.add(K(a, b)); }); }
    else if(L.why === 'water') T.exits.push({i: L.end[0], j: L.end[1], d: L.d, water: true}); });
  T.roads.forEach(([a, b]) => RESERVE.add(K(a, b)));

  /* 🧭 reach check (T1): from the plaza over walkable cells */
  const spawn = () => { let best = null, bd = 1e9; PLAZA.forEach(k => { const i = k % M.w, j = (k / M.w) | 0; if(!M.walk(i, j)) return; const dd = Math.abs(i - PC.i) + Math.abs(j - PC.j); if(dd < bd){ bd = dd; best = [i, j]; } }); return best; };
  function reach(){ const s = spawn(), seen = new Uint8Array(M.w * M.h); if(!s) return seen; const q = [s]; seen[K(s[0], s[1])] = 1;
    while(q.length){ const [i, j] = q.pop(); for(const [di, dj] of DIRS){ const a = i + di, b = j + dj; if(!M.inside(a, b) || seen[K(a, b)] || !M.walk(a, b)) continue; seen[K(a, b)] = 1; q.push([a, b]); } }
    return seen; }
  const targets = () => T.doors.map(d => [d.out.i, d.out.j]).concat(T.exits.filter(e => !e.water).map(e => [e.i, e.j]));
  const allReach = () => { const s = reach(); return targets().every(([a, b]) => s[K(a, b)]); };
  // put a blocking thing down only if every door + exit can still be reached
  function addSafe(key, i, j, po, role){ const it = add(key, i, j, po, role); if(!it) return null; if(!allReach()){ drop(it); return null; } return it; }

  /* 🏠 3. buildings — each gets a job and a spot that faces a road */
  const rel = {}; function doorRel(key, turn){ const id = key + turn; if(!(id in rel)){ const it = item(key, 0, 0, {turn}); rel[id] = it.door; } return rel[id]; }
  const tooClose = (cells, ownFront) => cells.some(([a, b]) => { for(let x = -1; x <= 1; x++) for(let y = -1; y <= 1; y++) if(BLD.has(K(a + x, b + y))) return true; return FRONT.has(K(a, b)) && K(a, b) !== ownFront; });
  function spotFor(key, role, prefer){ const def = DEFS[key], cand = [], tall = def.h >= 100, plazaOk = role !== 'home';
    const doors = []; ROAD.forEach(k => doors.push(k)); if(plazaOk) PLAZA.forEach(k => doors.push(k));
    for(const k of doors){ const ri = k % M.w, rj = (k / M.w) | 0;
      for(let turn = 0; turn < 4; turn++){ let dr = doorRel(key, turn);
        if(!dr){ if(turn) continue; const dd = DIRS[Math.floor(R() * 4)]; dr = {i: 0, j: 0, out: {i: dd[0], j: dd[1]}}; if(def.foot[0] > 1 || def.foot[1] > 1) continue; }   // a doorless 1 × 1 thing: right beside the road
        const ux = dr.out.i - dr.i, uy = dr.out.j - dr.j;
        for(const back of (role === 'home' ? [0, 1] : [0])){ const oi = ri - ux * back - dr.out.i, oj = rj - uy * back - dr.out.j, fi = oi + dr.out.i, fj = oj + dr.out.j;
          if(back && !free(fi, fj)) continue;
          if(!fits(M, key, oi, oj, {turn})) continue; const T2 = turner(def.foot[0], def.foot[1], turn), cells = cellsOf(def, T2, oi, oj);
          if(cells.some(([a, b]) => !inA(a, b) || RESERVE.has(K(a, b)) || ROAD.has(K(a, b)) || PLAZA.has(K(a, b)) || avoid.has(K(a, b)))) continue;
          if(tooClose(cells, K(fi, fj))) continue;
          const mx = oi + T2.W / 2, my = oj + T2.D / 2, dist = Math.hypot(mx - PC.i - 0.5, my - PC.j - 0.5);
          let sc = prefer(dist, mx, my) + R() * 1.6 - back * 0.4 + (turn < 2 ? 0.5 : 0);
          if(tall) sc += Math.max(-2, Math.min(3, ((PC.i + PC.j) - (mx + my)) * 0.35));   // T4 tall at the back
          cand.push({sc, oi, oj, turn, back, fi, fj, cells}); } } }
    cand.sort((a, b) => b.sc - a.sc); return cand; }
  function build(key, role, prefer, po){ if(!DEFS[key]) { T.missed.push(role + ':' + key); return null; }
    const cand = spotFor(key, role, prefer); for(let n = 0; n < Math.min(6, cand.length); n++){ const c = cand[n];
      const it = add(key, c.oi, c.oj, Object.assign({turn: c.turn}, po || {}), role); if(!it) continue;
      if(c.back) road(c.fi, c.fj);   // the short front path
      if(!it.door){ if(!allReach()){ drop(it); continue; } it.cells.forEach(([a, b]) => BLD.add(K(a, b))); return it; }   // a doorless thing (shrine)
      T.doors.push({i: it.door.i, j: it.door.j, out: {i: it.door.out.i, j: it.door.out.j}, key, role, it});
      if(!allReach()){ T.doors.pop(); drop(it); continue; }
      it.cells.forEach(([a, b]) => BLD.add(K(a, b))); FRONT.add(K(it.door.out.i, it.door.out.j)); return it; }
    if((role === 'home' || role === 'shrine') && grown < (sizeKey === 'town' ? 14 : 6) && (!po || (po._again | 0) < 2)){ grown++; if(growAlley()) return build(key, role, prefer, Object.assign({}, po || {}, {_again: ((po && po._again) | 0) + 1})); }   // a crowded street grows one more lane
    T.missed.push(role + ':' + key); return null; }
  let grown = 0;
  const nearPlaza = d => -d, midRing = target => d => -Math.abs(d - target) * 0.9;
  const vars = (key) => { const n = DEFS[key] ? DEFS[key].variants : 1, list = []; for(let i = 0; i < n; i++) list.push(i); return shuf(list); };
  if(SZ.inn && roles.inn) build(roles.inn, 'inn', nearPlaza);
  for(let n = 0; n < SZ.shops; n++) if(build(roles.shop, 'shop', d => -d + (n % 2 ? 0.8 : 0), {v: n % (DEFS[roles.shop] ? DEFS[roles.shop].variants : 1)})) T.count.shops++;
  if(SZ.smith && roles.smith && build(roles.smith, 'smith', midRing(P.w / 2 + 3))) T.count.shops++;
  if(SZ.temple && roles.shrine && chance(0.85)){ const sh = build(roles.shrine, 'shrine', (d, x, y) => d * 0.4 - (x + y) * 0.5);   // a little temple corner at the back
    if(sh){ const near = [[sh.x - 1, sh.y], [sh.x + 1, sh.y], [sh.x, sh.y - 1], [sh.x, sh.y + 1]].filter(([a, b]) => open(a, b));
      near.slice(0, 2).forEach(([a, b], n) => { const k = n === 0 ? roles.statue : roles.bell; if(k && addSafe(k, a, b, {turn: 0}, n ? 'bell' : 'statue')) T.count.deco++; }); } }
  const HK = [].concat(roles.home), HV = {}; HK.forEach(k => { if(!HV[k]) HV[k] = vars(k); });   /* ip-3: a look may list several home shapes (cabin · A-frame · igloo …); one home key = the same random steps as ip-2 → old towns stay the same */
  const homes = between(SZ.homes[0], SZ.homes[1]);
  for(let n = 0; n < homes; n++){ if(T.items.length > SZ.cap * 0.55) break; const hk = HK[n % HK.length], hv = HV[hk]; const it = build(hk, 'home', midRing(P.w / 2 + 2 + R() * 4), {v: hv[Math.floor(n / HK.length) % hv.length]}); if(it) T.count.homes++; }

  /* ⛲ 4. the plaza + little things: well in the middle (a bit off), lanterns on some corners, the quest board, signposts, docks, fences, crates */
  if(roles.centre){ const ci = P.i + ((P.w - 1) >> 1) + (P.w % 2 ? 0 : (chance(0.5) ? 1 : 0)), cj = P.j + ((P.d - 1) >> 1) + (P.d % 2 ? 0 : (chance(0.5) ? 1 : 0)); addSafe(roles.centre, ci, cj, {}, 'centre'); }
  const corners = [[P.i, P.j], [P.i + P.w - 1, P.j], [P.i, P.j + P.d - 1], [P.i + P.w - 1, P.j + P.d - 1]]; shuf(corners);
  if(roles.board){ for(const [a, b] of corners){ if(addSafe(roles.board, a, b, {turn: b > PC.j ? 0 : 1}, 'board')){ corners.splice(corners.findIndex(c => c[0] === a && c[1] === b), 1); break; } } }
  corners.slice(0, between(1, 3)).forEach(([a, b]) => { if(roles.light) add(roles.light, a, b, {}, 'light'); });
  // a lantern at a few road bends / joins (walk-on, never blocks)
  T.roads.filter(() => chance(0.06)).forEach(([a, b]) => { for(const [di, dj] of DIRS){ const x = a + di, y = b + dj; if(open(x, y) && add(roles.light, x, y, {}, 'light')) break; } });
  T.exits.forEach(e => { if(e.water){ if(!roles.dock) return; const [di, dj] = DIRS[e.d]; for(const [a, b] of [[e.i + di, e.j + dj], [e.i + di - 1, e.j + dj], [e.i + di, e.j + dj - 1], [e.i + di - 1, e.j + dj - 1]]) if(add(roles.dock, a, b, {turn: (e.d + 3) % 4}, 'dock')) break; return; }
    if(!roles.sign || !chance(0.85)) return; const [di, dj] = DIRS[e.d]; for(const s of [1, -1]){ const x = e.i - dj * s, y = e.j + di * s; if(open(x, y) && add(roles.sign, x, y, {turn: e.d % 2 ? 0 : 1}, 'sign')) break; } });
  // fences behind some homes (T3 keeps a lane between houses; a fence that would cut a door off is taken away again)
  T.doors.filter(d => d.role === 'home' && chance(0.45)).forEach(d => { const it = d.it, ux = d.out.i - d.i, uy = d.out.j - d.j;
    const spot = uy > 0 ? [it.x, it.y - 1, 0] : uy < 0 ? [it.x, it.y + it.d, 0] : ux > 0 ? [it.x - 1, it.y, 1] : [it.x + it.w, it.y, 1];
    if(roles.fence && open(spot[0], spot[1]) && open(spot[0] + (spot[2] ? 0 : 1), spot[1] + (spot[2] ? 1 : 0)) && addSafe(roles.fence, spot[0], spot[1], {turn: spot[2]}, 'fence')) T.count.deco++; });
  // crates beside the shops
  T.doors.filter(d => d.role === 'shop' || d.role === 'smith').forEach(d => { if(!roles.cargo || !chance(0.75)) return; const it = d.it;
    const ring = []; for(let x = it.x - 1; x <= it.x + it.w; x++) for(let y = it.y - 1; y <= it.y + it.d; y++) if(x < it.x || y < it.y || x >= it.x + it.w || y >= it.y + it.d) ring.push([x, y]);
    shuf(ring); for(const [x, y] of ring){ if(open(x, y) && addSafe(roles.cargo, x, y, {v: Math.floor(R() * 3)}, 'cargo')){ T.count.deco++; break; } } });

  /* 🌳 5. trees at the edges (T5): thicker further out, in clumps, tall ones at the back, small ones in front */
  const dist = new Int16Array(M.w * M.h).fill(-1), q = [];
  for(let j = 0; j < M.h; j++) for(let i = 0; i < M.w; i++){ const k = K(i, j); if(ROAD.has(k) || PLAZA.has(k) || BLD.has(k) || RESERVE.has(k) || at(M, i, j)){ dist[k] = 0; q.push(k); } }
  for(let h = 0; h < q.length; h++){ const k = q[h], i = k % M.w, j = (k / M.w) | 0; for(const [di, dj] of DIRS){ const a = i + di, b = j + dj; if(!M.inside(a, b) || dist[K(a, b)] >= 0) continue; dist[K(a, b)] = dist[k] + 1; q.push(K(a, b)); } }
  const clump = (i, j) => { const f = (x, y) => { let h = (x * 374761393 + y * 668265263 + seed * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
    const x = i / 3.2, y = j / 3.2, x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, s = t => t * t * (3 - 2 * t);
    const a = f(x0, y0) + (f(x0 + 1, y0) - f(x0, y0)) * s(fx), b = f(x0, y0 + 1) + (f(x0 + 1, y0 + 1) - f(x0, y0 + 1)) * s(fx); return a + (b - a) * s(fy); };
  const many = o.trees == null ? 1 : +o.trees, cap = SZ.cap;
  const spots = []; for(let j = 0; j < M.h; j++) for(let i = 0; i < M.w; i++) spots.push([i, j]);
  for(let n = spots.length - 1; n > 0; n--){ const m = Math.floor(R() * (n + 1)), t = spots[n]; spots[n] = spots[m]; spots[m] = t; }
  // 🌼 little gardens: flowers / a bush beside some homes (never on a road or a door's front)
  T.doors.filter(d => d.role === 'home' && chance(0.4)).forEach(d => { const it = d.it; for(let n = 0; n < 6; n++){ const x = it.x - 1 + Math.floor(R() * (it.w + 2)), y = it.y - 1 + Math.floor(R() * (it.d + 2));
      if(open(x, y)){ const k = chance(0.6) ? 'flowers' : 'bush'; if(DEFS[k] && add(k, x, y, {v: Math.floor(R() * DEFS[k].variants)}, 'garden')){ T.count.deco++; break; } } } });
  if(many > 0) for(const [i, j] of spots){ if(T.items.length >= cap) break; const d = dist[K(i, j)]; if(d < 2 || avoid.has(K(i, j))) continue;
    const c = clump(i, j), p = (d === 2 ? 0.1 : Math.min(0.55, 0.2 + 0.08 * (d - 3))) * (0.25 + 1.3 * c) * many; if(R() >= p) continue;
    const front = (i + j) - (PC.i + PC.j), small = d === 2 || (front > 5 && chance(0.7)) || chance(0.18), key = small ? pick(roles.small) : pick(roles.tall);
    if(!DEFS[key]) continue; const it = add(key, i, j, {v: Math.floor(R() * DEFS[key].variants)}, small ? 'plant' : 'tree'); if(it){ if(small) T.count.deco++; else T.count.trees++; } }
  return finish();
  function finish(){ T.tiles = [...prev.values()]; const s = spawn(); T.spawn = s ? {x: s[0] + 0.5, y: s[1] + 0.5} : null;
    if(T.plaza){ const ok = reach(); T.doors.forEach(d => { if(!ok[K(d.out.i, d.out.j)]) T.missed.push('unreached:' + d.key); }); }
    T.doors.forEach(d => { delete d.it; }); T.count.items = T.items.length; return T; } }
town.remove = function(M, T){ if(!T) return; [...T.items].reverse().forEach(it => remove(M, it)); T.items = []; (T.tiles || []).forEach(c => M.set(c.i, c.j, {t: c.t, cost: c.cost})); T.tiles = []; };
town.SIZES = TOWN_SIZES; town.ROLES = TOWN_ROLES;
window.Props = {version: 'ip-18', view: viewOf, RIM, LIGHT, MAT, KINDS, SETS, DEFS, LOOKS, CONDS, addLook, addCondition, ground, addSet, add, organic, swapKey, list, check, lit, geom, turner, builder,
  pic, item, canvas: (key, o) => { if(!DEFS[key]) throw noProp(key); return canvasOf(DEFS[key], o); }, place, fits, remove, setState, setBusy, ring, grow, stages, growKey: (key, st, br) => growKey(DEFS[key], st, br), morphFx, diffs,
  TOUCH_MS, ELEMENTS, MOVES, elementIcon, moveIcon, elOf, canTouch, touch, touchable, touchOf, touchFx, touchHint, setGate, gates, gateOf, hops, hopHint, bellBeat, mirrorDraw, addLoose, drop, pickUp, lamp, lamps, LAMP_TOUCH,   // 🌍 ip-6 element touch · 🧭 move gates · 🧱 loose drops
  WONDER_MS, POWERS, FAMILIES, powerIcon, wonderOf, wonders, setCond, wonderAct, wonderFx, wonderEnd,   // 🌌 ip-7a wonders
  diffPair: (key, A, B, ground) => diffPair(key, A, B, ground), DIFF_MIN, stateOf: (key, st) => stateOf(DEFS[key], st), town, at, hit, seeThrough, tick, warm, sizeRange, _paint: paint, _fontsLanded: fontsLanded,
  need, sources, has, files: () => Object.assign({}, HAVE), FILES: FILES.slice(), DEPS: JSON.parse(JSON.stringify(DEPS)), ALSO: JSON.parse(JSON.stringify(ALSO)), fileOf, _fileMap: m => { FILE_OF = Object.assign({}, m || {}); },   // 📦 ip-4a: one IsoLook_<name> file per look
  _K: {meta, canvasOf, hOf, HTW, LOOKS, DEFS, MAT, PD, add, lit, sideOf, sh, rnd, addLook, addSet, organic, bareTree, FONT, T: TOOLS, loaded, lamp}};   // what the IsoLook_<name> files need from inside the kit (ip-3d IsoPropsWorld → ip-4a look files)
})();
/* 📦 ip-4a: which look file has which prop (made by build_isoprops.py) */
window.Props._fileMap({"inn_thai":"jungle","smithy_thai":"jungle","well_thai":"jungle","stall_thai":"jungle","qboard_thai":"jungle","lantern_thai":"jungle","blossom":"cherry","maple":"cherry","petalbush":"cherry","machiya":"cherry","teahouse":"cherry","pagoda":"cherry","stonelantern":"cherry","archgate":"cherry","koipond":"cherry","archbridge":"cherry","inn_ryokan":"cherry","smithy_katana":"cherry","well_ido":"cherry","stall_yatai":"cherry","qboard_ema":"cherry","datepalm":"desert","cactus":"desert","roundcactus":"desert","mesarock":"desert","mudhouse":"desert","domehouse":"desert","tent":"desert","oasis":"desert","pots":"desert","hitch":"desert","pyramid":"desert","inn_caravan":"desert","smithy_dome":"desert","well_mosaic":"desert","qboard_scroll":"desert","lantern_brass":"desert","pine":"snow","baretree":"snow","icecrystal":"snow","cabin":"snow","aframe":"snow","igloo":"snow","snowman":"snow","sled":"snow","firepit":"snow","aurorapost":"snow","inn_chalet":"snow","smithy_nordic":"snow","well_log":"snow","stall_chalet":"snow","qboard_rune":"snow","farmhouse":"farm","barn":"farm","silo":"farm","coop":"farm","haybale":"farm","scarecrow":"farm","corn":"farm","sunflower":"farm","pumpkins":"farm","mushtree":"farm","pigpen":"farm","beehive":"farm","rainbarrel":"farm","trough":"farm","windmill":"farm","pond":"farm","barn2":"farm","farmsign":"farm","mudpit":"farm","pumpkinpile":"farm","farmgate":"farm","plankbridge":"farm","wheelbarrow":"farm","tilled":"farm","flowerpatch":"farm","inn_country":"farm","smithy_horseshoe":"farm","well_pump":"farm","stall_farm":"farm","qboard_barn":"farm","lantern_hurricane":"farm","growmush":"grow","growcorn":"grow","growsun":"grow","growpepper":"grow","growpump":"grow","basalthouse":"lava","emberdome":"lava","inn_ember":"lava","smithy_lava":"lava","well_geyser":"lava","stall_ember":"lava","qboard_ember":"lava","lantern_magma":"lava","embertree":"lava","firebloom":"lava","obsidian":"lava","volcano":"lava","shellhouse":"coral","coralhouse":"coral","inn_pearl":"coral","smithy_vent":"coral","well_clam":"coral","stall_reef":"coral","qboard_drift":"coral","lantern_jelly":"coral","coraltree":"coral","kelp":"coral","anemone":"coral","pearlspire":"coral","moondome":"moon","moonpod":"moon","inn_orbit":"moon","smithy_robo":"moon","well_ice":"moon","stall_space":"moon","qboard_holo":"moon","lantern_beacon":"moon","moonrock":"moon","crystaltree":"moon","moongarden":"moon","rocket":"moon","tudor":"castle","towerhouse":"castle","inn_tavern":"castle","smithy_armory":"castle","fountain_royal":"castle","stall_fair":"castle","qboard_herald":"castle","lantern_torch":"castle","oak":"castle","topiary":"castle","rosebush":"castle","castlekeep":"castle","coinrock":"realm","bricktree":"realm","realm_wall":"realm","realm_gate":"realm","realm_tallwall":"realm","realm_tallgate":"realm","realm_shrine":"realm","gemore":"realm","raptor_house":"raptor","raptor_camp":"raptor","raptor_ride":"raptor","raptor_nest":"raptor","raptor_care":"raptor","raptor_workshop":"raptor","raptor_tower":"raptor","raptor_wardrobe":"raptor","raptor_spell":"raptor","raptor_hideout":"raptor","raptor_den":"raptor","raptor_wall":"raptor","raptor_gate":"raptor","raptor_tallwall":"raptor","raptor_tallgate":"raptor","raptor_relic":"raptor","bolt_house":"bolt","bolt_camp":"bolt","bolt_ride":"bolt","bolt_nest":"bolt","bolt_care":"bolt","bolt_workshop":"bolt","bolt_tower":"bolt","bolt_wardrobe":"bolt","bolt_spell":"bolt","bolt_hideout":"bolt","bolt_den":"bolt","bolt_wall":"bolt","bolt_gate":"bolt","bolt_tallwall":"bolt","bolt_tallgate":"bolt","bolt_relic":"bolt","wild_den":"wild","wild_lair":"wild","wild_relic":"wild","wild_drop":"wild","wild_warn":"wild","wild_egg":"wild","kitchen_house":"kitchen","kitchen_camp":"kitchen","kitchen_ride":"kitchen","kitchen_nest":"kitchen","kitchen_care":"kitchen","kitchen_workshop":"kitchen","kitchen_tower":"kitchen","kitchen_wardrobe":"kitchen","kitchen_spell":"kitchen","kitchen_hideout":"kitchen","kitchen_den":"kitchen","kitchen_coin":"kitchen","kitchen_brick":"kitchen","kitchen_gem":"kitchen","kitchen_wall":"kitchen","kitchen_gate":"kitchen","kitchen_tallwall":"kitchen","kitchen_tallgate":"kitchen","kitchen_relic":"kitchen","horde_house":"horde","horde_camp":"horde","horde_ride":"horde","horde_nest":"horde","horde_care":"horde","horde_workshop":"horde","horde_tower":"horde","horde_wardrobe":"horde","horde_spell":"horde","horde_hideout":"horde","horde_den":"horde","horde_coin":"horde","horde_brick":"horde","horde_gem":"horde","horde_wall":"horde","horde_gate":"horde","horde_tallwall":"horde","horde_tallgate":"horde","horde_relic":"horde","monster_house":"monster","monster_camp":"monster","monster_ride":"monster","monster_nest":"monster","monster_care":"monster","monster_workshop":"monster","monster_tower":"monster","monster_wardrobe":"monster","monster_spell":"monster","monster_hideout":"monster","monster_den":"monster","monster_coin":"monster","monster_brick":"monster","monster_gem":"monster","monster_wall":"monster","monster_gate":"monster","monster_tallwall":"monster","monster_tallgate":"monster","monster_relic":"monster","myth_house":"myth","myth_camp":"myth","myth_ride":"myth","myth_nest":"myth","myth_care":"myth","myth_workshop":"myth","myth_tower":"myth","myth_wardrobe":"myth","myth_spell":"myth","myth_hideout":"myth","myth_den":"myth","myth_coin":"myth","myth_brick":"myth","myth_gem":"myth","myth_wall":"myth","myth_gate":"myth","myth_tallwall":"myth","myth_tallgate":"myth","myth_relic":"myth","reef_house":"reef","reef_camp":"reef","reef_ride":"reef","reef_nest":"reef","reef_care":"reef","reef_workshop":"reef","reef_tower":"reef","reef_wardrobe":"reef","reef_spell":"reef","reef_hideout":"reef","reef_den":"reef","reef_coin":"reef","reef_brick":"reef","reef_gem":"reef","reef_wall":"reef","reef_gate":"reef","reef_tallwall":"reef","reef_tallgate":"reef","reef_relic":"reef","cloud_house":"cloud","cloud_camp":"cloud","cloud_ride":"cloud","cloud_nest":"cloud","cloud_care":"cloud","cloud_workshop":"cloud","cloud_tower":"cloud","cloud_wardrobe":"cloud","cloud_spell":"cloud","cloud_hideout":"cloud","cloud_den":"cloud","cloud_coin":"cloud","cloud_brick":"cloud","cloud_gem":"cloud","cloud_wall":"cloud","cloud_gate":"cloud","cloud_tallwall":"cloud","cloud_tallgate":"cloud","cloud_relic":"cloud","wizard_house":"wizard","wizard_camp":"wizard","wizard_ride":"wizard","wizard_nest":"wizard","wizard_care":"wizard","wizard_workshop":"wizard","wizard_tower":"wizard","wizard_wardrobe":"wizard","wizard_spell":"wizard","wizard_hideout":"wizard","wizard_den":"wizard","wizard_coin":"wizard","wizard_brick":"wizard","wizard_gem":"wizard","wizard_wall":"wizard","wizard_gate":"wizard","wizard_tallwall":"wizard","wizard_tallgate":"wizard","wizard_relic":"wizard","gear_house":"gear","gear_camp":"gear","gear_ride":"gear","gear_nest":"gear","gear_care":"gear","gear_workshop":"gear","gear_tower":"gear","gear_wardrobe":"gear","gear_spell":"gear","gear_hideout":"gear","gear_den":"gear","gear_coin":"gear","gear_brick":"gear","gear_gem":"gear","gear_wall":"gear","gear_gate":"gear","gear_tallwall":"gear","gear_tallgate":"gear","gear_relic":"gear","det_agency":"detective","det_museum":"detective","det_kiosk":"detective","det_clueboard":"detective","det_clockpost":"detective","det_gaslamp":"detective","det_tape":"detective","det_crates":"detective","det_signpost":"detective","det_townhouse":"detective","det_cottage":"detective","det_mansion":"detective","det_lighthouse":"detective","det_clocktower":"detective","det_prints":"detective","det_bike":"detective","det_catwall":"detective","det_basket":"detective","det_plane":"detective","det_hedge":"detective","det_planter":"detective","toybox_house":"toybox","toybox_camp":"toybox","toybox_ride":"toybox","toybox_nest":"toybox","toybox_care":"toybox","toybox_workshop":"toybox","toybox_tower":"toybox","toybox_wardrobe":"toybox","toybox_spell":"toybox","toybox_hideout":"toybox","toybox_den":"toybox","toybox_coin":"toybox","toybox_brick":"toybox","toybox_gem":"toybox","toybox_relic":"toybox","toybox_wall":"toybox","toybox_gate":"toybox","toybox_tallwall":"toybox","toybox_tallgate":"toybox","dust_house":"dust","dust_camp":"dust","dust_ride":"dust","dust_nest":"dust","dust_care":"dust","dust_workshop":"dust","dust_tower":"dust","dust_wardrobe":"dust","dust_spell":"dust","dust_hideout":"dust","dust_den":"dust","dust_coin":"dust","dust_brick":"dust","dust_gem":"dust","dust_relic":"dust","dust_wall":"dust","dust_gate":"dust","dust_tallwall":"dust","dust_tallgate":"dust","gate_glide":"trail","gate_jump_stones":"trail","gate_jump_puddles":"trail","gate_jump_stumps":"trail","gate_jump_gap":"trail","gate_jump_clouds":"trail","gate_dig":"trail","gate_climb":"trail","gate_dive":"trail","gate_grapple":"trail","gate_moonhop":"trail","mirror_stand":"trail","touch_boulder":"touch","touch_shadowbridge":"touch","touch_seedbed":"touch","touch_flowerbed":"touch","touch_windmill":"touch","touch_lamppost":"touch","touch_robotdoor":"touch","touch_glyphstone":"touch","il1_bathpond":"isle1","il1_cookstation":"isle1","il1_kruring":"isle1","il1_elephantyard":"isle1","il1_pethouse":"isle1","il1_cocoshack":"isle1","il1_ricefield":"isle1","il1_paradestop":"isle1","il1_deepstream":"isle1","il1_fireflyarch":"isle1","il1_jewelspring":"isle1b","il1_bonehorn":"isle1b","il1_hatchery":"isle1b","il1_trailstones":"isle1b","il1_fishsteps":"isle1b","il1_vineswing":"isle1b","il1_sorrystew":"isle1b","il1_waterwheel":"isle1b","il1_breezetower":"isle1b","il1_scrapyard":"isle1b","il1_filtertower":"isle1b","il1_coglift":"isle1b","il1_leakpipe":"isle1b","il1_jobboard":"isle1b","il1_talkinglog":"isle1b","il1_nestworkshop":"isle1b","il1_snackclub":"isle1b","il1_saplings":"isle1b","il1_drillfence":"isle1b","il1_ferrydock":"isle1c","il1_nagastair":"isle1c","il1_bellframe":"isle1c","il1_leafspiral":"isle1c","il1_picnic":"isle1c","il1_ferrypost":"isle1c","il1_greatbell":"isle1d","il1_gongstore":"isle1d","il1_leafbell":"isle1d","il1_hilltop":"isle1d","il1_paradebridge":"isle1d","il1_nightlantern":"isle1d","il1_tunnelmouth":"isle1e","il1_ferryboat":"isle1e","il1_nesthut":"isle1e","il1_boltshed":"isle1e","rowboat":"isle1e","il1_greatmango":"isle1f","il1_stilthouse":"isle1f","il1_plinth":"isle1f","il1_paddy":"isle1f","il1_minemouth":"isle1f","il1_splitline":"isle1f","il2_drumtower":"isle2","il2_teahouse":"isle2","wonder_spire":"wonder","wonder_engine":"wonder","wonder_phoenix":"wonder2","wonder_lighthouse":"wonder2","wonder_echo":"wonder2","wonder_organ":"wonder2","wonder_hourglass":"wonder2","wonder_moongates":"wonder2","wonder_moongates_twin":"wonder2","wonder_belltree":"wonder2","wonder_falls":"wonder3","wonder_orrery":"wonder3","wonder_prism":"wonder3","wonder_hatch":"wonder3","il2_wishboard":"isle2","il2_deerpath":"isle2","il2_steppond":"isle2","il2_paradeend":"isle2","il2_sunrisecave":"isle2","il2_peekfan":"isle2","il2_twilightbridge":"isle2","il2_cloudstair":"isle2","il2_riceterrace":"isle2","il2_ricechute":"isle2","il2_windflag":"isle2","il2_highpine":"isle2","il2_haypile":"isle2","il2_compost":"isle2","il2_ricepot":"isle2","il2_petalring":"isle2","touch_coals":"touch","touch_coalring":"touch","appletree":"farm","desertbloom":"desert","wadibridge":"desert","frostflowers":"snow","snowbridge":"snow","driftbridge":"coral"});
