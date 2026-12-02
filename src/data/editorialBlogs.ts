import { BlogPost, NewsItem } from '../types/cricket';

export const DEFAULT_EDITORIAL_BLOGS: BlogPost[] = [
  {
    id: 'editorial_blog_dls_method_explained',
    slug: 'how-dls-method-works-in-rain-affected-cricket',
    title: 'How the Duckworth-Lewis-Stern (DLS) Method Works in Rain-Affected Matches',
    excerpt:
      'A complete breakdown of DLS par scores, resource percentages, wickets-in-hand weighting, and why targets jump or drop after rain delays.',
    status: 'published',
    publishedAt: '2026-11-28',
    createdAt: 1795900000000,
    updatedAt: 1795900000000,
    content: `## Why Rain Delays Need More Than Simple Run Rate Math

Whenever rain interrupts a limited-overs cricket match, fans often ask why a chasing team needs a higher or lower target than a simple pro-rata calculation would suggest. Before 1997, cricket used Average Run Rate or Most Productive Overs, both of which created unfair advantages when overs were lost. The **Duckworth-Lewis-Stern (DLS)** system solved this by measuring a batting side's remaining **scoring resources** rather than just remaining overs.

## The Two Resources Every Batting Team Has

In DLS, every innings starts with **100% resources**. Those resources depend on two variables working together:

- **Overs remaining:** Fewer overs left means fewer opportunities to score.
- **Wickets in hand:** Ten wickets in hand allow aggressive strokeplay, whereas losing five or six early wickets forces consolidation and limits death-over acceleration.

At any ball in an innings, the official DLS table assigns an exact percentage of resources left. For example, at 20 overs left in a 50-over ODI with **zero wickets down**, a team still holds roughly **56.6%** of its total resources. With **six wickets down** at the exact same stage, remaining resources drop below **30%**.

## Why Targets Jump After Shortened Chases

Suppose Team A bats the full 50 overs and scores **275/7**. Rain delays Team B's reply, reducing the chase to **25 overs**. If Team A batted knowing they had 50 overs, they paced their middle overs conservatively with wickets kept back for a late surge. Team B, on the other hand, gets to sprint from ball one with all 10 wickets available for a 25-over dash.

Because Team B loses overs *before* spending wickets, their resource percentage in a 25-over sprint (about **66.5%** of a full innings) is higher than half of 50 overs. Therefore, the DLS target becomes higher than half of 275 — often around **183** rather than **138**.

### How Par Score Changes Ball by Ball

During a chase, coaches and broadcast scoreboards track the **DLS Par Score** at the end of every over. If the chasing team has scored more than the par score when rain forces play to stop permanently (after the minimum overs threshold is reached — 5 overs in T20s and 20 overs in ODIs), the chasing side wins.

- **Key tactical takeaway:** Taking a wicket right before a rain break drastically raises the chasing team's par score, often flipping the match in seconds.
- **Batting priority under clouds:** Keeping wickets intact in the Powerplay protects resource percentages if interruptions occur later.

## Using DLS Effectively as a Fan or Analyst

Watching the par score alongside the live required run rate turns rain delays into one of the sharpest tactical chess matches in cricket. Every dot ball, boundary, or late wicket shifts the resource table immediately.`
  },
  {
    id: 'editorial_blog_t20_powerplay_tactics',
    slug: 't20-powerplay-tactics-why-first-six-overs-matter',
    title: 'Powerplay Tactics in Modern T20 Cricket: Why the First 6 Overs Decide 70% of Games',
    excerpt:
      'Exploring field restrictions, match-up bowling, intent vs wicket preservation, and how elite T20 openers attack pace and spin inside the circle.',
    status: 'published',
    publishedAt: '2026-11-27',
    createdAt: 1795820000000,
    updatedAt: 1795820000000,
    content: `## How the T20 Powerplay Evolved

A decade ago, **42 to 45 runs** without losing more than one wicket was considered a solid Powerplay platform in T20 cricket. Today, franchise leagues and international T20s regularly produce **60 to 75 runs** inside the first six overs. With only **two fielders allowed outside the 30-yard circle**, batting sides have shifted from cautious sight-seeing to calculated boundary hunting from ball one.

## Batting Blueprint: Boundary Percentage Over Survival

Modern T20 openers evaluate the first 36 deliveries on two clear metrics: **boundary rate** and **dot-ball avoidance**.

- **Clearing the inner ring:** Pitching the ball up invites lofted drives over mid-off, mid-on, and extra cover where no boundary protection exists.
- **Using pace on the ball:** Against 140+ km/h seamers, openers use the crease and angle the bat face behind square to turn straight deliveries into four runs through fine leg or third man.
- **Left-right combinations:** Having a left-hander and right-hander at the crease forces new-ball bowlers to adjust their line constantly, disrupting swing channels.

### When Should Openers Slow Down?

Aggression does not mean blind slogging. If the new ball is swinging sharply or offering steep bounce off a green surface, losing **3+ wickets inside the Powerplay** reduces a team's expected final total by nearly 30 runs. Smart batting pairs absorb the most dangerous 9–12 balls and target the weaker change-up bowler in overs 4 to 6.

## Bowling Counter-Strategies Inside the Circle

Captains now treat the Powerplay as a wicket-taking phase rather than a containment phase.

1. **Mystery or finger spin early:** Bringing a left-arm orthodox spinner or off-spinner in over 2 or 3 slows the pace on the ball, forcing batters to generate their own power.
2. **Stump-to-stump hard lengths:** Pulling back the length slightly cramps batters trying to free their arms and brings top-edges into play inside the ring.
3. **Aggressive slip and mid-off positioning:** Keeping a genuine catcher at slip for the first two overs rewards swing bowlers who beat the outside edge.

## Reading the Match After Over 6

If a batting team finishes the Powerplay at **58/1**, they hold a decisive platform to target 190+. Conversely, **38/3** puts enormous pressure on middle-order finishers before spin even begins.`
  },
  {
    id: 'editorial_blog_death_bowling_mastery',
    slug: 'death-bowling-mastery-yorkers-variations-field-placements',
    title: 'Death Bowling Mastery: Yorkers, Slower Bouncers, and Field Placements Under Pressure',
    excerpt:
      'How world-class T20 and ODI bowlers survive overs 16 to 20 with wide yorkers, off-pace cutters, and split-field plans.',
    status: 'published',
    publishedAt: '2026-11-26',
    createdAt: 1795740000000,
    updatedAt: 1795740000000,
    content: `## Why Overs 16 to 20 Are Cricket's Hardest Job

With five fielders allowed outside the 30-yard ring in T20 death overs (and five outside in the final 10 overs of ODIs), batters still hold massive advantages: heavy bats, shorter boundaries, and predictable crease movement. A bowler conceding 10 runs per over at the death is often viewed as doing a solid job; conceding under 8 is match-winning.

## The Core Arsenal of a Death Bowler

Relying on just one stock ball at the death is fatal because modern finishers pre-meditate ramps, scoops, and deep-crease swings.

### 1. The Wide Yorker Outside Off Stump
Rather than aiming straight at middle stump—where a slight miss turns into a full toss or slot ball—elite bowlers target the **wide tramline** just inside the guideline. Even if a batter reaches it, hitting across the line against the angle increases the chance of a slice to deep cover or deep point.

### 2. Back-of-the-Hand and Off-Cutters
On used surfaces with a bit of grip, taking 15–20 km/h off the delivery into the pitch forces batters to wait longer. Because they are swinging hard for sixes, mistimed hits balloon toward deep mid-wicket or long-on.

### 3. The Surprise Hard-Length Bouncer
When a batter stands deep in the crease expecting a yorker, a sharp shoulder-high delivery directed at the ribcage disrupts their base and prevents clean bat swing.

## Designing the Death-Over Field

Every delivery must match the field placement:

- **Bowler's side protection:** Long-on, long-off, deep mid-wicket, deep square leg, and deep cover leave no straight gaps when bowling straight yorkers.
- **Off-side ring split:** Packing the off-side boundary (deep point, sweeper cover, third man, long-off) allows bowlers to bowl wide yorkers while giving away only singles on the leg side if executed.

## Mental Composure After Being Hit for Six

The biggest difference between good and great death bowlers is resetting after a boundary. Changing pace immediately, hitting the seam cleanly, and sticking to the side of the pitch with the longer boundary keeps pressure squarely on the chasing team.`
  },
  {
    id: 'editorial_blog_reading_cricket_pitches',
    slug: 'reading-cricket-pitches-green-seamers-flat-decks-spinners',
    title: 'Reading Cricket Pitch Conditions: Green Seamers, Flat Decks, and Rank Turners Explained',
    excerpt:
      'Learn how soil type, grass cover, moisture, and cracks determine bounce, swing, and spin across five days or 40 overs.',
    status: 'published',
    publishedAt: '2026-11-25',
    createdAt: 1795660000000,
    updatedAt: 1795660000000,
    content: `## Why Two Stadiums Never Play the Same Way

Cricket is unique among major global sports because the playing surface itself changes character every hour. Understanding the **22-yard pitch strip** helps explain toss decisions, team selections, and sudden batting collapses.

## The Four Primary Pitch Types

### 1. Green Top (Seamer-Friendly)
Covered with a live layer of grass, green pitches hold underlying moisture that keeps the surface tacky on Day 1. Fast bowlers get **lateral seam movement** off the deck and steep carry to the wicketkeeper. Batting gets noticeably easier once sunlight dries the grass and flattens the surface.

### 2. Flat Batting Deck
Rolled heavily with little grass and minimal moisture, flat tracks offer **true, predictable bounce**. The ball comes smoothly onto the bat, allowing batters to trust the line and play through the line on the up. Bowlers rely on reverse swing, cutters, or extra pace to create breakthroughs.

### 3. Dusty / Dry Turner
Common across the subcontinent and spin-heavy venues, dry surfaces break up under footmarks. By the second half of an ODI—or Days 3 to 5 of a Test—cracks widen and loose dust allows spinners to generate **sharp turn and variable bounce**.

### 4. Dual-Paced / Sticky Pitch
When moisture sits unevenly beneath a dry crust, some balls skid quickly while others stop in the surface. Strokeplay becomes risky, making 150 in a T20 feel like 200.

## Why Toss Decisions Depend on Weather and Dew

A captain winning the toss looks beyond the grass alone:

- **Overcast skies:** High humidity helps swing bowlers even on relatively bare surfaces.
- **Night dew:** In day-night white-ball matches, evening dew wets the outfield and makes the ball slippery. Spinners struggle to grip the seam, making **bowling first and chasing under lights** the preferred call.

## Key Clues Before Ball One

Watch the pitch report closely for **crack width, grass color (live green vs dead brown), and roller marks**. Those details tell you immediately whether batters or bowlers will dictate the first two hours.`
  },
  {
    id: 'editorial_blog_net_run_rate_explained',
    slug: 'net-run-rate-nrr-explained-cricket-tournaments',
    title: 'Net Run Rate (NRR) Explained: How Tournament Qualification Math Really Works',
    excerpt:
      'Understand the exact formula behind Net Run Rate, why all-out innings count as full overs, and how teams chase NRR boosts in ICC and league tables.',
    status: 'published',
    publishedAt: '2026-11-24',
    createdAt: 1795580000000,
    updatedAt: 1795580000000,
    content: `## Why Points Alone Rarely Decide Group Stages

In World Cups, Asia Cups, Champions Trophy groups, and franchise leagues like the PSL or IPL, two or three teams frequently finish level on points. When that happens, **Net Run Rate (NRR)** acts as the decisive tiebreaker separating semi-finalists from early eliminations.

## The Exact Net Run Rate Formula

NRR measures a team's overall scoring rate across the entire tournament compared to the rate scored against them:

**NRR = (Total Runs Scored / Total Overs Faced) - (Total Runs Conceded / Total Overs Bowled)**

Notice a critical detail: NRR is **not** an average of individual match NRRs. Every run and every over across all group matches is summed together before dividing.

### The Crucial "All-Out" Rule

If a team is bowled out in **14.2 overs** during a 20-over match (or **34 overs** in a 50-over ODI), they do **not** get credited with facing 14.2 overs in the denominator. Instead, the tournament counts the **full quota of 20 overs** (or 50 overs) against them!

- **Why this rule exists:** Otherwise, a team bowled out for 100 in 10 overs would look like they scored at 10.00 runs per over. Counting the full 20 overs penalizes batting collapses properly (giving a 5.00 run rate).
- **For the bowling side:** Bowling an opponent out early lets you divide their low total by the full 20 or 50 overs, supercharging your NRR.

## Overs Decimal Math Caution

Be careful when converting balls into decimal overs: **15.3 overs means 15 overs and 3 balls = 15.50 overs mathematically**, not 15.30! Every single legal delivery counts as **1/6** of an over (**0.1667**).

## How Teams Chase an NRR Target

When a side needs to overtake a rival's NRR in a chase, analysts calculate the exact over threshold—for instance, *"Chase 145 within 13.4 overs to surpass +0.450 NRR."* Knowing whether you must finish inside 14 overs or simply win comfortably shapes every batting risk taken in the Powerplay.`
  },
  {
    id: 'editorial_blog_odi_vs_t20_vs_test_strategy',
    slug: 'odi-vs-t20-vs-test-cricket-format-strategy-compared',
    title: 'ODI vs T20 vs Test Cricket: Comparing Batting Tempo, Bowling Plans, and Strategy',
    excerpt:
      'How cricket transforms across its three international formats — from five-day patience and red-ball swing to 20-over boundary sprints.',
    status: 'published',
    publishedAt: '2026-11-23',
    createdAt: 1795500000000,
    updatedAt: 1795500000000,
    content: `## Three Formats, Three Completely Different Games

No other sport tests players across three distinct time horizons the way cricket does. What counts as smart cricket in a Test match can be catastrophic in a T20, while ODI cricket demands a delicate bridge between the two.

## 1. Test Cricket: The Ultimate Battle of Attrition

Played over **five days** with a hard **red (or pink) leather ball** that maintains seam pride and swings longer, Test cricket has no fielding restrictions and no over limit per bowler.

- **Batting goal:** Survive dangerous sessions, wear down fast bowlers across second and third spells, and punish tired lines. Leaving the ball outside off stump is a prized skill.
- **Bowling goal:** Build relentless pressure in one channel, rotate slips and short-leg catchers, and exploit changing pitch wear from Day 1 to Day 5.

## 2. One Day Internationals (ODIs): Pacing a 50-Over Narrative

ODIs divide naturally into three acts with **two new white balls** (one from each end):

- **Overs 1–10 (Powerplay 1):** Only two fielders outside the ring. Openers attack while respecting new-ball swing.
- **Overs 11–40 (Middle Overs):** Four fielders outside. Strike rotation, running hard between the wickets, and middle-order partnerships prevent collapses while keeping the run rate near 5.5–6.5.
- **Overs 41–50 (Death Overs):** Five fielders outside. Set batters accelerate to 9–11 runs per over with depth in hand.

## 3. T20 Cricket: High-Speed Resource Optimization

Every single delivery represents nearly **1% of the entire innings**. Dot balls are treated almost like half-wickets.

- **Batting mindset:** Maximize boundaries in the Powerplay and death overs while minimizing dot balls against middle-overs spin.
- **Bowling mindset:** Match-ups rule everything—left-arm spin to right-handers, leg-spin away from the arc, and varied pace at the death.

## Why Multi-Format Stars Are Rare

Adapting footwork, bat swing, and mental patience between leaving a fourth-stump Test delivery and scooping a 145 km/h T20 yorker over fine leg is why elite all-format cricketers remain the most admired athletes in the game.`
  },
  {
    id: 'editorial_blog_art_of_reverse_swing',
    slug: 'art-of-reverse-swing-physics-and-iconic-spells',
    title: 'The Art of Reverse Swing: Aerodynamics, Ball Maintenance, and Unplayable Spells',
    excerpt:
      'Discover the science behind conventional swing vs reverse swing and why older balls suddenly dip late toward the stumps at high pace.',
    status: 'published',
    publishedAt: '2026-11-22',
    createdAt: 1795420000000,
    updatedAt: 1795420000000,
    content: `## Conventional Swing vs Reverse Swing

Most fans know that a **brand-new cricket ball** swings toward the rough side—or away from the shiny side—when a fast bowler holds the seam angled slightly toward slip or fine leg. That happens because air moves cleanly over the shiny half and separates early on the rough seam side, creating a pressure difference.

**Reverse swing** flips that rule completely once the ball gets older, heavier with sweat/moisture, and roughened up on one side.

## The Physics Happening at 140+ km/h

When one side of an older ball becomes significantly rougher and scuffed while the other stays dry and polished (only legal methods like wiping on clothing without artificial substances), airflow across **both sides** turns turbulent, but with a twist:

- At high speed (**typically 138 km/h and above**), the boundary layer separates **earlier** on the shiny side and stays attached **longer** on the rough side.
- As a result, the ball swings **toward the shiny side**—the exact opposite direction batters expect from the bowler's wrist and seam angle!
- Even deadlier: reverse swing occurs **very late** in flight, often in the final few yards before reaching the crease, leaving batters trapped on the back foot or beaten onto middle and leg stump.

## How Teams Legally Prepare a Ball for Reverse Swing

1. **Dry, abrasive outfields:** Rough squares and dry grass scuff one side naturally as the ball bounces back from the outfield.
2. **Consistent polishing:** Fielders shine only one designated half while keeping the other completely dry and matte.
3. **Cross-seam or upright presentation:** Bowlers with fast arm speed and clean wrist position hide the shiny side in their hand until release.

## Why Batters Fear Late In-Dippers

When a batter sees the shiny side pointing toward slip, years of muscle memory tell them the ball will shape away. When it darts back in late at 145 km/h onto the pads, even elite Test batters look helpless—making reverse swing one of cricket's most thrilling spectacles.`
  },
  {
    id: 'editorial_blog_middle_overs_spin_bowling',
    slug: 'spin-bowling-middle-overs-wrist-spin-vs-finger-spin',
    title: 'Spin Bowling in the Middle Overs: Wrist Spin vs Finger Spin in White-Ball Cricket',
    excerpt:
      'Why wrist spinners take more wickets in T20s and ODIs while finger spinners control run rates through drift, angle, and subtle pace changes.',
    status: 'published',
    publishedAt: '2026-11-21',
    createdAt: 1795340000000,
    updatedAt: 1795340000000,
    content: `## The Middle-Overs Engine Room

Between overs 7 and 15 in T20s—and overs 11 to 40 in ODIs—matches are rarely won with flashy highlights alone. They are squeezed and controlled by **spinners operating in tandem**, drying up boundaries and forcing batters into risky shots against the turn.

## Finger Spinners: Control, Angle, and Subtle Drift

Off-spinners and left-arm orthodox bowlers impart revolutions with their fingers, generating **accuracy, subtle drift in the air, and sharp bounce variation**.

- **Stump-to-stump discipline:** By firing the ball slightly flatter at 88–94 km/h into the pads or off stump, finger spinners deny batters room to free their arms.
- **Arm balls and sliders:** Mixing a delivery that skids straight on with the arm keeps front-foot sweepers honest.
- **Defensive matchups:** Left-arm finger spinners thrive against right-handers looking to hit over long-on against the angle.

## Wrist Spinners: Turn Both Ways and Wicket-Taking Bite

Leg-spinners and left-arm wrist spinners generate extra revolutions with wrist snap, producing **higher bounce, wider turn, and deceptive variations** off almost any surface—even flat decks without dust.

- **The Googly (Wrong'un):** Turning back into the right-hander breaks through the gate between bat and pad when batters read only the stock leg-break.
- **Tempting flight:** Dropping the ball slightly slower and wider invites big hits toward the longer square boundaries where deep fielders wait.

### The Tactical Partnership

The strongest white-ball bowling attacks pair **one economical finger spinner** with **one attacking wrist spinner**. One builds dot-ball pressure from end A, and the wicket-taker cashes in on desperate big shots from end B.`
  },
  {
    id: 'editorial_blog_drs_reviews_wicketkeeping',
    slug: 'drs-reviews-ultraedge-ball-tracking-explained',
    title: 'Understanding DRS Reviews: How Umpire’s Call, UltraEdge, and Ball Tracking Decide Tight Calls',
    excerpt:
      'A clear guide to Decision Review System rules, why Umpire’s Call exists, impact zones, and how captains and wicketkeepers manage reviews smartly.',
    status: 'published',
    publishedAt: '2026-11-20',
    createdAt: 1795260000000,
    updatedAt: 1795260000000,
    content: `## How Technology Reshaped Cricket Umpiring

The **Decision Review System (DRS)** ensures howlers—glaring mistakes like a clear inside edge given LBW or a ball missing leg stump by six inches—no longer ruin major matches. At the same time, knowing the fine print of DRS rules helps fans understand why a tight review turns out **"Umpire's Call"** instead of **Out**.

## Step-by-Step Breakdown of an LBW Review

When a captain signals the **"T"** within the 15-second timer, the TV umpire checks four stages in strict order:

1. **Front-foot No-Ball:** Even if a bowler traps a batter plumb in front, overstepping cancels the dismissal immediately.
2. **Pitching Zone:** Did the ball pitch in line with the stumps or outside **off stump**? If it pitched outside **leg stump**, the batter is automatically Not Out.
3. **Impact Zone:** Did the ball hit the pad in line with the stumps (or outside off if the batter offered **no shot**)?
4. **Wickets (Ball Tracking):** Hawk-Eye projects the ball's path past the pad to see whether it would hit the stumps.

## Why "Umpire's Call" Exists

Ball-tracking technology estimates a future trajectory across several feet, meaning millimeter-level margin of error exists. To respect that tolerance:

- For a Not Out decision to be overturned to **Out**, **more than 50% of the ball** must be hitting the stumps (within the stump-to-stump boundary), and similarly more than half of the ball must impact in line.
- If the ball only clips the outer edge of the stumps (less than 50%), it registers **Umpire's Call**—meaning the on-field umpire's original call stands, **and the reviewing team keeps its review!**

### The Wicketkeeper’s Vital Role

Standing right behind the stumps, the wicketkeeper has the clearest view of **line, bounce height, and faint edges**. Smart captains rely heavily on the keeper and bowler together—never letting an emotional bowler burn a desperate review on a ball sliding down leg.`
  },
  {
    id: 'editorial_blog_dot_ball_percentage_t20',
    slug: 'strike-rotation-vs-boundary-hitting-dot-ball-percentage',
    title: 'Strike Rotation vs Boundary Hitting: Why Dot-Ball Percentage Is T20’s Hidden Stat',
    excerpt:
      'Why minimizing dot balls during overs 7 to 15 unlocks cleaner finishing at the death and separates elite batting lineups from brittle ones.',
    status: 'published',
    publishedAt: '2026-11-19',
    createdAt: 1795180000000,
    updatedAt: 1795180000000,
    content: `## The Illusion of Strike Rate Alone

Fans naturally admire batters striking at 160+, yet two batters with the exact same **145 strike rate** can have completely different impacts on a team's total.

- **Batter A** hits four sixes, three fours, and plays **22 dot balls** out of 40 deliveries faced.
- **Batter B** hits fewer boundaries early, turns **24 deliveries into singles and twos**, plays only **8 dot balls**, and still reaches 58 off 40 balls.

Batter B keeps the scoreboard moving continuously, prevents pressure from building on the non-striker, and forces captains to constantly change field angles.

## Why Dot Balls Snowball Into Wickets

In a 120-ball T20 innings, playing **45+ dot balls** leaves only 75 scoring deliveries—forcing remaining batters to score at nearly **2.5 runs per scoring ball** just to reach 180. That mathematical squeeze triggers rushed sweeps, wild heave attempts, and multi-wicket collapses between overs 12 and 16.

### Three Habits of Elite Strike Rotators

1. **Soft hands into vacant pockets:** Dropping spinners gently past cover or square leg for immediate singles denies bowlers rhythm.
2. **Turning ones into twos:** Pushing deep fielders on big grounds keeps run rates above 8 an over even when boundaries dry up for 15 balls.
3. **Playing sweeps and reverse sweeps safely:** Having low-risk boundary and single options behind square breaks defensive spin fields.

## Keeping the Scoreboard Ticking

Boundary power wins highlight reels, while **dot-ball control** wins championships. Teams that keep their innings dot-ball percentage below **30%** consistently post above-par totals and chase steep targets calmly.`
  },
  {
    id: 'editorial_blog_captaincy_under_lights_dew',
    slug: 'captaincy-under-lights-dew-factor-toss-bowling-matchups',
    title: 'Captaincy Under Lights: Managing Dew Factor, Toss Decisions, and Bowling Matchups',
    excerpt:
      'How tactical captains plan bowling rotations when evening dew neutralizes spin, and why matchup charts shape modern white-ball cricket.',
    status: 'published',
    publishedAt: '2026-11-18',
    createdAt: 1795100000000,
    updatedAt: 1795100000000,
    content: `## The Hidden Opponent in Night Matches: Dew

At coastal venues and winter/autumn stadiums across South Asia, UAE, and Australia, evening humidity coats the outfield grass in **heavy moisture** by 8:30 PM. Once the white ball gets wet, defending a total becomes dramatically harder.

## What Dew Actually Changes on the Field

- **Spinners lose grip:** Fingers slip off the seam, reducing spin revolutions and turning sharp turners into straight, skiddy deliveries right into the hitting arc.
- **Faster skidding onto the bat:** Moisture lubricates the pitch surface slightly, making the ball come straight on at uniform height.
- **Wet outfield speed:** Mistimed drives race across damp grass toward the ropes faster than in dry afternoon conditions.

## How Captains Adapt When Defending With Dew

Great captains stay two overs ahead of the weather:

1. **Front-load spin overs early:** Finish your key spinners' overs before heavy dew peaks around over 12–14 of the second innings.
2. **Keep extra dry towels ready:** Regular drying between balls (within umpire guidelines) preserves seam grip for pace bowlers executing yorkers.
3. **Use cross-seam and back-of-the-hand slower balls:** Cutters grip less on a wet ball, so pace-off deliveries rolled from the palm remain more reliable than side-finger cutters.

## Matchup-Based Bowling Changes

Instead of sticking mechanically to *"two overs each"*, sharp captains match bowlers to individual batters—saving a left-arm spinner for right-handed middle-order hitters or unleashing express 145+ km/h pace against batters weak against short balls.`
  },
  {
    id: 'editorial_blog_building_balanced_t20_xi',
    slug: 'building-balanced-t20-playing-xi-roles-all-rounders',
    title: 'Building a Balanced T20 Playing XI: All-Rounders, Left-Right Combos, and Finisher Roles',
    excerpt:
      'Why specialist roles beat picking eleven big names, how a sixth bowling option saves games, and what makes a true finisher.',
    status: 'published',
    publishedAt: '2026-11-17',
    createdAt: 1795020000000,
    updatedAt: 1795020000000,
    content: `## Why Star-Studded Lineups Still Lose Tournaments

Franchise auctions and World Cup squad announcements prove the same lesson every year: **eleven famous players do not automatically make a winning XI**. Balance, role clarity, and bowling depth decide tight knockouts.

## The Five Non-Negotiable Roles in a Modern T20 XI

### 1. Explosive Powerplay Pair
At least one opener must attack inside the first six overs without needing 15 sighter balls, ensuring the team never falls behind early.

### 2. Spin-Hitting Anchor at #3 or #4
Middle-order batters must dominate overs 7–15 against quality wrist and finger spin while keeping wickets intact for overs 16–20.

### 3. True Finishers (#5 and #6)
Finishing is cricket's most misunderstood skill. A finisher doesn't get 25 balls to settle—they walk in during over 15 needing **180+ strike rate** against wide yorkers and bouncers immediately.

### 4. Genuine Pace-Bowling All-Rounder
Having a cricketer who bats in the top six and bowls 2–4 reliable overs gives the team **six bowling options**—protecting the captain if one frontline bowler has an off day.

### 5. Distinct Bowling Phases
A complete five-bowler core covers **new-ball swing, middle-overs spin, and dedicated death yorkers** without forcing a powerplay specialist to bowl over 19.

## Left-Right Batting Flexibility

Keeping at least two left-handers in the top six stops opponents from bowling four comfortable overs of leg-spin or left-arm orthodox unchallenged.`
  },
  {
    id: 'editorial_blog_fielding_positions_guide',
    slug: 'cricket-fielding-positions-explained-complete-guide',
    title: 'Understanding Cricket Fielding Positions: From Silly Point to Deep Cow Corner',
    excerpt:
      'A clear visual-by-zone guide to every cricket fielding position, naming logic, and why captains shift fielders inches to create wickets.',
    status: 'published',
    publishedAt: '2026-11-16',
    createdAt: 1794940000000,
    updatedAt: 1794940000000,
    content: `## Why Cricket Fielding Names Sound So Unusual

New fans watching live commentary often hear phrases like **"deep backward square leg"**, **"fly slip"**, or **"cow corner"** and wonder where on earth those fielders stand. Once you learn the simple directional system around a right-handed batter, every position makes complete sense.

## Step 1: Off Side vs Leg Side

- **Off Side:** The side in front of the batter's body as they stand in their stance (to the right of a right-handed batter from the bowler's view).
- **Leg Side (On Side):** Behind the batter's legs (to the left of a right-hander from the bowler's view).

## Step 2: Distance Words

- **Silly / Short:** Standing dangerously close to the bat (usually wearing a helmet in Tests) to catch bat-pad deflections.
- **Ring (Standard):** Inside the 30-yard circle saving singles (cover, point, mid-off, mid-on, mid-wicket).
- **Deep / Long / Sweeper:** Patrolling the boundary ropes to stop fours and sixes.

## Key Positions You Hear Every Match

- **Slips & Gully:** Behind the wicket on the off side catching outside edges off fast bowlers and spinners.
- **Point & Cover:** Square and forward on the off side guarding square cuts and cover drives.
- **Mid-Off & Mid-On:** Straight either side of the bowler protecting straight drives.
- **Mid-Wicket & Square Leg:** Primary leg-side zones for pulls, flicks, and slog sweeps.
- **Third Man & Fine Leg:** Behind the batter on the boundary catching ramps, uppercuts, and thick edges.
- **Cow Corner:** Between deep mid-wicket and long-on—where aggressive batters slog wild sixes!

## Watching Captaining Clues

Next time you watch a live match, notice when a fielder moves **10 yards squarer** at deep mid-wicket: it almost always signals a **short ball or slower cutter** is coming next.`
  },
  {
    id: 'editorial_blog_psl_leagues_fast_bowlers',
    slug: 'psl-and-franchise-leagues-how-young-fast-bowlers-rise',
    title: 'How PSL & Global Franchise Leagues Produce Elite 145+ km/h Fast Bowlers',
    excerpt:
      'From tape-ball street cricket and emerging drafts to high-pressure international debuts — inside the modern fast-bowling talent pipeline.',
    status: 'published',
    publishedAt: '2026-11-15',
    createdAt: 1794860000000,
    updatedAt: 1794860000000,
    content: `## Why T20 Leagues Accelerated Fast-Bowling Development

For decades, young fast bowlers spent years waiting in domestic red-ball queues before facing world-class international openers. Franchise competitions—especially the **Pakistan Super League (PSL)**, IPL, BBL, and SA20—changed that timeline forever by putting 19-year-old quicks straight up against global superstars in front of packed stadiums.

## From Tape-Ball Precision to Leather-Ball Pace

Across South Asia, many express pacers start by bowling with **taped tennis balls** on concrete streets and floodlit grounds:

- Tape-ball cricket rewards **yorker accuracy, wrist snap, and disguised slower balls**, because missing by six inches means losing the ball over the roof.
- When young bowlers transition into PSL Emerging Categories and high-performance academies, strength conditioning adds **core stability and landing alignment**, pushing speeds comfortably past 145 km/h.

## Mandatory Emerging Player Rules

Leagues like the PSL enforce **Emerging Player slots** in every Playing XI. That guarantees raw teenagers bowl the toughest overs—inside the Powerplay or at the death—forcing rapid tactical maturity.

### Learning Under Pressure

Bowling to top international hitters teaches young bowlers faster than any net session:

1. **Instant feedback on length:** Margin for error shrinks to centimeters under stadium lights.
2. **Data and video analysis:** Franchise analysts show release points and seam angles immediately after innings.
3. **Senior mentoring:** Sharing a dressing room with veteran pacers accelerates tactical growth by years.`
  },
  {
    id: 'editorial_blog_odi_chases_pacing_targets',
    slug: 'odi-run-chases-explained-pacing-required-run-rate',
    title: 'ODI Run Chases Explained: Calculating Required Run Rate, Target Pacing, and Wickets in Hand',
    excerpt:
      'How master chasers break down 320+ ODI targets into calm 10-over checkpoints without panicking when the required rate climbs.',
    status: 'published',
    publishedAt: '2026-11-14',
    createdAt: 1794780000000,
    updatedAt: 1794780000000,
    content: `## Why Chasing 330 Today Feels Very Different From 2005

Twenty years ago, chasing 300 in an ODI required near-miracles. Today, deeper batting lineups, two new white balls, and T20 hitting skills mean teams routinely chase **320 to 350**—provided they manage **wickets in hand** accurately.

## Breaking a 50-Over Chase Into Mini-Targets

Elite ODI chasers never stare at "240 needed off 34 overs" all at once. Instead, they split the chase into manageable **10-over blocks**:

- **Overs 1–10 (Platform):** Reach **55–65** while losing at most **1 wicket**. Going too hard and falling to 45/3 destroys middle-over flexibility.
- **Overs 11–30 (Engine Room):** Build two 60+ partnerships through strike rotation and occasional bad-ball boundaries, keeping the required rate under **7.5–8.0**.
- **Overs 31–40 (Setup):** Set batters move from run-a-ball to **110+ strike rate** before the final 10 overs begin.
- **Overs 41–50 (Launch):** With 6+ wickets in hand, chasing **85–95 runs in the last 10 overs** is entirely routine on good decks.

## When Required Run Rate Looks Scary

Even if the Required Run Rate climbs to **8.5 or 9.0** with 12 overs left, **wickets in hand matter more than current run rate**. One set batter on 80* can take 20 runs off a single over against a fifth bowler, slashing the equation instantly.

## Watching the Turning Point

Keep your eye on the **partnership balls remaining vs runs needed**—when a chase hits "run-a-ball with 5 wickets left", bowling captains run out of defensive answers.`
  },
  {
    id: 'editorial_blog_fast_bowler_workload_fitness',
    slug: 'cricket-fitness-recovery-managing-fast-bowler-workload',
    title: 'Cricket Fitness & Recovery: Managing Fast Bowler Workload Across All Three Formats',
    excerpt:
      'Inside modern sports science in cricket — bowling workload caps, landing forces, injury prevention, and why rotation saves careers.',
    status: 'published',
    publishedAt: '2026-11-13',
    createdAt: 1794700000000,
    updatedAt: 1794700000000,
    content: `## The Physical Toll of Bowling 145 km/h

Every time a fast bowler plants their front foot on the popping crease at high speed, their lower back, ankles, and knees absorb **7 to 9 times their body weight** in vertical impact force. Over a single Test match, a fast bowler may bowl 35–40 overs—more than **220 explosive deliveries**—followed days later by travel and white-ball fixtures.

## How Teams Track Bowling Load Scientifically

Modern cricket boards use **GPS vests, acute-to-chronic workload ratios, and ball-count logs** rather than guesswork:

- **Sharp spikes cause stress fractures:** Jumping suddenly from 15 overs a week in T20s to 45 overs in a Test match overloads lumbar bones before tissue adapts.
- **Consistent base load protects joints:** Keeping bowlers steadily conditioned between series keeps tendons and stabilizer muscles resilient.

## Key Pillars of Modern Cricket Recovery

1. **Sleep & Hydration Across Time Zones:** Flying between tournaments disrupts recovery hormones, making hydration protocols and sleep hygiene crucial.
2. **Eccentric Hamstring & Core Strength:** Decelerating cleanly at the crease protects bowlers from side strains and hamstring tears.
3. **Smart Format Rotation:** Resting lead pacers in bilateral series ensures they peak at 100% speed for **ICC World Cups and marquee Test series**.

## Why Squad Depth Matters More Than Ever

Because calendar schedules pack international tours alongside franchise leagues year-round, teams that develop **5–6 Test-ready fast bowlers** dominate long seasons without burning out their spearheads.`
  }
];

export const DEFAULT_EDITORIAL_NEWS: NewsItem[] = [
  {
    id: 'editorial_news_icc_schedule_spotlight',
    title: 'ICC Multi-Format Calendar Heats Up With Key Test & White-Ball Bilateral Series',
    description:
      'Top cricketing nations prepare squad rotations across Test Championship points battles and upcoming T20I preparation windows.',
    body: `International cricket enters one of its busiest multi-format windows of the season, with World Test Championship points on the line alongside high-tempo T20I and ODI preparations.\n\nTeam managements are balancing frontline fast-bowler workloads carefully while handing opportunities to emerging all-rounders and middle-order finishers.\n\nFollow Live Cricket HD for ball-by-ball updates, live win probability swings, and tactical previews ahead of every fixture.`,
    date: '2026-11-29',
    category: 'ICC',
    pinned: true,
    isBreaking: true,
    createdAt: 1796000000000,
    updatedAt: 1796000000000
  },
  {
    id: 'editorial_news_powerplay_aggression_trend',
    title: 'Data Watch: T20 Powerplay Strike Rates Hit All-Time Highs Across Global Leagues',
    description:
      'Analytics show top-order batters prioritizing boundary percentage inside the first six overs over traditional anchor approaches.',
    body: `Match analytics from international and franchise T20 competitions show average Powerplay scoring climbing past 52 runs per innings.\n\nOpeners targeting straight mid-off and mid-on channels early have forced captains to deploy mystery spin and off-pace cutters as early as the second over.\n\nCheck our Blog section for a full tactical breakdown of modern Powerplay batting and bowling matchups.`,
    date: '2026-11-28',
    category: 'International',
    pinned: false,
    isBreaking: false,
    createdAt: 1795920000000,
    updatedAt: 1795920000000
  },
  {
    id: 'editorial_news_domestic_pace_pipeline',
    title: 'Emerging Fast Bowlers Catch Selectors’ Attention With 145+ km/h Domestic Spells',
    description:
      'Young red-ball and white-ball quicks impress scouts with late reverse swing and sharp death-over execution.',
    body: `Domestic first-class and T20 tournaments continue to unearth genuine express pace talent, with multiple emerging quicks consistently touching 145 km/h while keeping yorker accuracy tight in final overs.\n\nNational selection panels are closely monitoring workload fitness ahead of upcoming overseas tours.`,
    date: '2026-11-27',
    category: 'Domestic',
    pinned: false,
    isBreaking: false,
    createdAt: 1795840000000,
    updatedAt: 1795840000000
  },
  {
    id: 'editorial_news_franchise_squad_strategy',
    title: 'Franchise Auctions & Draft Strategy: Why Spin-Hitting All-Rounders Lead Demand',
    description:
      'Team analysts prioritize multi-skill players capable of clearing boundary ropes in middle overs while offering two to four economical overs.',
    body: `Franchise recruitment teams heading into upcoming player drafts are placing peak value on left-handed middle-order hitters who also provide flexible spin or seam bowling options.\n\nHaving six genuine bowling choices remains the single clearest differentiator between playoff contenders and bottom-half finishers.`,
    date: '2026-11-26',
    category: 'Transfer',
    pinned: false,
    isBreaking: false,
    createdAt: 1795760000000,
    updatedAt: 1795760000000
  },
  {
    id: 'editorial_news_dew_factor_night_chases',
    title: 'Match Update Advisory: Evening Dew Continues to Reward Chasing Captains Under Lights',
    description:
      'Win percentages in day-night white-ball games strongly favor teams bowling first as damp outfields challenge spinners late.',
    body: `Recent day-night fixtures highlight how quickly evening dew alters second-innings bowling plans.\n\nTeams defending totals have increasingly turned to front-loading spin overs before over 13 and relying on wide yorkers and dry-towel rotations in the final five overs.`,
    date: '2026-11-25',
    category: 'Match Update',
    pinned: false,
    isBreaking: false,
    createdAt: 1795680000000,
    updatedAt: 1795680000000
  },
  {
    id: 'editorial_news_dls_rain_rule_guide',
    title: 'Rain-Season Cricket Guide: How Par Scores & DLS Resources Are Tracked Live',
    description:
      'Understand why taking a single wicket before a rain interruption swings DLS targets sharply on live scoreboards.',
    body: `With seasonal showers impacting select tours, fans can track live Required Run Rate, Projected Score, and DLS target adjustments directly inside the Live Cricket HD Broadcast & Mobile App.\n\nRead our complete DLS guide in the Blog tab for clear real-match examples.`,
    date: '2026-11-24',
    category: 'General',
    pinned: false,
    isBreaking: false,
    createdAt: 1795600000000,
    updatedAt: 1795600000000
  },
  {
    id: 'editorial_news_odi_50over_middle_overs',
    title: 'ODI Tactics Watch: How Two New Balls Shape 50-Over Scoring & Death Accelerations',
    description:
      'One-day international teams are targeting 330+ totals by keeping wickets intact through overs 11–35 before launching late.',
    body: `Modern ODI cricket continues to evolve around the two-new-ball rule, which reduces late reverse swing while rewarding sharp strike rotation through middle overs.\n\nLeading 50-over sides now aim for a steady 5.5–6.0 runs per over up to over 35 with seven wickets in hand, setting up 95+ runs in the final ten overs of an ODI innings.`,
    date: '2026-11-23',
    category: 'International',
    pinned: false,
    isBreaking: false,
    createdAt: 1795520000000,
    updatedAt: 1795520000000
  },
  {
    id: 'editorial_news_wtc_test_red_ball_tactics',
    title: 'World Test Championship Report: Red-Ball Seam & Fourth-Innings Spin Define Tight Tests',
    description:
      'WTC standings tighten as five-day Test matches reward disciplined fourth-stump bowling lines and aggressive declaration timing.',
    body: `Across the current World Test Championship cycle, red-ball Test matches have produced fewer draws and thrilling Day 4 and Day 5 finishes.\n\nCaptains are backing aggressive field settings, early reverse swing spells, and specialist fourth-innings spinners to force Test victories away from home.`,
    date: '2026-11-22',
    category: 'ICC',
    pinned: false,
    isBreaking: false,
    createdAt: 1795440000000,
    updatedAt: 1795440000000
  }
];
