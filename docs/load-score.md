# Finger load score

Status: built (v1), 2026-12-20, beyond the [MVP scope](mvp.md), which puts analytics, charts and
weekly volume out of scope. The code is `src/lib/load/` (pure, tested in `src/lib/load/*.test.ts`),
`src/hooks/use-finger-load.ts` and `src/components/finger-load.tsx`; it shows on the Log tab and
both session screens. Not built yet: `hands?: 1` for one-arm hangs (H is 1.0 everywhere, see
[what is not stored](#what-is-not-stored-and-the-smallest-change)) and sloper angles on the
Metolius boards. The chart is a daily line over the usual range, not weekly bars (see [the chart](#the-chart)). The evidence is in
[`reports/Hangboard load score evidence review.md`](../reports/Hangboard%20load%20score%20evidence%20review.md)
("the report") and its notes in `research_notes/Hangboard load score evidence review/`.

## Summary

Finger load is one number per session: how much weight the fingers held, for how long, on how
small a hold. Hangboard sessions and board sessions both get one. It is a count of **load
handled**. It is not a strength score, it does not measure what a session will build, and it is
not an injury warning.

The reason to have it is the one Garmin, Polar and Apple users already know: this week's load
next to the climber's own usual range, built from their history, in neutral words. A second check
covers what a weekly band cannot see: one session much bigger than any in the last month.

Everything is derived on the device from what Rivet already stores, the timer sessions and the
MoonBoard logbook. No new persisted state, nothing on the launch path, no network.

Where the evidence is weak, this proposal says so. No climbing study has tested load spikes or
acute:chronic ratios against finger injury. The band edges come from team sports. The hold factors
for pockets and slopers, and every board constant, are informed guesses.

## The algorithm

One point is one second of two-handed bodyweight hanging on a 20 mm edge.

### Per hang

```
For each hang i that ran (prep, rest, pause and between-set time never count):
  F      = BW + added                      kg; added < 0 is assistance
  rel    = max(0.1, F / BW)                1.0 when added = 0, or BW is unknown (flagged)
  r_i    = rel × G(holds_i) × H_i
  points = Σ_i actual_seconds_i × r_i²
```

`G` is the hold factor below. `H` is 1.9 for a one-hand hang and 1.0 otherwise. The exponent is 2.
`feel` never changes the score.

### Hold factor G

The factor of one hold `h` (a `HoldManifest`), by `h.type`:

| `type`           | Factor                      | Notes                                     |
| ---------------- | --------------------------- | ----------------------------------------- |
| `edge`           | `D(h.depth)`                | `depth` null → 1.0                        |
| `pocket`, `mono` | `D(h.depth) × P(h.fingers)` | `depth` null → D = 1.0                    |
| `sloper`         | `0.70 × A(h.angle)`         | `angle` null → A = 1.0, flagged           |
| `jug`            | `0.65`                      | type wins over depth (Fika trough, 30 mm) |
| anything else    | `1.0`                       | flagged                                   |

Edge depth `d` in mm:

```
D(d) = 2^(−1/4)                  d ≥ 40       (0.841, flat above 40 mm)
       (20 / d)^(1/4)            10 ≤ d < 40
       2^(1/4) × (10 / d)^(1/2)  6 ≤ d < 10   (continuous at 10 mm: 1.189)
       D(6)                      d < 6        (1.535, flagged "under 6 mm is counted as 6 mm")
```

D(10) = 1.189, D(15) = 1.075, D(20) = 1.000, D(30) = 0.904, D(8) = 1.330.

Sloper angle θ in degrees, piecewise linear between the points, clamped at both ends:

| θ   | ≤ 10° | 20°  | 30°  | ≥ 40° |
| --- | ----- | ---- | ---- | ----- |
| A   | 1.00  | 1.05 | 1.15 | 1.45  |

A(25) = 1.10, A(35) = 1.30, A(45) = 1.45 (flagged: no data past 40°).

Pocket fingers: P(4) = 1.0, P(3) = 1.2, P(2) = 1.7, P(1) = 2.8, on top of `D(depth)`.

The factor of a hang, `G(holds)`, is the mean of its holds' factors. Most grips are a mirrored
pair of identical holds, so this is just that hold's factor. The Beastmaker 2000's top pairs
differ per side (`edge-top-deep-l` 40 mm with `edge-top-shallow-r` 20 mm): G = (0.841 + 1.0) / 2 =
0.920. A hang with no `holds`, a workout with no `board`, or a hold id the board does not have,
gives G = 1.0 and the flag "No hold set: counted as a 20 mm edge".

### Board tries

Per `LogEntry`, with `g = IRCRA(entry.grade)`:

```
try    = 30 × 1.056^(g − 18)
points = sent ? try × (1 + 0.5 × (tries − 1))   // the send, plus tries − 1 failed goes
              : try × 0.5 × tries
```

`entry.grade` is an index into `GRADES` (Font) in `src/lib/moonboard/grades.ts`:

| Font  | 5+  | 6A  | 6A+ | 6B  | 6B+ | 6C  | 6C+ | 7A  | 7A+ | 7B  | 7B+ | 7C  | 7C+ | 8A  | 8A+ | 8B  | 8B+ |
| ----- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| index | 0   | 1   | 2   | 3   | 4   | 5   | 6   | 7   | 8   | 9   | 10  | 11  | 12  | 13  | 14  | 15  | 16  |
| IRCRA | 14  | 15  | 16  | 17  | 18  | 19  | 19  | 20  | 21  | 22  | 23  | 24  | 25  | 26  | 27  | 28  | 29  |

Points per sent try: 5+ 24.1, 6B+ 30.0, 6C 31.7, 7A 33.5, 7B 37.3, 7C 41.6, 8A 46.4, 8B+ 54.6.
An open grade (`grade` undefined) counts as IRCRA 18, flagged "Grade not set: counted as 6B+".
The board angle (`BoardKey` 25 or 40), hold sets, `felt` and `stars` do not change the score.
Entries carry their own `grade` snapshot, so scoring never loads a benchmark list.

### Days and the two averages

```
L_day = Σ points of every hang session completed that local day (dayKey(completedAt))
      + Σ points of every board entry logged that local day (dayKey(at)); 0 on rest days

α_a = 1 − e^(−1/7)  ≈ 0.13312   (half-life 4.85 days)
α_c = 1 − e^(−1/28) ≈ 0.03508   (half-life 19.4 days)

Day 1 is the first day with L > 0. A_0 = C_0 = 0. For t = 1, 2, … up to today:
  A_t = A_(t−1) + α_a × (L_t − A_(t−1))
  C_t = C_(t−1) + α_c × (L_t − C_(t−1))
Bias-corrected:
  Â_t = A_t / (1 − (1 − α_a)^t)
  Ĉ_t = C_t / (1 − (1 − α_c)^t)
ρ_t = Â_t / Ĉ_t
```

Days are counted on the calendar (`dayKey`), never as milliseconds ÷ `DAY_MS`, so a daylight
saving change does not drop or double a day. The bias correction makes Â and Ĉ recency-weighted
means of the history that exists, so a climber with months of logged sessions gets a usual range
the day the feature ships.

### Usual range, words and gates

```
usual (per week) = 7 × Ĉ
band             = [0.8 × 7Ĉ, 1.3 × 7Ĉ]

ρ < 0.8           "Below your usual"
0.8 ≤ ρ ≤ 1.3     "Within your usual"
1.3 < ρ ≤ 1.5     "Above your usual"
ρ > 1.5           "Well above your usual"

Session points    from day 1
Band and words    when t ≥ 21 and L > 0 on at least 6 different days, labelled "Provisional"
                  "Provisional" dropped at t ≥ 42
```

### Session note

For a session S of kind k (hang or board), let `prior` be the sessions of kind k that ended in
the 30 days before S started, with points > 0. When `prior` has at least 3 sessions and `M` is
the largest of their points:

```
points(S) > 2.0 × M   "More than twice your biggest session in a month"
points(S) > 1.1 × M   "Your biggest session in a month"
otherwise             nothing
```

Sessions are compared within their kind because nothing validates hangboard and board points as
one scale. A board session of 20 tries scores around five times a max-hang session, so a combined
comparison would fire on every board session after a week of hangs.

### Break note

```
Shown while the last 42 days contain a run of at least 14 days with L = 0, and there has been a
session since: "Coming back from a break: your usual range is rebuilding"
```

The note sits beside the band words; it does not replace them. The report's rule (Ĉ below 0.3 ×
its 90-day peak) does not work, for two reasons I found re-running its simulation (see
[worked examples](#breaks-and-the-correction-to-the-report)). Ĉ on day 1 equals the first day's
load, so an early peak dominates. And when the ratio peaks after a month off, Ĉ is still about 0.6
of its old level, so the rule never fires when it is needed.

### Inputs, as stored

| The algorithm needs     | Where it is                                                                     | Notes                                                                                                                                              |
| ----------------------- | ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Each hang's seconds     | `Session.hangs?: HangResult[]` (`{ planned, actual }`)                          | `hangs[k]` is the k-th `hang` interval of `expandWorkout(session.snapshot)`; the engine only records started hangs, in order, so they are a prefix |
| Each hang's holds       | `Interval.holds` from `TimedStep.holds?: string[]`, `snapshot.board?: BoardId`  | resolved with `getBoard()` and `getHold()` in `src/lib/boards/index.ts`                                                                            |
| Hold type, depth, angle | `HoldManifest.type`, `depth`, `angle`, `fingers` in `src/lib/boards/generated/` | present on every board                                                                                                                             |
| Added load              | `Session.load?: Load` (`{ value, unit }`), one per session                      | applies to every hang in the session; absent = 0                                                                                                   |
| Bodyweight              | `Session.bodyweight?: Load`                                                     | see missing data                                                                                                                                   |
| Day of a hang session   | `Session.completedAt` (ISO)                                                     | same as `trainingLog()`                                                                                                                            |
| Board tries             | `LogEntry.tries`, `sent`, `grade?`, `at`                                        | grouped into `BoardSession` by `boardSessions()` for the per-session number                                                                        |

### Missing and awkward data

| Case                                           | Rule                                                                                                                                                                                                                                                                                                                          |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| No `bodyweight` on the session                 | New sessions are written with `settings.bodyweight` (Settings › Bodyweight), so this is for older ones: use the nearest earlier session's `bodyweight`, else the nearest later one, else `settings.bodyweight`. None at all: rel = 1, flag "Added weight not counted: set your bodyweight in Settings" (only when `load` ≠ 0) |
| `lb` units                                     | Convert `load` and `bodyweight` to kg exactly with `LB_PER_KG` from `src/lib/load.ts`. Not `convertWeight()`, which rounds to 0.5                                                                                                                                                                                             |
| Assistance                                     | `load.value < 0`: F = BW + value, floored at rel 0.1                                                                                                                                                                                                                                                                          |
| No `hangs` (sessions recorded before tracking) | Every hang interval scores its planned seconds × `completedSets / totalSets`                                                                                                                                                                                                                                                  |
| `hangs` shorter than the hang intervals        | Hangs never started score 0                                                                                                                                                                                                                                                                                                   |
| `hangs[k].planned ≠ interval.seconds`          | The snapshot and the log disagree: score the whole session the no-`hangs` way. A test pins this                                                                                                                                                                                                                               |
| Hold not set or not found                      | G = 1.0, flagged                                                                                                                                                                                                                                                                                                              |
| Hold `type` not in the table                   | G = 1.0, flagged                                                                                                                                                                                                                                                                                                              |
| Sloper with `angle` null                       | A = 1.0, flagged (Metolius flat and round slopers today)                                                                                                                                                                                                                                                                      |
| Open board grade                               | IRCRA 18, flagged                                                                                                                                                                                                                                                                                                             |
| Session with 0 points                          | Shown as 0; does not count towards the gates or the session note's `prior`                                                                                                                                                                                                                                                    |

### What is not stored, and the smallest change

- **One hand.** Nothing records it. `grips()` already treats a hold with no twin and a side other
  than `center` as one hand, but no layout has such a hold, and every `pair: null` hold is a
  centre hold for both hands (including the Tension "50 mm one-arm edge"). The one-arm preset says
  so only in its labels ("Left arm", "Right arm"). Smallest change: an optional `hands?: 1` on a
  hang `TimedStep` (absent = two), a toggle in the hang's sheet, and the timer's rep line. It
  changes the share code, whose models are frozen, so it needs a codec version 1 that still decodes
  version 0. Until it lands, H is 1.0 everywhere and one-arm hangs score at 1/3.6 of their value.
  The score does not read labels.
- **Sloper angle on Metolius boards.** The flat slopers have `depth` (55–56 mm) and no `angle`. Add
  `angle` to the `hangboard-models/metolius-*/layout.json` flat slopers and run `npm run boards`.
  Round slopers keep A = 1.0.
- **Pocket finger count and hold type** are already stored (`fingers`, `type`). Nothing to add.
- **Load per hang.** One `load` per session is enough for v1. A workout mixing weighted and
  bodyweight hangs scores every hang at the session's load.

## Evidence for each choice

Labels: _finding_ = stated in a source; _arithmetic_ = the researchers' own calculation from a
source's numbers; _simulation_ = the researchers' simulation, re-run for this doc; _design_ = a
judgement or guess, no source.

| Constant                  | Value                                                     | Evidence                                                                                                                                                                                                                                                                                                                                             | Confidence                                     | What would change it                                                                             |
| ------------------------- | --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Intensity exponent        | 2                                                         | Cost per second lies between f^1.6 (grip endurance ET = 33.55·f^−1.61, [Frey-Law & Avin 2010](https://pmc.ncbi.nlm.nih.gov/articles/PMC2891087), _finding_) and f^4 (two-point fit to 7:3 data in [Giles 2019](https://eprints.glos.ac.uk/6380/), _arithmetic_)                                                                                      | Low on 2; moderate on "convex, not linear"     | Users' own logs ranking weeks better under 1 or 4                                                |
| Relative load             | (BW + added) / BW, floor 0.1                              | The field's usual measure ([Lattice](https://latticetraining.com/app/uploads/2018/06/1528799872597_180503_Lattice-Testing-Training-Rung-Instructions.pdf)); _design_                                                                                                                                                                                 | Moderate                                       | A max-strength test in the app (not planned)                                                     |
| Edge D, 10–40 mm          | (20/d)^0.25                                               | Per-depth means 39.7/45.6/46.9/49.1 kg on 1–4 cm, i.e. 0.87/1.00/1.03/1.08 of 20 mm ([Amca & Arıtan 2015](https://ojs.ub.uni-konstanz.de/cpa/article/view/6511/5876), _finding_, read off a figure ±0.5 kg); exponent 0.20 (10→20) and 0.11 (20→40), upper bound 0.36 (_arithmetic_)                                                                 | Moderate on shape; D(10) anywhere in 1.15–1.28 | [Amca 2012](https://europepmc.org/article/MED/22339482) full text                                |
| Edge D, 6–10 mm           | 1.189 × (10/d)^0.5                                        | Small-edge force uncorrelated with 12.5 mm force, r < .1 ([Bourne 2011](https://europepmc.org/article/MED/21451181), _finding_); the curve itself is _arithmetic_ (extrapolation)                                                                                                                                                                    | Low                                            | Any force-by-depth data under 10 mm                                                              |
| Edge D, ≥ 40 mm           | 0.841 flat                                                | 4 cm vs 3 cm not significant ([Amca & Arıtan 2015](https://ojs.ub.uni-konstanz.de/cpa/article/view/6511/5876), _finding_)                                                                                                                                                                                                                            | Moderate                                       | —                                                                                                |
| Grip (crimp, open)        | not modelled (1.0)                                        | External max equal: 133.3 vs 132.6 %BM ([Ferrer-Uris 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10249616/), _finding_); pulley load differs (A2 287 vs 121 N, [Schöffl I. 2009](https://europepmc.org/article/MED/19665129)), which Rivet cannot see                                                                                             | Moderate–high                                  | Rivet recording grip (not planned for this)                                                      |
| Hand H                    | 1.9                                                       | Bilateral 108.3 kgf vs 54.5 / 56.6 kgf per hand, seated pull on 20 mm, n = 15 ([Vilela 2026](https://pmc.ncbi.nlm.nih.gov/articles/PMC13417058/), _finding_); cross-study 1.5–1.8 (_arithmetic_)                                                                                                                                                     | Moderate                                       | A one-arm vs two-arm hang study on one edge                                                      |
| Sloper                    | 0.70 × A(θ)                                               | 60 mm round hold 189.5 vs 133.3 %BM on 21 mm ([Ferrer-Uris 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10249616/)); 4 cm hold at 30° 44.9 kg, at 40° 34.2 kg ([Amca & Arıtan 2015](https://ojs.ub.uni-konstanz.de/cpa/article/view/6511/5876)); combining the two is _design_                                                                     | Low                                            | Force data on hangboard slopers by angle                                                         |
| Jug                       | 0.65                                                      | The same deep-hold anchor; no jug study; _design_                                                                                                                                                                                                                                                                                                    | Low                                            | —                                                                                                |
| Pockets 3 / 2 / 1 fingers | 1.2 / 1.7 / 2.8                                           | Finger force sharing outside climbing ([Radwin 1992](https://ergo.wisc.edu/wp-content/uploads/sites/901/2020/04/Radwin-et-al-1992.pdf), cited only) and the quadriga effect ([Schweizer 2001](https://pubmed.ncbi.nlm.nih.gov/11165286/)); _arithmetic_                                                                                              | Very low                                       | Any measured pocket maxima                                                                       |
| Board base                | 30 per sent try (range 15–35)                             | An attempt is a 20–40 s effort with hands on ~94 % of the time ([White & Olsen 2010](https://europepmc.org/search?query=DOI%3A10.1519%2Fjsc.0b013e3181cf75bd); [Mckellar 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10170546/)); _design_                                                                                                        | Low                                            | A load cell under a 40° board                                                                    |
| Board grade step          | 1.056 per IRCRA unit                                      | IRCRA table ([Saul 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6527913/), _finding_); slope ≈ 1.065^(6/7) from ~3 % finger strength per V grade ([Lattice](https://latticetraining.com/blog/lattice_data_finger_strength_grades), practitioner data), _arithmetic_                                                                                | Moderate (mapping); low (slope)                | Original IRCRA table (6C+, 7A rows); any force-by-grade board data                               |
| Failed try                | 0.5                                                       | Topping attempts 40 ± 18 s vs ~16 s failed, World Cup ([Mckellar 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10170546/)); ratio ~0.4 is _arithmetic_; failures end at the crux, so not below 0.4–0.5                                                                                                                                              | Low–moderate                                   | Logging where a try ended                                                                        |
| Acute τ                   | 7 days                                                    | Collagen synthesis peaks ~24 h, back by 72 h ([Miller 2005](https://doi.org/10.1113/jphysiol.2005.093690)); app convention                                                                                                                                                                                                                           | Moderate                                       | —                                                                                                |
| Chronic τ                 | 28 days                                                   | Tendon stiffness lags 2 months and is lost within 1–2 months of detraining ([Kubo 2010](https://doi.org/10.1519/JSC.0b013e3181c865e2), [Kubo 2012](https://doi.org/10.1007/s00421-011-2248-x)); 42 days is equally defensible ([Tysoe 2020](https://purehost.bath.ac.uk/ws/files/203017274/differential_loads_FCCC_authors_accepted_version_1_.pdf)) | Low–moderate                                   | A prospective finger cohort                                                                      |
| EWMA convention           | α = 1 − e^(−1/τ)                                          | Williams' λ = 2/(N+1) halves the half-lives and alone swings steady twice-weekly training 0.68–1.30 ([Williams 2017](https://purehost.bath.ac.uk/ws/files/147466466/BJSM_correspondence_alternative_to_rolling_averages_r1.pdf)); _simulation_                                                                                                       | Moderate                                       | —                                                                                                |
| Bias correction, gates    | divide by 1 − (1−α)^t; 21 d + 6 days; provisional to 42 d | Initial-load problem ([Wang 2020](https://arxiv.org/pdf/1907.05326)); zero-initialised Ĉ is 38 % of true at day 14 and 61 % at day 28, bias-corrected 96 % (_simulation_)                                                                                                                                                                            | Moderate (method); low (gates)                 | —                                                                                                |
| Band                      | 0.8–1.3 × usual, descriptive only                         | Gabbett's team-sport "sweet spot", with his own warning for individual sports ([Gabbett 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC4789704/)); "heuristic reference points", g = 0.35, I² = 95.8 % ([Ding 2026](https://pmc.ncbi.nlm.nih.gov/articles/PMC13520966/)); steady training sits at 0.84–1.15 (_simulation_)                           | Low (numbers); moderate (descriptive use)      | Any climbing load–injury data; first candidate to revisit                                        |
| Words                     | four, "well above" > 1.5                                  | No target word such as "Building" or "Optimal"; 1.5 matches the heuristic; _design_                                                                                                                                                                                                                                                                  | Moderate                                       | User testing                                                                                     |
| Session note              | > 1.1 M, > 2.0 M over 30 days                             | 5,205 runners: HRR 1.64 (10–30 % over the 30-day longest run), 1.52 (30–100 %), 2.28 (> 100 %); week-to-week ratio showed nothing ([Frandsen 2025](https://pmc.ncbi.nlm.nih.gov/articles/PMC12421110/), _finding_); the levels are _design_                                                                                                          | Moderate (runners); low (fingers)              | A finger cohort, e.g. CLIMB ([Identeg 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC10863219/)) |
| Ramp rate                 | none shown                                                | "< 10 % a week" rests on unpublished observations ([Gabbett 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC4789704/)); RCT 20.8 vs 20.3 % injured ([Buist 2008](https://doi.org/10.1177/0363546507307505))                                                                                                                                           | Moderate (no number)                           | —                                                                                                |

### What was read

- **Full text:** Amca & Arıtan 2015 (values off a figure), Ferrer-Uris 2023, Vilela 2026, Kodejška
  2015, Devise 2022, Hermans 2022, Giles 2019, Frey-Law & Avin 2010, Bohm 2015, Gabbett 2016,
  Williams 2017, Wang 2020, Ding 2026, Tysoe 2020, Coyne 2022, Frandsen 2025, the Schöffl 2026
  registry, den Hengst 2026, Grønhaug 2019, Mckellar 2023, Saul 2019 (table only).
- **Abstract only:** Amca 2012 (full text blocked), Bourne 2011, López-Rivera 2022, the pulley-load
  papers (Schöffl I. 2009, Vigouroux 2006, Schweizer 2001, Quaine & Vigouroux 2004), Perrin 2026,
  Stien 2023, Oranchuk 2019, Kubo 2010 and 2012, Miller 2005, Impellizzeri 2021, Buist 2008,
  Nielsen 2014, van Middelkoop 2015, Sjöman 2023, White & Olsen 2010, Qin 2025.
- **Cited only:** Radwin 1992 and the other pocket sources. **Not opened:** the original IRCRA
  statement (Draper 2015), Lolli 2019.
- **Practitioner and vendor pages** (Lattice, Garmin, Polar, TrainingPeaks, Apple via DC Rainmaker)
  were read in the earlier quick pass and not re-opened. Coros, Oura and Climbro were seen only in
  search summaries.

### Where the evidence and the formula disagree

- **Squared intensity vs a strength threshold.** Devise 2022 randomised 54 climbers: +14.3 % (F100,
  72 s a session), +12.4 % (F80), +5.9 % (F60, 480 s, not significant). Under Σ f²·t an F60
  session scores 2.4× an F100 session (480 × 0.36 = 173 vs 72; _arithmetic_), and only n ≈ 7 ranks
  F100 above F80 (360 × 0.8^n ≤ 72 needs n ≥ 7.2). Tendon needs ≥ 70 % contractions
  ([Oranchuk 2019](https://pubmed.ncbi.nlm.nih.gov/30580468/)). So the stimulus has a threshold and
  the score does not. The choice: keep the score a count of load handled, which the fatigue curves
  support, and never call it stimulus. Repeaters will outscore max hangs (252 vs 88 below), and the
  sheet says so rather than tuning it away.
- **The band comes from team sports.** It is shown as a description of the climber's own history,
  never as a target or a risk zone.
- **A ratio band cannot see one big session.** Doubling one session in steady 3-a-week training
  lifts ρ only to 1.25, inside the band (_simulation_). That is why the session note exists.
- **Board and hangboard on one scale** is a guess resting on the board base of 30. The two share
  the daily series so the usual range is about the fingers, but the chart keeps them as separate
  segments and the session note never compares across them.
- **Absolute grade.** The same problem costs a stronger climber less. The score uses the problem's
  grade, not the grade relative to the climber, so easy problems are overstated for strong climbers.
  Within one climber over weeks this mostly cancels.

## Worked examples

Recomputed for this doc with a script implementing the spec above. A 70 kg climber unless stated;
"20 mm" means no hold set or a 20 mm edge.

| Session                                                                               | Calculation                             | Points |
| ------------------------------------------------------------------------------------- | --------------------------------------- | ------ |
| Max hangs, 6 × 10 s at +15 kg, 20 mm                                                  | 60 × (85/70)² = 60 × 1.474              | 88     |
| Repeaters 7:3, 6 sets × 6, bodyweight, 20 mm                                          | 252 × 1                                 | 252    |
| The same on a 15 mm edge                                                              | 252 × 1.075²                            | 291    |
| The same on Beastmaker 1000 35° slopers                                               | 252 × (0.70 × 1.30)² = 252 × 0.828      | 209    |
| 20 × 10 s with 30 kg assistance                                                       | 200 × (40/70)²                          | 65     |
| 6 × 10 s bodyweight on 10 mm                                                          | 60 × 1.189²                             | 85     |
| 6 × 10 s bodyweight on the Tension 8 mm edge                                          | 60 × 1.330²                             | 106    |
| 3 × 5 s one-arm per hand, 20 mm (needs `hands: 1`)                                    | 30 × 1.9²                               | 108    |
| 5 × 10 s at +10 kg, Beastmaker 2000 top edges (40 mm + 20 mm)                         | 50 × (80/70 × 0.920)²                   | 55     |
| 5 × 10 s at +25 lb, bodyweight 154 lb, 20 mm                                          | 50 × (179/154)²                         | 68     |
| Max hangs 5 × 10 s at +15 kg, last hang cut at 6.3 s                                  | 46.3 × 1.474                            | 68     |
| Old repeaters session, no `hangs`, 4 of 6 sets                                        | 252 × 4/6                               | 168    |
| 6 × 10 s bodyweight, BM1000 deep 3-finger pocket (45 mm)                              | 60 × (0.841 × 1.2)²                     | 61     |
| 6 × 10 s bodyweight, BM1000 shallow 2-finger pocket (25 mm)                           | 60 × (0.946 × 1.7)²                     | 155    |
| Density hangs, 4 × 30 s bodyweight on a jug                                           | 120 × 0.65²                             | 51     |
| MoonBoard, 20 tries at 6C, 8 of them sends                                            | 31.68 × (8 + 12 × 0.5)                  | 444    |
| MoonBoard: 6B+ flash, 7A sent on try 4, 7A+ 5 tries no send, open grade sent on try 3 | 30 + 33.46 × 2.5 + 35.33 × 2.5 + 30 × 2 | 262    |

The report's six examples (88, 252, 291, 65, 108, 85, 444) all reproduce. The one-arm example
cannot happen with today's data (see [what is not stored](#what-is-not-stored-and-the-smallest-change)).
Fixed against the report: D below 6 mm is 1.535, not 1.54, and D is written with 2^(±1/4) so the
pieces meet exactly at 10 and 40 mm.

### Four weeks, day by day

Repeaters on 20 mm (250 points) every Monday, Wednesday and Friday, starting on a Monday. On
Wednesday of week 4 the session is 600 points instead.

| Day         | L   | Â     | Ĉ     | Band (per week) | ρ    | Words                                |
| ----------- | --- | ----- | ----- | --------------- | ---- | ------------------------------------ |
| t = 1, Mon  | 250 | 250.0 | 250.0 | not shown       | 1.00 | none yet                             |
| t = 21, Sun | 0   | 91.6  | 103.3 | 578–940         | 0.89 | Within (provisional, 9 days trained) |
| t = 22, Mon | 250 | 113.7 | 112.8 | 631–1,026       | 1.01 | Within                               |
| t = 24, Wed | 600 | 167.0 | 135.8 | 761–1,236       | 1.23 | Within                               |
| t = 28, Sun | 0   | 118.4 | 120.1 | 673–1,093       | 0.99 | Within                               |

Week 3's bar is 750 against a band of 578–940. On day 24 the ten earlier sessions all scored 250,
so M = 250 and 600 > 500: the session screen says "More than twice your biggest session in a
month", while the weekly words stay "Within your usual". That is the gap the note covers.

### Breaks, and the correction to the report

Steady 3-a-week training, a break, then the same training again (_simulation_, τ = 7/28,
bias-corrected):

| Break   | Peak ρ after it   | Days with ρ > 1.3 | Ĉ at that peak, of before |
| ------- | ----------------- | ----------------- | ------------------------- |
| 2 weeks | 1.28, day 18 back | 0                 | 0.82                      |
| 3 weeks | 1.40, day 11      | 7                 | 0.69                      |
| 4 weeks | 1.53, day 11      | 17                | 0.62                      |
| 6 weeks | 1.79, day 11      | 30                | 0.53                      |

The report's 1.38 after four weeks (and 1.07 after two) is the peak of the **first week back
only**; I re-ran the researcher's script and got the same 1.38, then followed it for four weeks.
The real peak is 1.53–1.54 on the twelfth day back, which reads "Well above your usual" for a day
and "Above" for about two and a half weeks. That is defensible: tendon stiffness detrains in one to
two months. But it needs the calm break note, and the report's 0.3 × peak trigger cannot show it
(Ĉ is 0.53–0.82 of its old level then). Hence the gap rule above.

Other simulation checks, all reproduced: steady training sits at ρ 0.84–1.15 (twice a week) and
0.89–1.10 (three times); under Williams' λ = 2/(N+1), 0.68–1.30 and 0.77–1.18. A zero-initialised
EWMA reads 1.9–2.4 at day 14 depending on the weekday (the report rounds this to "about 1.8").

## Presentation

### Where it shows

| Place                                            | What                                                                                                                |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| Session screen (`src/app/session/[id].tsx`)      | A `Stat` "Finger load" with the session's points; the session note under it; any flags as `type-caption text-muted` |
| Board session (`src/app/climb/session/[id].tsx`) | The same                                                                                                            |
| Log tab (`src/app/(tabs)/log.tsx`)               | A card under the heat calendar: the words, the chart, the usual range, "How it's counted"                           |
| Home, the timer and its finish screen            | Nothing. Home stays fast and quiet, and the timer is for the timer                                                  |

### The chart

- A line over the last 28 days, a dot a day (filled on trained days, open on rest days, today
  larger): recent load per week, 7 × Â. Behind it, the usual range per week, 0.8–1.3 × 7Ĉ, as a
  shaded band in `bg-raised`, at half strength while provisional and absent before the gate.
- Because the line and the band come from the same averages as the words, where the line sits is
  what the words say: above the band is "Above your usual". (The first build drew weekly bars,
  plain sums that could sit above the band while the words said "Within"; the line removes that.)
- The axis fits the data rather than starting at 0. No target line, no ratio printed; no red, amber
  or green; no Glow, which is the colour of the hang and nothing else.
- The chart fades and lifts in once, faded only under reduced motion. It is one accessible element:
  "Recent load 585 a week, usual range 384 to 624."
- Under it: "Recent 585 · Usual 384–624 a week".

### Copy

All of it lives in `src/lib/copy.ts`.

| Key             | Text                                                                                                                                                                                             |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Name            | Finger load                                                                                                                                                                                      |
| Words           | Below your usual · Within your usual · Above your usual · Well above your usual                                                                                                                  |
| Usual           | Your usual: 620–1,010 a week                                                                                                                                                                     |
| Provisional     | Provisional                                                                                                                                                                                      |
| Before the gate | Your usual range shows once you've trained on six days over three weeks                                                                                                                          |
| Session note    | Your biggest session in a month · More than twice your biggest session in a month                                                                                                                |
| Break           | Coming back from a break: your usual range is rebuilding                                                                                                                                         |
| Flags           | Added weight not counted: set your bodyweight in Settings · No hold set: counted as a 20 mm edge · Edges under 6 mm are counted as 6 mm · Sloper angle not known · Grade not set: counted as 6B+ |
| Action          | How it's counted                                                                                                                                                                                 |

The report's "About twice" becomes "More than twice", because the note fires for anything above
2×, a session five times bigger included.

### "How it's counted" sheet

A `Sheet` from the Log card, in this order:

> **Finger load** counts how much weight your fingers held, for how long, on how small a hold. It
> isn't a strength score and it isn't an injury warning.
>
> **On the hangboard**, one point is one second hanging at bodyweight on a 20 mm edge with both
> hands. Added weight, smaller edges, pockets and one-arm hangs count for more; assistance, big
> edges, slopers and jugs for less. Rests don't count. Long sessions of repeaters score more than
> short max hangs, because your fingers hold more in total. That says nothing about which builds
> more strength.
>
> **On the board**, each try counts by its grade, and a try that doesn't go counts half.
>
> **Your usual** is what you've done over the last few weeks. The words compare the last few days,
> recent ones counting most, with it.
>
> Tendons and pulleys strengthen more slowly than muscle, over months rather than weeks, so step up
> gradually. Studies in other sports link big sudden jumps with more injuries, but nobody has found
> a safe number, and none of these studies were on fingers. Lighter weeks are normal and part of
> training.

### Claims never to make

- That hangboarding, board climbing or any grade is safe or risky, or that more hours mean more
  injury. The climbing studies conflict on every one.
- That a range is optimal, productive or a target: no "optimal", "productive", "sweet spot",
  "building", "danger", "risk", "overreaching".
- Any ramp rate, "10 % rule" or "safe" weekly increase.
- That the score measures strength, fitness, stimulus, recovery or readiness.
- That a grip choice (crimp, open) changes the load; Rivet does not record it.

Two statements are safe if a screen ever needs them: most finger injuries come on gradually from
overuse ([Schöffl 2026](https://pmc.ncbi.nlm.nih.gov/articles/PMC13793008/)), and a previous finger
injury is the most consistent risk factor for another
([van Middelkoop 2015](https://europepmc.org/search?query=DOI%3A10.1055%2Fs-0035-1547224)).

## Implementation plan

### Module

A pure module, `src/lib/load/`, with no React, no store and no `index.ts`: `@/lib/load` already
resolves to `src/lib/load.ts` (weights and units), so each file is imported by its own path.
(Renaming `load.ts` to `weight.ts` would remove the ambiguity; it is outside this proposal.)

| File           | Exports                                                                                                                                                                                                                                                               |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `constants.ts` | `EXPONENT`, `REL_FLOOR`, `HAND_FACTOR`, `JUG`, `SLOPER_BASE`, `SLOPER_ANGLE`, `POCKET`, `BOARD_BASE`, `GRADE_STEP`, `FAILED_TRY`, `IRCRA_BY_GRADE`, `TAU_ACUTE`, `TAU_CHRONIC`, `BAND`, `WORD_EDGES`, `GATES`, `NOTE_LEVELS`, each commented with its row in this doc |
| `holds.ts`     | `edgeFactor(depthMm: number): number`, `sloperFactor(angle: number \| null): number`, `holdFactor(hold: Hold \| undefined): Factor`, `gripFactor(board: Board \| undefined, holdIds?: string[]): Factor` where `Factor = { value: number; flags: LoadFlag[] }`        |
| `hang.ts`      | `bodyweightFor(session: Session, sessions: Session[]): number \| undefined` (kg), `hangSessionScore(session: Session, bodyweightKg?: number): SessionScore`                                                                                                           |
| `board.ts`     | `ircra(grade: number \| undefined): number`, `entryPoints(entry: Pick<LogEntry, 'grade' \| 'tries' \| 'sent'>): number`, `boardSessionScore(session: BoardSession): SessionScore`                                                                                     |
| `series.ts`    | `dailyLoad(sessions: Session[], log: LogEntry[], today: Date): DayLoad[]`, `averages(days: DayLoad[]): Averages[]` (A, C, Â, Ĉ, ρ per day), `loadStatus(days, today): LoadStatus`, `weeks(days, today, count = 12): WeekBar[]`                                        |
| `notes.ts`     | `sessionNote(score: number, prior: number[]): 'biggest' \| 'twice' \| null`, `onBreak(days: DayLoad[]): boolean`                                                                                                                                                      |

`SessionScore = { points: number; flags: LoadFlag[] }`. `LoadStatus` holds the word (or none),
`provisional`, the usual range per week, and `onBreak`. Words are keys; `copy.ts` turns them into
text. `hang.ts` imports `expandWorkout` from `src/lib/timer/intervals.ts` and `getBoard`/`getHold`
from `src/lib/boards`; `board.ts` imports only `src/lib/moonboard/logbook.ts` types.

A hook, `src/hooks/use-finger-load.ts`, selects `s.sessions` and the climb store's `s.log` (stable
slices, as `log.tsx` does), and derives with `useMemo` keyed on both arrays and today's `dayKey`.
Session screens call the per-session functions directly with their own `useMemo`.

### Tests

- `holds.test.ts`: D at 5, 6, 8, 10, 15, 20, 30, 40, 55 mm, continuity at 10 and 40; A at 0, 20,
  25, 35, 45° and null; every pocket count; `type` precedence (the Fika trough is a jug); a mixed
  pair; unknown board, unknown hold id, no holds.
- `hang.test.ts`: every hangboard row of the worked-examples table; lb sessions; assistance below
  the floor; bodyweight from the nearest earlier then later session; flags; old sessions without
  `hangs`; a `planned` mismatch falling back; a run ended early (prefix of `hangs`).
- `board.test.ts`: the IRCRA table for all 17 grades; flash, sent on try n, no send, open grade;
  both board examples.
- `series.test.ts`: the four-week table to two decimals; bias correction (Â = Ĉ = L on day 1);
  steady 2- and 3-a-week ρ inside 0.83–1.16; a day across a DST change; gates at 20 vs 21 days and
  5 vs 6 trained days; provisional dropped at 42; the doubled session staying "Within".
- `notes.test.ts`: fewer than 3 prior sessions; 1.1× and 2.0× edges; kinds kept apart; sessions
  of 0 points ignored; the break table (note shown through the 4-week return, not for steady
  training with ordinary rest days).
- A test that `src/app/(tabs)/index.tsx` does not import from `@/lib/load/`, alongside the
  existing rule to keep `src/lib/boards` off the Home path.

### State and performance

- Nothing persisted, no migration, no new store key. The score follows from sessions and the log,
  so changing a constant rescores all history, which is what we want while the constants are this
  uncertain. Backups carry nothing new.
- No work at launch. Nothing computes until the Log tab or a session screen renders.
- Cost: one pass over sessions and entries plus one step per calendar day since the first session,
  a few thousand steps after years of training, well under a millisecond. Hold lookups use the
  existing manifests. No benchmark list loads, because entries carry their grade.

## Open questions

- **The exponent.** 2 sits inside the f^1.6–f^4 bracket and nothing pins it further. Test 1, 2 and
  4 against how users rank their own weeks.
- **Board constants.** The base of 30 (range 15–35), the grade slope (practitioner data, with crowd
  grades noisy by about ±1), the failed-try factor and whether 25° and 40° boards should differ are
  all guesses. One load cell under a 40° board would do more than any further reading.
- **The IRCRA rows for 6C+ and 7A.** The table came from a secondary reproduction with merged
  cells; the original Draper 2015 statement was not opened.
- **Amca 2012 full text.** Its regression would settle D(10), now anywhere in 1.15–1.28.
- **Pockets.** No measured maxima by finger count exist in what was searched. The 2-finger and
  mono factors make a shallow two-finger pocket session score about 2.6× a 20 mm one; that may be far off.
- **One hand.** Ship `hands?: 1` with a codec version 1 before or with this feature, or accept
  under-scoring one-arm hangs.
- **Labelled-only steps.** The no-hangs preset ("Feet on the floor") scores as full bodyweight
  unless the climber logs assistance, which overstates it. Reading labels was rejected as fragile.
- **Chronic window.** 28 days, with 42 as a tested alternative.
- **The finish screen.** The session note may be most useful there; v1 keeps the timer clean.

### Validation plan

1. Unit tests reproduce every number in this doc.
2. Give it to the 10–15 climbers of the [next-release trial](future-work.md#validate-with-real-use)
   for six weeks. No in-app analytics: they share a backup file by choice, and we talk to them. Ask
   which weeks felt hardest and compare with the bars under exponents 1, 2 and 4; ask whether the
   session note fired at moments they recognise; watch whether anyone reads the band as a target.
3. Two small measurements: one-arm vs two-arm hangs on one edge with a load cell (H), and a load
   cell under a 40° board (the board base).
4. When a prospective finger-load cohort reports, such as CLIMB
   ([Identeg 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC10863219/)), revisit the band edges and
   the note levels first.

## Alternatives considered

| Alternative                                                                      | Why not                                                                                                                                                                                                                                                                                                      |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Fatigue models: critical force, W′ balance, cost as a fraction of endurance time | Need each climber's maximum and critical force (41 ± 6 % of MVC, 32–54 % across climbers, Giles 2019), which Rivet does not have; the all-out test overestimates it (Boklaschuk 2026, Baláš 2024); W′ recovery has no finger parameters, and published W′bal equations failed even in cycling (Welburn 2026) |
| Intensity as % of max                                                            | No max is recorded, and a max test is outside the app's scope; % of bodyweight is what Rivet knows                                                                                                                                                                                                           |
| Raw ACWR with risk zones (Garmin 0.8–1.4 "optimal", Gabbett ≥ 1.5 "danger")      | Random chronic loads give similar odds ratios (Impellizzeri 2021); the 2026 meta-analysis calls the bands heuristics with I² = 95.8 %; in runners the ACWR showed a negative dose–response (Frandsen 2025); no climbing data                                                                                 |
| Linear impulse, force × time (Climbro's "tons·seconds")                          | Physically literal, but scores a 60 % repeater session like an 80 % one, against the fatigue curves and the training trials                                                                                                                                                                                  |
| Session RPE × minutes (Polar, Apple)                                             | Never validated in climbing, and single-ascent RPE tracked physiology only in advanced climbers (Gajdošík 2020); it also asks for input on every session                                                                                                                                                     |
| Banister / TSB with fixed constants (TrainingPeaks)                              | Fitted fatigue constants range 1.9–16.8 days between studies; a difference is shown anyway, as a bar against a band                                                                                                                                                                                          |
| Week-to-week % change, "< 10 % a week"                                           | Unpublished origin, a null RCT (Buist 2008) and no effect in runners (Nielsen 2014, Frandsen 2025)                                                                                                                                                                                                           |
| A crimp-likelihood term for pulley stress                                        | Real, but invisible to the app, and it would turn a load count into an injury model                                                                                                                                                                                                                          |
