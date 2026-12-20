# Climbing and hangboard apps and devices: training load, volume and fatigue metrics (survey as of Dec 2026)

Method note: about 20 searches and fetches (web search plus page fetches). Reddit and UKC threads did not come up in search, so direct community reception is thin. Where a claim comes from a search-result summary and not from a page I fetched myself, it is marked **(snippet)**. "Documented" means the vendor says so; "Inferred" means my reading.

## Force-sensor products: do they compute load, impulse, critical force, training load or fatigue?

### Takeaway

Force devices measure strength (peak force, RFD, critical force with W′). Climbro is the only one found with a session _workload_ number: a Force-Time Index in tons·seconds, plus a 1–5 "execution score". None of them, as far as I could find, has an acute/chronic load chart or an "optimal range" of the Garmin kind.

### Cited Findings

- **Tindeq Progressor (documented):** the app measures peak force, endurance and rate of force development (RFD). It has a repeaters test, and per a user review it can test your max and set workout percentages from it — [App Store listing](https://apps.apple.com/ca/app/tindeq-progressor/id1380412428)
- **Tindeq Critical Force (documented, snippet):** v2.3.0 (07/09/2025) "Added W' to the Critical Force test". The marketing page shows a CF result with a CF line, CF in kg and W′ in kg·s (example: CF 25.00 kg, W′ 750.0 kg·s). The test uses a 24-pull protocol — [App Store version history](https://apps.apple.com/us/app/tindeq-progressor/id1380412428); [Tindeq climbing page](https://tindeq.com/climbing/)
- **Open-source CF implementation (documented):** a community web app runs 24 × 7 s on / 3 s off, takes CF as the mean force of the last 6 reps and W′ as the impulse above CF, and calls its CF definition a simplification of the published protocols — [GitHub brianstephen/Progressor-training](https://github.com/brianstephen/Progressor-training)
- **Third-party calculators (documented):** StrengthClimbing's Tindeq calculator takes Peak Force and CF values and recommends a separate maximal pull per hand before the CF test — [StrengthClimbing Tindeq calculator](https://strengthclimbing.com/tindeq-progressor-rock-climbing-endurance-measurements/)
- **Climbro (documented):**
  - The app "scores, from 1 to 5, how closely you matched the prescribed workload, measured as force over time."
  - "Training Analytics shows workload by exercise type, by month, and your average execution score."
  - During exercises the user sees force against a target zone, and "Adaptive Intensity" changes the target when you can't hold the zone.
  - It suggests 2–3 recovery days after a plan before retesting, and says a low execution score usually indicates insufficient recovery.
  - Sources: [Climbro – How it works](https://climbro.com/how-it-works/)
- **Climbro FTI (snippet, not seen on the fetched page):**
  - The execution score compares expected and actual workload using the **Force Time Index (FTI)** = average force × working time in the target zone.
  - Workload is shown in **t·s (tons·seconds)**, normalised to a standard 2.3 cm hold.
  - Climbro advises watching the execution score to avoid overreaching.
  - Sources: [Climbro – Training plans on Climbro](https://climbro.com/2021/04/training-plans-on-climbro/); [Google Play listing](https://play.google.com/store/apps/details?id=com.climbro.climber)
- **Climbro "Training Status" (documented):** "continuously evaluates how closely you follow the recommended schedule and how consistently you complete your workouts". This measures adherence, not fatigue — [Climbro App Store](https://apps.apple.com/us/app/climbro/id1511382858)
- **Entralpi, Lattice Digital Research Rung, Smart Board, Camp 4 gStrength500 (documented, review c. 2019):**
  - Entralpi tracks force, hang and rest time, and RFD.
  - The Lattice rung gives max finger force, critical force and RFD, and Lattice compares results with climbers of a similar grade.
  - Smart Board gives crimp "stamina" scores.
  - The review names no training-load, fatigue or volume metric for any of these platforms.
  - Source: [Beta Angel – Digital hangboard platforms](https://beta-angel.com/research/technology-reviews/digital-hangboard-platforms/)
- **Grip Connect / Hangtime (documented):** a BLE library that supports the Progressor, PitchSix Force Board and others (streaming, tare, thresholds). It is plumbing, not a load model — [Grip Connect – Progressor](https://stevie-ray.github.io/hangtime-grip-connect/devices/progressor); [Grip Connect – Force Board](https://stevie-ray.github.io/hangtime-grip-connect/devices/forceboard)
- **Hangs Free (documented):** measures force with a Tindeq or WH-C06 and charts how force changes within a session — [App Store](https://apps.apple.com/mx/app/hangs-free/id6740823379)
- **User reception, Tindeq (documented):** App Store reviews report lost connections, sessions closing without saving, and a 2.0 update that would not connect — [App Store listing](https://apps.apple.com/ca/app/tindeq-progressor/id1380412428)

### Inferences

- The industry's "load" for force devices is impulse-like: force × time (Climbro's FTI; W′ in kg·s). Rivet has no sensor, so its closest analogue is planned or actual seconds under tension × relative intensity (load as a % of max), which is what practitioners already do by hand.
- No vendor found turns force data into a multi-week acute/chronic chart. A Garmin-style chart would be new in this category, sensor or not.
- Climbro's 1–5 "execution score" (did you do the prescribed work) is a simple, honest-sounding summary that a timer app could copy: actual vs planned TUT, which Rivet already logs as `performedMs` / `hangs`.

### Gaps

- I could not find any public metrics documentation for Frez, Zlagboard, WHC, the Beastmaker app, Moon or Kilter force products, or the Tension/PitchSix Force Board app (beyond the BLE spec).
- I did not confirm on a primary page that Tindeq computes any per-session load or volume.
- I did not find whether Lattice's app shows any load number beyond "Increase / Maintain / Reduce load".

## Timer and logbook apps: load, volume, pyramid or points metrics; grade-based session scores

### Takeaway

Two mainstream apps have a single "workload" number: Crimpd, built from TUT × difficulty × completion, formula unpublished; and KAYA Pro, built from points relative to your hardest send × attempts and sends. Crescive, a newer app (blog dated Oct 2026), already ships nearly the feature Rivet is considering: separate finger and body load, an EWMA acute:chronic ratio, a 0.8–1.2 band and a 1.4 finger ceiling, with candid caveats. Hangboard timer apps mostly log history and RPE only.

### Cited Findings

- **Crimpd (documented):**
  - It "automatically calculates the workload of each workout" — [crimpd.com](https://www.crimpd.com/)
  - The export docs define `WORKLOAD` as "Crimpd workload score. One number for the training stimulus of the workout, built from time under tension, the difficulty level of each exercise or grade, and completion. Higher is more work."
  - Other export fields:
    - `LOAD_VOLUME`: tonnage, reps × weight.
    - `ADDED_LOAD`: added weight on weighted hangs.
    - `EST_WORK_DURATION` = "Time under tension: the sum of the work time of every set".
    - `INTENSITY`: the user's 1–5 rating.
    - `AVG_GRADE`: "weighted by number of tries, on a scale where a harder grade counts exponentially more than an easier one".
  - Source: [Crimpd data export docs](https://crimpd.com/docs/data-export/)
  - The exact formula is not published — same sources.
- **Crimpd hangboard prescriptions (documented, snippet):** intensity is set from a max test, e.g. a target of 70% or 90% of (bodyweight + test result) — [Crimpd workout page](https://my.crimpd.com/workouts/details/5a52fc808d89dc0001fd7593)
- **KAYA Pro (documented):**
  - The "Workload score" "tells you how hard you worked in that session", calculated from the point values of climbs plus the attempts and sends in that session.
  - Points are "a personalized point value on climbs, relative to your hardest send".
  - Badges help "build your ascent pyramid" and give "volume goals at each climbing intensity".
  - It also tracks Workload over time periods, plus Velocity and "Tops Rate" ("ensures I'm not stuck in a projecting trap").
  - Source: [KAYA – What's KAYA Pro?](https://kayaclimb.com/blog/whats-kaya-pro)
- **KAYA zones (snippet):** three zones from the top logged grade: Warmup (0–70%), Hard (70–90%), Limit (90–100%). The how-to page returned 404 when fetched, so this is unverified — [kayaclimb.com/how-to-sessions](https://kayaclimb.com/how-to-sessions)
- **Crescive (documented, dated 26 Oct 2026):**
  - Exercises fall into Low, Moderate and High intensity tiers, and load is counted as minutes of TUT estimated from session type, with weekly targets per tier (e.g. "LOW 41 of 30 minutes").
  - Finger load and body load are tracked separately.
  - The ACWR is this week's daily average vs a recency-weighted ~4-week average (EWMA).
  - The chart has a shaded band at 0.8–1.2 and dotted limits at 1.5 (team sport) and 1.4 for fingers.
  - It states that the ACWR "does not predict injury. It describes change" and that no threshold is validated for climbing or finger tendons.
  - It cites Gabbett 2016, Mersmann 2017 (tendons adapt more slowly than muscle), Impellizzeri 2020 and Sedeaud 2020.
  - Source: [Crescive – Climbing training load: how much is too much?](https://crescive.app/blog/climbing-training-load)
- **Lattice app / LatticePlan (documented):** it adjusts "training load, recovery, and progression week-by-week" from workout logs and a weekly check-in quiz. Cards suggest "Increase load, Maintain load or Reduce load". It needs a paid plan subscription — [Lattice help: getting started with LatticePlan](https://support.latticetraining.com/getting-started-with-latticeplan); [Lattice app page](https://latticetraining.com/lattice-app)
- **8a.nu (documented):**
  - The scorecard sums the top 10 ascents with linear grade points: 8a = 1000, 7c+ = 950, 7a = 700.
  - Ascent style adds or subtracts points: onsight +145, flash +53, toprope −51.
  - It assumes that onsighting a grade is about as hard as redpointing 3 grades harder.
  - This is a performance ranking, not load — [8a.nu user guide & FAQ](https://www.8a.nu/articles/user-guide-and-faq-1327)
  - A different 8a article gives other bonus values, so the sources conflict — [8a.nu Onsight / Flash / Redpoint](https://www.8a.nu/articles/onsight-flash-redpoint-and-freepoint)
- **Hangboard timer apps (documented):**
  - "hang! hangboard timer" logs notes and RPE and syncs to Apple Health "to help track overall load and recovery". It has no score of its own — [App Store](https://apps.apple.com/py/app/hang-hangboard-timer/id6476608721)
  - HangTime tracks progress over time — [App Store](https://apps.apple.com/fr/app/id1631706818)
  - Rock Prodigy Timer, CountDown and Hangboard timer list intervals and history with no load metric — [Rock Prodigy Timer](https://apps.apple.com/jp/app/id1352832896); [CountDown](https://apps.apple.com/mo/app/countdown-hangboard-timer/id6474488426)

### Inferences

- There are two schools of load metric:
  - **External-load, hangboard-style:** TUT × % of max (Crimpd; Crescive's TUT minutes per tier; Climbro's FTI).
  - **Grade-relative, board-style:** points relative to your hardest send × attempts (KAYA, and Crimpd's exponential grade weighting).
- Rivet has both kinds of data (`hangs` with planned and actual seconds; the MoonBoard logbook with grades and tries), so it could score both and keep finger load separate, as Crescive does.
- Crescive's caveated presentation (a band labelled as describing change, not risk) is the strongest prior art. Rivet should not claim a validated "optimal range".
- No app found publishes its formula. A local-only app that shows its formula plainly would stand out.

### Gaps

- I did not find the Mountain Project, Vertical-Life, Stokt, TopLogger, Kilter (Aurora) or MoonBoard app stats screens; search returned nothing about them.
- I did not find Griptonite, Beastmaker app or Climb Smarter metrics.
- I could not verify Crescive's user numbers or reception.

## Garmin, WHOOP, Apple and Strava for climbing

### Takeaway

Wearables score climbing from heart rate (Garmin/Firstbeat EPOC, WHOOP Strain). Climbers widely report that this undercounts bouldering and finger work. Garmin's climbing modes log grades and sends per route, but I found no climbing-specific load model.

### Cited Findings

- **Garmin Climb Indoor and Bouldering modes (documented):** you log each route with a grade, mark it Completed or Attempted (Discard to delete), count falls, and a rest timer runs between routes. You choose the grading system once at the start — [Garmin manual: Recording an Indoor Climbing Activity](https://www8.garmin.com/manuals/webhelp/GUID-0221611A-992D-495E-8DED-1DD448F7A066/EN-US/GUID-D67857E8-04FB-44CA-9D58-B77AB8D50F83.html); [Garmin manual: Recording a Bouldering Activity](https://www8.garmin.com/manuals/webhelp/fenix66s6xpro/EN-US/GUID-584D4C5D-8E09-4EB4-89FA-7FCA1B7F0B7A.html)
- **Garmin training load is EPOC-based (documented):** Firstbeat frames training load as a rolling 7-day total of EPOC from heart rate — [Firstbeat Training Load](https://www.firstbeat.com/en/consumer-feature/training-load/)
- **COROS (documented):** its load "has not been designed to accurately estimate the load for anaerobic or power activities that stress your neuromuscular system" — [COROS Training Load](https://coros.com/stories/coros-metrics/c/training-load)
- **Garmin user reception (forum):**
  - One user says climbing exercise load is "really useless… almost as if Im relaxed laying in bed" after heavy bouldering, and plans to switch to Suunto.
  - The original poster argues the opposite: HR overstates the metabolic cost of climbing (80% maxHR ≈ 50% VO2max).
  - No Garmin staff replied.
  - These are opinions and they conflict — [Garmin forum: Exercise load on rock climbing](https://forums.garmin.com/outdoor-recreation/outdoor-recreation/f/instinct-2-series/320971/exercise-load-on-rock-climbing)
- **Garmin Connect behaviour (forum, snippet):**
  - Climbing sessions did not appear under Load > Exercise Load but did show under Load Focus as anaerobic — [Garmin forum](https://forums.garmin.com/apps-software/mobile-apps-web/f/garmin-connect-mobile-andriod/380521/activities-not-appearing-in-training-load-graph)
  - There are grade bugs, including max grade resetting when an activity is edited — [Garmin forum: bouldering activity bugs](https://forums.garmin.com/apps-software/mobile-apps-web/f/garmin-connect-mobile-ios/352732/bouldering-activity-bugs)
- **WHOOP (documented + reception):**
  - Strain is based on heart rate. Muscular load for strength activities is estimated "based on activity type and duration" — [WHOOP: how WHOOP measures muscular load](https://www.whoop.com/ca/en/thelocker/how-whoop-measures-muscular-load/)
  - A user reports a 90-minute climb at strain 5.5 vs 9.2 for a 45-minute easy run — [WHOOP community](https://www.community.whoop.com/t/rock-climbing-as-strength-activity/1799)
  - A GearJunkie reviewer says WHOOP 4.0 "drastically underestimated" climbing strain — [GearJunkie](https://gearjunkie.com/?p=314317)

### Inferences

- The opening for Rivet is a load computed from what the fingers did (TUT × intensity, grades × tries), not from heart rate. That is what climbers say wearables get wrong.
- Borrowing Garmin's visual language (acute load bar with a shaded optimal band, load focus) carries familiarity but also Garmin's baggage: climbers distrust it for climbing.

### Gaps

- I found no DC Rainmaker coverage of Garmin climbing load.
- I found nothing on Apple Watch or Strava climbing-specific load (Strava's Relative Effort is HR-based in general; this is not verified here).

## Practitioner tools and formulas: Lattice load, Eva López, "hangboard volume", FTI

### Takeaway

Practitioners prescribe hangboard intensity as % of max (MVC-7) by protocol and count time under tension. FTI (force × time) is the only named "volume" unit with vendor backing. Nothing validated maps these to injury risk.

### Cited Findings

- **% of MVC-7 by protocol (documented):**
  - Hörst 7-53: 94–96%.
  - Bechtel Ladders: 92–94%.
  - Eva López MaxHangs: 88–104%.
  - Heavy Repeaters, Nelson Density Hangs and López SubHangs: 55–85%.
  - Endurance repeaters: below 55%.
  - The calculator converts any test hang to a 7 s / 20 mm max and estimates time to failure, but does not compute TUT or volume.
  - Source: [StrengthClimbing hangboard calculator](https://strengthclimbing.com/hangboard-training-calculator-for-rock-climbing/)
- **Climbro FTI = average force × time in zone, in t·s (snippet)** — [Climbro training plans](https://climbro.com/2021/04/training-plans-on-climbro/)
- **Injury context (documented):** in a 2026 registry of 488 climbers, 68% of finger injuries were chronic overuse and 32% acute — [Frontiers in Sports and Active Living 2026](https://www.frontiersin.org/journals/sports-and-active-living/articles/10.3389/fspor.2026.1994765/full)
- **Review (documented):** hangboard safety relies on gradual load progression, appropriate frequency and coordination with overall climbing volume — [Editorial: Injuries, injury prevention and training in climbing (PMC)](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10973541/)
- **ACWR evidence (documented, via a secondary source):** the ≥1.6 risk finding comes from rugby league, and the 0.8–1.3 "sweet spot" found no protective effect in soccer and pentathlon (Sedeaud 2020) — [Crescive blog](https://crescive.app/blog/climbing-training-load)

### Inferences

- A defensible Rivet formula would be: hang seconds × intensity factor. The intensity factor would come from load as a % of the user's max where it is known (Rivet's remembered load), otherwise from protocol type or RPE. Overuse dominates finger injury, so a slow-moving chronic baseline is the right comparison. Present the result as "change vs your norm", not as risk.

### Gaps

- I found no published "Lattice training load" formula or Eva López load-estimate spreadsheet.
- I found no practitioner spreadsheet with a TUT × %max volume definition (commonly discussed on r/climbharder, but no thread surfaced in search).

## What users complain about or want

### Takeaway

The documented complaints are that HR-based wearables undervalue climbing, that force-device apps are unreliable (connection and sync loss), and that apps hide their formulas. Explicit requests for a finger-load tracker show up only indirectly: Crescive building one, and forum posts.

### Cited Findings

- Garmin climbing load called "useless" — [Garmin forum](https://forums.garmin.com/outdoor-recreation/outdoor-recreation/f/instinct-2-series/320971/exercise-load-on-rock-climbing)
- WHOOP undercounting climbing — [WHOOP community](https://www.community.whoop.com/t/rock-climbing-as-strength-activity/1799); [GearJunkie](https://gearjunkie.com/?p=314317)
- Tindeq app connection and saving failures — [App Store](https://apps.apple.com/ca/app/tindeq-progressor/id1380412428)
- Separate finger and body load recommended because finger stress is usually the bigger factor for climbers — [Crescive blog](https://crescive.app/blog/climbing-training-load)

### Inferences

- Rivet's local-only, sensor-free position avoids the reliability complaints. A load score built from logged hang seconds and board grades answers the "wearables don't get climbing" complaint directly.

### Gaps

- Searches turned up no r/climbharder or UKClimbing threads, so first-hand reception of Crimpd's and KAYA's workload scores is undocumented here. That is a priority for any follow-up.
