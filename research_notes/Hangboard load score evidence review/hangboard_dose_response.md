# Hangboard and finger-flexor dose–response, and the intensity–duration–fatigue relationship of isometric finger work (2010–2026)

Scope: evidence for the intensity weighting of a sensor-free per-hang load score in Rivet. The draft under review is `points = Σ actual_seconds × r²`, where `r = (bodyweight + added)/bodyweight × edge factor × hand factor` and rest is ignored. Cut-off: December 2026. "PR" = peer-reviewed. "Practitioner" = coach, company or app material. "FT" = full text read (PMC XML or the author PDF). "Abs" = abstract only. "Cited" = seen only as cited by another paper. Numbers marked "my arithmetic" are mine, not the authors'.

Method and search log (run 20 Dec 2026):

- Europe PMC REST API (it indexes PubMed/MEDLINE and PMC):
  - `(hangboard OR fingerboard OR "finger flexor" OR "finger strength") AND (climb*) AND (training OR intervention) AND PUB_YEAR:[2010 TO 2026]` (227 hits)
  - `("critical force") AND (climb* OR "finger flexor" OR handgrip) AND PUB_YEAR:[2010 TO 2026]` (68)
  - `("endurance time" OR "time to failure") AND (handgrip OR grip OR hand) AND (MVC OR "maximal voluntary") AND (intermittent OR "duty cycle")` (137)
  - `(climb*) AND (hangboard OR "finger strength") AND (weeks) AND (randomized OR RCT OR trial) AND PUB_YEAR:[2014 TO 2026]` (38)
  - `("critical power" OR "critical force") AND ("W' balance" OR reconstitution)` (75)
  - `("critical torque" OR "critical force") AND (intermittent isometric) AND (recovery OR W')` (38)
  - `(climb*) AND (detraining OR "training cessation" OR taper) AND finger` (207, almost all irrelevant)
  - `("volume load" OR "training load" OR tonnage) AND (resistance training) AND (validity OR quantification) AND ("session RPE" OR sRPE)` (294)
  - author searches: López-Rivera E, Medernach, Levernier G, Hermans E + climb*, Mundry + climb*, Baláš J / Fryer S, Frey-Law L
  - title searches: Bohm tendon meta-analysis, Lum & Barbosa, Oranchuk, Bosquet detraining, Day 2004 sRPE, McBride 2009 volume, Baar engineered ligaments, Paxton 2012
- Web search (Google-type): "López-Rivera González-Badillo 2012 Sports Technology …" and "W′ reconstitution handgrip intermittent isometric critical force recovery time constant".
- Full texts came from NCBI efetch (PMC XML) for 28 open-access papers and the Giles 2019 author PDF (University of Gloucestershire eprint). Google Scholar, Semantic Scholar and ResearchGate were not queried directly. Europe PMC and PubMed cover the same peer-reviewed corpus, but non-indexed journals (e.g. _Sports Technology_, 2012) were reached only through a library record.
- Corrections to the earlier notes (`research_notes/Hangboard training load score/finger_strength_science.md`), checked against the sources:
  - López-Rivera 2012 "+9.6 % max strength" is a **between-sequence difference** (MAW→MED vs MED→MAW) at 4 weeks, and it was **not significant**. It is not a pre–post gain.
  - López-Rivera 2019 endurance gains are **+34 % (MaxHangs), +45 % (IntHangs), +7 % (combined)** at 8 weeks. The "10 %/34 %" figures in the notes were wrong.
  - López-Rivera's MaxHangs are **10 s hangs at a load allowing ~13 s**, 3–5 sets, 3 min rest. They are not "3 s × 3 with 60 s rest" (that phrasing comes from Devise's introduction).
  - The Stien meta-analysis is _Biol Sport_ **2023** 40(1), searched to January 2021. The "no improvement in climbing-specific tests" sentence and SDM 0.41 are both in the same abstract (systematic-review part vs meta-analysis part). It is not a conflict between two versions.
  - Giles 2019 MVC was **1,005 ± 114 N = 148.5 ± 18.2 % body mass** (table in the full text), which agrees with the earlier inferred ≈153 %.

## 1. Training trials and dose–response (intensities, volumes, durations, gains, injuries)

### Takeaway

Across 15+ trials, 4–10 weeks of finger training adds roughly **+5 to +17 % maximal finger strength**. The gain depends far more on **intensity** than on total time under tension: in the only trial that held everything else constant (Devise 2022), 72 s/session at 100 % gave +14.3 %, while 480 s/session at 60 % gave +5.9 % (n.s.). Low loads (30–40 %) build strength only when taken to failure or under blood-flow restriction, or when done very often (observational data). Endurance responds best to intermittent 60–80 % work. No trial reported a training injury in the parts I read, but none was designed or powered to detect one.

### Cited Findings

- **Devise, Lechaptois, Berton & Vigouroux 2022 (PR RCT, FT)**, _Front Sports Act Living_, n = 54 advanced/elite (13 F), 12 mm edge, force-instrumented board, 2 sessions/week × 4 weeks. Max finger strength (MFS) change: **control +0.7 ± 5.0 %, F60 +5.9 ± 8.2 % (n.s.), F80 +12.4 ± 8.4 %, F100 +14.3 ± 8.8 %**. Baseline → post: F80 767 → 852 N; F100 810 → 920 N. Session doses:
  - **F100**: one-hand 6 s max pulls, 2 sets × 6 per hand, every 3 min, 5 min between sets.
  - **F80**: two-hand 10 s:6 s at 80 %, up to 12 reps or until the climber could not hold 70 %, 3 sets, 8 min rest.
  - **F60**: 10:6 at 60 % × 24, 2 sets, 6 min rest.
  - Stamina and endurance improved in F80 and F60, not in F100. Gains correlated negatively with baseline level. — [PMC9039162](https://pmc.ncbi.nlm.nih.gov/articles/PMC9039162)
- Devise 2022 also states that **forearm ischemia occurs at 45–75 % of maximal finger grip force** (citing Barnes 1980 and MacLeod 2007). — [PMC9039162](https://pmc.ncbi.nlm.nih.gov/articles/PMC9039162)
- **López-Rivera & González-Badillo 2019 (PR RCT, FT)**, _J Hum Kinet_ 66:183–195, DOI 10.2478/hukin-2018-0057. 26 advanced climbers (7c+/8a) completed, out of 38; 12 dropped out "due to illness, personal issues or other commitments".
  - **MaxHangs**: 10 s hangs at a load allowing ~13 s (3 s margin), 3–5 sets, 3 min rest, 18 mm edge plus weight, then minimum edge.
  - **IntHangs**: 3–5 sets of 4 (later 5) × 10 s hangs, 5 s rest between hangs, 1 min between sets, on an edge allowing ~30 s; the authors call this "equivalent to loads from 60 to 80 % of MVC".
  - Both were done 2×/week for 8 weeks on top of 6 climbing days/week.
  - Grip endurance (11 mm hang to failure) after 8 weeks: **MaxHangs +34 % (ES 0.6), IntHangs +45 % (ES 1.0), Max→Int +7 % (ES 0.1)**. IntHangs was already significant at 4 weeks (p = 0.004). — [PMC6458579](https://pmc.ncbi.nlm.nih.gov/articles/PMC6458579)
- **López-Rivera & González-Badillo 2012 (PR, library abstract only)**, _Sports Technology_ 5(3–4):100–110, DOI 10.1080/19346182.2012.716061, n = 9 elite (8a+/b). Minimum-edge (MED) vs 18 mm + maximum added weight (MAW), 4 weeks each in either order, then 2 and 4 weeks of detraining tests. MAW→MED gained 9.6 % more strength than MED→MAW at 4 weeks and 6.9 % more at 2 weeks of detraining (both p > 0.05). Endurance +16.7 % (4 wk) and +20.0 % (8 wk) in MAW→MED. — [LIDA record](https://lida.sport-iat.de/dav/Record/4027123?lng=en)
- **Medernach, Kleinöder & Lötzerich 2015 (PR RCT, Abs)**, _J Strength Cond Res_, DOI 10.1519/JSC.0000000000000873, 23 advanced male boulderers (7b+), 4 weeks fingerboard vs bouldering. Handgrip +2.5 ± 1.4 kg (p < 0.001) vs +1.4 ± 2.8 kg (n.s.). Dead hang +5.4 to 6.7 s; intermittent hangs +26 s. — [PubMed 26203738](https://pubmed.ncbi.nlm.nih.gov/26203738/). Protocol, as described by Devise: bodyweight hangs of 3–10 s × 6–10, three times a week (Mundry also says 3×/week). — [PMC9039162](https://pmc.ncbi.nlm.nih.gov/articles/PMC9039162); [PMC8241953](https://pmc.ncbi.nlm.nih.gov/articles/PMC8241953)
- **Levernier & Laffaye 2019 (PR, Abs)**, _J Strength Cond Res_ 33(9):2471–2480, 14 elite/world-ranked male boulderers, 4 weeks × 2/week of "suspensions on small holds". Max force **+8 % (slope grip)**; RFD in the first 200 ms **+27.5 to 32 %**. The authors interpret this as a neural gain. — [PubMed 28945641](https://pubmed.ncbi.nlm.nih.gov/28945641/)
- **Mundry et al. 2021 (PR RCT, FT)**, _Sci Rep_ 11:13530, n = 30 intermediate–advanced, hangboard-naïve. 8 weeks, 2–3×/week. HW (+1.25 kg added per week) vs HE (smaller edges each week) vs control. HW beat control on overall grip strength (p = 0.032, ES 0.36); HE did not differ from control. Fist grip in HW 43.46 → 44.73 kg. — [PMC8241953](https://pmc.ncbi.nlm.nih.gov/articles/PMC8241953)
- **Hermans et al. 2022 (PR RCT, FT)**, _Front Sports Act Living_, n = 35 intermediate–advanced. 10 weeks, 2 × 48 min/week of the Beastmaker app program: 2 sets × 6 hang-series × 7 reps of 7:3, 2.5 min between series, 6 min between sets, **10 min of hanging per session**, difficulty raised when completed without failure. 23 mm rung: peak force **+17 %**, average force **+18 %**, RFD **+28 %**, dead-hang duration **+12 %**; control unchanged. — [PMC9092147](https://pmc.ncbi.nlm.nih.gov/articles/PMC9092147)
- **Hermans, Andersen & Saeterbakken 2017 (PR RCT, Abs)**, _Eur J Sport Sci_ 17(4):378–385, n = 30 lower-grade/intermediate, 10 weeks. High-resistance/few-reps vs low-resistance/high-reps: both improved dead hang and bent-arm hang; climbing performance +11 % and +12 % (n.s.); "none of the training intensities was superior". — [PubMed 27863457](https://pubmed.ncbi.nlm.nih.gov/27863457/)
- **Gilmore, Klimek, Abrahamsson & Baar 2024 (PR, retrospective app data, FT)**, _Sports Med Open_ 10:125, n = 526 Crimpd users, 4–16 weeks between tests.
  - "Abrahangs": feet on the floor, "light strain … ~40 % of max", at least 6 h between sessions.
  - Max hangs: ~10 s at 85–95 % 1RM on ~20 mm.
  - Strength:weight change: **climbing only ~0; Abrahangs +2.5 % mean (p = 0.12, n.s.); Max Hangs +3.2 % (p = 0.0005); both +5.8 %** (≈ additive).
  - Uncontrolled and self-selected, with conflicts of interest: Abrahamsson designed the protocol and Klimek runs Crimpd. — [PMC11576708](https://pmc.ncbi.nlm.nih.gov/articles/PMC11576708)
- **Javorský, Saeterbakken, Andersen & Baláš 2023 (PR crossover, FT)**, _Front Sports Act Living_, n = 13 intermediate. 5-week periods of 30 % MVC + BFR vs 60 % MVC. Each session: 12 one-arm sets of 6 × 7:3 (36 contractions, about 4 min of contraction per arm), 2×/week. **Both maintained MVC, CF and W′** (all n.s.). 4-min all-out impulse rose with 60 %: 25,078 → 27,327 N·s (d = 0.29). — [PMC10570524](https://pmc.ncbi.nlm.nih.gov/articles/PMC10570524)
- **Perrin et al. 2026 (PR RCT, Abs)**, _Med Sci Sports Exerc_, DOI 10.1249/MSS.0000000000003992, n = 36 advanced–elite, 5 weeks × 2/week, LLBFR (~40 % MVC to failure) vs HLRT (~75 %). **Force–time integral 19 % lower in LLBFR** (p = 0.009), yet LLBFR improved MVC **+9 ± 8 %** and CF **+22 ± 15 %**, similar to HLRT. — [PubMed 41882800](https://pubmed.ncbi.nlm.nih.gov/41882800/). Companion paper (FT methods): HLRT = 3 sets of 10–12 × 10 s:6 s at ~65–80 % MVC to failure, 8 min rest; LLBFR = 20 + 14 + 14 contractions at ~30–50 %, 1 min rest. — [PMC12831503](https://pmc.ncbi.nlm.nih.gov/articles/PMC12831503)
- **Andersen et al. 2026 (PR pilot RCT, Abs + methods)**, _Front Physiol_, n = 22 advanced, 5 weeks × 2/week, LL-BFR vs high load. MVC **+15 kg (LL-BFR) vs +17 kg (HL)**, no group difference; endurance unchanged in both. — [PMC13152783](https://pmc.ncbi.nlm.nih.gov/articles/PMC13152783)
- **Andersen et al. 2023 (PR acute crossover, Abs)**, _Sci Rep_, n = 13. A 40 % MVC session required a much greater exercise volume than 75 % to produce similar perceptual responses. RPE (effort) did not differ between 40 %, 40 % + BFR and 75 % sessions taken to the protocol end; lactate was higher after 75 %. — [PMC9968301](https://pmc.ncbi.nlm.nih.gov/articles/PMC9968301)
- **Stien, Riiser, Shaw, Saeterbakken & Andersen 2023 (PR SR/MA, Abs)**, _Biol Sport_ 40(1), RCTs to January 2021, 11 studies (5 meta-analysed). Finger-flexor resistance training vs climbing alone: finger strength **SDM 0.41 (95 % CI 0.03–0.80)**, RFD 0.91 (0.21–1.61), forearm endurance 1.23 (0.69–1.77). — [PMC9806751](https://pmc.ncbi.nlm.nih.gov/articles/PMC9806751)
- **Saeterbakken et al. 2024 (PR RCT, Abs)**, _Front Physiol_, n = 31 advanced–elite boulderers, 5 weeks of dynamic finger-flexor training (3×/week, 3–5 sets × 4–10 reps). Dynamic strength +11.5 % vs +5.3 % in controls. Within-group isometric gains (ES 0.98 peak). No bouldering improvement. — [PMC11499159](https://pmc.ncbi.nlm.nih.gov/articles/PMC11499159)
- **Stien et al. 2021 (PR RCT, Abs)**, _J Sports Sci Med_, campus board 2 vs 4 sessions/week with **volume equated**, 5 weeks: no difference between training groups (p = 0.107–1.000). — [PMC8256519](https://pmc.ncbi.nlm.nih.gov/articles/PMC8256519)
- **Mckellar & Burr 2026 (PR RCT, Abs)**, _Eur J Sport Sci_, n = 25, 6 weeks of climbing-to-failure sets ± BFR hangboard. Climbing time improved in both groups (126 → 169 s and 127 → 162 s); **finger strength decreased in the BFR group**. — [PMC12927971](https://pmc.ncbi.nlm.nih.gov/articles/PMC12927971)
- **Dindorf et al. 2024 (PR RCT, Abs)**, _Sensors_, n = 18: 2×/week NMES-assisted hangboard was non-inferior to 3×/week conventional for 20 mm hang endurance over 7 weeks. — [PMC11244570](https://pmc.ncbi.nlm.nih.gov/articles/PMC11244570)
- **Langer, Andersen & Stien 2024 (PR RCT, Abs)**, _PLoS One_, 31 women, 5 weeks: only "trends" towards better climbing-specific strength with off-the-wall training. — [PMC11230541](https://pmc.ncbi.nlm.nih.gov/articles/PMC11230541)
- **Isometric training reviews (non-climbing)**:
  - **Lum & Barbosa 2019** (PR review, Abs), _Int J Sports Med_: for maximal strength, **80–100 % MVC, 1–5 s contractions, 30–90 s total per session**; for hypertrophy, 70–75 % MVC, 3–30 s contractions, > 80–150 s per session for > 36 sessions. — [PubMed 30943568](https://pubmed.ncbi.nlm.nih.gov/30943568/)
  - **Oranchuk et al. 2019** (PR SR, Abs), _Scand J Med Sci Sports_: hypertrophy and maximal force improved "regardless of training intensity", but **"high-intensity (≥70 %) contractions are required for improving tendon structure and function"**. — [PubMed 30580468](https://pubmed.ncbi.nlm.nih.gov/30580468/)
  - **Schoenfeld et al. 2021** (PR review, Abs): adaptations can be obtained "across a wide spectrum of loading zones", against the strict repetition continuum. — [PMC7927075](https://pmc.ncbi.nlm.nih.gov/articles/PMC7927075)
- **Tendon dose (non-finger)**:
  - **Bohm, Mersmann & Arampatzis 2015** (PR MA, FT abstract and methods), 27 studies, 37 interventions. Tendon stiffness SMD 0.70; stiffness adaptation **depends significantly on loading intensity** (subgroups split at 70 % MVC/RM), not on contraction type. The authors recommend high loading intensity for > 12 weeks. — [PMC4532714](https://pmc.ncbi.nlm.nih.gov/articles/PMC4532714)
  - **Tsai et al. 2024** (PR, Abs), _Sci Rep_: Achilles loading at 90 % MVC across 2.5–5 sessions/week and **180–300 s total high-strain loading** gave similar adaptations: volume was "rather secondary", and most stiffness change happened in the first 8 weeks. — [PMC10960029](https://pmc.ncbi.nlm.nih.gov/articles/PMC10960029)
  - **Baar 2017** (PR review): engineered sinews become refractory quickly, so "short (< 10 min) periods of activity with relatively long (6 h) periods of rest" are best. — [PMC5371618](https://pmc.ncbi.nlm.nih.gov/articles/PMC5371618)
  - **Paxton et al. 2012** (in vitro): ERK1/2 signalling peaked at 10 min of stretch, independent of frequency (0.1–1 Hz) or amplitude (2.5–15 %); cells were refractory for up to 6 h; 10 min every 6 h raised collagen 5.9 % vs 4.8 % for continuous stretch. — [PMC3267962](https://pmc.ncbi.nlm.nih.gov/articles/PMC3267962)
- **Injuries**:
  - **Sjöman, Grønhaug & Julin 2023** (PR survey, Abs), n = 434. Regular fingerboard training was associated with _less_ finger pain/injury in climbers with ≥ 6 years in the sport (n = 200, p = 0.03), but with _more_ in men with < 6 years who climbed ≥ 7a (n = 75, p = 0.03). — [PubMed 37550103](https://pubmed.ncbi.nlm.nih.gov/37550103/)
  - **den Hengst et al. 2026** (PR survey, Abs), 745 climbers: 77 % reported ≥ 1 injury, 70 % finger/hand. Injury odds were higher with fingerboard use, male sex and 4–10 or > 11 years of experience. — [PMC13052765](https://pmc.ncbi.nlm.nih.gov/articles/PMC13052765)
  - **Schöffl et al. 2026** (PR registry, Abs), 488 injured climbers: pulley 34.2 %, capsulitis 28.1 %, tenosynovitis 26.2 %; 68 % chronic overload. Extra strength training was associated with _fewer_ capsulitis cases. — [PMC13793008](https://pmc.ncbi.nlm.nih.gov/articles/PMC13793008)
  - **Saeterbakken et al. 2024 review** (PR narrative): "fingerboard and campus board training should be limited in lower-graded climbers". — [PMC10798940](https://pmc.ncbi.nlm.nih.gov/articles/PMC10798940)

### Inferences

- My arithmetic on Devise's session doses (fraction of max f × seconds per hand or per two-hand session, ignoring rest):

  | Protocol | TUT (s) | Σ f·t | Σ f²·t | Σ f⁴·t | Gain          |
  | -------- | ------- | ----- | ------ | ------ | ------------- |
  | F100     | 72      | 72    | 72     | 72     | +14.3 %       |
  | F80      | 360     | 288   | 230    | 147    | +12.4 %       |
  | F60      | 480     | 288   | 173    | 62     | +5.9 % (n.s.) |

  The squared draft would score an F60 session **2.4×** an F100 session, yet it produced less than half the strength gain. For Σ fⁿ·t to rank F100 ≥ F80 you need n ≈ 7. **No summed time × intensity^n score predicts the strength stimulus.** The strength stimulus behaves like a threshold or peak-intensity effect (≥ ~70–80 %), consistent with Lum 2019, Oranchuk 2019 and Bohm 2015.

- Low-load work (30–40 %) gives strength only when it is to failure, under BFR (Perrin, Andersen 2026) or done very often (Gilmore, non-significant alone). Under r², a 40 % hang earns 0.16 of a max hang per second. That is plausible for _fatigue_, but a squared weight neither captures its tendon/strength value nor its near-zero metabolic cost.
- A training-load score therefore cannot be one number for "stimulus". It can honestly be a **stress/fatigue** score (what the session cost). Strength-stimulus feedback would be better framed as "time at ≥ 80 % of max" or "best intensity" shown beside it.

### Gaps

- No trial reports a dose–response across ≥ 3 volumes at a fixed intensity on a hangboard. Volume–response for fingers is unknown.
- Trials did not report training injuries in the text I read (Devise and López-Rivera mention only injury exclusion criteria and non-injury dropouts). Mundry, Hermans 2022 and Levernier were not searched for adverse events. **No study links hangboard dose to injury incidence.**
- López-Rivera 2012, Medernach 2015, Levernier 2019, Hermans 2017 and Perrin MSSE 2026: abstracts only (paywalled). Exact loads of Levernier's protocol are unknown.
- Women and lower-grade climbers are under-represented: most trials are mostly male intermediate-to-elite.

## 2. Critical force and W′ in climbers: values, the 7:3 protocol, W′ recovery, and a W′-balance model

### Takeaway

Finger-flexor CF under 7:3 hangs sits at **~41 % of MVC (range ~32–60 %)**, with **W′ ≈ 31 kN·s ≈ 31 s of MVC-equivalent above CF** (Giles 2019). The hyperbolic model fits well (R² > 0.94). But CF from the 4-min all-out test overestimates what can truly be sustained, and **no one has fitted a W′-balance (recovery) model to finger work**. Handgrip and isometric data show W′ reconstitution is slow (τ ≈ 300–1,800 s) and depends on the duty cycle. Off-the-shelf W′bal parameters failed even in cycling and running.

### Cited Findings

- **Giles et al. 2019 (PR, FT author PDF)**, _IJSPP_ 14(7), DOI 10.1123/ijspp.2018-0809. 11 male advanced–elite (7b–8b+), 69.2 ± 4.7 kg. Two-arm half crimp on a 20 mm rung; MVC = max load held 7 s, **1,005 ± 114 N = 148.5 ± 18.2 % BM**. 7 s:3 s to exhaustion at 80/60/45 % MVC, with no shaking out between hangs. Tlim: **75 ± 29 s, 235 ± 150 s, 626 ± 360 s**; 3 of 11 did not fail at 45 % within 20 min. Model W_lim = F·T_lim = CF·T_lim + W′. **CF 425.7 ± 82.8 N (41.0 ± 6.2 % MVC, individual 31.9–53.5 %, one subject between 55 and 60 %)**; **W′ 30,882 ± 11,820 N·s (13,824–54,795)**. Single-session (20 min apart) vs multi-session: CF ICC 0.90, W′ ICC 0.77. — [eprints 6380 PDF](<https://eprints.glos.ac.uk/6380/1/6380%20Fryer%20(2019)%20The%20determination%20of%20finger%20flexor%20critical%20force%20in%20rock%20climbers.pdf>); [PubMed 30676817](https://pubmed.ncbi.nlm.nih.gov/30676817/)
- **Giles et al. 2021 (PR, Abs)**, _IJSPP_, n = 129, all-out 7:3 test, dominant arm. CF % body mass explained **61 %** of sport and 26 % of bouldering ability; W′/kg explained 7 % and 34 %; combined 66 % and 44 %. — [PubMed 33647876](https://pubmed.ncbi.nlm.nih.gov/33647876/)
- **Baláš et al. 2024 (PR validation, Abs)**, _Eur J Appl Physiol_, n = 12. All-out CF (mean of the last 3 contractions) = **20.1 ± 5.7 kg**; end-force 16.8 ± 5.2 kg. At that CF, time to failure was **440 ± 140 s** (only 1 of 12 lasted 720 s). At CF −2/−4/−6 kg, 38/69/92 % completed 720 s. The authors favour the lower end-force as the sustainable limit. — [PMC11365833](https://pmc.ncbi.nlm.nih.gov/articles/PMC11365833)
- **Boklaschuk, MacDougall & MacInnis 2026 (PR, Abs)**, _Eur J Appl Physiol_, n = 26 on a hangboard with a force plate. All-out CF 122 [56] N vs constant-force CF 98 [43] N (ICC 0.93). The all-out test "does not accurately measure the highest sustainable intensity" and is "likely unsuitable for exercise prescription". — [PubMed 42287394](https://pubmed.ncbi.nlm.nih.gov/42287394/)
- **McClean et al. 2023 (PR, Abs)**, _Int J Exerc Sci_, n = 13: 24 × 7 s maximal one-arm hangs on 20 mm with 3 s rest. Reliability good to excellent, but with "larger intra-individual variability for EF and IEF" (end force and impulse above it). — [PubMed 37637240](https://pubmed.ncbi.nlm.nih.gov/37637240/)
- **Hammer et al. 2020 (PR, Abs)**, handgrip, n = 13: CF **29.7 ± 1.6 % MVC**. Above CF, brachial flow and microvascular O₂ extraction hit physiological maxima; below CF they do not. This is a mechanistic basis for a threshold. — [PubMed 32198059](https://pubmed.ncbi.nlm.nih.gov/32198059/)
- **Junior et al. 2024 (PR, FT)**, handgrip critical torque: grappling fighters had a larger W′ (2,239 vs 1,670 N·m·s) and longer tolerance at CT + 15 % (8.4 vs 5.4 min), with similar CT. Training history moves W′ more than CT. — [PMC10974517](https://pmc.ncbi.nlm.nih.gov/articles/PMC10974517)
- **W′ recovery, handgrip/isometric (PR)**:
  - **Broxterman et al. 2016** (Abs), _Physiol Rep_, n = 6, severe handgrip: **τW′ = 1,640 ± 262 s at 50 % duty cycle vs 863 ± 84 s at 20 % duty cycle**. τW′ fell exponentially with CP (r² = 0.90). — [PubMed 27688431](https://pubmed.ncbi.nlm.nih.gov/27688431/)
  - **Broxterman et al. 2015** (Abs), _AJP-Regu_: during resting blood-flow occlusion, W′ was untouched for ~751 ± 118 s, then progressively used up. W′ is therefore not purely "work above CP". — [PMC4591365](https://pmc.ncbi.nlm.nih.gov/articles/PMC4591365)
  - **Abdalla et al. 2021** (Abs), _Exp Physiol_, intermittent isometric knee extension and plantar flexion: impulse-above-CT recovery τ **641 ± 177 s at 35 % MVC vs 1,840 ± 354 s at 60 % MVC** (knee); plantar flexors 317 ± 102 s. Recovery is **slower at higher intensity and in bigger, stronger muscles**. — [PubMed 34288192](https://pubmed.ncbi.nlm.nih.gov/34288192/)
  - **Abdalla et al. 2023** (Abs): creatine sped τ from 669 to 470 s. τ was inversely related to total IET′ and end-test torque. — [PubMed 36519333](https://pubmed.ncbi.nlm.nih.gov/36519333/)
- **W′bal validity (PR, non-finger)**:
  - **Welburn et al. 2026** (FT abstract), cycling: "current τW′ equations failed to predict exhaustion" in intermittent protocols; individualised τ is needed. — [PMC12948861](https://pmc.ncbi.nlm.nih.gov/articles/PMC12948861)
  - **García-Pinillos et al. 2026**, running: four original W′bal models over-predicted intervals completed by 20–72; a one-coefficient linear model with athlete-specific R (1.54 ± 0.29, within-subject CV 9.9 %) cut the error to 0.55 intervals. — [PMC13683559](https://pmc.ncbi.nlm.nih.gov/articles/PMC13683559)
- **Recovery between bouts (finger)**:
  - **Krupková, Tufano & Baláš 2024 (PR crossover, FT)**: three exhaustive 8:2 tests at 60 % MVC (~76 s to exhaustion on the first), 22 min of active recovery between. Impulse fell **−18.4 % (walking), −27.2 % (hanging), −29.5 % (easy climbing)** by the third trial. **Low-intensity forearm work between bouts impaired recovery.** — [PMC11669519](https://pmc.ncbi.nlm.nih.gov/articles/PMC11669519)
  - Giles 2019 accepted 20 min between trials for CF, but W′ agreement was only ICC 0.77, implying W′ had not fully recovered. — [eprints 6380](https://eprints.glos.ac.uk/6380/)

### Inferences

- My arithmetic: W′/MVC = 30,882/1,005 ≈ **30.7 s at MVC**. With CF = 0.41, the model gives Tlim = 30.7/(f − 0.41): **79 s at 80 %** (observed 75 s) and **162 s at 60 %** (observed 235 s). The fit is good near max and too pessimistic near CF.
- In Giles' fit, CF and W′ are defined on **total elapsed time of a 7:3 duty cycle** (F × T_lim), so the 3 s rests are baked into CF. A Rivet score that uses Giles' CF should therefore count elapsed time inside repeater sets, not hang time alone. Equivalently, CF on hang time alone ≈ 0.41/0.7 ≈ 0.59 of MVC, an estimate that assumes the rests contribute nothing (my arithmetic, not a published figure).
- A W′-balance model for fingers is plausible in form: hyperbolic depletion is shown; recovery τ is in the hundreds to thousands of seconds for handgrip and is duty-cycle-dependent. But it has **no finger-specific recovery parameters**, the all-out CF is biased high, and W′bal transfers poorly even in cycling. Its parameters would be guesses. A W′bal _depletion-only_ term within a set, reset across long rests, is defensible; a calibrated recovery term is not.
- CF varies 32–60 % between climbers. A fixed default threshold mis-scores individuals by about ±10 % MVC, which is large next to the effect of any intensity exponent.

### Gaps

- No finger-flexor τW′ or W′ reconstitution data exist; I found no climbing paper fitting W′bal.
- No CF or W′ data for women or lower-grade climbers are reported with sex-specific means in what I read (Giles 2021 adjusted for sex but its means were not in the abstract).
- Giles 2021 and Baláš 2021 full texts were not read.

## 3. Isometric endurance time vs %MVC for grip and finger flexors, and the effect of intermittent work

### Takeaway

For continuous grip holds, the best meta-analytic fit is the power law **ET = 33.55·f^−1.61 s** (Frey-Law & Avin 2010, R² 0.75). Intermittent rest strongly lengthens endurance for hand/grip muscles: a fatigue model needed a **rest-recovery multiplier of ~30 (best 14–69)**. In 7:3 hangboard data, hang time to failure falls with intensity roughly as **f^−4** (my two-point fit to Giles 2019). Intensity therefore matters much more in repeaters than in single continuous hangs.

### Cited Findings

- **Frey-Law & Avin 2010 (PR MA, FT)**, _Ergonomics_ 53(1), DOI 10.1080/00140130903389068. 194 publications, 369 data points; static contractions only. Coefficients (f = fraction of MVC, time in s):
  - **Grip power: ET = 33.55·f^−1.61 (R² 0.748)**
  - **Grip exponential: ET = 808.15·e^(−4.01 f) (R² 0.671)**
  - General power: 21.92·f^−1.98 (R² 0.814)
  - Elbow 17.98·f^−2.21; shoulder 14.86·f^−1.83
  - The power model fits best for every joint, and the hand/grip curve has a "slightly different curvature" from the others. — [PMC2891087](https://pmc.ncbi.nlm.nih.gov/articles/PMC2891087)
- **Looft, Herkert & Frey-Law 2018 (PR model + MA, FT)**, _J Biomech_. 63 intermittent-fatigue publications. The original three-compartment fatigue model (3CC), fitted to sustained tasks, over-predicted intermittent fatigue by 19–29 % torque decline. A rest-recovery multiplier r cut this to 6–10 %. Lowest-error r: **14–69 for hand/grip** vs 5–26 for knee, ankle and elbow. — [PMC6092960](https://pmc.ncbi.nlm.nih.gov/articles/PMC6092960)
- **Looft & Frey-Law 2020 (PR, Abs)**: they confirm "r = 30 was better for hand/grip muscles" (r = 15 for others), and that augmented recovery during rest is important. — [PMC8848298](https://pmc.ncbi.nlm.nih.gov/articles/PMC8848298)
- Giles 2019 7:3 data on the hangboard (see §2): total Tlim 75/235/626 s at 80/60/45 %. — [eprints 6380](https://eprints.glos.ac.uk/6380/)
- Hangboard "max" is defined as the load held for 5–10 s: 7 s (Giles 2019), 5 s on 15 mm (López-Rivera 2019), ~10 s (Gilmore 2024). — [eprints 6380](https://eprints.glos.ac.uk/6380/); [PMC6458579](https://pmc.ncbi.nlm.nih.gov/articles/PMC6458579); [PMC11576708](https://pmc.ncbi.nlm.nih.gov/articles/PMC11576708)

### Inferences

- **Anchoring mismatch**: Frey-Law's grip curve predicts 33.5 s at 100 % MVC, but hangboard "100 %" is the load held for ~7 s. Using Frey-Law directly with hangboard %max would overstate endurance near max and understate fatigue cost. If used at all, the curve must be re-anchored (e.g. ET(1.0) ≈ 7 s).
- My fit to Giles' 80 % and 60 % points (hang time = 0.7 × Tlim): **ET_hang ≈ 21.6·f^−3.97 s**. Two points only, n = 11, the 45 % point censored. Fatigue per second of hanging, ∝ 1/ET, therefore scales about **f^4 for 7:3 repeaters** and about **f^1.6 for continuous holds** (Frey-Law). **The squared weighting sits between the two.** It is a reasonable compromise for a mixed bag of hangs, but it is not derived from either curve.
- The steeper intermittent curve is what you would expect from the CF threshold. Below ~CF, brief rests let the forearm reperfuse and cost falls towards zero (Hammer 2020; Looft r ≈ 30). Above it, rests barely help. A threshold term (time or impulse above CF) captures this better than any single power.

### Gaps

- No continuous finger-hang (hangboard) ET-vs-%max curve is published; Frey-Law's grip data are mainly dynamometer and adductor pollicis.
- The 3CC model's grip F and R parameters (Frey-Law 2012) were not retrieved.

## 4. Squared, linear, exponential or threshold weighting, compared with resistance-training load metrics

### Takeaway

No finger-specific load metric has been validated against outcomes. In resistance training, volume-load, TUT and work disagree with each other across intensities (McBride 2009). sRPE is reliable (ICC 0.88) and rates heavier, shorter work as harder (Day 2004), but in climbing RPE tracks physiology only in advanced climbers. The physiology supports a **threshold-shaped (CF-based) fatigue cost**, with **intensity separately driving the strength and tendon stimulus**. Linear impulse under-weights heavy hangs. A square is a defensible middle ground only for a single "stress" number. A pure exponential has no finger data behind it.

### Cited Findings

- **McBride et al. 2009 (PR, Abs)**, _J Strength Cond Res_. Volume-load (reps × kg), mass-inclusive VL, TUT and total work were compared across 4 × 10 @ 75 %, 11 × 3 @ 90 % and jump squats: "each method … results in substantially different values when comparing … protocols involving different levels of intensity". Total work did not differ between protocols while VL did. — [PubMed 19130641](https://pubmed.ncbi.nlm.nih.gov/19130641/)
- **Day et al. 2004 (PR, Abs)**: in lifting, session RPE was higher for 4–5 reps @ 90 % than 10 @ 70 % or 15 @ 50 %, so "fewer repetitions at a higher intensity was perceived to be more difficult"; sRPE ICC 0.88. — [PubMed 15142026](https://pubmed.ncbi.nlm.nih.gov/15142026/)
- **Andersen et al. 2023**: in climbers' finger training, a 40 % MVC session needed "a much greater exercise volume" than 75 % for similar RPE. Lactate was higher after 75 %. — [PMC9968301](https://pmc.ncbi.nlm.nih.gov/articles/PMC9968301)
- **Perrin 2026**: equal strength and CF gains despite 19 % less force–time integral (LLBFR vs HLRT). **Impulse alone does not predict adaptation.** — [PubMed 41882800](https://pubmed.ncbi.nlm.nih.gov/41882800/)
- RPE matched physiological demand in advanced climbers but not in intermediate or lower-grade climbers (n = 42); it "may perhaps overestimate actual exercise intensity". — [Frontiers Psychol 2020 / PMC7289971](https://pmc.ncbi.nlm.nih.gov/articles/PMC7289971)
- The intermittent impulse (N·s) from hangboard endurance tests correlated with whole-body treadwall peak angle (R² = 0.58–0.64). The impulse is a meaningful _capacity_ measure. — [PubMed 33591426](https://pubmed.ncbi.nlm.nih.gov/33591426/)
- Thresholds in physiology:
  - Ischemia sets in at 45–75 % of max grip force. — [PMC9039162](https://pmc.ncbi.nlm.nih.gov/articles/PMC9039162)
  - Blood flow and O₂ extraction reach their maxima above CF. — [PubMed 32198059](https://pubmed.ncbi.nlm.nih.gov/32198059/)
  - Tendon adaptation needs ≥ ~70 % MVC. — [PMC4532714](https://pmc.ncbi.nlm.nih.gov/articles/PMC4532714); [PubMed 30580468](https://pubmed.ncbi.nlm.nih.gov/30580468/)
- Practitioner: Lattice prescribes 6 × 10 s @ 85 % of max total load for strength (previous notes, Lattice PDF). — [Lattice rung instructions](https://latticetraining.com/app/uploads/2018/06/1528799872597_180503_Lattice-Testing-Training-Rung-Instructions.pdf)

### Inferences

- **Linear impulse (Σ f·t)**: physically clean, and it equals volume-load for isometrics. It says a 60 % repeater session (288) equals an 80 % session (288), which contradicts both the fatigue curves (§3) and the adaptation data (§1). It under-weights heavy work.
- **Squared (Σ f²·t, the draft)**: it under-weights repeater fatigue compared with the 7:3 curve (f^4) and over-weights it compared with continuous holds (f^1.6). For strength stimulus it is far too flat: F60 scores 2.4× F100. It is acceptable as a generic "stress" scale, and its appeal is familiarity, not evidence. Note that TrainingPeaks' IF² comes from cycling power (NP × IF), which has no isometric analogue.
- **Exponential**: Frey-Law's grip exponential fitted worse than the power law (R² 0.67 vs 0.75). No finger data support an exponential weighting.
- **Threshold (impulse or time above CF, "W′ spent")**: best supported for **fatigue/metabolic cost** in intermittent work (Giles; Hammer; Looft r). It scores sub-CF hangs (Abrahangs, 30–40 % work) at ~0. That is right metabolically but wrong for tendon and strength value, which needs a separate term.
- **Fraction of endurance time (Σ t/ET(f))**: equivalent to a power weighting with the ET exponent. It is useful if re-anchored to the hangboard's 7 s max.

### Gaps

- No validation study (finger or forearm) correlates any per-hang score with next-day fatigue, performance change or injury.
- No sRPE validation for hangboard sessions.

## 5. How fast finger strength adapts and detrains

### Takeaway

Finger strength rises measurably within **4 weeks** (Levernier +8 %, Devise +12–14 %, Medernach +2.5 kg) and keeps rising to 8–10 weeks (Hermans +17 % at 10 weeks). Early gains are partly neural (large RFD gains). Strength and CF can be **maintained for 5 weeks with very low volume** (≈ 4 min of 7:3 contraction per arm, 2×/week, at 30–60 %). Finger-specific detraining data barely exist; general resistance-training meta-analyses show losses that grow with time off. Tendon and pulley changes take ≥ 8–12 weeks in lab tendons and years in climbers' fingers.

### Cited Findings

- 4 weeks:
  - Devise: +12.4 % (F80), +14.3 % (F100). — [PMC9039162](https://pmc.ncbi.nlm.nih.gov/articles/PMC9039162)
  - Levernier: +8 % max force, +27.5–32 % RFD; "neural gain". — [PubMed 28945641](https://pubmed.ncbi.nlm.nih.gov/28945641/)
  - Medernach: +2.5 ± 1.4 kg handgrip. — [PubMed 26203738](https://pubmed.ncbi.nlm.nih.gov/26203738/)
  - López-Rivera 2019: IntHangs endurance significant at 4 weeks. — [PMC6458579](https://pmc.ncbi.nlm.nih.gov/articles/PMC6458579)
- 5 weeks: Perrin +9 % MVC, +22 % CF ([PubMed 41882800](https://pubmed.ncbi.nlm.nih.gov/41882800/)); Andersen 2026 +15–17 kg MVC ([PMC13152783](https://pmc.ncbi.nlm.nih.gov/articles/PMC13152783)).
- 8–10 weeks: Mundry ES 0.36 at 8 weeks ([PMC8241953](https://pmc.ncbi.nlm.nih.gov/articles/PMC8241953)); Hermans 2022 +17 % peak force at 10 weeks ([PMC9092147](https://pmc.ncbi.nlm.nih.gov/articles/PMC9092147)).
- Maintenance: Javorský 2023, 36 contractions of 7 s per arm per session, 2×/week, 5 weeks, at 30 % + BFR or 60 %. MVC, CF and W′ unchanged. — [PMC10570524](https://pmc.ncbi.nlm.nih.gov/articles/PMC10570524)
- Detraining (finger): López-Rivera 2012 tested 2 and 4 weeks after training stopped. The abstract only reports the between-group difference at 2 weeks of detraining (6.9 %, n.s.), not the within-group decay. — [LIDA](https://lida.sport-iat.de/dav/Record/4027123?lng=en)
- Detraining (general): **Bosquet et al. 2013 (PR MA, Abs)**, _Scand J Med Sci Sports_, 103 studies. Resistance-training cessation harmed every component of muscular performance (e.g. submaximal strength SMD −0.62, 95 % CI −0.80 to −0.45). The effect depended on training status, age and the **duration of cessation**. (The abstract was truncated in my retrieval; per-duration values were not seen.) — [PubMed 23347054](https://pubmed.ncbi.nlm.nih.gov/23347054/)
- Tendon timeline:
  - Tsai 2024: most Achilles stiffness change came in the first 8 of 16 weeks. — [PMC10960029](https://pmc.ncbi.nlm.nih.gov/articles/PMC10960029)
  - Bohm 2015: larger effects with ≥ 12 weeks (not significant). — [PMC4532714](https://pmc.ncbi.nlm.nih.gov/articles/PMC4532714)
  - Climbers' pulleys and tendons are thicker (A2 ~63 %, A4 ~68 %, flexor tendons up to 18 %), described as taking "several years" (as cited in Gilmore 2024). — [PMC11576708](https://pmc.ncbi.nlm.nih.gov/articles/PMC11576708)
- Acute recovery: after a national bouldering championship, grip strength was −6.4 % at 12 h and recovered by 24 h, but climbing readiness took 60 h (Recovery markers in elite climbers, PMC10885134; abstract only). — [PMC10885134](https://pmc.ncbi.nlm.nih.gov/articles/PMC10885134)

### Inferences

- For a fitness–fatigue style chronic/acute load in Rivet:
  - **Fatigue time constant**: about 1–3 days. Grip recovers in 24 h; readiness takes 48–60 h.
  - **Muscle/neural fitness**: about 4–6 weeks. Gains are visible by 4 weeks and maintenance needs very little.
  - **Connective tissue**: months, so the acute:chronic comparison for injury risk should use a long chronic window.
  - These are not fitted constants. They are ranges consistent with the evidence above.

### Gaps

- There is no finger-specific detraining curve: I found no study measuring finger strength after 2, 4 and 8 weeks off with within-subject decay reported.
- Bosquet 2013's per-duration effect sizes were not retrieved.

## 6. Recommendation for Rivet, with the source table

### Takeaway

Replace the pure `seconds × r²` with **two numbers per hang**:

1. A **stress (fatigue) score** that is threshold-shaped: zero or near zero below ~40 % of max and rising steeply above it. With an exponent of ~2 it remains a reasonable simple fallback. Count rest inside repeater sets as part of the work bout, and drop it between sets.
2. A separate **strength stimulus**: seconds at ≥ 80 % of max (or the session's peak intensity).

Confidence: moderate for the threshold shape and for separating stimulus from stress; low for any exact exponent or constant.

### Cited Findings

- The evidence for each recommendation is cited in §§1–5. The key anchors are:
  - Devise 2022 (intensity ≫ volume for strength). — [PMC9039162](https://pmc.ncbi.nlm.nih.gov/articles/PMC9039162)
  - Giles 2019 (CF 41 % MVC, W′ ≈ 31 s·MVC, 7:3 Tlim). — [eprints 6380](https://eprints.glos.ac.uk/6380/)
  - Frey-Law & Avin 2010 (continuous grip f^−1.61). — [PMC2891087](https://pmc.ncbi.nlm.nih.gov/articles/PMC2891087)
  - Looft 2018 (rest multiplier ~30 for grip). — [PMC6092960](https://pmc.ncbi.nlm.nih.gov/articles/PMC6092960)
  - Hammer 2020 (physiological maxima above CF). — [PubMed 32198059](https://pubmed.ncbi.nlm.nih.gov/32198059/)
  - Broxterman 2016 and Abdalla 2021 (slow, intensity- and duty-cycle-dependent recovery). — [PubMed 27688431](https://pubmed.ncbi.nlm.nih.gov/27688431/); [PubMed 34288192](https://pubmed.ncbi.nlm.nih.gov/34288192/)
  - Bohm 2015 and Oranchuk 2019 (tendon needs ≥ 70 %). — [PMC4532714](https://pmc.ncbi.nlm.nih.gov/articles/PMC4532714); [PubMed 30580468](https://pubmed.ncbi.nlm.nih.gov/30580468/)
  - Perrin 2026 (impulse does not predict adaptation). — [PubMed 41882800](https://pubmed.ncbi.nlm.nih.gov/41882800/)

### Inferences

**Intensity weighting (stress score)**:

- Option A (preferred): a fraction-of-endurance-time cost, `cost = Σ hang_s / ET(f)`. Use ET(f) = 7·f^−k for f > ~0.4 (anchored so a 100 % hang lasts ~7 s), with k ≈ 2 for single long hangs and stepping towards ~3–4 for short-rest repeaters. Sub-threshold hangs (f below ~0.4) get a small floor weight so they still count as time on the fingers. My arithmetic: a "max hangs" session of 6 × 10 s at 85 % then costs 60/(7·0.85^−2) ≈ 6.2 units (k = 2). Devise F100 (72 s at 100 %) costs 72/7 ≈ 10.3 units. Devise F60 (480 s at 60 %) costs 480/(7·0.6^−2) ≈ 24.7 units with k = 2, but only ≈ 8.9 with k = 4. The choice of k decides whether repeater volume or max hangs dominate weekly stress. These numbers are illustrative only.
- Option B (simplest; the draft plus a threshold): `Σ hang_s × max(0, f − 0.4)² / 0.36` or similar, so 100 % = 1 per second and 40 % = 0.
- Keeping `r²` unchanged is acceptable only as a v1 "stress" scale. Its exponent is bracketed by the evidence (1.6 continuous, ~4 intermittent), but it gives sub-CF work too much weight and repeaters too little.
- **Confidence**: moderate that cost should be convex (superlinear) in intensity and threshold-like near CF ≈ 40 %; low on the exponent (2 vs 4) and on CF's exact value (it varies 32–60 % between climbers).

**Rest**:

- Within a set (rests ≤ ~10 s, e.g. 7:3 or 10:5): treat the set as one bout. Either count elapsed time at the hang's intensity × duty cycle, matching how Giles' CF is defined, or use the steeper intermittent exponent. Do **not** model recovery inside a repeater set: τW′ is ~300–1,800 s, so 3–6 s rests restore almost nothing of W′. Their benefit (reperfusion) is already captured by the CF/duty-cycle definition.
- Between sets (minutes): ignore rest in the per-hang score. Recovery affects _performance_ within a session, not the _cost_ of what was done. If a within-session fatigue display is wanted, use a crude single τ of ~10–15 min for W′, flagged as uncalibrated.
- Between sessions: handle with acute/chronic averages (fatigue τ ~1–3 days, fitness ~4–6 weeks, tissue ~months), not per hang.
- **Confidence**: moderate for "no within-set recovery credit" and for "between-set rest does not change the cost"; low for any recovery constant.

**Strength stimulus (separate)**: seconds at ≥ 0.8 × max per session, with 30–90 s as the effective range for strength (Lum 2019) and ~60–120 s at ≥ 85 % in typical max-hang protocols. Confidence moderate.

**Without a force sensor**: f depends on the user's max on that edge and grip. Seed it from a max-hang test (7–10 s, 20 mm half crimp), update it from logged hangs, and expect ±10 % MVC error. That error matters more than the choice of exponent.

### Source table

| #   | Authors, year                                | Journal                 | DOI / URL                                                                                                                  | Design                   | n, population          | Key numbers                                                            | Read level                                | Relevance                 |
| --- | -------------------------------------------- | ----------------------- | -------------------------------------------------------------------------------------------------------------------------- | ------------------------ | ---------------------- | ---------------------------------------------------------------------- | ----------------------------------------- | ------------------------- |
| 1   | Devise, Lechaptois, Berton, Vigouroux 2022   | Front Sports Act Living | 10.3389/fspor.2022.862782 / [PMC9039162](https://pmc.ncbi.nlm.nih.gov/articles/PMC9039162)                                 | RCT, 4 groups            | 54 adv/elite           | MFS +14.3/+12.4/+5.9/+0.7 % (F100/F80/F60/CT); 12 mm; 2×/wk 4 wk       | FT                                        | Core: intensity vs volume |
| 2   | López-Rivera & González-Badillo 2019         | J Hum Kinet             | 10.2478/hukin-2018-0057 / [PMC6458579](https://pmc.ncbi.nlm.nih.gov/articles/PMC6458579)                                   | RCT, 3 groups            | 26 adv (7c+/8a)        | Endurance +34 % Max, +45 % Int, +7 % combo; 10 s @ ~13 s max, 3–5 sets | FT                                        | Core                      |
| 3   | López-Rivera & González-Badillo 2012         | Sports Technology       | 10.1080/19346182.2012.716061 / [LIDA](https://lida.sport-iat.de/dav/Record/4027123?lng=en)                                 | Randomised, 2 sequences  | 9 elite                | MAW→MED +9.6 % vs MED→MAW at 4 wk (n.s.); detraining tests 2, 4 wk     | Abs (library)                             | Moderate                  |
| 4   | Medernach, Kleinöder, Lötzerich 2015         | J Strength Cond Res     | 10.1519/JSC.0000000000000873                                                                                               | RCT                      | 23 adv male boulderers | GS +2.5 kg; IFH +26 s; 4 wk                                            | Abs                                       | Moderate                  |
| 5   | Levernier & Laffaye 2019                     | J Strength Cond Res     | 10.1519/JSC.0000000000002230                                                                                               | Controlled trial         | 14 elite male          | +8 % Fmax, +27.5–32 % RFD, 4 wk                                        | Abs                                       | Adaptation speed          |
| 6   | Mundry et al. 2021                           | Sci Rep                 | 10.1038/s41598-021-92898-2 / [PMC8241953](https://pmc.ncbi.nlm.nih.gov/articles/PMC8241953)                                | RCT                      | 30 int–adv             | Added weight ES 0.36 vs control; smaller edges n.s.                    | FT                                        | Moderate                  |
| 7   | Hermans et al. 2022                          | Front Sports Act Living | 10.3389/fspor.2022.888158 / [PMC9092147](https://pmc.ncbi.nlm.nih.gov/articles/PMC9092147)                                 | RCT                      | 35 int–adv             | +17 % peak force, 10 min hang/session, 7:3, 10 wk                      | FT                                        | Core (repeaters)          |
| 8   | Hermans, Andersen, Saeterbakken 2017         | Eur J Sport Sci         | 10.1080/17461391.2016.1248499                                                                                              | RCT                      | 30 lower/int           | HR-FR ≈ LR-HR                                                          | Abs                                       | Moderate                  |
| 9   | Gilmore, Klimek, Abrahamsson, Baar 2024      | Sports Med Open         | 10.1186/s40798-024-00793-7 / [PMC11576708](https://pmc.ncbi.nlm.nih.gov/articles/PMC11576708)                              | Retrospective app cohort | 526                    | 0 / +2.5 (n.s.) / +3.2 / +5.8 %                                        | FT                                        | Low-intensity; COI        |
| 10  | Javorský et al. 2023                         | Front Sports Act Living | 10.3389/fspor.2023.1256136 / [PMC10570524](https://pmc.ncbi.nlm.nih.gov/articles/PMC10570524)                              | Crossover                | 13 int                 | 30 % + BFR ≈ 60 %; maintenance with 36 × 7 s/arm 2×/wk                 | FT                                        | Maintenance dose          |
| 11  | Perrin et al. 2026                           | Med Sci Sports Exerc    | 10.1249/MSS.0000000000003992                                                                                               | RCT                      | 36 adv–elite           | LLBFR 40 % to failure: MVC +9 %, CF +22 %, FTI −19 % vs HLRT           | Abs                                       | Impulse ≠ stimulus        |
| 12  | Perrin et al. 2026                           | Scand J Med Sci Sports  | 10.1111/sms.70211 / [PMC12831503](https://pmc.ncbi.nlm.nih.gov/articles/PMC12831503)                                       | RCT (vascular)           | 36 male                | Protocols: 10:6 @ 65–80 % to failure                                   | FT (methods)                              | Protocol detail           |
| 13  | Andersen et al. 2026                         | Front Physiol           | 10.3389/fphys.2026.1807492 / [PMC13152783](https://pmc.ncbi.nlm.nih.gov/articles/PMC13152783)                              | Pilot RCT                | 22 adv                 | MVC +15 vs +17 kg, n.s. between                                        | Abs + methods                             | Low-load                  |
| 14  | Andersen et al. 2023                         | Sci Rep                 | 10.1038/s41598-023-30499-x / [PMC9968301](https://pmc.ncbi.nlm.nih.gov/articles/PMC9968301)                                | Acute crossover          | 13 adv male            | 40 % needs much more volume; RPE n.s.                                  | Abs                                       | Perceived load            |
| 15  | Stien et al. 2023                            | Biol Sport              | 10.5114/biolsport.2023.113295 / [PMC9806751](https://pmc.ncbi.nlm.nih.gov/articles/PMC9806751)                             | SR/MA                    | 11 studies             | Finger strength SDM 0.41 (0.03–0.80)                                   | Abs                                       | Pooled effect             |
| 16  | Saeterbakken et al. 2024                     | Front Physiol           | 10.3389/fphys.2024.1461820 / [PMC11499159](https://pmc.ncbi.nlm.nih.gov/articles/PMC11499159)                              | RCT                      | 31 adv–elite           | Dynamic +11.5 % vs +5.3 %                                              | Abs                                       | Lift protocol             |
| 17  | Stien et al. 2021                            | J Sports Sci Med        | 10.52082/jssm.2021.438 / [PMC8256519](https://pmc.ncbi.nlm.nih.gov/articles/PMC8256519)                                    | RCT                      | 16 adv–elite           | Volume-equated 2 vs 4/wk: no difference                                | Abs                                       | Frequency                 |
| 18  | Mckellar & Burr 2026                         | Eur J Sport Sci         | 10.1002/ejsc.70146 / [PMC12927971](https://pmc.ncbi.nlm.nih.gov/articles/PMC12927971)                                      | RCT                      | 25                     | BFR: finger strength fell                                              | Abs                                       | Minor                     |
| 19  | Dindorf et al. 2024                          | Sensors                 | 10.3390/s24134100 / [PMC11244570](https://pmc.ncbi.nlm.nih.gov/articles/PMC11244570)                                       | RCT                      | 18 int–adv             | NMES 2×/wk non-inferior                                                | Abs                                       | Minor                     |
| 20  | Langer, Andersen, Stien 2024                 | PLoS One                | 10.1371/journal.pone.0306300 / [PMC11230541](https://pmc.ncbi.nlm.nih.gov/articles/PMC11230541)                            | RCT                      | 31 women               | Trends only                                                            | Abs                                       | Women                     |
| 21  | Giles et al. 2019                            | IJSPP                   | 10.1123/ijspp.2018-0809 / [eprint](https://eprints.glos.ac.uk/6380/)                                                       | Lab, multi-session       | 11 adv–elite male      | CF 41.0 ± 6.2 % MVC; W′ 30,882 N·s; MVC 148.5 % BM; Tlim 75/235/626 s  | FT                                        | Core (CF/W′)              |
| 22  | Giles et al. 2021                            | IJSPP                   | 10.1123/ijspp.2020-0637                                                                                                    | Cross-sectional          | 129                    | CF %BM explains 61 % sport ability                                     | Abs                                       | CF relevance              |
| 23  | Baláš et al. 2024                            | Eur J Appl Physiol      | 10.1007/s00421-024-05490-7 / [PMC11365833](https://pmc.ncbi.nlm.nih.gov/articles/PMC11365833)                              | Validation               | 12                     | CF 20.1 kg → TTF 440 s; end-force better                               | Abs                                       | CF bias                   |
| 24  | Boklaschuk, MacDougall, MacInnis 2026        | Eur J Appl Physiol      | 10.1007/s00421-026-06291-w                                                                                                 | Validation               | 26 (12 F)              | All-out 122 N vs constant 98 N                                         | Abs                                       | CF bias                   |
| 25  | McClean et al. 2023                          | Int J Exerc Sci         | 10.70252/dbic1991                                                                                                          | Reliability              | 13                     | Good–excellent ICC, high individual CV                                 | Abs                                       | Minor                     |
| 26  | Krupková, Tufano, Baláš 2024                 | Front Sports Act Living | 10.3389/fspor.2024.1480205 / [PMC11669519](https://pmc.ncbi.nlm.nih.gov/articles/PMC11669519)                              | Crossover                | climbers               | Impulse −18 to −30 % over 3 bouts, 22 min rests                        | FT                                        | Between-bout recovery     |
| 27  | Hammer et al. 2020                           | Microvasc Res           | 10.1016/j.mvr.2020.104002                                                                                                  | Lab                      | 13                     | Handgrip CF 29.7 % MVC; maxima above CF                                | Abs                                       | Threshold mechanism       |
| 28  | Junior et al. 2024                           | Sports (Basel)          | 10.3390/sports12030066 / [PMC10974517](https://pmc.ncbi.nlm.nih.gov/articles/PMC10974517)                                  | Cross-sectional          | 23                     | W′ 2,239 vs 1,670 N·m·s                                                | Abs                                       | W′ trainability           |
| 29  | Broxterman et al. 2016                       | Physiol Rep             | 10.14814/phy2.12856                                                                                                        | Lab                      | 6                      | Handgrip τW′ 1,640 s (50 % DC) vs 863 s (20 % DC)                      | Abs                                       | W′ recovery               |
| 30  | Broxterman et al. 2015                       | AJP Regul               | 10.1152/ajpregu.00283.2015 / [PMC4591365](https://pmc.ncbi.nlm.nih.gov/articles/PMC4591365)                                | Lab                      | 7                      | W′ used after ~751 s of occlusion                                      | Abs                                       | W′ mechanism              |
| 31  | Abdalla et al. 2021                          | Exp Physiol             | 10.1113/EP089638                                                                                                           | Lab                      | 10                     | τ 641 s (35 %) vs 1,840 s (60 %)                                       | Abs                                       | Isometric recovery        |
| 32  | Abdalla et al. 2023                          | Eur J Sport Sci         | 10.1080/17461391.2022.2159539                                                                                              | RCT                      | 16                     | τ 669 → 470 s with creatine                                            | Abs                                       | Minor                     |
| 33  | Welburn et al. 2026                          | Eur J Appl Physiol      | 10.1007/s00421-025-05912-0 / [PMC12948861](https://pmc.ncbi.nlm.nih.gov/articles/PMC12948861)                              | Lab (cycling)            | 13                     | Published τW′ equations failed                                         | Abs + intro                               | W′bal validity            |
| 34  | García-Pinillos et al. 2026                  | Physiol Rep             | 10.14814/phy2.71152 / [PMC13683559](https://pmc.ncbi.nlm.nih.gov/articles/PMC13683559)                                     | Lab (running)            | 27                     | Original W′bal over-predicts by 20–72 intervals                        | Abs                                       | W′bal validity            |
| 35  | Frey-Law & Avin 2010                         | Ergonomics              | 10.1080/00140130903389068 / [PMC2891087](https://pmc.ncbi.nlm.nih.gov/articles/PMC2891087)                                 | MA                       | 194 pubs, 369 points   | Grip ET = 33.55 f^−1.61; 808.15 e^−4.01f                               | FT                                        | Core (ET curve)           |
| 36  | Looft, Herkert, Frey-Law 2018                | J Biomech               | 10.1016/j.jbiomech.2018.06.005 / [PMC6092960](https://pmc.ncbi.nlm.nih.gov/articles/PMC6092960)                            | Model + MA               | 63 pubs                | Grip rest multiplier best 14–69                                        | FT                                        | Intermittent fatigue      |
| 37  | Looft & Frey-Law 2020                        | J Biomech               | 10.1016/j.jbiomech.2020.109762 / [PMC8848298](https://pmc.ncbi.nlm.nih.gov/articles/PMC8848298)                            | Lab + model              | 20                     | r = 30 for grip, r = 15 for others                                     | Abs                                       | Intermittent fatigue      |
| 38  | Bohm, Mersmann, Arampatzis 2015              | Sports Med Open         | 10.1186/s40798-015-0009-9 / [PMC4532714](https://pmc.ncbi.nlm.nih.gov/articles/PMC4532714)                                 | MA                       | 27 studies             | Stiffness SMD 0.70; intensity (≥ 70 %) matters                         | FT (abstract and methods)                 | Tendon dose               |
| 39  | Tsai et al. 2024                             | Sci Rep                 | 10.1038/s41598-024-56840-6 / [PMC10960029](https://pmc.ncbi.nlm.nih.gov/articles/PMC10960029)                              | RCT (within-subject)     | adult men              | 90 % MVC; volume 180–300 s secondary                                   | Abs                                       | Tendon dose               |
| 40  | Oranchuk et al. 2019                         | Scand J Med Sci Sports  | 10.1111/sms.13375                                                                                                          | SR                       | 26 outputs             | Tendon needs ≥ 70 %                                                    | Abs                                       | Tendon dose               |
| 41  | Lum & Barbosa 2019                           | Int J Sports Med        | 10.1055/a-0863-4539                                                                                                        | Review                   | —                      | Strength: 80–100 %, 1–5 s, 30–90 s/session                             | Abs                                       | Isometric dose            |
| 42  | Schoenfeld et al. 2021                       | Sports (Basel)          | 10.3390/sports9020032 / [PMC7927075](https://pmc.ncbi.nlm.nih.gov/articles/PMC7927075)                                     | Review                   | —                      | Wide loading zones work                                                | Abs                                       | Load paradigm             |
| 43  | Baar 2017                                    | Sports Med              | 10.1007/s40279-017-0719-x / [PMC5371618](https://pmc.ncbi.nlm.nih.gov/articles/PMC5371618)                                 | Review                   | —                      | < 10 min loading, 6 h refractory                                       | Abs                                       | Tendon timing             |
| 44  | Paxton et al. 2012                           | Tissue Eng A            | 10.1089/ten.tea.2011.0336 / [PMC3267962](https://pmc.ncbi.nlm.nih.gov/articles/PMC3267962)                                 | In vitro                 | engineered ligaments   | 10 min every 6 h: collagen 5.9 % vs 4.8 %                              | Abs                                       | Tendon timing             |
| 45  | McBride et al. 2009                          | J Strength Cond Res     | 10.1519/JSC.0b013e31818efdfe                                                                                               | Crossover                | 10                     | VL, TUT and work disagree across intensities                           | Abs                                       | RT load metrics           |
| 46  | Day et al. 2004                              | J Strength Cond Res     | 10.1519/R-13113.1                                                                                                          | Reliability              | 19                     | sRPE ICC 0.88; heavy rated harder                                      | Abs                                       | sRPE                      |
| 47  | Bosquet et al. 2013                          | Scand J Med Sci Sports  | 10.1111/sms.12047                                                                                                          | MA                       | 103 studies            | Cessation hurts; submax strength SMD −0.62                             | Abs (truncated)                           | Detraining                |
| 48  | Sjöman, Grønhaug, Julin 2023                 | Wilderness Environ Med  | 10.1016/j.wem.2023.06.004                                                                                                  | Survey                   | 434                    | Fingerboard ↔ injury depends on years in sport                         | Abs                                       | Injury                    |
| 49  | den Hengst et al. 2026                       | BMJ Open SEM            | 10.1136/bmjsem-2026-003239 / [PMC13052765](https://pmc.ncbi.nlm.nih.gov/articles/PMC13052765)                              | Survey                   | 745                    | Fingerboard use ↑ injury odds                                          | Abs                                       | Injury                    |
| 50  | Schöffl et al. 2026                          | Front Sports Act Living | 10.3389/fspor.2026.1994765 / [PMC13793008](https://pmc.ncbi.nlm.nih.gov/articles/PMC13793008)                              | Registry                 | 488                    | Pulley 34.2 %; 68 % chronic overload                                   | Abs                                       | Injury                    |
| 51  | Saeterbakken et al. 2024                     | Sports Med Open         | 10.1186/s40798-024-00677-w / [PMC10798940](https://pmc.ncbi.nlm.nih.gov/articles/PMC10798940)                              | Narrative review         | —                      | Limit fingerboard in lower grades                                      | Abs                                       | Context                   |
| 52  | Baláš et al. 2021                            | Eur J Appl Physiol      | 10.1007/s00421-021-04595-7                                                                                                 | Cross-sectional          | 22 male                | Hang impulse vs treadwall R² 0.58–0.64                                 | Abs                                       | Impulse validity          |
| 53  | Berta et al. 2025                            | J Sports Sci            | 10.1080/02640414.2024.2449316                                                                                              | Cross-sectional          | 307 (122 F)            | Strength explains 68 % (M) and 64 % (F) of ability                     | Abs                                       | Context                   |
| 54  | Climbers' RPE study (Frontiers Psychol 2020) | Front Psychol           | [PMC7289971](https://pmc.ncbi.nlm.nih.gov/articles/PMC7289971)                                                             | Crossover                | 42                     | RPE valid only in advanced                                             | Abs                                       | sRPE in climbing          |
| 55  | Lattice rung protocol                        | Practitioner            | [PDF](https://latticetraining.com/app/uploads/2018/06/1528799872597_180503_Lattice-Testing-Training-Rung-Instructions.pdf) | Coach material           | —                      | 6 × 10 s @ 85 %                                                        | Cited from previous notes (not re-opened) | Practice norm             |

### Gaps

- Not found or not opened:
  - any study of hangboard dose vs injury
  - finger-specific W′ recovery
  - finger detraining curves
  - full texts of Medernach 2015, Levernier 2019, López-Rivera 2012, Hermans 2017, Giles 2021, Perrin MSSE 2026 and Bosquet 2013
  - Google Scholar, Semantic Scholar and ResearchGate were not queried directly, so grey literature and theses (e.g. López-Rivera's 2014 doctoral thesis) are missing
- The recommended exponents and thresholds are syntheses, not fitted to Rivet-relevant outcomes. Validating them would need logged sessions paired with outcomes, e.g. next-session max-hang performance.
