# How consumer endurance and fitness apps score training load and personal "optimal" ranges (as of Dec 2026)

Scope: per-session load scores, acute/chronic windows, how the "optimal/productive" band is derived, presentation and cold start, for Garmin/Firstbeat, TrainingPeaks/Banister, Strava, WHOOP, Polar, Coros, Suunto, Apple Watch and Oura. The end use is a load score for Rivet, a local-only hangboard app with no heart rate. Several vendor pages (WHOOP, Firstbeat white papers, Apple's support article, Polar's white paper PDF, Strava's engineering blog) returned 403 or 404 to the fetcher. Where only a search summary or a third-party reviewer was available, that is stated.

## 1. Garmin / Firstbeat: EPOC-based load, Acute/Chronic Load, optimal range, Load Ratio, Load Focus, Training Status

### Takeaway

Garmin scores each session as an EPOC estimate from heart rate. Acute Load is a decaying weighted sum of about 7 days of EPOC. Chronic Load is a 28-day rolling average of acute load. The ratio of the two has fixed bands (below 0.8 low, 0.8–1.4 optimal, 1.5–1.9 high, 2.0+ very high). The optimal band on the Acute Load gauge is "personal, based on fitness and history", and its formula is not published. Lifting and other low-HR work is under-scored because the score is HR/EPOC based.

### Cited Findings

- Acute Load is "a weighted sum of your excess post-exercise oxygen consumption (EPOC) for the last several days". The gauge reads low, optimal, high or very high. The optimal range "is based on your individual fitness level and training history" and "adjusts as your training time and intensity increase or decrease". — [Garmin MARQ Athlete Gen 3 manual, Acute Load](https://www8.garmin.com/manuals/webhelp/GUID-9B3E3E08-8A56-47B7-90E3-D5ECC3EE1390/EN-US/GUID-AEDB0872-C5A1-4378-86D5-2239734B59E8.html); the same wording is in the [fēnix 8 manual](https://www8.garmin.com/manuals-apac/webhelp/fenix8series/EN-SG/GUID-E2B2F911-6FB7-45D9-B71B-1D393B0080C9-4283.html)
- Load Ratio = acute / chronic. "No status" until 2 weeks of training. Low < 0.8; Optimal 0.8–1.4 ("short-term and long-term training loads are balanced"); High 1.5–1.9; Very High ≥ 2.0 ("significantly higher than your long-term training load"). When above the band, Garmin suggests reducing the duration and frequency of workouts. — [Garmin MARQ Athlete Gen 3 manual](https://www8.garmin.com/manuals/webhelp/GUID-9B3E3E08-8A56-47B7-90E3-D5ECC3EE1390/EN-US/GUID-AEDB0872-C5A1-4378-86D5-2239734B59E8.html)
- Training Load Focus splits load into low aerobic, high aerobic and anaerobic, each with a target. It needs at least 7 days of training to classify low/optimal/high and gives detailed targets after 4 weeks. States include below targets (shortage in a category), balanced, focused on one category, and above targets. — [Garmin MARQ Athlete Gen 3 manual](https://www8.garmin.com/manuals/webhelp/GUID-9B3E3E08-8A56-47B7-90E3-D5ECC3EE1390/EN-US/GUID-AEDB0872-C5A1-4378-86D5-2239734B59E8.html)
- **Change over time.** Older devices (e.g. Edge 1030) defined training load as "the sum of your EPOC measurements for the last seven days", a flat 7-day sum. — [Edge 1030 manual, Training Load](https://www8.garmin.com/manuals/webhelp/edge1030/EN-US/GUID-AEDB0872-C5A1-4378-86D5-2239734B59E8.html). Training Status 2.0 (2022, Forerunner 255/955, then a Fenix 6 public alpha) replaced the 7-day widget with Acute Load, which "burns off the older load": "a big workout 6 days ago is far less meaningful … than a big workout yesterday". — DC Rainmaker, via search summary of [garmin previews watches (2022)](https://dcrainmaker.com/2022/07/garmin-previews-watches.html) and [rollout forerunner features](https://dcrainmaker.com/2022/06/rollout-forerunner-features.html)
- A third-party guide says each activity's load counts in full when recorded and then fades over the next 10 days, with the total scaled to represent one week. Garmin calls it "a weighted moving average designed to reflect the strain placed on your body on a weekly basis". The author says Garmin publishes neither the weighting curve nor the formula for the range boundaries. — [the5krunner, Garmin Acute Load](https://the5krunner.com/garmin-features/training/acute-load/) (the 10-day figure is not confirmed in Garmin's own text)
- Chronic Load is the "rolling average of acute training load over the last 28 days" (Firstbeat). It appeared in Garmin Connect in early 2023 (Training Status › Load › Acute Load tab › Chronic Load button) as an app-side change, and the optimal acute range is drawn next to it. — [Gadgets & Wearables, Feb 2023](https://gadgetsandwearables.com/2023/02/09/garmin-chronic-load-metric/)
- Firstbeat Sports (team product, closely related to the consumer version): acute load is a 7-day TRIMP sum and chronic load a 28-day rolling average of acute load. ACWR bands follow Gabbett: 0.8–1.3 "sweet spot", >1.5 "danger zone", >1.8 "danger zone 2". Zones are yellow (low), green (moderate) and red (high). The ACWR is coloured green, yellow or red. **Zones are recalibrated from the athlete's own maximum:** "if an athlete reaches an Acute Training Load of 900 this will become their new maximum", and if similar loads are not reached in later weeks the upper limit drops. Week-on-week guidance (Piggott): increases of ≤5–10% carry <10% injury risk; >15% carry 21–49%. — [Firstbeat, Interpreting acute vs chronic training load](https://www.firstbeat.com/en/blog/interpreting-acute-vs-chronic-training-load-a-firstbeat-sports-feature/)
- EPOC: Garmin watches estimate EPOC from heart rate during exercise. EPOC is the "exercise load" of an activity, personalised into Training Effect. EPOC builds slowly below about 65% of max HR and rises quickly at high intensity. — [Garmin blog, What is EPOC](https://www.garmin.com/en-US/blog/fitness/what-is-epoc-defining-excess-post-exercise-oxygen-consumption/) (search summary)
- Firstbeat's EPOC white paper reports r² = 0.79 against measured EPOC in a cycling study by the model's developers and says EPOC "mainly reflects the aerobic properties of exercise". — cited by [the5krunner](https://the5krunner.com/garmin-features/training/acute-load/). The white paper list is at [Firstbeat white papers](https://www.firstbeat.com/en/science-and-physiology/white-papers/) ([EPOC paper](https://www.firstbeat.com/en/epoc-excess-post-exercise-oxygen-consumption-firstbeat-white-paper-2/), [Training Effect paper](https://www.firstbeat.com/en/training-effect-firstbeat-white-paper-2/), [Anaerobic TE paper](https://www.firstbeat.com/en/anaerobic-training-effect-assessment-firstbeat-white-paper-2/)). Firstbeat lists no white paper on training load or acute/chronic load.
- Training Status compares "changes in your fitness (measured by your VO2 max) relative to trends in … your acute training load". It is one of eight statuses: Productive, Maintaining, Unproductive, Overreaching, Strained, Peaking, Recovery, Detraining. HRV status from sleep feeds into it. — [Garmin blog, Training status and how to use it](https://www.garmin.com/en-CA/blog/fitness/garmin-training-status-and-how-to-use-it/) (Garmin's blog posts from different years don't list the same eight)
- Strength training: no Garmin source describes strength-specific load. The load comes from HR-derived EPOC, so a hard lifting session can read low. Sessions without HR are reported to add reduced or no load, which the author marks as an inference. — [the5krunner](https://the5krunner.com/garmin-features/training/acute-load/)

### Inferences

- Garmin's design is **ratio bands on top of personal EWMA-style windows**. The "optimal range" on the acute chart works out to roughly chronic × [0.8, 1.4], since the ratio bands are fixed and chronic load carries the personalisation. That reading is inferred: Garmin doesn't publish the bound formula, but the numbers are consistent.
- Firstbeat's "your past maximum becomes the scale" recalibration is useful for Rivet's cold start and display scaling.
- The shift from a hard 7-day sum to a decaying sum (2022) is a design lesson: a hard window creates a cliff 7 days after a big session.

### Gaps

- No public formula for the decay weights, the optimal-range bounds, or Load Focus targets (which come from a Firstbeat proprietary per-person distribution).
- No public source on Garmin recovery-time mechanics (EPOC + sleep/HRV/stress) beyond marketing text.
- Garmin's strength-training "exercise load" handling (rep counting, set logging) is undocumented.

## 2. TrainingPeaks / Coggan & Allen / Banister impulse–response

### Takeaway

TSS anchors 100 points = 1 hour at threshold, scaling as IF² × hours × 100. CTL (42-day) and ATL (7-day) are exponentially weighted averages of daily TSS, and TSB = CTL − ATL. Training-zone guidance is TSB −10 to −30. Ramp rate guidance is about 3–7 CTL points a week depending on current CTL. All of it is a simplified Banister fitness–fatigue model.

### Cited Findings

- TSS = (sec × NP × IF) / (FTP × 3600) × 100. IF = NP / FTP. One hour at FTP = 100 TSS. Shorthand: TSS = IF² × hours × 100, so a 1-hour ride at 70% of threshold scores 0.7² × 100 = 49. — [TrainingPeaks help](https://help.trainingpeaks.com/hc/en-us/articles/204071944); [TrainingPeaks glossary](https://www.trainingpeaks.com/learn/articles/glossary-of-trainingpeaks-metrics/) (search summary)
- Variants: TSS from power, hrTSS from heart rate, rTSS from pace (Normalized Graded Pace / functional threshold pace), sTSS for swimming. hrTSS is used only when no better data exists and is "not as accurate". TSS "doesn't differentiate between ten one-minute intervals and one ten-minute interval". — [TrainingPeaks, TSS vs hrTSS](https://www.trainingpeaks.com/learn/articles/training-with-tss-vs-hrtss-whats-the-difference/); [TrainingPeaks, Limitations of TSS and IF during HIIT](https://www.trainingpeaks.com/blog/understanding-the-limitations-of-tss-and-if-during-hiit-training/)
- CTL averages daily TSS over "the last six weeks or 42 days". ATL averages the last seven days. It "takes 42 days to get concrete CTL when starting fresh". TSB guidance: +15 to +25 is peak/race form (Friel); 0 is equilibrium; −10 to −30 is the "ideal training zone"; beyond −30, athletes are "headed for extreme strain" and need consecutive rest days; staying above +15 to +25 means "essentially losing fitness". "Very fit athletes can increase their CTL up to five-to-seven points a week." Workout sizing with CTL = 50: hard is 50–100% above CTL (TSS 75–100), moderate about 25% above (TSS 60–70), easy 10–25% below (TSS 35–40). — [TrainingPeaks coach blog, A coach's guide to ATL, CTL & TSB](https://www.trainingpeaks.com/coach-blog/a-coachs-guide-to-atl-ctl-tsb/)
- TSB "compares the training load for the past week to the typical training load over the past six weeks (CTL − ATL)". — [TrainingPeaks help glossary](https://help.trainingpeaks.com/hc/en-us/articles/115001271712-Glossary)
- Ramp-rate table by current CTL: for CTL ≤ 45, low risk is ≤3 points/week, moderate 4–6, high ≥7. Higher CTL tolerates faster ramps. — [TrainingPeaks, Understanding ramp rate](https://www.trainingpeaks.com/blog/understanding-trainingpeaks-ramp-rate-for-better-coaching/) (search summary). FasCat says the ATL constant in WKO/PMC can be set to 3–7 days for faster-recovering athletes. — [FasCat](https://fascatcoaching.com/tips/realtstwkt) (search summary)
- Banister model: P(n) = P₀ + Σ w(i)·[k₁·e^(−(n−i)/τ₁) − k₂·e^(−(n−i)/τ₂)]. k₁ is the fitness gain per unit of load, k₂ the fatigue per unit, τ₁ > τ₂, k₂ > k₁ (Banister et al. 1975). One fitted literature set (8 cyclists): k₁ = 0.048, k₂ = 0.117, τ₁ = 38 d, τ₂ = 1.9 d, which gives a recovery time of 1.78 d and a time to peak of 7.77 d. Busso (2003) is a variant with τ₁ = 30.8, τ₂ = 16.8. — [arXiv 2505.20859, Mathematical modelling of tapering and periodisation](https://arxiv.org/html/2505.20859v1)

### Inferences

- The PMC is Banister with k₁ = k₂ = 1 and τ = 42 / 7, without per-athlete fitting. Fitted constants vary a lot (τ₂ is 1.9 d in one study, 16.8 d in Busso), so fixed defaults are a convention, not physiology.
- The standard EWMA implementation is CTL_today = CTL_yday + (TSS_today − CTL_yday)·(1 − e^(−1/42)), often approximated with 1/42. I know this from general knowledge and did not confirm it on a TrainingPeaks page in this session.
- The "one hour at threshold = 100" anchor turns a sport-specific intensity into a common currency. A hangboard analogue: 100 = a reference session at a % of max hang.

### Gaps

- No TrainingPeaks primary page fetched that states "exponentially weighted" explicitly. The coach blog says "rolling average".
- Exact hrTSS/rTSS/sTSS equations were not retrieved.

## 3. Strava, WHOOP, Polar, Coros, Suunto, Apple Watch, Oura

### Takeaway

Most platforms converge on the same pattern: a per-session score (TRIMP/HR zones, power, or RPE × duration), a short window (7 days) against a long baseline (28–42 days, sometimes 90 days for session labels), and a ratio with about five named bands. The exceptions are WHOOP (a log-scaled daily score, with Strength Trainer muscular load from IMU data) and TrainingPeaks-style form (CTL − ATL).

### Cited Findings

**Strava**

- Relative Effort (RE) comes from HR-zone time, with intensity weighted more than duration, using max HR (entered or estimated). Coefficients were tuned on about 10k running races. Swimming uses cycling zones with max HR 12 bpm lower. RE can come from Perceived Exertion instead of HR, as a user setting, with HR the default. Fitness & Freshness uses power-based Training Load or RE in "an impulse-response model". — [Strava support, How Fitness & Freshness is calculated](https://support.strava.com/en-us/articles/15402032-how-fitness-freshness-is-calculated); [Strava Fitness](https://support.strava.com/en-us/articles/15401765-fitness); [Strava engineering, Quantifying effort through heart rate data](https://medium.com/strava-engineering/quantifying-effort-through-heart-rate-data-e6a0e3dd6a52) (search summaries; engineering posts returned 403)

**WHOOP**

- Strain runs 0–21 on a logarithmic scale ("much easier to go from 0 to 10 than from 10 to 20"). Load builds up in linear space and is shown in scaled space, so activity strains do not add up to the day strain. 21 ≈ max HR for 24 hours. Cardiovascular strain comes from time in HR zones and is personalised to fitness. Muscular strain comes from strength or bodyweight work. — [WHOOP, How does WHOOP Strain work 101](https://whoop.com/thelocker/how-does-whoop-strain-work-101) (search summary, fetch 403)
- Strength Trainer / Muscular Load: "the stress put on your muscles, bones, joints, and soft tissues", separate from cardiovascular strain. **Volume** = work done using _effective mass_ (only the moving body parts). **Intensity** = "how close you are to lifting your maximum, and the speed of your movement". It uses the accelerometer and gyroscope with biomechanics. Without logging, it estimates from activity type and duration, so a longer session scores higher even if it was less intense. Logging sets, reps and weights gives exact per-movement load. It learns personal "baselines, upper limits, and lower limits". WHOOP reports a 97% correlation between repeated workouts (company figure). — [WHOOP, How WHOOP measures muscular load](https://www.whoop.com/ca/en/thelocker/how-whoop-measures-muscular-load/); [WHOOP, R&D behind Strength Trainer](https://www.whoop.com/us/en/thelocker/the-research-and-development-behind-strength-trainer/) (search summaries)

**Polar Training Load Pro**

- Cardio Load = TRIMP from HR and duration, adjusted for resting and max HR and sex; a typical 60-minute session scores 70–130. Muscle Load = average power × duration in kJ (running 700–1400, cycling 360–720 per 60 minutes). **Perceived Load = RPE (1–10) × duration in minutes** (180–360 for 60 minutes), rated on the watch or later in Flow. — [Polar support, Training Load Pro](https://support.polar.com/en/training-load-pro)
- Strain = average daily Cardio Load over 7 days. Tolerance = average daily Cardio Load over 28 days. Cardio Load Status = strain / tolerance: < 0.8 Detraining, 0.8–1.0 Maintaining, 1.0–1.3 Productive, > 1.3 Overreaching. In the updated Flow, "Recovering" replaces "Detraining" if you overreached in the past 14 days, and "Productive" replaces "Overreaching" in some low-load cases. — [Polar support](https://support.polar.com/en/training-load-pro)
- Per-session labels (Very Low to Very High) are relative to your **90-day session average**, so the same session drops a label as fitness grows. — [Polar support](https://support.polar.com/en/training-load-pro)
- Cold start: tolerance needs at least 3 sessions on different days within 28 days (with prior history, one of them at least 8 days ago). Reliable tolerance needs at least 28 days and at least 8 sessions on different days. Estimates show an asterisk, and status may be inaccurate during the first 4 weeks. — [Polar support](https://support.polar.com/en/training-load-pro)
- White paper: [Polar Training Load Pro white paper (PDF)](https://www.polar.com/sites/default/files/static/science/white-papers/polar-training-load-pro-white-paper.pdf). It returned 404 when fetched, so it was not read.

**Coros**

- Each activity gets a Training Load score; higher means more stressful. Base Fitness = "weighted 42-day rolling average" of Training Load (DC Rainmaker's "trailing 6 weeks" says the same thing). Load Impact = load over the last 7 days. **Intensity Trend = Load Impact ÷ Base Fitness**: ≥150% Excessive, 100–149% Optimized, 80–99% Maintaining, 50–79% Resuming/Performance (race taper), <50% Decreasing. The optimal range is 100–150%. Base Fitness depends on the sport: ultras build high values, track stays low. Recovery timer uses Base Fitness and Training Load. Training Load ignores heat and elevation. — [COROS, Base Fitness](https://coros.com/stories/coros-coaches/base-fitness); [COROS, Recovery metrics explained](https://coros.com/stories/coros-metrics/c/your-coros-recovery-metrics-explained); [DC Rainmaker, COROS revamped training explainer (2021)](https://dcrainmaker.com/2021/05/revamped-training-explainer.html) (search summaries)
- Note: Coros' "optimized" band starts at 1.0 rather than 0.8. Building means acute exceeding chronic, like Polar's Productive (1.0–1.3).

**Suunto**

- Every workout gets a TSS (from TrainingPeaks): HR by default, threshold pace for running and swimming, threshold power for cycling. With no sensor it falls back to a MET estimate from duration and activity type ("rough approximation"). The Progress view shows CTL (fitness), ATL (fatigue) and Form (TSB = CTL − ATL). Suunto's example: CTL rose 66→93 at a training camp and TSB fell to −79, which "increases the risk of illness and injury". A recovery week brought it back near 0. — [Suunto, Training Stress Score in Suunto app](https://us.suunto.com/blogs/blog/training-stress-score-in-suunto-app/); [DC Rainmaker, Suunto TrainingPeaks training & recovery (2021)](https://dcrainmaker.com/2021/04/trainingpeaks-training-recovery.html) (search summaries)

**Apple Watch (watchOS 11, 2024 onward)**

- Effort rating 1–10 after each workout. It is auto-estimated for about 17 cardio types (run, walk, swim, cycle, hike, elliptical, stair stepper, HIIT, dance, kickboxing, rowing, XC ski) from age, height, weight, GPS and HR. Users can override it. Others, **including strength training, take a manual rating**. — [Apple newsroom, watchOS 11](https://apple.com/newsroom/2024/06/watchos-11-brings-powerful-health-and-fitness-insights); [DC Rainmaker, watchOS 11 announcement](https://dcrainmaker.com/2024/06/apples-new-watchos-11-trainining-load-turn-by-turn-trail-routes-and-more.html)
- **Training Load = Effort Rating × Duration**. Editing the rating changes the load immediately, even days later. DC Rainmaker says the auto rating seems to use average HR, so recoveries pull down intervals. The 28-day load is "a weighted average taking into account both the effort ratings and duration". The 7-day load is compared to it as Well Below / Below / Steady / Above / Well Above, shown as a percentage, not raw numbers. The watch draws the 28-day line in white and the 7-day line in colour. Filterable by workout type. — [DC Rainmaker, Apple Training Load & Vitals (Jul 2024)](https://dcrainmaker.com/2024/07/apples-training-load-vitals-watchos11.html); [Apple newsroom](https://apple.com/newsroom/2024/06/watchos-11-brings-powerful-health-and-fitness-insights); [Apple Watch User Guide, Track your training load](https://support.apple.com/guide/watch/track-your-training-load-apde4c07a6cf/watchos)
- Cold start: about 10 days after install before data shows (DC Rainmaker). History before the update doesn't count because old effort ratings were never confirmed. A Tom's Guide tester said you need 28 days for the feature to work as intended. — [DC Rainmaker](https://dcrainmaker.com/2024/07/apples-training-load-vitals-watchos11.html); [Tom's Guide](https://www.tomsguide.com/wellness/smartwatches/im-a-marathoner-and-have-been-testing-apple-watchs-training-load-feature-heres-the-pros-and-cons)

**Oura (Cardio Effort, Oct 2026)**

- Per-workout score based on TRIMP, using HR against the member's own resting HR and baseline ("personalised range … instead of population-wide heart rate formulas"). Scores sum to a weekly total. Five weekly bands against a rolling **six-week** baseline: Light, Fair, Maintaining, Building, Reaching. Bands appear after **two weeks** of wear. It does not directly set the next day's Readiness. Requires Gen 3+ and a membership. — [the5krunner, Oura adds Cardio Effort (Oct 2026)](https://the5krunner.com/2026/10/20/quick-read-oura-adds-cardio-effort-and-automatic-vo2-max/); [TechCrunch, Oct 2026](https://techcrunch.com/2026/10/20/oura-is-launching-two-new-ways-to-track-and-understand-activity/); [Oura blog](https://ouraring.com/blog/de/cardio-effort-automatic-vo2max/) (search summaries)

**Session-RPE (the method behind Apple, Polar Perceived Load and Strava PE)**

- Foster et al. (2001): load = CR-10 session RPE × duration in minutes, in arbitrary units (e.g. 87 min × RPE 4 = 348 AU). CR-10 anchors were reworded ("light" → "easy", "strong/severe" → "hard"). Weekly **monotony** = mean daily load / SD of daily load; **strain** = weekly load × monotony. High monotony together with high load is linked to overtraining. 36 studies examined its validity; correlations with HR-based TRIMP were r = 0.50–0.85 in soccer. — [Haddad et al. 2017, Frontiers in Neuroscience](https://www.frontiersin.org/articles/10.3389/fnins.2017.00612/full); [Impellizzeri et al. 2004, PubMed](https://pubmed.ncbi.nlm.nih.gov/15179175/)

**Summary of windows and bands (from the findings above)**

| Platform               | Session score            | Short window            | Long window        | Ratio / bands                                           | Cold start                                |
| ---------------------- | ------------------------ | ----------------------- | ------------------ | ------------------------------------------------------- | ----------------------------------------- |
| Garmin                 | EPOC (HR)                | Acute, decaying ~7–10 d | Chronic 28 d       | <0.8 low; 0.8–1.4 optimal; 1.5–1.9 high; ≥2.0 very high | Ratio after 2 wk; Focus 7 d / 4 wk        |
| Firstbeat Sports       | TRIMP                    | 7-day sum               | 28 d avg           | 0.8–1.3 sweet; >1.5; >1.8                               | Scale from own max                        |
| TrainingPeaks / Suunto | TSS                      | ATL 7 d                 | CTL 42 d           | TSB −10 to −30 train; +15 to +25 peak; < −30 strain     | 42 d for "concrete" CTL                   |
| Polar                  | TRIMP / kJ / RPE × min   | Strain 7 d avg          | Tolerance 28 d avg | <0.8 / 0.8–1.0 / 1.0–1.3 / >1.3                         | 3 sessions; reliable at 28 d + 8 sessions |
| Coros                  | Training Load            | 7 d                     | 42 d weighted      | <50 / 50–79 / 80–99 / 100–149 / ≥150 %                  | not found                                 |
| Apple                  | Effort 1–10 × min        | 7 d                     | 28 d weighted      | Well below … Well above (5)                             | ~10 d (reviewer)                          |
| Oura                   | TRIMP                    | week                    | 6-week rolling     | Light/Fair/Maintaining/Building/Reaching                | 2 weeks                                   |
| WHOOP                  | log 0–21 + muscular load | day                     | personal baselines | —                                                       | not found                                 |

### Inferences (carry-over to a no-HR hangboard app)

- **Session score.** The platforms that work without sensors (Apple, Polar Perceived Load, Strava PE, Suunto MET fallback) all use **intensity × duration**. For hangboarding the time is short and the intensity is mechanical, so the closer analogue is **WHOOP's volume × intensity** or **TSS's "IF² × time"**. In Rivet terms: time under tension × (load as % of the user's max hang on that grip/edge)^k, optionally × an RPE/grade (`feel`) multiplier. Rivet already logs `performedMs`, planned vs actual seconds per hang, and `feel`. Squaring the relative intensity, as TSS does, encodes that near-max hangs cost far more than easy ones. This is an inference, not validated for fingers.
- **Anchor.** Copy TSS's "100 = one reference session" so numbers mean something (e.g. 100 = a standard max-hang protocol at full intensity). Polar and Apple show only relative labels, which avoids defending absolute units.
- **Windows.** 7 days against 28 days (Garmin, Polar, Apple) is the consumer default. 42 days (TrainingPeaks, Coros) or 6 weeks (Oura) are the alternatives. Finger tendons adapt slowly and connective tissue tolerates spikes poorly, which argues for the longer chronic window and a decaying acute sum (Garmin 2022) rather than a hard 7-day cliff.
- **Optimal range.** Every platform derives it as chronic × fixed ratio bands; none publishes a fitted personal band. Plausible bands: optimal 0.8–1.3 (Polar/Firstbeat, more conservative than Garmin's 1.4), "building" = 1.0–1.3 (Polar Productive, Coros Optimized), high above 1.3–1.5. The range grows automatically because chronic grows. Ramp guidance: ≤5–10% a week (Firstbeat/Piggott) or a cap on chronic increase per week (TrainingPeaks ramp rate).
- **Cold start.** Converging rules: show per-session scores immediately; show labels after about 2 weeks or at least 3 sessions on different days (Garmin, Oura, Polar); mark the estimate as provisional until 28 days and about 8 sessions (Polar's asterisk). Firstbeat's "scale from your own maximum" can seed the display.
- **Presentation copy.** Five ordered words are the norm (Apple: Well Below/Below/Steady/Above/Well Above; Oura: Light/Fair/Maintaining/Building/Reaching; Polar: Detraining/Maintaining/Productive/Overreaching, with "Recovering" after an overreach). Rivet's "destructive is never red" rule suggests avoiding Garmin and Firstbeat's red/yellow/green traffic lights in favour of neutral words.
- **Monotony** (Foster) is cheap to compute locally and may matter more for fingers (daily identical hangs) than for endurance.
- **Climbing sessions** (MoonBoard logbook) could be scored with session-RPE × duration or grade-based intensity and merged into the same acute/chronic series, as Polar and Strava mix sources. Inferred.

### Gaps

- Exact Strava RE coefficients and Fitness & Freshness time constants (engineering posts blocked).
- WHOOP Strain's mapping from HR to the log scale and the muscular-load equations (proprietary; pages 403).
- Apple's exact 28-day weighting and the thresholds between Steady/Above/Well Above (not published).
- Coros cold start, the Fatigue metric's definition and range, and the Load Impact formula (only "last 7 days").
- Oura's band thresholds.
- Polar white paper PDF (404). The TRIMP variant (Banister vs Edwards) is not confirmed here.
- No consumer platform found that publishes a validated load model for isometric finger or grip training. The carry-over ideas above are inferences.
