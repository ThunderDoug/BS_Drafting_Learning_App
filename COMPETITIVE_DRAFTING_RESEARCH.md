# Brawl Stars Competitive Drafting — Advanced Reference

**Snapshot:** 30 December 2026 (UTC)  
**Scope:** Brawl Stars Ranked, the BSC 2026 circuit, and the published BSC 2027 rules. These are separate systems; rules from one must not be silently applied to another.  
**Purpose:** A long-term reference for drafting, map selection, brawler selection, counters, team composition, professional analysis, and deliberate practice.

## Evidence key and verification rules

This report uses four labels so that a rule, a statistic, and an interpretation are not confused:

- **[O] Official primary evidence:** Supercell/BLAST rulebooks, tournament guides, release notes, and official event pages. These control rules and kit changes.
- **[S] Statistical or event-record evidence:** Liquipedia records, community wikis, BrawlZone, BrawlTime, Output Lag, Smart Draft, and similar sources. These describe samples, not universal truths.
- **[I] Interpretation:** This report's analysis of mechanics, matchups, composition, and drafting decisions. It is not a measured counter-statistic or an official tier list.
- **[C] Community claim or unverified lead:** A claim that needs a primary source or a current in-game check before it is used as fact.

The most important reading rules are:

1. **Event and stage matter.** A Monthly Finals map draft, an LCQ/World Finals guide, a Monthly Qualifier, standard Ranked, and BSC 2027 are not interchangeable. [O1–O6]
2. **A ban rate is not a win rate.** Pick/ban presence and games won with a Brawler answer different questions. [S1–S3]
3. **A map or trio result is not a causal counter.** Live Ranked sites compare samples and adjust for different baselines; their trio cards are observational. [S5–S6]
4. **Professional presence is not professional strength.** The World Finals and LCQ are small, event-specific samples with map, player, and patch effects. [S1–S3]
5. **Live pages can change.** BrawlZone and BrawlTime values below are dated snapshots. A later fetch can show different ordering, sample counts, or win rates. [S5–S6]
6. **Unverified means unverified.** In particular, the 2026 rulebook does not explicitly publish a universal no-reuse/no-Fearless clause, and the 2027 rulebook refers readers to Tournament Overview documents for its actual map pool. [O1–O2]

## 1. Executive summary

### The short version

- **Ranked is not championship play.** Since the November 2026 Ranked Refresh, Ranked requires Power 11 Brawlers at every rank, Diamond requires 12 eligible Brawlers, six free maxed Brawlers rotate each season, and new players unlock Ranked at 5,000 Trophies. The draft screen also gained filtering, ban suggestions, early pick-order swap requests, and quick chat. [O3]
- **BSC 2026 has stage-specific procedures.** The general rulebook documents an in-game ban and pick for each player before each set. It documents global match bans for Monthly Qualifiers Day 2 and a Monthly Finals pre-match map/global-ban draft; the LCQ and World Finals have their own guides. It does **not** explicitly verify every broad claim about reuse, duplicate blind bans, swaps, or lobby disband. [O1, O5–O6]
- **BSC 2027 explicitly includes Fearless Draft.** The published 17 December 2026 rulebook says that once a Brawler is played in a match, it is globally banned for the rest of that match for both teams. It also specifies Power Match settings, visible snake bans/picks, advance first-pick choices, swaps, and lobby re-draft rules. [O2]
- **Do not invent a 2027 map list.** The 2027 rulebook points to Tournament Overview documents for maps and modes. No official 2027 map-pool document was verified for this snapshot; third-party lists are excluded rather than presented as official. [O2, C1]
- **The professional meta is evidence-specific.** In Liquipedia's 92-game World Finals table, Lou has 63 bans and Ruffs has 24 picks. In its LCQ table, Amber has 59 bans in 60 games and Gus has 49 pick-or-ban appearances. These are event-presence figures, not permanent tier ratings. [S1–S3]
- **Map drafting is also mode denial.** In the documented 2026 pre-match draft, picking a map closes that mode to both teams. The World Finals Grand Final uses a special six-mode, three-maps-per-team sequence; the LCQ guide has its own normal pre-match flow. [O1, O5–O6]
- **The best practical draft is a plan, not a tier-list recitation.** Choose the map's objective first, identify the roles the team actually needs, ban the threat that breaks that plan, and use later picks to answer the opposing composition. [I; S7–S8]

### Twelve rules to remember

1. Identify **Ranked, BSC 2026, or BSC 2027** before discussing bans or reuse. [O1–O4]
2. A **global match ban** applies to the whole match; a **set ban** applies only to the current set. [O1–O2]
3. In the documented 2026 pre-match draft, global bans are **B → A → A → B** and map picks are **A → B → A → B**, followed by the remaining-mode decider. [O1, O5–O6]
4. The 2026 World Finals Grand Final used all six modes and each team picked three maps: **A(6) → B(5) → A(4) → B(3) → A(2) → B(1)**. [O5]
5. Standard Ranked from Mythic I upward uses a community-documented six-pick sequence; the first pick has maximum information disadvantage and the last pick sees the other five Brawlers. [S4, S7]
6. The 2026 rulebook does **not** explicitly say that every Brawler can be reused, nor does it publish the 2027 Fearless clause. Do not turn an absence of text into a rule. [O1–O2]
7. Teammate duplicate-ban restrictions, opposing duplicate blind bans, teammate swaps, and lobby-disband behavior are **not verified by the primary 2026 rulebook text reviewed here**. Treat secondary descriptions separately. [O1, S4]
8. In BSC 2027, a played Brawler is locked out for the rest of the match; post-draft swaps and lobby re-drafts have explicit rules. [O2]
9. New Brawlers and Buffies have event/split-specific release restrictions; check the applicable guide rather than assuming one universal rule. [O2, O5–O6]
10. Map geometry changes the value of range, burst, tanks, throwers, and wall-breakers; these are drafting hypotheses to test, not universal counters. [S7, I]
11. A team needs an objective plan and an answer to the opponent's plan, not merely three high-tier names. [I]
12. Review drafts by decisions and context, not by the final score alone. [I; S1–S3]

## 2. Competitive drafting rules

### 2.1 Terms that prevent most drafting mistakes

| Term | Meaning in this report |
|---|---|
| **Game** | One objective-based match within a set. |
| **Set** | A Best-of-3 collection of games; the first team to two game wins takes the set. [O1–O2] |
| **Match** | The overall contest, which can be Bo1, Bo3, Bo5, or Bo7 sets or matches depending on the event. [O1–O2] |
| **Global match ban** | A Brawler removed for the entire match against that opponent. [O1–O2, O5–O6] |
| **Set/blind ban** | A Brawler banned only for the current set before its in-game draft. The 2026 rulebook explicitly describes one such ban per player per set. [O1] |
| **Map draft** | A pre-match selection of maps/modes. In the documented draft, once a map is picked, that mode is closed to both teams. [O1, O5–O6] |
| **Fearless Draft** | Once a Brawler is played in a match, it is globally banned for the rest of that match for both teams. This clause is explicit in BSC 2027. [O2] |
| **Team A / Team B** | Draft-side labels, not necessarily the higher or lower seed. The applicable event guide determines which side gets which role. [O1, O5–O6] |

### 2.2 Ranked: current rules as of December 2026

#### Eligibility and progression — official changes

- **Power 11 at every rank:** the old Power 9 allowance in Bronze through Diamond is gone. [O3]
- **Diamond brawler requirement:** 12 eligible Brawlers, increased from 9; Mythic already uses the same requirement. [O3]
- **Free maxed Brawlers:** six each season, increased from three. The community Season 52 listing calls these trial Brawlers and says they count toward the requirement. [O3, S4–S5]
- **Ranked unlock:** new players unlock at **5,000 Trophies**, up from 1,000. Existing Ranked players keep access and receive a Chaos Drop at that milestone; Brawl Arena still unlocks at 1,000. [O3]
- **Solo-only high ranks:** no premade Ranked teams at Masters I and above. [O3]
- **Season reset:** drops two ranks instead of six. Best-of-three Elo gives extra reward for a 2–0 Epic Win and less punishment for a 1–2 Close Match loss. [O3]
- **BSC pathway:** reaching Pro no longer qualifies a player for BSC 2027. The official pathway instead starts with the Championship Challenge and continues through Challengers/qualifiers. [O3, O7–O8]

#### Draft by rank — community documentation, not an official timer table

The Fandom Ranked page is useful for the detailed draft screen, but its Elo table explicitly says it has not been updated for the rework. Use the following as community documentation, not as a substitute for the in-game screen. [S4]

| Rank band | Draft structure |
|---|---|
| Bronze I–Gold III | Players pick Brawlers without the Diamond ban phase; teammates cannot select the same Brawler. The wiki describes a 22-second selection limit. |
| Diamond I–III | Each player bans one Brawler before picking. The ban is visible only to your own team; teammates cannot ban the same Brawler. The wiki describes a 22.5-second ban timer. |
| Mythic I and above | Best-of-three rounds, team captains, a coin flip for first pick, bans, then ordered picks. Captains get the last pick. |

**Ordered pick sequence [S4]:** if Blue picks first, the order is **Blue 3 → Red 3 → Red 2 → Blue 2 → Blue 1 → Red 1**. Thus the first-pick team has slots **1, 4, and 5**, and the second-pick team has **2, 3, and 6**. Players get 22 seconds per pick and 17 seconds afterward for Gadgets, Star Powers, and Gears; the wiki also describes Brawler/turn swaps. The November official notes separately confirm early pick-order swap requests and final-preparation Brawler/loadout changes. [S4, O3]

**Important distinction:** Power Match offers **snake bans** and a choice of which team picks first. Those are Friendly Room/Power Match options, not a statement that standard Ranked queues all use snake bans. Supercell explicitly declined to add more Ranked ban phases “for now.” [O3]

#### Current Ranked map pool — Season 52 community listing

The Season 52 community listing contains **24 maps, four per mode**. It is a community-maintained list, corroborated by BrawlZone's season page; it is not a map list published in the November release notes. [S4–S5]

| Mode | Season 52 maps |
|---|---|
| Gem Grab | Double Swoosh, Gem Fort, Hard Rock Mine, Undermine |
| Heist | Bridge Too Far, Hot Potato, Kaboom Canyon, Safe Zone |
| Bounty | Dry Season, Hideout, Layer Cake, Shooting Star |
| Brawl Ball | Center Stage, Pinball Dreams, Sneaky Fields, Triple Dribble |
| Hot Zone | Dueling Beetles, Open Business, Parallel Plays, Ring of Fire |
| Knockout | Belle's Rock, Flaring Phoenix, New Horizons, Out in the Open |

Season 52's six trial Brawlers are **Edgar, Pam, Janet, Clancy, Sandy, and Draco**, with a listed start date of 17 December 2026. The community history says featured modes were removed on 3 November 2026; do not add speculative featured-mode maps to this pool without a current announcement. [S4–S5]

### 2.3 BSC 2026 championship rules

#### Circuit and team structure

- The Championship Challenge is an in-game, three-day event: **15 wins before 4 losses**, with Best-of-1 sets and Best-of-1 games. [O1]
- Monthly Qualifiers Day 1 is single elimination, **Bo3 sets × Bo3 games**; Day 2 is double elimination, **Bo5 sets × Bo3 games**. Monthly Finals are single elimination, **Bo5 sets × Bo3 games**. [O1, S3]
- Monthly Qualifiers allow a maximum of **three active players**. Monthly Finals and offline events allow a maximum of **five participants**, including a coach and substitute with administrator approval. Active players belong to one BSC roster. [O1]
- The 2026 circuit has Spring and Summer splits. Summer points are 1.5× the Spring values; offline events and regional leaderboards determine qualification. [O1]
- Rosters lock two hours before a Monthly Qualifier and remain locked through that season's Monthly Finals, subject to the offline-event roster rules. Teams have three roster changes in a year: one in Spring and two in Summer; unused Spring changes do not carry over. [O1]

#### Pre-Match Draft: scope the claim correctly

The general rulebook says maps and modes are predetermined by administrators and shared with participants, while its named **Pre-Match Draft** is explicitly for **Monthly Finals**. The offline LCQ and World Finals guides provide their own pre-match procedures. Do not describe every 2026 stage as using the same map draft. [O1, O5–O6]

For the documented Monthly Finals/offline procedure:

1. Team A picks a map from five available modes.
2. Team B picks from the remaining four modes.
3. Team A picks from three remaining modes.
4. Team B picks from two remaining modes.
5. The decider comes from the one remaining mode.

Once a map is picked, **neither team can pick another map from that mode**. Each stage excludes one of six modes; tiebreaker maps rotate by stage. Each team has 90 seconds per selection in the general pre-match procedure. For Monthly Finals, the lower-seeded team chooses whether to be Team A or Team B. [O1, O5–O6]

**Offline-event override:** the LCQ and World Finals Tournament Guides specify their own on-site pre-match procedure. In the normal flow, the higher-seeded team chooses heads or tails, and the coin-flip winner chooses Team A or Team B. The **World Finals Grand Final** instead gives the Upper Bracket team that choice; all six modes are available and each team picks **three maps**, in the sequence A(6) → B(5) → A(4) → B(3) → A(2) → B(1), before global bans. The LCQ guide lists the normal pre-match flow, not this special Grand Final section. [O5–O6]

#### Global and per-set bans

- Each team selects **two global match bans** for the entire match in the documented pre-match procedure. The general order is **B → A → A → B**. [O1, O5–O6]
- On Monthly Qualifiers Day 2, global bans are entered in the Tournament Hub; each captain has five minutes. Failure to submit means no global bans for that team. [O1]
- Before each set, the in-game Brawler Draft gives each player one set ban and one pick. [O1]
- **Primary-source limit:** the reviewed 2026 rulebook does not explicitly verify teammate duplicate-ban restrictions, opposing duplicate blind bans, post-draft teammate swaps, or the lobby-disband procedure. Those details must not be presented as official 2026 rulebook text. The 2027 rulebook does explicitly cover swaps and lobby disband, but that does not backfill 2026. [O1–O2]
- The LCQ and World Finals guides separately restrict a Brawler released within 14 days of the event for the event's duration. Do not generalize that event-specific clause to every 2026 stage without another source. [O5–O6]

#### 2026 event-specific map pools

The general BSC 2026 Summer pool is **18 maps, three per mode**, running through the World Finals. The event guides override it for LCQ/World Finals. [O1, O5–O6]

| Mode | General Summer pool |
|---|---|
| Bounty | Dry Season, Hideout, Layer Cake |
| Heist | Pit Stop, Safe Zone, Kaboom Canyon |
| Hot Zone | Ring of Fire, Open Business, Dueling Beetles |
| Brawl Ball | Triple Dribble, Pinhole Punt, Pinball Dreams |
| Gem Grab | Hard Rock Mine, Gem Fort, Crystal Arcade |
| Knockout | Goldarm Gulch, New Horizons, Out in the Open |

The LCQ and World Finals Tournament Guides use a different, event-specific 18-map pool: [O5–O6]

| Mode | LCQ / World Finals pool |
|---|---|
| Bounty | Dry Season, Hideout, Layer Cake |
| Heist | **Hot Potato**, Safe Zone, Kaboom Canyon |
| Hot Zone | Ring of Fire, Open Business, Dueling Beetles |
| Brawl Ball | Triple Dribble, **Beach Ball**, Pinhole Punt |
| Gem Grab | Hard Rock Mine, **Deathcap Trap**, Crystal Arcade |
| Knockout | Goldarm Gulch, **Belle's Rock**, Out in the Open |

Thus the event guide substitutes **Hot Potato for Pit Stop, Beach Ball for Pinball Dreams, Deathcap Trap for Gem Fort, and Belle's Rock for New Horizons**. This explains why professional records can contain maps that are absent from the general Summer list. The event guide also sets tiebreakers: **Hideout, Kaboom Canyon, Ring of Fire, Pinhole Punt, Hard Rock Mine, and Out in the Open**, with round-specific unavailable modes. [O5–O6]

The Spring pool was: [O1]

| Mode | Spring pool |
|---|---|
| Bounty | Shooting Star, Hideout, Layer Cake |
| Heist | Hot Potato, Safe Zone, Bridge Too Far |
| Hot Zone | Ring of Fire, Open Business, Dueling Beetles |
| Brawl Ball | Super Beach, Pinhole Punt, Sneaky Fields |
| Gem Grab | Hard Rock Mine, Double Swoosh, Deathcap Trap |
| Knockout | Goldarm Gulch, Belle's Rock, Out in the Open |

### 2.4 BSC 2027: published upcoming format

The official **BSC 2027 Rulebook v1.1, 17 December 2026** is available through the official rules link and Google Drive document. [O2]

- The rulebook lists **APAC, EMEA, North America, South America, and China Mainland**, with **eight teams per region**. The earlier October announcement described four main regions and left Chinese Mainland details pending; use the later rulebook for the published structure. Group Stage 1 and Group Stage 2 are round robins of Bo5 matches; mid-split playoffs are single elimination Bo5; final playoffs are a six-team double-elimination bracket with a Bo7 Grand Final. [O2, O7]
- Relegation/promotion links BSC with Brawl Stars Challengers. Leaderboard points reset at the end of each split. [O2]
- All matches use **Power Match** with **3 rounds, 1.5× preparation timers, Snake Bans on, and First Picks on**. [O2]
- Each team submits **two global bans** two hours before a scheduled match, with a rolling-schedule exception. [O2]
- **First-pick choices:** the published list specifies Set 1 → higher-seed choice; Set 2 → Set 1 loser; Set 3 → Set 2 loser; Set 4 → Set 3 loser; Set 5 → Set 4 loser. It also says each team must submit a choice for every set in advance alongside global bans. [O2]
- **Fearless Draft:** once a Brawler is played in a match, it is globally banned for the rest of the match for both teams. [O2]
- Both ban and pick phases are **visible snake formats**: Team A makes one selection, Team B makes two, Team A makes two, and so on. Players may swap Brawlers and edit loadouts after the draft. [O2]
- Lobby disband requires identical picks/bans and preservation of the original first pick. [O2]
- New Brawlers/Buffies are restricted during the split of release. A Brawler released within 14 days of Group Stage 1's first match day is restricted until the split ends; Buffies use a seven-day buffer. Administrators may impose additional restrictions. [O2]
- Maps and modes are predetermined by administrators in Tournament Overview documents. The rulebook does not provide the 2026 map-draft sequence here, and **the actual 2027 pool was not verified.** [O2]
- Slot ownership is explicitly **under review** in the rulebook. Do not treat old ownership assumptions as settled, even though an earlier October announcement described the previous ownership model. [O2, O7]

### 2.5 Side-by-side rules comparison

| System | Bans | Picks and order | Maps | Fearless/reuse | Team/eligibility notes |
|---|---|---|---|---|---|
| **Ranked, Dec 2026** | Diamond: one per player, only own team's bans visible in the community documentation. Mythic+: ban phase then ordered picks. | Bronze–Gold: picks; Diamond: ban then picks; Mythic+: Bo3 with captains and last pick. | 24-map seasonal community listing. | No Ranked Fearless clause was verified in the sources reviewed. | Power 11; 12 at Diamond; six trials; solo at Masters+. [O3, S4] |
| **BSC 2026** | Two global match bans per team in the documented pre-match procedure, B→A→A→B; Day 2 uses the Tournament Hub. One set ban per player per set. | Pre-match map draft at Monthly Finals and event guides; in-game draft each set. | Spring/Summer pools; event guides override LCQ/WF pools; WF Grand Final has a special draft. | **Not explicitly stated in the reviewed 2026 rulebook.** Do not claim a categorical reuse rule. | Three active players; coach/substitute and event-specific guides. [O1, O5–O6] |
| **BSC 2027, published** | Two global match bans; in-game snake bans; played Brawlers become global bans for the match. | Visible snake bans and picks; first-pick choices submitted in advance; swaps allowed. | Predetermined by Tournament Overview documents; actual pool unverified. | **Yes, explicitly.** | Eight teams per region, league stages, relegation/promotion; ownership under review. [O2] |


### 2.6 Eligibility and roster rules

**BSC 2026 [O1]**

- Participants must be **16 or older by registration close** for that season's Monthly Qualifiers and Monthly Finals. Accounts must be in good standing, registered to the player, and used by only one participant; account sharing is prohibited. Teams are region-locked after starting competition, and Chinese Mainland has a separate residency restriction. The rulebook's country lists control eligibility. [O1]
- Monthly Qualifiers allow three active players; Monthly Finals and offline events allow five participants with an approved coach/substitute. The three-change annual roster allowance is one in Spring and two in Summer, with no Spring carryover. [O1]

**BSC 2027 [O2]**

- Participants must reside in and/or be nationals of an eligible country; the eligible-country list is in the Brawl Stars Challengers rulebook. Participants in countries where the game is unavailable are restricted. The age requirement is **16+ by 1 February 2027 for Spring** and **16+ by 1 July 2027 for Fall**. [O2]
- Accounts must be in good standing, registered to the player, and used by only one participant; account sharing is prohibited. A team is region-locked for the rest of a Split; changing regions requires forfeiting its current spot and can lead to another region's Challengers competition in the next Split. [O2]
- A roster has three players plus an optional coach and emergency substitute. Participants generally may register to only one BSC/Brawl Esports roster, with the coach exception described in the rulebook. The allowance is one roster change between Spring and Fall; the Fall-to-next-Spring allowance is marked **TBD**, and unused changes do not carry over. Substitutes cannot join an ongoing match and must play all future matches that match day. [O2]

## 3. Roster and kit reconciliation

### 3.1 Roster count and class/rarity coverage

A community category reconciliation produced **111 current names after excluding Buzz Lightyear, who appears in Removed**, or 112 raw category entries including Buzz. This is a working reconciliation, not an official roster count; it agrees with BrawlZone's 112-entry/111-playable/one-withdrawn presentation but does not validate its ratings. [S5, S9]

The fetched Fandom class categories give the following working class counts. These labels are for roster reconciliation only; Smart Draft and other role guides use different taxonomies. [S7, S9]

| Community class | Count |
|---|---:|
| Damage Dealer | 22 |
| Tank | 16 |
| Marksman | 12 |
| Artillery | 8 |
| Controller | 21 |
| Assassin | 19 |
| Support | 13 |
| **Total** | **111** |

The fetched rarity category APIs cover 110 names: Rare 8, Super Rare 10, Epic 30, Mythic 45, Legendary 15, and Ultra 2. **Shelly** is the only current class-listed name not covered by those rarity lists, so her infobox/rarity was not independently verified in this pass. Buzz Lightyear is in Removed. Empty Common or Ultra Legendary category responses are not proof that no such Brawlers exist. [S9]

### 3.2 New and recently changed kits

Official November notes confirm the general kit names/mechanics for Thunder Frogs, Rey, and Ruby. Community pages supply the following cross-references for the others; they are not official statistics. [O3, S10]

| Brawler | Class/rarity evidence | Gadgets | Star Powers | Verification note |
|---|---|---|---|---|
| Thunder Frogs | Legendary Artillery in official notes | Double Jumpers / Soothing Shock | Leech Landing / Swamp Stomps | Official kit names/mechanics; numeric conflict below. |
| Rey | Mythic Marksman in official notes | Queen's Gambit / Rey Lopez | Clock Management / En Passant | Official kit names; synergy values conflict with older wiki summaries. |
| Ruby | Mythic Damage Dealer in official notes | Shuffle and Cut / Stack the Deck | Lucky Number / Double or Nothing | Official kit names; synergy values conflict with older wiki summaries. |
| Kaze | Ultra Assassin in community categories | Gracious Host / Hensojutsu | Advanced Techniques / Gratuity Included | Community-only pending official verification. |
| Sirius | Ultra Controller in community categories | A Starr Is Born / Master of Shadows | Dusk Runners / The Darkest Starr | Community-only pending official verification. |
| 8-Bit | Community class/rarity cross-reference | Cheat Cartridge / Extra Credits | Boosted Booster / Plugged In | No numeric attack/radius/Super claims are published here; raw infobox values were malformed or conflicting. |

### 3.3 November 11 balance text: exact changes and conflicts

The latest official balance notes located for this snapshot are dated **11 November 2026**. No December balance patch was located in this research pass. The notes themselves contain a few conflicting descriptions, so the table preserves both where necessary rather than hiding the discrepancy. [O3]

| Brawler/ability | Official November maintenance text | Reconciliation caution |
|---|---|---|
| Thunder Frogs main attack | Middle damage **1050 → 900**. | Use the maintenance value only with the patch date; do not mix it with an older kit summary. |
| Thunder Frogs Soothing Shock | Maintenance says healing **2000 → 1500**; the new-kit section still says the next triangle heals allies for **2000**. | **Unresolved in the same official page.** Verify the current in-game value before publishing a single number. |
| Thunder Frogs Leech Landing | Healing **75% → 50%**. | Official maintenance text. |
| Lou Avalanche | Freeze application **50% → 40%** in maintenance; the Buffies description says the snowball builds **50%** freeze. | Treat the current value as requiring in-game verification if a single number is needed. |
| Amber main attack | Damage **2100 → 1800**; Super charge gained from her Super **53 → 40**. | Official maintenance text. |
| Mr. P Porter Reinforcements | Now consumes ammo; cooldown **22 → 26 seconds**. | Official maintenance text; Buffies also change the kit. |
| Wendy main attack/shield | Main attack **1000 → 800**; shield gained from hits **30% → 38%** of main attack damage. | The shield percentage rises in the notes even though damage falls; quote both rather than calling it a simple nerf. |
| Rey Queen's Gambit | Cooldown **15 → 18 seconds**. | Official maintenance text. |
| Rey/Ruby Power Couple | Official new-kit text says Rey heals Ruby **800** and Ruby heals Rey **400**. | Earlier community summaries said 1600/800; this report does not treat those older values as current. |
| Chester Prankster's Surprise | Box health **2250 → 1800**. | Official maintenance text. |
| Gale North Wind Wall | Cooldown **22 → 26 seconds**; projectile redirection **30% → 20%**. | Official maintenance text. |

## 4. Current meta evidence

### 4.1 Ranked snapshots — compare methods before comparing names

| Evidence stream | Current signal | What it can support | What it cannot support |
|---|---|---|---|
| BrawlZone, 30 Dec 2026 | Chuck is listed at **55.3% adjusted Ranked win rate over 58,310 decided battles**; its page also lists Bea as top-three on 12/24 maps, Bolt 8, Mr. P 7, Hank 7, and Charlie 6. [S5] | A current Ranked snapshot and map-specific comparison. | Professional pick/ban truth, a universal tier list, or a causal counter. |
| Output Lag, updated 27 Dec 2026 | S tier: **Mr. P, Hank, Bo, Bolt, Chuck, Nita, Bibi, Juju, Jessie, Edgar**. Its “Ranked edge” is a player-relative comparison, with data from 17 Nov–15 Dec and a December check. [S8] | A transparent, player-relative Ranked-edge analysis. | Direct comparison with other sites' raw win rates or professional statistics. |
| BrawlTime, 29 Dec 2026 | Hot Zone lists **Damian, Chuck, Bo** as strongest; Knockout lists **Thunder Frogs, Vince, Pearl**. [S6] | Mode-specific observational hypotheses. | Causal trio win rates, professional meta conclusions, or a single cross-site ranking. |

**Synthesis [I]:** use professional records to understand what top teams were protecting, use Ranked data to understand what your lobby is likely to field, and use mechanics/map geometry to decide what to do with the remaining picks. Do not average these sources into one tier list.

### 4.2 World Finals 2026 event-presence table

Liquipedia's rendered table reports **92 games played**. This is a game count, not the event guide's 24-match count. Picks are games in which the Brawler was picked; bans include team and global bans. W–L is the record in games picked. These are community-compiled event records, not official league statistics. [O4, S1]

| Brawler | Picks | W–L | Bans | Picks + bans |
|---|---:|---:|---:|---:|
| Ruffs | 24 | 9–15 | 17 | 41 |
| Chester | 23 | 12–11 | 7 | 30 |
| Gus | 22 | 11–11 | 2 | 24 |
| Surge | 18 | 10–8 | 26 | 44 |
| Brock | 18 | 11–7 | 13 | 31 |
| 8-Bit | 16 | 8–8 | 27 | 43 |
| Lou | 12 | 5–7 | 63 | 75 |
| Amber | 10 | 2–8 | 44 | 54 |
| Melodie | 6 | 3–3 | 28 | 34 |

The source also displays separate `B` and `GB` columns. For context, Lou's row shows total bans `63`, `B=36`, and `GB=30`; Melodie's row shows `28`, `B=11`, and `GB=17`. Do not add subcolumns to reconstruct the displayed total without the page's definitions. A high ban total should be interpreted with the event's ban procedure, not as a strength rating. [S1]

### 4.3 LCQ 2026 event-presence table

The LCQ table's denominators are 60 games (for example, Gus has 30 picks = 50%, and Amber has 60 pick-or-ban appearances = 100%). [S2]

| Brawler | Picks | W–L | Bans | Picks + bans |
|---|---:|---:|---:|---:|
| Gus | 30 | 15–15 | 19 | 49 |
| Surge | 16 | 10–6 | 9 | 25 |
| 8-Bit | 16 | 9–7 | 8 | 24 |
| Mina | 13 | 10–3 | 5 | 18 |
| Wendy | 13 | 7–6 | 19 | 32 |
| Nori | 13 | 10–3 | 13 | 26 |
| Shade | 2 | 0–2 | 33 | 35 |
| Amber | 1 | 1–0 | 59 | 60 |

Amber's row shows 59 total ban appearances, with `B=59` and `GB=0` in the source's columns. That is a striking event-specific result, but it is not a permanent ban-rate forecast. [S2]

## 5. Map-by-map drafting workbook

### How to use this table

The map names below are the Season 52 Ranked pool. The three names are a **BrawlZone snapshot** of the highest map-specific results on its live Ranked page, not official recommendations and not causal counters. The site compares each Brawler with its own overall Ranked form; individual Brawler samples can be much smaller than the map sample. Live pages refreshed between checks, so treat ordering as approximate and re-check before a practice session. [S4–S5]

The final column is a question to answer during preparation, not a claimed map fact. [I]

| Mode | Map | BrawlZone top-three snapshot | Drafting question |
|---|---|---|---|
| Gem Grab | Double Swoosh | Bolt, Rosa, Bo | Can your frontline hold the gem lanes without giving up cross-map pressure? |
| Gem Grab | Gem Fort | Bolt, Bea, Bo | Who controls the central gem route and can answer area denial? |
| Gem Grab | Hard Rock Mine | Bolt, Bea, Mr. P | Can you contest the objective without overcommitting to one lane? |
| Gem Grab | Undermine | Bolt, Bea, Mr. P | Do you have a plan for the map's cover and vertical routes? |
| Heist | Bridge Too Far | Sam, Nori, 8-Bit | Can you protect the safe while punishing overextension? |
| Heist | Hot Potato | Bibi, Melodie, Hank | Who can hold the ball carrier and reset the objective? |
| Heist | Kaboom Canyon | Bea, Nori, Melodie | Can your team rotate between objectives without losing the safe? |
| Heist | Safe Zone | Bea, Chuck, Nori | Do you have enough sustained damage to contest the safe? |
| Bounty | Dry Season | Mr. P, Bolt, Hank | Can you win the bounty without leaving the backline exposed? |
| Bounty | Hideout | Bolt, Mr. P, Vince | Can you control cover and prevent flank picks? |
| Bounty | Layer Cake | Bolt, Mr. P, Charlie | Can your team rotate across the map's objectives? |
| Bounty | Shooting Star | Mr. P, Bolt, Charlie | Who can pressure the bounty while avoiding long-range counterplay? |
| Brawl Ball | Center Stage | Bea, Jacky, Rosa | Can you escort the ball and protect the goalkeeper? |
| Brawl Ball | Pinball Dreams | Hank, Bea, Charlie | Can you create goal pressure without giving up defensive resets? |
| Brawl Ball | Sneaky Fields | Bea, Rosa, Charlie | Can you use cover to flank without losing the ball carrier? |
| Brawl Ball | Triple Dribble | Bea, Thunder Frogs, Charlie | Do you have a plan for multiple ball routes and goal defense? |
| Hot Zone | Dueling Beetles | Chuck, Bea, Hank | Can you hold the zone without being forced into a bad fight? |
| Hot Zone | Open Business | Hank, Bea, Chuck | Can you control space and prevent easy zone resets? |
| Hot Zone | Parallel Plays | Chuck, Juju, Hank | Do you have answers to cross-map pressure and rotations? |
| Hot Zone | Ring of Fire | Chuck, Bea, Bo | Can you punish enemies who leave the zone? |
| Knockout | Belle's Rock | Thunder Frogs, Trunk, Edgar | Can you secure picks while protecting your own targets? |
| Knockout | Flaring Phoenix | Edgar, Thunder Frogs, Pearl | Can your team chase and finish without overextending? |
| Knockout | New Horizons | Thunder Frogs, Pearl, Hank | Can you control rotations and prevent a clean pick? |
| Knockout | Out in the Open | Charlie, Mr. P, Brock | Can your ranged pressure be answered without losing positioning? |

**Sample-size warning:** individual pages show that some top-three names have small pick samples—for example, Trunk on Belle's Rock had only 170 decided battles in one fetched page, and Hank on New Horizons had 517. Do not turn those names into “hard counters.” [S5]

## 6. Counter and composition framework

### 6.1 Use roles as shorthand, not as a universal counter chart

Smart Draft uses a community role model with antitank, tank, assassin, control, support, sniper, thrower, damage, and gem-carry roles. Its heuristic says antitanks can pressure tanks/assassins, tanks can pressure control, assassins can punish fragile backliners/control, and throwers can hit antitanks/control from behind walls but are fragile. This is a useful drafting lens, not an official or measured matchup matrix. [S7]

A practical counter check should ask:

- Can the enemy reach my damage dealer, or do I have enough frontline and escape tools?
- Do I have a way to answer a tank, a wall-breaker, a long-range sniper, or a thrower?
- Does the proposed counter actually fit this map and objective?
- Is the counter complete on the current patch, including its Gadgets, Star Powers, and relevant Hypercharge/Buffies?

### 6.2 Map geometry and pick order

Smart Draft's secondary guide describes closed maps as rewarding short-range burst, open maps as rewarding range, and wall-breakers as reducing the safety of cover. These are hypotheses to test against the actual map, not universal rules. [S7]

In standard Ranked Mythic+ order, the first pick has maximum information disadvantage; the last pick sees the other five Brawlers and cannot be answered by another enemy pick. That makes situational picks safer late, but it does not make them automatically strong. In BSC 2027, visible snake drafting and Fearless Draft change the information and reuse value again; do not import the Ranked heuristic unchanged. [S4, S7, O2]

### 6.3 Composition checklist

Before confirming a team, write down:

1. **Objective plan:** how will the team score or hold the objective?
2. **Space plan:** who controls the important lanes, cover, and rotations?
3. **Damage plan:** who can finish the enemy and answer tanks?
4. **Defense plan:** who can stop an assassin, thrower, or sniper?
5. **Sustain/escape plan:** what prevents a bad engage from becoming a lost objective?
6. **Answer plan:** what answers the opponent's two biggest threats?
7. **Loadout plan:** are all three Brawlers legal and fully built for the current system?

### 6.4 Four hypothetical draft scenarios [I]

These are practice prompts, not measured tier recommendations:

- **Heist:** choose a frontline that can protect the safe, a damage option that can contest it, and a mobile answer to a dive. Avoid drafting three fragile ranged options without a way to hold the objective.
- **Gem Grab:** choose area control and a gem-carrying plan, then add an answer to enemy dives. Do not take three controllers merely because they appear in a map's top-three list.
- **Knockout:** prioritize a pickable frontline, sustain, and a burst answer. An early thrower or fragile assassin is a larger risk when the opponent still has picks remaining.
- **Brawl Ball:** choose a goal-defense plan, a ball carrier, and a rotation option. A high win-rate Brawler with no defensive role can still lose the map.

## 7. Professional case study: 2026 World Finals Grand Final

NAVI beat FUT **4–3** in the Grand Final. NAVI began with the upper-bracket one-set advantage; the six played sets split **3–3**, so the advantage is essential to understanding the final score. The event was a 12-team World Finals with a Bo7 Grand Final. [O4–O5, S3]

| Played set | Map | Winner and set score |
|---:|---|---|
| 1 | Hard Rock Mine | NAVI 2–0 |
| 2 | Pinhole Punt | FUT 2–1 |
| 3 | Layer Cake | FUT 2–1 |
| 4 | Open Business | FUT 2–0 |
| 5 | Out in the Open | NAVI 2–1 |
| 6 | Safe Zone | NAVI 2–1 |

The map draft gave NAVI **Pinhole Punt, Open Business, and Safe Zone**, and FUT **Hard Rock Mine, Layer Cake, and Out in the Open**. Global bans were **NAVI: Amber/Rico** and **FUT: Griff/8-Bit**. [S3]

**Interpretation [I]:** the Grand Final illustrates why map denial, global bans, and set drafts should be analyzed together. It does not support saying that Lou was a played Grand Final lineup; Lou's 63 World Finals bans are event-wide figures, while the Grand Final record separately lists the lineups and bans. VOD: <https://www.youtube.com/live/CEEFBI6bI5w?t=19735s>. [S1, S3]

## 8. Deliberate practice plan

### 8.1 A 45–60 minute weekly session

1. **10 minutes — map review:** choose one map per mode. Write the objective, important cover/rotation, likely win condition, and one Brawler or role that answers it. Verify the current map rather than relying on a live site's label.
2. **15 minutes — draft drills:** practice first pick, last pick, a ban phase, and the BSC 2027 snake/Fearless sequence. Say the pick order aloud and record what information each decision had.
3. **20 minutes — implementation:** play one map/mode with two different lineups. Record objective score, deaths, damage, healing, and the moment the plan broke.
4. **10 minutes — review:** compare one professional pick/ban in context. Write down what the draft was protecting, not just whether the Brawler won. [I; S1–S3]

### 8.2 Draft review template

| Field | What to record |
|---|---|
| System | Ranked, BSC 2026 stage/event, or BSC 2027 |
| Map/mode and patch | Exact current rotation and balance date |
| Pick order | First/last/snake position and remaining enemy picks |
| Bans | Global versus set ban; who chose each ban |
| Composition | Objective plan and roles actually needed |
| Loadout | Power level, Gadgets, Star Powers, Hypercharge/Buffies where applicable |
| Counter logic | Which enemy threat each pick/ban answered |
| Outcome and lesson | What happened, what to repeat, what to change |

### 8.3 Scenario drills

- **Ranked Bronze–Gold:** practice picking without a Diamond ban phase; do not assume a ban screen exists. [S4]
- **Ranked Diamond:** practice the own-team-only ban visibility and 12-Brawler eligibility requirement. [O3, S4]
- **Ranked Mythic+:** rehearse the six-pick sequence and the information advantage of the last pick. [S4, S7]
- **BSC 2026:** separate global match bans from the one set ban per player; do not apply the 2027 Fearless rule retroactively. [O1–O2]
- **BSC 2027:** track every played Brawler as a match-long lockout and rehearse the documented post-draft swap/disband procedure. [O2]

## 9. Research limits and unresolved items

- **2026 reuse/Fearless:** the reviewed rulebook does not explicitly state a categorical “every Brawler may be reused” or “no Fearless Draft” rule. This report deliberately does not make that claim. [O1–O2]
- **2026 duplicate bans/swaps/disband:** those details are not verified by the primary rulebook text reviewed here. Secondary descriptions and match records are not a substitute for an official clause. [O1, S3–S4]
- **2027 map pool:** the rulebook refers to Tournament Overview documents; no official 2027 map list was verified. Third-party articles claiming a January–February pool were not used as evidence. [O2, C1]
- **Kit numbers:** Thunder Frogs Soothing Shock and Lou Avalanche have conflicting text within the November notes; Rey/Ruby synergy values differ from older community summaries. No December balance patch was located in this research pass. Verify current in-game values before publication as a definitive kit reference. [O3, S10]
- **Roster:** the 111-name count and class/rarity tables are community reconciliations, not an official roster API. Shelly's rarity was not independently verified; empty category responses are not evidence of absence. [S9]
- **Statistics:** BrawlZone, BrawlTime, Output Lag, and Smart Draft use different samples and models. Their labels and arrows disagree; none is a causal counter matrix or professional pick/ban dataset. BrawlTime can also show rotations outside the Season 52 list; those pages were not used to alter the pool. [S4–S8]
- **Dynamic event tables:** search-index snippets can conflict with the rendered tables. The tables above use the rendered Liquipedia API pages; re-check both live pages before publication. [S1–S2]
- **Excluded numeric dataset:** the DB85656/Noff dataset was inspected but had anomalous generated values and no usable `src/data/loadouts.js`; it was not used as numeric evidence. [S12]

## 10. Research Sources

Sources below were accessed, fetched, or inspected for this snapshot on **30 December 2026**, unless a publication/update date is stated. Official rules control; community sources are labeled accordingly.

| ID | Source | Used for | Class |
|---|---|---|---|
| **O1** | [Brawl Stars Championship 2026 Rulebook v1.7](https://assets.blast.tv/rulebook/Brawl_Stars_Championship_2026.pdf), 29 July 2026 | 2026 participation eligibility, formats, rosters, Spring/Summer pools, Monthly Finals draft, global/set bans | Official |
| **O2** | [BSC 2027 rules](https://supr.cl/bscrules) / [Google Drive copy](https://drive.usercontent.google.com/download?id=1fvmW0QrSkG4ygq-rcSAdY0zvYs9pX08_&export=download), Rulebook v1.1, 17 December 2026 | 2027 eligibility/rosters, league, Power Match, Fearless Draft, snake draft, swaps, release restrictions; map-pool reference | Official |
| **O3** | [Release Notes November 2026](https://supercell.com/brawlstars/en/blog/game-updates/release-notes-november-2026/), 11 November 2026 | Ranked Refresh, new kits, balance changes, Buffies, BSC qualification change | Official |
| **O4** | [Brawl Stars World Finals Format](https://supercell.com/brawlstars/en/blog/esports/brawl-stars-world-finals-format/), 29 July 2026 | 2026 World Finals event format and Grand Final advantage | Official |
| **O5** | [World Finals Tournament Guide](https://drive.usercontent.google.com/download?id=1Yza3o9CjKd9kUmhyThd_LIt537huoDAd&export=download), v1.0, 29 July 2026 | Event pool, map draft, Grand Final sequence, global bans, release restriction | Official |
| **O6** | [LCQ Tournament Guide](https://drive.usercontent.google.com/download?id=1LRpyirRtnsOvLu_BqyWXEu8tH0l72jME&export=download) | LCQ procedure, event pool, restrictions, China-specific skin bans | Official |
| **O7** | [Your Path to BSC 2027](https://supercell.com/brawlstars/en/blog/esports/your-path-to-bsc-2027/), 1 October 2026 | Invitations, Invitational, Challengers pathway; earlier ownership statement | Official |
| **O8** | [How to Compete](https://event.supercell.com/brawlstars/en/how-to-compete) | Current Championship Challenge/Challengers pathway | Official |
| **S1** | [World Finals 2026 Additional Data and Statistics](https://liquipedia.net/brawlstars/Brawl_Stars_World_Finals/2026/Additional_Data_and_Statistics) | 92-game pick/ban/win table and ban breakdown | Community event records |
| **S2** | [LCQ 2026 Additional Data and Statistics](https://liquipedia.net/brawlstars/Brawl_Stars_Championship/2026/Last_Chance_Qualifier/Additional_Data_and_Statistics) | LCQ pick/ban/win table and 60-game denominators | Community event records |
| **S3** | [World Finals 2026 match records](https://liquipedia.net/brawlstars/Brawl_Stars_World_Finals/2026) and [LCQ 2026 match records](https://liquipedia.net/brawlstars/Brawl_Stars_Championship/2026/Last_Chance_Qualifier) | Grand Final maps, scores, global bans, VOD links, format cross-check | Community event records |
| **S4** | [Fandom Ranked page](https://brawlstars.fandom.com/wiki/Ranked) and raw wikitext | Season 52 maps/trials, rank-band draft details, timers, outdated-Elo warning | Community wiki |
| **S5** | [BrawlZone Ranked Season 52](https://brawlzone.net/ranked) and individual map pages | Live Ranked/map snapshots and sample-size caveats | Community statistics |
| **S6** | [BrawlTime mode pages](https://brawltime.ninja/tier-list/mode/knockout) and related map pages | Mode/map observational leaders and sample caveats | Community statistics |
| **S7** | [Smart Draft Ranked guide](https://smartdraftassistant.com/ranked-draft-guide), updated 16 October 2026, and [roles guide](https://smartdraftassistant.com/roles) | Pick-order, role, and map-geometry heuristics | Secondary interpretation |
| **S8** | [Output Lag December 2026 tier list](https://outputlag.com/guides/brawl-stars-tier-list/) | Player-relative Ranked-edge snapshot | Community statistics |
| **S9** | [Fandom Brawlers category](https://brawlstars.fandom.com/wiki/Category:Brawlers), class/rarity category APIs | Working roster/class/rarity reconciliation | Community wiki |
| **S10** | Fandom individual Brawler pages, including [8-Bit](https://brawlstars.fandom.com/wiki/8-Bit), [Thunder Frogs](https://brawlstars.fandom.com/wiki/Thunder_Frogs), [Rey](https://brawlstars.fandom.com/wiki/Rey), [Ruby](https://brawlstars.fandom.com/wiki/Ruby), [Kaze](https://brawlstars.fandom.com/wiki/Kaze), and [Sirius](https://brawlstars.fandom.com/wiki/Sirius) | Kit-name cross-references and unresolved infobox conflicts | Community wiki |
| **S11** | [TrophyCoach Ranked guide](https://trophycoach.com/brawl-stars/guides/brawl-stars-ranked-mode-guide) and [2026 map-pool guide](https://trophycoach.com/brawl-stars/guides/brawl-stars-competitive-map-pool-2026) | Secondary cross-check only; not used to override official rulebooks | Secondary |
| **S12** | [DB85656 dataset](https://github.com/DB85656/DB85656) | Inspected and rejected for numeric/loadout evidence because of anomalies and missing loadout file | Excluded dataset |
| **C1** | [Third-party BSC 2027 article](https://timesaver.gg/blog/brawl-stars-championship-2027) | Search-result excerpt inspected; it claims a 2027 pool, but the linked official Tournament Overview was not verified; not used for the map list | Unverified secondary claim |

---

**Maintenance note:** before using this as a current tier list, re-check the official release notes and the applicable Tournament Overview. Before using it as a rules reference, re-read the exact stage/event guide. The safest durable lesson is to preserve the evidence label and the context with every draft decision.
