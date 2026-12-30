import { LearningModule } from '../types/domain';

export const LEARNING_MODULES: LearningModule[] = [
  {
    id: 'mod-1',
    number: 1,
    title: 'Drafting Fundamentals',
    subtitle: 'Why drafting is problem solving, not memorizing tier lists.',
    difficulty: 'beginner',
    topics: ['composition-balance', 'map-interpretation'],
    estimatedMinutes: 6,
    corePrinciple:
      'Every pick should solve a concrete problem posed by the map, the game mode, or the enemy team—never just chase a high-ranked comfort pick.',
    diagramKind: 'draft-loop',
    diagramCaption: 'Click each step of the drafting decision loop to inspect the question strong drafters ask before locking in.',
    sections: [
      {
        title: 'The Four Questions Before Every Pick',
        body: 'Strong drafters follow a repeatable reasoning loop so they remain calm on unfamiliar maps or patches. Before you lock any Brawler, run through four checks:',
        bullets: [
          'Objective check: How does this mode win (hold mid, score goals, burn safe, protect blue star)?',
          'Terrain check: Do walls, bushes, and sightlines help or punish my Brawler’s attack?',
          'Team check: What job is still missing on my roster (range, DPS, control, frontline, peel)?',
          'Response check: What can the enemy still pick afterward to punish this choice?',
        ],
      },
      {
        title: 'Why Tier Lists Mislead Players',
        body: 'A universally strong Brawler can still lose hard when drafted in the wrong slot or alongside teammates who share the exact same weakness. Drafting creates interactions, not standalone power rankings.',
        example: {
          title: 'Strong Brawler, Wrong Context',
          mapOrMode: 'Shooting Star · Bounty',
          explanation:
            'Even when Tanks or Throwers feel dominant on closed maps, locking them on Shooting Star surrenders neutral control to Marksmen who never allow them to cross midfield.',
        },
      },
    ],
    realisticScenario: {
      title: 'Opening Decision on an Unfamiliar Map',
      modeId: 'gem-grab',
      mapId: 'hard-rock-mine',
      context: 'You are Blue Team with 1st Pick. Both teams banned out a few popular controllers. You want a pick that stays useful no matter how Red responds.',
      bluePicks: [],
      redPicks: [],
      question: 'What quality matters most in this 1st Pick slot?',
      insight:
        'Flexibility and low counter-vulnerability. A versatile pick like Gene or Belle lets you stay playable into almost any Red response, whereas a narrow specialist like Frank or Tick immediately invites a brutal counter.',
    },
    knowledgeChecks: [
      {
        id: 'm1-q1',
        topic: 'composition-balance',
        prompt: 'What is the most reliable habit to develop for drafting on maps you have never practiced?',
        options: [
          {
            id: 'a',
            label: 'Read terrain traits (sightlines, walls, bushes) and match them to the mode objective',
            outcome: 'strong',
            feedback: {
              yourDecision: 'Read terrain traits and match them to the mode objective.',
              outcome: 'strong',
              identifiedCorrectly: [
                'Transfers seamlessly across new maps and balance patches.',
                'Connects map geometry directly to what Brawlers must accomplish.',
              ],
              overlooked: ['Still verify enemy response options once picks begin.'],
              whyItMatters: 'Memorized tier lists break when maps rotate or patches hit, while terrain reading always identifies viable archetypes.',
              alternativeDecisions: ['Reviewing general role balance alongside terrain traits is equally valuable.'],
              generalLesson: 'Read the map first, the mode objective second, and individual Brawler matchups third.',
            },
          },
          {
            id: 'b',
            label: 'Always pick your highest-mastery Brawler regardless of the map',
            outcome: 'weak',
            feedback: {
              yourDecision: 'Always pick your highest-mastery Brawler regardless of the map.',
              outcome: 'weak',
              identifiedCorrectly: ['Mechanical comfort does reduce execution errors under pressure.'],
              overlooked: [
                'Extreme range or terrain mismatches override mechanical comfort.',
                'Forcing one Brawler into hard counters puts extra burden on both teammates.',
              ],
              whyItMatters: 'Even expert players lose lanes when their Brawler literally cannot reach or damage the opposing comp.',
              alternativeDecisions: ['Keep a small flexible pool (3–4 roles) so comfort aligns with terrain needs.'],
              generalLesson: 'Comfort decides close matchups—it does not erase fundamental map disadvantages.',
            },
          },
          {
            id: 'c',
            label: 'Copy the most popular pro pick from the last tournament',
            outcome: 'viable',
            feedback: {
              yourDecision: 'Copy the most popular pro pick from the last tournament.',
              outcome: 'viable',
              identifiedCorrectly: ['Pro picks usually respect the map’s terrain and win conditions.'],
              overlooked: [
                'Pro picks often rely on specific bans, team synergies, or coordinated peel absent in solo queue.',
                'Copying without knowing *why* leaves you unable to adapt when banned.',
              ],
              whyItMatters: 'A pro draft choice only works inside the full draft context that enabled it.',
              alternativeDecisions: ['Study the structural role the pro pick filled, then apply that reasoning directly.'],
              generalLesson: 'Learn the job behind a pro pick, not just the Brawler’s name.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'mod-2',
    number: 2,
    title: 'Game Modes and Maps',
    subtitle: 'How the objective and map geometry redefine Brawler value.',
    difficulty: 'beginner',
    topics: ['map-interpretation'],
    estimatedMinutes: 7,
    corePrinciple:
      'Never draft for a game mode’s stereotype alone—Backyard Bowl is Brawl Ball, yet plays like an open mid-range sniper pitch.',
    diagramKind: 'map-geometry',
    diagramCaption: 'Toggle map geometry traits to see which tactical attributes rise or fall in priority.',
    sections: [
      {
        title: 'Two Axes: Objective + Geometry',
        body: 'Every map combines a Mode Objective (why you fight) with Map Geometry (where and how you fight). A Brawler must satisfy both axes.',
        bullets: [
          'Long Sightlines + Open Mid: Marksmen and long-range Controllers dominate neutral trades.',
          'Dense Bushes: Vision scouts, close-range burst, and Tanks gain huge threat value.',
          'Heavy Walls & Chokes: Artillery and ricochet threats control space—unless broken early.',
          'Breakable Cover: Wall-breakers turn closed maps into open lanes halfway through the match.',
        ],
      },
      {
        title: 'Mode Traps to Avoid',
        body: 'Players often default to "Tanks in Brawl Ball" or "Snipers in Knockout" without checking the actual layout.',
        example: {
          title: 'Two Opposite Brawl Ball Maps',
          mapOrMode: 'Sneaky Fields vs Backyard Bowl',
          explanation:
            'On Sneaky Fields, thick bushes and front-goal walls let Tanks/Rosa/Shelly thrive. On Backyard Bowl, wide open lanes punish short-range Tanks and reward Marksmen like Belle or Brock.',
        },
      },
    ],
    realisticScenario: {
      title: 'Reading Heist Beyond Raw Safe DPS',
      modeId: 'heist',
      mapId: 'safe-zone',
      context: 'Red Team locks Bull assuming "Heist needs high safe damage." You are evaluating how Blue Team should interpret Safe Zone.',
      bluePicks: [],
      redPicks: ['bull'],
      question: 'Why does Safe Zone expose a pure short-range tank?',
      insight:
        'Safe Zone features wide water chokes and a long open central corridor. High-range safe-pressurers like Brock, Colt, or Belle keep Bull pinned behind midfield so he rarely reaches the safe alive.',
    },
    knowledgeChecks: [
      {
        id: 'm2-q1',
        topic: 'map-interpretation',
        prompt: 'On a Brawl Ball map with minimal walls and long open sightlines (Backyard Bowl), which adjustment makes the most sense?',
        options: [
          {
            id: 'a',
            label: 'Prioritize longer range, space control, and dodging speed over heavy melee tanks',
            outcome: 'strong',
            feedback: {
              yourDecision: 'Prioritize longer range, space control, and dodging speed.',
              outcome: 'strong',
              identifiedCorrectly: [
                'Matches the actual sightline geometry instead of the Brawl Ball stereotype.',
                'Prevents getting poked down before reaching midfield.',
              ],
              overlooked: ['Still keep at least one tool to score or stop fast ball advances.'],
              whyItMatters: 'You cannot walk a ball into the goal if enemies outrange and eliminate you before midfield.',
              alternativeDecisions: ['Pairing one durable protector with two ranged controllers is also viable.'],
              generalLesson: 'Let the map decide your range; let the mode decide your objective duties.',
            },
          },
          {
            id: 'b',
            label: 'Stack two short-range tanks because Brawl Ball always rewards goal-line pressure',
            outcome: 'weak',
            feedback: {
              yourDecision: 'Stack two short-range tanks for Brawl Ball stereotypes.',
              outcome: 'weak',
              identifiedCorrectly: ['Recognizes that objective pressure and HP matter in Brawl Ball.'],
              overlooked: [
                'Open lanes give melee tanks almost zero safe approach cover.',
                'Enemies freely farm Supers off approaching tanks.',
              ],
              whyItMatters: 'Mode stereotypes fail hard on outlier maps like Backyard Bowl.',
              alternativeDecisions: ['Save double-tank pressure for bush-heavy maps like Sneaky Fields—and only into low anti-tank DPS.'],
              generalLesson: 'Map geometry frequently overrides a mode’s default reputation.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'mod-3',
    number: 3,
    title: 'Map Control and Lane Matchups',
    subtitle: 'Understanding the Left–Mid–Right structure and winning pinch angles.',
    difficulty: 'beginner',
    topics: ['map-interpretation', 'composition-balance'],
    estimatedMinutes: 7,
    corePrinciple:
      'Most 3v3 Brawl Stars maps divide into three lanes. You do not need to win every single lane—you need a clear plan to win two or pinch the mid.',
    diagramKind: 'lane-matchup',
    diagramCaption: 'Click a lane (Left, Mid, Right) to explore its role in creating pinch pressure.',
    sections: [
      {
        title: 'The Mid Role vs Side Lanes',
        body: 'In three-lane modes (especially Gem Grab and open Brawl Ball/Bounty maps), lane identity shapes draft priorities.',
        bullets: [
          'Mid lane: Usually benefits from range, sustain, scouting, or safe retreat tools (e.g., Gene, Belle, Byron, Piper).',
          'Side lanes (Flanks): Usually handle duels, aggression, bush control, or wall-peeks (e.g., Stu, Sandy, Rico, Spike, Nita).',
          'Cross-pressure (Pinching): When one side lane wins early, they step inward to turn enemy mid into a 2v1.',
        ],
      },
      {
        title: 'Lane Swapping as a Tactical Answer',
        body: 'Drafting is not locked to spawn spots. If your side lane has a terrible matchup against the enemy flank, teams swap lanes after kickoff to hunt favorable 1v1s.',
        example: {
          title: 'Avoiding a Bad Wall Duel',
          mapOrMode: 'Hard Rock Mine · Gem Grab',
          explanation:
            'If you draft Colt into an enemy Rico holding a walled flank, consider rotating Colt toward mid or breaking the opposite bush wall so your tank/controller pins Rico.',
        },
      },
    ],
    realisticScenario: {
      title: 'Missing Side-Lane Pressure',
      modeId: 'gem-grab',
      mapId: 'double-swoosh',
      context: 'Blue Team drafts Piper + Belle + Byron on Double Swoosh. Each Brawler is individually accurate and strong at long range.',
      bluePicks: ['piper', 'belle', 'byron'],
      redPicks: ['sandy', 'rosa'],
      question: 'Why does Blue lose map control even with high individual range?',
      insight:
        'None of Blue’s picks can safely scout or contest dense side-lane bushes. Sandy and Rosa walk forward through grass and collapse on the immobile mid simultaneously.',
    },
    knowledgeChecks: [
      {
        id: 'm3-q1',
        topic: 'map-interpretation',
        prompt: 'If you have drafted a strong long-range mid (like Gene) on Hard Rock Mine, what should your side lanes prioritize?',
        options: [
          {
            id: 'a',
            label: 'Duel-winning lanes with burst, vision, or pressure to punish flanks and confirm pulls',
            outcome: 'strong',
            feedback: {
              yourDecision: 'Pair mid with duel-winning side lanes that bring burst/vision.',
              outcome: 'strong',
              identifiedCorrectly: [
                'Covers Gene’s lower solo DPS and keeps flank bushes contested.',
                'Creates winning 2v1 pinch setups toward the gem mine.',
              ],
              overlooked: ['Check whether one lane also needs anti-tank insurance.'],
              whyItMatters: 'A great mid collapses instantly if both side lanes lose bush control and allow pinches.',
              alternativeDecisions: ['A hybrid lane like Spike + controller like Sandy balances both control and burst.'],
              generalLesson: 'Build your lanes as a cooperative system: control mid, pressure flanks, finish together.',
            },
          },
          {
            id: 'b',
            label: 'Two more passive chip/support picks so nobody ever dies',
            outcome: 'weak',
            feedback: {
              yourDecision: 'Add two more passive chip/support picks.',
              outcome: 'weak',
              identifiedCorrectly: ['Respects the value of staying alive in Gem Grab.'],
              overlooked: [
                'Zero kill threat lets enemy tanks walk directly into mid.',
                'Gene pulls lose payoff if teammates cannot burst the pulled enemy.',
              ],
              whyItMatters: 'Staying alive without damage threat slowly gives up 100% of the map.',
              alternativeDecisions: ['Keep at most one pure chip/utility mid and pair with decisive DPS.'],
              generalLesson: 'Passive control only holds space if teammates can punish enemies who walk into it.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'mod-4',
    number: 4,
    title: 'Brawler Roles and Team Composition',
    subtitle: 'Balancing range, damage profile, survivability, and objective duties.',
    difficulty: 'intermediate',
    topics: ['composition-balance'],
    estimatedMinutes: 8,
    corePrinciple:
      'Think in *functions*, not class labels. A healthy team composition covers DPS, space control, range fit, and answer tools against enemy win conditions.',
    diagramKind: 'comp-triangle',
    diagramCaption: 'Explore how Frontline/Pressure, Control/Vision, and Damage/Finisher functions support one another.',
    sections: [
      {
        title: 'Functional Checklist for a 3-Brawler Comp',
        body: 'Two teams with completely different class tags can both be balanced if their functional roles complement each other:',
        bullets: [
          'Damage Threat: Can you kill high-HP targets or destroy the Heist safe before time runs out?',
          'Space & Control: Can you push enemies out of grass, chokes, or the Hot Zone?',
          'Survivability / Presence: Who stands forward to claim gems, push the ball, or absorb poke?',
          'Structural Utility: Do you need wall-break, bush-scouting, anti-heal, or peel?',
        ],
      },
      {
        title: 'Classic Imbalanced Draft Traps',
        body: 'Most solo-ranked draft losses happen because all three players stack the same function.',
        example: {
          title: 'The Zero-DPS Trap',
          mapOrMode: 'Gem Grab / Hot Zone',
          explanation:
            'Drafting Gene + Poco + Tick gives high poke, healing, and annoyance—but zero burst DPS. Any Tank or fast Assassin simply absorbs the poke and walks over the objective.',
        },
      },
    ],
    realisticScenario: {
      title: 'Completing a Balanced Trio',
      modeId: 'brawl-ball',
      mapId: 'sneaky-fields',
      context: 'Blue Team has Rosa (tank pressure) and Poco (healing sustain). You hold the final pick.',
      bluePicks: ['rosa', 'poco'],
      redPicks: ['shelly', 'emz'],
      question: 'Why does picking a second pure tank create disaster here?',
      insight:
        'Enemy Shelly and Emz already counter grouped close-range tanks. Adding a third short-range/tank slot hands Red effortless Super charging. Blue needs range, wall-break, or poke (e.g., Brock, Stu, or Spike) to pressure Shelly/Emz outside their comfort range.',
    },
    knowledgeChecks: [
      {
        id: 'm4-q1',
        topic: 'composition-balance',
        prompt: 'A team has Gene (chip/pull), Barley (area control over walls), and Byron (range/heal). What critical weakness does this composition share?',
        options: [
          {
            id: 'a',
            label: 'Low burst/anti-tank DPS and weak close-range defense against aggression',
            outcome: 'strong',
            feedback: {
              yourDecision: 'Identified low anti-tank DPS and poor anti-dive defense.',
              outcome: 'strong',
              identifiedCorrectly: [
                'Spots that all three slots are low-HP poke/utility archetypes.',
                'Recognizes that neither assassins nor high-HP tanks fear quick retaliation.',
              ],
              overlooked: ['Keep an eye on wall-break too, since Barley loses value if walls fall.'],
              whyItMatters: 'An enemy last-pick Mortis, Edgar, or sustained tank rush can overwhelm this trio before chip kills add up.',
              alternativeDecisions: ['Swapping one slot for Spike, Shelly, or Buster dramatically stabilizes defense.'],
              generalLesson: 'Audit your team for one glaring shared vulnerability before locking your third slot.',
            },
          },
          {
            id: 'b',
            label: 'Not enough healing or long-range poke',
            outcome: 'weak',
            feedback: {
              yourDecision: 'Thought the team lacked healing or long-range poke.',
              outcome: 'weak',
              identifiedCorrectly: ['Reviewed team sustain and range stats.'],
              overlooked: [
                'Gene + Byron already deliver strong healing and poke.',
                'Barley adds area harassment; the real gap is burst DPS and anti-aggression.',
              ],
              whyItMatters: 'Adding more poke or heal amplifies an already one-dimensional weakness.',
              alternativeDecisions: ['Prioritize anti-tank or anti-dive damage instead.'],
              generalLesson: 'Fix the thinnest link in your composition, not the strongest one.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'mod-5',
    number: 5,
    title: 'Counters and Counter-Counters',
    subtitle: 'Avoiding the trap of tunnel-visioning on one enemy Brawler.',
    difficulty: 'intermediate',
    topics: ['counter-selection', 'opponent-adaptation'],
    estimatedMinutes: 8,
    corePrinciple:
      'Every hard counter usually introduces a new weakness. Draft *soft* or *map-respecting* counters early, and reserve brittle hard counters for late picks.',
    diagramKind: 'counter-cycle',
    diagramCaption: 'Click any archetype in the interaction cycle to inspect both who it punishes and who punishes it back.',
    sections: [
      {
        title: 'First-Order vs Second-Order Thinking',
        body: 'Beginners ask: "What beats the enemy’s pick?" Strong drafters also ask: "What beats my counter next?"',
        bullets: [
          'First-order move: Enemy picks Frank → You pick Shelly.',
          'Second-order risk: If Red still has picks left, they respond with Piper or Barley to outrange Shelly.',
          'Flexible counter: Spike or Colette pressures Frank while retaining far more range against Red’s remaining slots.',
        ],
      },
      {
        title: 'Hard Counters vs Soft Counters',
        body: 'Hard counters swing matchups dramatically (e.g., Edgar vs Tick), but lose harshly if baited early. Soft counters (e.g., Stu, Belle, Max) win modestly while staying useful into almost any follow-up.',
      },
    ],
    realisticScenario: {
      title: 'The Early Counter Trap',
      modeId: 'gem-grab',
      mapId: 'hard-rock-mine',
      context: 'Red picks Rosa early on Hard Rock Mine. Blue has picks 4 and 5 left—Red still gets 6th Last Pick!',
      bluePicks: ['gene'],
      redPicks: ['rosa'],
      question: 'Why should Blue think twice before immediately slamming Shelly?',
      insight:
        'Shelly checks Rosa in close quarters, but exposes Blue to Red’s 6th pick (long-range controller, Emz, or thrower). A mid-range anti-tank like Spike or Emz addresses Rosa while staying far more resilient into Red’s final pick.',
    },
    knowledgeChecks: [
      {
        id: 'm5-q1',
        topic: 'counter-selection',
        prompt: 'Why is Colette sometimes a *better* 4th pick against Frank than Shelly on an open-to-hybrid map?',
        options: [
          {
            id: 'a',
            label: 'Colette’s longer range remains playable if the enemy answers with ranged picks',
            outcome: 'strong',
            feedback: {
              yourDecision: 'Chose Colette for range resilience against enemy counter-counters.',
              outcome: 'strong',
              identifiedCorrectly: [
                'Thinks one turn ahead to Red’s remaining picks.',
                'Maintains anti-tank threat without surrendering lane reach.',
              ],
              overlooked: ['Still watch out for throwers or heavy spawnables after locking Colette.'],
              whyItMatters: 'You win drafts by denying easy punish responses—not just beating one Brawler in isolation.',
              alternativeDecisions: ['On dense bush maps like Sneaky Fields, Shelly can still be equal or stronger.'],
              generalLesson: 'Prefer the counter that stays hardest to counter back when the opponent still has picks.',
            },
          },
          {
            id: 'b',
            label: 'Because Shelly never counters Frank',
            outcome: 'weak',
            feedback: {
              yourDecision: 'Claimed Shelly does not counter Frank.',
              outcome: 'weak',
              identifiedCorrectly: ['Recognizes Colette is strong into Frank.'],
              overlooked: [
                'Shelly’s Super directly cancels Frank’s wind-ups and deletes him up close.',
                'The issue is not Shelly vs Frank—it is Shelly vs the *rest* of the draft.',
              ],
              whyItMatters: 'Understanding *why* a pick is risky keeps you from ruling out Shelly when she IS the right 6th pick.',
              alternativeDecisions: ['Shelly remains phenomenal as a late pick on closed, bushy maps.'],
              generalLesson: 'Evaluate counters across the entire 3v3 roster, not a single 1v1 screenshot.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'mod-6',
    number: 6,
    title: 'Synergies and Complementary Picks',
    subtitle: 'Building teams where 1 + 1 creates a bigger threat than 2.',
    difficulty: 'intermediate',
    topics: ['synergy-recognition', 'composition-balance'],
    estimatedMinutes: 7,
    corePrinciple:
      'True synergy comes in two forms: **amplifying a strength** (Poco + Tank) or **covering a weakness** (Brock opening walls for Belle).',
    diagramKind: 'synergy-web',
    diagramCaption: 'Click a synergy archetype to see the classic partner pairings and what can disrupt them.',
    sections: [
      {
        title: 'Four Repeatable Synergy Patterns',
        body: 'You do not need to memorize hundreds of combos. Learn these four structural patterns:',
        bullets: [
          'Enabler + Payoff: Gene pull + Spike burst; Poco heal + Rosa shield; Max speed + Tank rush.',
          'Terrain Synergy: Brock opens walls for Belle/Piper; Sprout builds walls for Rico bounces.',
          'Anti-Dive Bodyguard: Shelly/Buster guarding a fragile Artillery or Marksman.',
          'Tempo Pairing: Sandy storm concealing an Emz push into a contested Hot Zone.',
        ],
      },
      {
        title: 'Anti-Synergy Warning (Self-Sabotage)',
        body: 'Teams frequently sabotage their own picks by mixing opposite terrain goals.',
        example: {
          title: 'Wall-Breaker + Thrower/Ricochet',
          mapOrMode: 'Kaboom Canyon / Belle’s Rock',
          explanation:
            'Drafting Brock + Rico or Colt + Barley forces a painful conflict: breaking enemy cover simultaneously destroys the exact walls your teammate needs to stay safe and deal damage.',
        },
      },
    ],
    realisticScenario: {
      title: 'Amplifier vs Lone Star',
      modeId: 'knockout',
      mapId: 'out-in-the-open',
      context: 'Blue Team has Piper and Buster. You want a 3rd pick that multiplies both teammates simultaneously.',
      bluePicks: ['piper', 'buster'],
      redPicks: ['belle', 'nani'],
      question: 'What role ties Piper and Buster together?',
      insight:
        'A long-range Support like Byron heals Piper after sniper pokes AND sustains Buster while advancing with shield during the closing circle—avoiding anti-synergy completely.',
    },
    knowledgeChecks: [
      {
        id: 'm6-q1',
        topic: 'synergy-recognition',
        prompt: 'Which pair creates the clearest **anti-synergy** (conflicting terrain needs)?',
        options: [
          {
            id: 'a',
            label: 'Rico + aggressive wall-breakers like Colt or Brock on a walled lane',
            outcome: 'strong',
            feedback: {
              yourDecision: 'Flagged Rico + aggressive wall-breakers as anti-synergy.',
              outcome: 'strong',
              identifiedCorrectly: [
                'Spotted that Rico relies on bounce walls while Colt/Brock want to destroy walls.',
                'Protects your team’s structural game plan.',
              ],
              overlooked: ['Occasional coordinated breaks on the *far* side of the map can still work with careful play.'],
              whyItMatters: 'Opening Rico’s bounce lane cuts his threat dramatically for the rest of the match.',
              alternativeDecisions: ['Pair Rico with wall-preserving allies like Sprout or Barley instead.'],
              generalLesson: 'Always verify whether your teammates want the map **more open** or **more closed**.',
            },
          },
          {
            id: 'b',
            label: 'Poco + Rosa on Sneaky Fields',
            outcome: 'weak',
            feedback: {
              yourDecision: 'Flagged Poco + Rosa as anti-synergy.',
              outcome: 'weak',
              identifiedCorrectly: ['Double-check whether enemies have Crow/Emz to counter it.'],
              overlooked: [
                'Poco healing + Rosa shield is a classic positive synergy that multiplies effective HP.',
              ],
              whyItMatters: 'Confusing positive synergy with anti-synergy prevents building strong tank engines.',
              alternativeDecisions: ['Check for enemy anti-tank or anti-heal before picking Poco + Rosa.'],
              generalLesson: 'Ask what each ally needs from the terrain and whether the partner helps or destroys it.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'mod-7',
    number: 7,
    title: 'First Pick and Last Pick Strategy',
    subtitle: 'Leveraging the 1–2–2–1 snake draft order for maximum safety and punish.',
    difficulty: 'advanced',
    topics: ['draft-order'],
    estimatedMinutes: 9,
    corePrinciple:
      'Pick order flips the exact same Brawler from terrible to game-winning. **Early picks minimize risk; late picks maximize punish.**',
    diagramKind: 'snake-order',
    diagramCaption: 'Step through each slot in the 1–2–2–1 Snake Draft to see the strategic goal of that pick.',
    sections: [
      {
        title: 'Slot-by-Slot Objectives (1–2–2–1)',
        body: 'In standard Ranked/Competitive snake drafts, each turn carries a totally different risk profile:',
        bullets: [
          '1st Pick (Blue): Claim the highest-value *safe* flex pick that forces Red to answer without easy hard counters (e.g., Belle, Gene, Stu, Max, Sandy).',
          '2nd & 3rd Picks (Red): Build a resilient two-Brawler core that respects 1st pick and does NOT invite a double-counter at 4–5.',
          '4th & 5th Picks (Blue): Your strongest coordinated pairing—address Red’s core, lock your win condition, and avoid gifting Red a free 6th-pick wipe.',
          '6th Last Pick (Red): Zero enemy response remains! Unleash specialists (Edgar, Mortis, Frank, Sprout, Tick, Shelly) that destroy Blue’s exact gaps.',
        ],
      },
      {
        title: 'Protecting Yourself From Last Pick',
        body: 'When Blue locks picks 4 and 5, pause and imagine you are Red holding pick 6. Ask: "If I got to add ANY remaining Brawler right now, who would ruin our comp?"',
      },
    ],
    realisticScenario: {
      title: 'The Classic 6th-Pick Disaster',
      modeId: 'knockout',
      mapId: 'belles-rock',
      context: 'Blue Team drafts Tick (4th) and Belle (5th) with Piper already locked (1st). Red Team still has 6th Last Pick.',
      bluePicks: ['piper', 'tick', 'belle'],
      redPicks: ['sprout', 'brock'],
      question: 'Which glaring opening did Blue just hand Red?',
      insight:
        'Three low-HP backliners with weak instant close-range peel. Red can immediately lock an assassin (Mortis or Edgar) or Buster and dictate every endgame round.',
    },
    knowledgeChecks: [
      {
        id: 'm7-q1',
        topic: 'draft-order',
        prompt: 'You have **1st Pick** on Hard Rock Mine (Gem Grab). Which pick profile minimizes risk best?',
        options: [
          {
            id: 'a',
            label: 'A flexible, map-appropriate controller or ranged mid (e.g., Gene or Sandy)',
            outcome: 'strong',
            feedback: {
              yourDecision: 'Chose a flexible controller/mid for 1st Pick.',
              outcome: 'strong',
              identifiedCorrectly: [
                'Preserves strategic ambiguity and avoids brittle hard counters.',
                'Secures a proven map-control foundation early.',
              ],
              overlooked: ['Ban or plan around spawnables (like Nita) if you lock Gene first.'],
              whyItMatters: 'Strong 1st picks keep every composition branch open for your 4th and 5th picks.',
              alternativeDecisions: ['Stu or Max are also resilient early picks on hybrid Gem Grab layouts.'],
              generalLesson: '1st Pick buys stability and flexibility; save high-risk punishers for late slots.',
            },
          },
          {
            id: 'b',
            label: 'A specialized assassin or tank like Edgar or Frank',
            outcome: 'weak',
            feedback: {
              yourDecision: 'Chose a specialized assassin or tank at 1st Pick.',
              outcome: 'weak',
              identifiedCorrectly: ['Aims to secure an explosive close-range threat early.'],
              overlooked: [
                'Exposes your team to five consecutive enemy picks that hard-counter you.',
                'Forces your teammates to draft defensively around your vulnerability.',
              ],
              whyItMatters: 'Early high-risk picks surrender the draft initiative immediately.',
              alternativeDecisions: ['Hold Edgar, Mortis, or Frank until 5th/6th pick when counters are absent.'],
              generalLesson: 'Never show a rock-paper-scissors specialist when the opponent gets to pick afterward.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'mod-8',
    number: 8,
    title: 'Bans and Opponent Restrictions',
    subtitle: 'Banning with intent instead of banning randomly.',
    difficulty: 'advanced',
    topics: ['draft-order', 'map-interpretation'],
    estimatedMinutes: 7,
    corePrinciple:
      'Every ban should either **remove a map-warping threat**, **erase a counter to your planned first pick**, or **prevent an unbearable combo**.',
    diagramKind: 'ban-funnel',
    diagramCaption: 'Filter the three strategic ban categories to choose purposeful bans for your side.',
    sections: [
      {
        title: 'Three Smart Reasons to Ban',
        body: 'Randomly banning your least-favorite Brawler wastes precious leverage. Use one of three strategic goals:',
        bullets: [
          '1. Map-Warping Threat: Remove picks that dominate the map’s geometry if you do not have First Pick (especially critical for Red Team!).',
          '2. Target Ban Your Counter: If Blue plans to first-pick a tank-healer or thrower style, remove its sharpest answer (e.g., banning Crow before Poco, or Colette before tanks).',
          '3. Simplify Execution: Remove extreme pressure picks (like wall-breakers when you want to play throwers or Rico).',
        ],
      },
      {
        title: 'Blue Team vs Red Team Ban Logic',
        body: 'Blue gets First Pick—so DO NOT ban the single strongest open map pick if you actually want to pick it first! Leave it up to force Red to spend a ban on it, freeing Blue to ban secondary threats.',
      },
    ],
    realisticScenario: {
      title: 'Ban Symmetry Error',
      modeId: 'bounty',
      mapId: 'shooting-star',
      context: 'Blue Team has First Pick and plans to draft Piper or Belle. Yet Blue spends Ban 1 removing Piper even though Blue could have claimed her first.',
      bluePicks: [],
      redPicks: [],
      question: 'Why was Blue’s ban inefficient?',
      insight:
        'Blue spent its own ban doing Red’s job. Unless Blue specifically wanted to avoid playing sniper mirrors or lacked Piper comfort, leaving the top option open forces Red to spend a ban—or hands Blue the best first pick.',
    },
    knowledgeChecks: [
      {
        id: 'm8-q1',
        topic: 'draft-order',
        prompt: 'Blue Team wants to build a Poco + Tank synergy on Sneaky Fields. Which ban best protects that game plan?',
        options: [
          {
            id: 'a',
            label: 'Ban a hard anti-tank or anti-heal counter (e.g., Crow, Emz, or Colette)',
            outcome: 'strong',
            feedback: {
              yourDecision: 'Targeted a direct anti-tank/anti-heal counter ban.',
              outcome: 'strong',
              identifiedCorrectly: [
                'Directly shields your intended win condition before drafting begins.',
                'Forces Red toward weaker answers.',
              ],
              overlooked: ['Still watch out for Shelly if you ban Emz/Colette instead.'],
              whyItMatters: 'Intentional bans convert risky synergies into viable strategies.',
              alternativeDecisions: ['Banning strong wall-breakers like Brock also preserves Sneaky Fields grass/cover.'],
              generalLesson: 'Bans should shape the remaining pool in favor of *your* team’s draft plan.',
            },
          },
          {
            id: 'b',
            label: 'Ban Tick even though Tick is weak on Sneaky Fields',
            outcome: 'weak',
            feedback: {
              yourDecision: 'Spent a ban on Tick on a bush-heavy Brawl Ball map.',
              outcome: 'weak',
              identifiedCorrectly: ['Tick can be frustrating in some modes.'],
              overlooked: [
                'Red was unlikely to pick Tick on Sneaky Fields anyway.',
                'Leaves Emz, Shelly, Colette, and Crow wide open.',
              ],
              whyItMatters: 'Low-impact "annoyance bans" leave real win-condition counters available.',
              alternativeDecisions: ['Ban the strongest threat *to this specific map and strategy*.'],
              generalLesson: 'Never spend a ban solving a problem the enemy would not realistically create.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'mod-9',
    number: 9,
    title: 'Drafting Based on Enemy Composition',
    subtitle: 'Reading the enemy’s hidden win condition and pivoting when plans change.',
    difficulty: 'expert',
    topics: ['opponent-adaptation', 'counter-selection'],
    estimatedMinutes: 9,
    corePrinciple:
      'Do not draft in a silo. After every enemy pick, update your mental model: *How is the enemy trying to win, and what single move breaks their plan?*',
    diagramKind: 'enemy-read',
    diagramCaption: 'Inspect how enemy pick clues point to their emerging win condition—and which counter-pivot breaks it.',
    sections: [
      {
        title: 'Diagnosing the Enemy Blueprint',
        body: 'Two enemy picks almost always reveal their third pick or tactical game plan:',
        bullets: [
          'Poco + Tank locked → Expect double tank or sustain bruiser. Pivot to anti-heal (Crow) or AoE tank-shred (Emz, Spike, Colette).',
          'Brock + Marksman locked → Expect wall-break into open sniping. Pivot to superior range, mobility dodging (Max/Stu), or shield protection (Buster).',
          'Artillery + Wall-friendly lane locked → Expect choke siege. Pivot to wall-break or dive threat (Mortis/Edgar/Stu).',
        ],
      },
      {
        title: 'Sunk-Cost Discipline',
        body: 'If Red snipes the exact partner you wanted or locks an unexpected hard counter, abandon your pre-planned comp immediately. Clinging to a broken blueprint loses far more games than pivoting calmly.',
      },
    ],
    realisticScenario: {
      title: 'Breaking a Wall-Preservation Draft',
      modeId: 'knockout',
      mapId: 'belles-rock',
      context: 'Red locks Sprout and Barley on Belle’s Rock. You already have Belle. You are selecting your next slot.',
      bluePicks: ['belle'],
      redPicks: ['sprout', 'barley'],
      question: 'How do you shatter Red’s entire win condition?',
      insight:
        'Red depends 100% on walls staying intact. Locking Brock demolishes their safe pockets AND opens clean lanes for Belle—turning a frustrating poke stall into an overwhelming range mismatch.',
    },
    knowledgeChecks: [
      {
        id: 'm9-q1',
        topic: 'opponent-adaptation',
        prompt: 'You planned to pick Barley late on Kaboom Canyon, but Red just locked Brock and Colt early. What is the disciplined move?',
        options: [
          {
            id: 'a',
            label: 'Pivot off Barley—wall-breakers will rapidly remove the cover Barley requires',
            outcome: 'strong',
            feedback: {
              yourDecision: 'Pivoted off Barley after seeing double wall-break.',
              outcome: 'strong',
              identifiedCorrectly: [
                'Recognized that Brock + Colt neutralize thrower cover immediately.',
                'Avoided sunk-cost attachment to an outdated pre-draft plan.',
              ],
              overlooked: ['Look for fast dodging, outranging snipers, or anti-rush safe defense instead.'],
              whyItMatters: 'Once Kaboom Canyon opens up, fragile throwers lose safe positions and concede safe damage.',
              alternativeDecisions: ['Consider Max (dodging), Belle (range), or a safe-pressure threat that thrives in open lanes.'],
              generalLesson: 'Adapt immediately when enemy picks alter the terrain rules of the match.',
            },
          },
          {
            id: 'b',
            label: 'Stick with Barley because throwers are normally strong on Kaboom Canyon',
            outcome: 'weak',
            feedback: {
              yourDecision: 'Locked Barley despite Brock and Colt.',
              outcome: 'weak',
              identifiedCorrectly: ['Barley is strong on default, unmodified Kaboom Canyon.'],
              overlooked: [
                'The map stops being wall-heavy as soon as Brock and Colt blow it open.',
              ],
              whyItMatters: 'Drafting for the *starting* map instead of the *after wall-break* map loses late-game rounds.',
              alternativeDecisions: ['Pivot to picks that thrive on open lanes instead.'],
              generalLesson: 'Always draft for the terrain as it will exist after enemy wall-breakers fire.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'mod-10',
    number: 10,
    title: 'Advanced Competitive Drafting',
    subtitle: 'Tempo, trade-offs, flex baiting, and win-condition clarity under pressure.',
    difficulty: 'competitive',
    topics: ['draft-order', 'opponent-adaptation', 'synergy-recognition'],
    estimatedMinutes: 10,
    corePrinciple:
      'There are no guaranteed wins in high-level drafting—only **favorable trade-offs and clearer win conditions** than the opponent.',
    diagramKind: 'pro-checklist',
    diagramCaption: 'Use the Competitive Trade-Off Matrix to weigh risk, comfort, flexibility, and win condition clarity.',
    sections: [
      {
        title: 'Flex Baiting & Denying Information',
        body: 'Top teams deliberately pick versatile Brawlers early that could fill multiple lanes or modes (like Stu, Belle, Max, Gene, or Buster). That keeps opponents guessing about your true plan until their final pick is trapped.',
      },
      {
        title: 'Managing Calculated Trade-Offs',
        body: 'In competitive play, you often accept one small disadvantage to secure a larger one:',
        bullets: [
          'Trading slight lane weakness for superior objective race in Heist.',
          'Trading raw HP for guaranteed closing-circle mobility in Knockout.',
          'Taking a risky last-pick tank knowing the enemy already spent both DPS slots on low-damage control.',
        ],
      },
      {
        title: 'Win-Condition Communication',
        body: 'When a draft concludes, every player should be able to finish one sentence: "We win this match if we ___ and avoid ___." If nobody can articulate that plan, the draft lacked coherence.',
      },
    ],
    realisticScenario: {
      title: 'Deciding Between Safe Consistency and Calculated Punish',
      modeId: 'heist',
      mapId: 'kaboom-canyon',
      context: 'Red’s 6th pick is locked: Colt + Brock + Barley. Blue holds the final 6th pick after locking Colette + Max.',
      bluePicks: ['colette', 'max'],
      redPicks: ['colt', 'brock', 'barley'],
      question: 'What is Blue’s sharpest 6th-pick condition?',
      insight:
        'Red’s walls will likely fall early via their own Colt/Brock, leaving Barley fragile and no strong anti-dive peel. High-speed safe rushers or flankers (Edgar, Bull, or Leon) can turn Max speed into relentless pressure onto Red’s vulnerable backline and safe—though Blue must dodge straight-line volleys carefully.',
    },
    knowledgeChecks: [
      {
        id: 'm10-q1',
        topic: 'opponent-adaptation',
        prompt: 'Which mindset best describes a competitive player evaluating two completed drafts?',
        options: [
          {
            id: 'a',
            label: 'Identify the specific conditions under which each team holds an advantage and how to play toward yours',
            outcome: 'strong',
            feedback: {
              yourDecision: 'Focused on conditional win conditions for both teams.',
              outcome: 'strong',
              identifiedCorrectly: [
                'Respects that execution, positioning, and wall management decide real matches.',
                'Replaces fatalistic "draft lost" thinking with actionable match plans.',
              ],
              overlooked: ['Still recognize clear structural edges so you play aggressively or patiently accordingly.'],
              whyItMatters: 'Even a 40–60 draft is winnable if you identify your narrow win condition and prevent theirs.',
              alternativeDecisions: ['Always state one "must-do" and one "must-avoid" rule before the match starts.'],
              generalLesson: 'Great drafters never declare guaranteed winners—they name the exact conditions that unlock victory.',
            },
          },
          {
            id: 'b',
            label: 'Decide which team automatically wins based strictly on counter count',
            outcome: 'weak',
            feedback: {
              yourDecision: 'Relied purely on counting raw hard counters.',
              outcome: 'weak',
              identifiedCorrectly: ['Matchup counters genuinely create structural leverage.'],
              overlooked: [
                'Ignores lane swaps, team synergies, wall-break timing, and objective races.',
                'Creates defeatist habits when facing slightly unfavorable drafts.',
              ],
              whyItMatters: 'Raw counter totals ignore the dynamic 3v3 flow of map control and execution.',
              alternativeDecisions: ['Balance counter links against win conditions, range fit, and synergies.'],
              generalLesson: 'Draft edges tilt odds—they do not play the match for you.',
            },
          },
        ],
      },
    ],
  },
];
