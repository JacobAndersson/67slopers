# Finger strength physiology and biomechanics for a hangboard load score

Scope: what science lets Rivet turn per-hang data (planned/actual seconds, rest, sets/reps, hold depth or type, one/two hands, added weight or assistance, bodyweight) and MoonBoard problems (grade, tries) into a load/stress number, with no force sensor. Research cut-off: December 2026. "PR" = peer-reviewed; "Practitioner" = coach/company claim, not peer-reviewed.

## 1. Edge depth and grip type vs finger force and tendon/pulley load

### Takeaway

Maximal finger force rises with edge depth but flattens past roughly one finger pad: across 10→40 mm the max vertical force of advanced climbers spans ~351→576 N (about 1.6×), and the rise depends on grip. Grip type barely changes fingertip force but changes internal loads a great deal: crimping puts several times more force on the A2 pulley than open-hand/slope grips at the same fingertip force.

### Cited Findings

- **Amca et al. 2012 (PR)**, J Sports Sci 30(7):669–677, DOI 10.1080/02640414.2012.658845: 10 advanced climbers, 4 hold depths (1, 2, 3, 4 cm), 3 grips (slope, half crimp, full crimp), 6-DoF force platform. Max vertical forces differed significantly by depth and grip, **range 350.8 N to 575.7 N**. Force rose with depth, but how it rose depended on grip. The authors fit a **polynomial regression predicting mean max force from depth and grip**. Coefficients are not in the abstract. — [HAL record](https://hal.archives-ouvertes.fr/hal-01454841); [Hacettepe record](https://research.hacettepe.edu.tr/en/publications/effect-of-hold-depth-and-grip-technique-on-maximal-finger-forces--4/)
- **Amca & Arıtan 2015 (conference abstract)**: 8 climbers, 1–4 cm holds × sloper angles 0°–40°. This is the only data found on sloper angle vs depth. — same search; [HAL](https://hal.archives-ouvertes.fr/hal-01454841)
- Open-hand force increases significantly at larger hold depths (a 2024 paper citing Amca 2012). — [Current Issues in Sport Science 2024](https://doaj.org/article/5b1b09baeafd40939d42cfe6bba0c399)
- **Shallow vs deep edges are different capacities**: lifting force on 2.8–4.3 mm edges was **uncorrelated (r < .1)** with force on 12.5 mm edges in 15 climbers (Leuven). — [Lirias](https://lirias.kuleuven.be/106893)
- Edge depth for hang-time tests (Gait & Posture 2022, n=36; 6/8/10/12/14 mm): **8 mm was the most reliable**. The authors recommend **10 mm for climbers 6b–7c and 12 mm for 7c+–8c**. — [PubMed 34649172](https://www.pubmed.gov/34649172/)
- A 2025 systematic review found 20–23 mm fixed edges the most common and reliable for max-strength tests, but hold depths in the literature range from 6 to 60 mm and protocols are inconsistent. — [Frontiers 2025](https://www.frontiersin.org/journals/sports-and-active-living/articles/10.3389/fspor.2025.1650198/pdf)
- **Schweizer 2001 (PR)**, J Biomech 34:217–223: in vivo, 16 fingers of 4 subjects. In the crimp, **A2 pulley load up to 116 N, about 3× the fingertip force**. Bowstringing grew 0.6 mm (30%) during a warm-up. It was mostly caused by FDP and was smaller in the slope grip (PIP extended). Crimp posture: PIP ~90° flexed, DIP hyperextended. — [PubMed 11165286](https://pubmed.ncbi.nlm.nih.gov/11165286/)
- A cadaver study measured **A2 force of 287 N in crimp vs 121 N in slope** (~2.4×) with no significant difference in fingertip force. — [PubMed 19665129](https://www.pubmed.gov/19665129/)
- **Vigouroux et al. 2006 (PR)**, J Biomech 39:2583–2592, 3-D static finger model: **FDP:FDS tension ratio 1.75:1 in crimp vs 0.88:1 in slope**. A secondary source reports **A2 pulley force ~36× lower and A4 ~4× lower in slope than crimp**; I could not check this against the original. — [HAL hal-00372241](https://hal.archives-ouvertes.fr/hal-00372241); [Konstanz CPA](https://ojs.ub.uni-konstanz.de/cpa/article/view/6673/6029)

### Inferences

- A depth factor can be derived from Amca: normalise to 20 mm and treat force capacity on a depth d as a saturating curve. From 351→576 N over 10→40 mm, a 10 mm edge allows roughly 0.65–0.75 of the 20 mm max (an interpolation, not a published number). So the same hanging load on 10 mm is ~1.3–1.5× the relative intensity it is on 20 mm.
- Grip type should change the **injury/pulley-stress** term more than the **intensity** term. Crimp ≈ 2.4× (cadaver) to "36×" (model, unverified) A2 load vs slope/open at equal fingertip force. A conservative multiplier is crimp-dominant small edges ≈ 2–3× pulley stress vs open hand.
- Very small edges (<~6 mm) test a different capacity (skin and fingertip mechanics), so depth extrapolation below ~8 mm is unreliable.

### Gaps

- Amca 2012 polynomial coefficients and the per-grip force table: full text not accessed.
- No quantitative data found for pockets (2- or 3-finger) or jugs in a form usable as a multiplier. Sloper-angle data exists only as a 2015 conference abstract.
- Bourne et al. edge-depth work was not found in this pass.

## 2. Total load, relative intensity and typical max values

### Takeaway

The standard field metric is **total load = bodyweight + added − assistance**, expressed as % of bodyweight on a 20 mm edge in half crimp (7–10 s). Intensity of a hang is that load as % of the climber's own max (MVC). Advanced male climbers sit around 150% BW two-handed on 20 mm.

### Cited Findings

- **Lattice rung protocol (Practitioner)**: max dead hang on the 20 mm edge. The score is **Max BW% = (total load / bodyweight) × 100**. Strength training is prescribed as **6 × 10 s @ 85% of max total load**. — [Lattice rung instructions PDF](https://latticetraining.com/app/uploads/2018/06/1528799872597_180503_Lattice-Testing-Training-Rung-Instructions.pdf)
- **Lattice dataset (Practitioner, n > 6,000, two-arm max hang, added kg)**: V1–V4 **+19.0 kg**; V5–V7 **+24.2 kg**; V8–V11 **+38.4 kg**; V12+ **+52.9 kg**. Women went from +6.6 kg (V1–V4) to +29.5 kg (V12+). Lattice describes finger strength as "highly correlated" with grade but gives no r, edge size or duration in the post. — [Lattice blog](https://latticetraining.com/blog/lattice_data_finger_strength_grades)
- **Giles et al. 2019 (PR)**, IJSPP, DOI via [eprints 6380](https://eprints.glos.ac.uk/6380/): 11 male advanced–elite climbers (body mass 69.2 ± 4.7 kg), two-handed **half-crimp hang on a 20 mm Lattice rung (10 mm radius)**. MVC = max hang with weight added or removed via pulley in 0.5–5 kg steps. — [PDF](<https://eprints.glos.ac.uk/6380/1/6380%20Fryer%20(2019)%20The%20determination%20of%20finger%20flexor%20critical%20force%20in%20rock%20climbers.pdf>)
- % of body mass on a 20 mm half-crimp hang is reliable (**ICC 0.98**) but correlates only moderately with performance (**r = 0.42–0.50**). — [Salford repository](https://salford-repository.worktribe.com/OutputFile/1488481)
- Finger strength relative to body mass was the strongest correlate of climbing ability (**r = 0.71**), ahead of finger endurance (r = 0.68). — [Frontiers 2024](https://frontiersin.org/journals/sports-and-active-living/articles/10.3389/fspor.2024.1410636/pdf)
- One-hand on a 19 mm crimp: high-level climbers **exceeded 100% BW per hand, with the best at 120%**. — via search summary of [PMC7997018](https://pmc.ncbi.nlm.nih.gov/articles/PMC7997018)
- Devise et al. 2022 (PR): advanced/elite climbers, 6 s **one-hand** max pull on 12 mm, ~**770–810 N** at baseline (≈ 78–83 kgf). — [PMC9039162](https://pmc.ncbi.nlm.nih.gov/articles/PMC9039162)
- IRCRA groups: intermediate IRCRA 10–17 (f5+–f7a), advanced 18–23 (f7a–f8a), elite 24–27 (f8a+–f8c). — [PMC search result citing Draper et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC9168274)

### Inferences

- From Giles 2019: CF 425.7 N at 41.0% MVC implies MVC ≈ 1,040 N. With a mean bodyweight of 69.2 kg (≈ 679 N), that is ≈ **153% BW two-handed on 20 mm** for advanced/elite men (my arithmetic).
- Lattice added-kg values on a ~70 kg climber would be ≈ 127% (V1–V4), 135% (V5–V7), 155% (V8–V11), 175% (V12+) BW (my arithmetic, assuming 70 kg; Lattice does not publish BW%).
- Without a measured max, Rivet can **seed MVC from MoonBoard grade** (via Lattice-like bands) and **update it from the heaviest successful 7–10 s hang logged on a known edge**: an e1RM-style estimate.
- For one-hand hangs, total load is not halved for intensity: the one-hand max is roughly 55–65% of the two-hand max (Devise one-hand ~800 N vs Giles two-hand ~1,040 N, different edges). This is a rough inference that needs a better source.

### Gaps

- No peer-reviewed table of %BW on 20 mm by grade was retrieved. Lattice's is practitioner data with unpublished methods.
- Giles et al. 2006 (Sports Med review) and Baláš et al. 2012 regression coefficients (DOI 10.1080/17461391.2010.546431) were not accessed.

## 3. Isometric work metrics: impulse, critical force, W′, 7:3

### Takeaway

The best-founded physiological model is **critical force (CF) / W′**. Under 7:3 intermittent hangs, work above CF drains a finite W′ (in N·s), and exhaustion follows when it is spent. CF sits at ~41% MVC in advanced climbers. This maps directly to an impulse-above-threshold load metric.

### Cited Findings

- **Giles et al. 2019 (PR)**: 7 s hang : 3 s rest to exhaustion at **80%, 60%, 45% MVC**. Model: **W_lim = T_lim·CF + W′** (linear work–time, R² > 0.94). **CF = 425.7 ± 82.8 N (41.0 ± 6.2% MVC)**; **W′ = 30,882 ± 11,820 N·s** (range 13,824–54,795). **T_lim: 75 ± 29 s at 80%, 235 ± 150 s at 60%, 626 ± 360 s at 45%**. 3 of 11 did not fail at 45% within 20 min, and two had CF of 53.5% and 48.0%. A single-session test agreed with multi-session for CF (ICC 0.90) but not for W′ (ICC 0.77). — [PDF](<https://eprints.glos.ac.uk/6380/1/6380%20Fryer%20(2019)%20The%20determination%20of%20finger%20flexor%20critical%20force%20in%20rock%20climbers.pdf>)
- **Giles et al. 2021 (PR)** all-out test (later reliability work used a **4-min all-out 7:3 test on an instrumented 20 mm rung**) confirms CF as the fatigue-resistance threshold of the finger flexors. — [eprints 8771](https://eprints.glos.ac.uk/8771); [Springer EJAP 2024](https://link.springer.com/article/10.1007/s00421-024-05490-7)
- Forearm **ischemia occurs at ~45–75% of max grip force** (Barnes 1980; MacLeod 2007, as cited). — [Devise 2022, PMC9039162](https://pmc.ncbi.nlm.nih.gov/articles/PMC9039162)
- Devise 2022 treats 70–100% max finger strength as "high intensity". Its fatigue test is 80% max, 10 s on / 6 s off, ×24. — [PMC9039162](https://pmc.ncbi.nlm.nih.gov/articles/PMC9039162)

### Inferences

- A sensor-free **impulse** per hang ≈ total load (N) × actual seconds. A **physiological load** ≈ Σ max(0, F − CF) × t: "W′ spent", in N·s, or as a fraction of W′. With CF ≈ 0.41 × MVC by default, only hangs above ~40% of max draw on W′. Low-intensity holds (≤40%) cost little metabolically but still load tendons (see §5).
- Recovery during rests: the source covers depletion only. Any W′ reconstitution during rests (as in cycling W′-balance models) would be an extrapolation.
- W′/MVC in Giles ≈ 30,882 / 1,040 ≈ **30 s at 100% MVC equivalent above CF** (my arithmetic). This is a rough normaliser: a session that spends one W′ is a "full" endurance effort.

### Gaps

- No W′ recovery kinetics for finger flexors were found.
- No CF data for women or lower-grade climbers in this pass.

## 4. Duration–intensity (endurance time vs %MVC) for an intensity factor

### Takeaway

For continuous holds, Frey-Law & Avin's meta-analysis gives a hand/grip-specific power law, **ET = 33.55·f^−1.61 s** (f = fraction of MVC). It can turn "load × seconds" into "fraction of possible hold time", the duration analogue of %1RM.

### Cited Findings

- **Frey-Law & Avin 2010 (PR)**, Ergonomics, DOI 10.1080/00140130903389068, 194 publications and 369 data points. Endurance time is joint-specific. **Hand/grip power model: ET = 33.55 × f^−1.61 (R² 0.748)**; hand/grip exponential: ET = 808.15 × e^(−4.01 f) (R² 0.671); pooled power model: ET = 21.92 × f^−1.98. Hand/grip is more fatigue-resistant than elbow, knee or shoulder. — [PMC2891087](https://pmc.ncbi.nlm.nih.gov/articles/PMC2891087/); [Iowa repository](https://iro.uiowa.edu/esploro/outputs/journalArticle/Endurance-time-is-joint-specific-A-modelling/9984046821002771)
  - Predicted hand/grip ET from the power model (computed by the fetch tool from the equations): **20% → ~448 s; 40% → ~147 s; 60% → ~76 s; 80% → ~48 s**.
- **Rohmert curve**: a polynomial in 1/(%MVC) for 40–100% MVC, plus an exponential tend ≈ 20.5·e^(−0.068·%MVC) min for 5–40% (ergonomics handout). It overestimates endurance below ~45% MVC and underestimates it above (shoulder data). — [USF handout](https://health.usf.edu/-/media/v3/usf-health/COPH/Thomas-Bernard/Ergonomics/SWDesignM31.ashx); [CDC study](https://stacks.cdc.gov/view/cdc/188634/cdc_188634_DS1.pdf); [Wikipedia: Rohmert's law](https://en.wikipedia.org/wiki/Rohmert%27s_law)

### Inferences

- **Intensity factor per hang**: IF = actual_seconds / ET(f), the fraction of the maximal possible hold used. A 10 s hang at 85% (ET ≈ 43 s) gives IF ≈ 0.23. A 10 s hang at 40% gives ≈ 0.07.
- Intermittent work extends time to failure: Giles 7:3 at 80% gave T_lim 75 s total (≈ 52 s hanging) vs ~48 s predicted continuous. At 60%: 235 s (≈ 165 s hanging) vs ~76 s continuous. Rest has a large effect below ~70%, so continuous models overstate fatigue for repeaters. Combining CF/W′ (§3) for intermittent work with Frey-Law for single long hangs is the more defensible approach.
- Max hangs (≥85%, ≤10 s) are better scored by intensity than by duration: their stimulus is neural/structural, not metabolic.

### Gaps

- No finger-specific (hangboard) continuous ET-vs-%MVC curve was found. Frey-Law hand/grip is mostly dynamometer grip.

## 5. Injury mechanics, epidemiology, adaptation and training studies

### Takeaway

Pulley injuries are the commonest climbing overuse injury. The crimp grip is the mechanism, and load monitoring plus recovery are the recommended mitigations. Connective tissue adapts over years, far slower than muscle. Hangboard studies give +5–15% strength over 4–10 weeks, and low-intensity long holds appear to build strength about as well as max hangs (observational evidence).

### Cited Findings

- **Lutter, Schöffl et al. 2020 (PR)**, 633 injuries in 2017–18: **finger pulley injuries 12.3%** and finger tenosynovitis 10.6% (the most frequent). Pulley injuries have declined steadily vs earlier cohorts. — [Swiss Med Wkly](https://www.smw.ch/index.php/smw/article/download/1599/2082/5520)
- **Schöffl et al. 2025 (PR, prospective, adolescents)**: injuries were mostly chronic and upper-extremity, and **almost half were finger physeal stress injuries (PPSI)**. The authors recommend reducing crimping, monitoring load, ensuring recovery, and education. — [PMC11848689](https://pmc.ncbi.nlm.nih.gov/articles/PMC11848689/); [BMJ OSEM 2025](https://doaj.org/article/8e8c924dd858438f9916e79cf24c80d3)
- **Miro, van Sonnenberg, Sabb & Schöffl 2021 (PR review)**: pulley injuries are the most common overuse injury in climbers, with the crimp as the mechanism. — [FAU CRIS](https://cris.fau.de/publications/259581666)
- **Jones, Schöffl & Johnson 2018 (PR review)**: mean injury incidence **5.81 per 1,000 h**, with high variability. — [Leeds Beckett eprint](https://eprints.leedsbeckett.ac.uk/id/eprint/5197/1/IncidenceDiagnosisandManagementofInjuryinSportClimbing_includingTablesAM-JONES.pdf)
- Jones et al. 2007 (as cited): ~50% of climbers had an injury in the past year (10% falls, 33% chronic overuse, 28% acute strenuous moves). **~60% of climbing injuries involve the hand/fingers.** — [Gilmore 2024, PMC11576708](https://pmc.ncbi.nlm.nih.gov/articles/PMC11576708/)
- Tissue adaptation (as cited in Gilmore 2024): experienced climbers have **A2 ~63% and A4 ~68% thicker pulleys**, a DIP capsule ~40% thicker, and flexor tendons up to 18% thicker. These adaptations take **"several years"**, with marked hypertrophy after >15 years of climbing. Engineered-ligament work found **10 min of loading every 6 h** the best stimulus. — [PMC11576708](https://pmc.ncbi.nlm.nih.gov/articles/PMC11576708/)
- **Gilmore, Klimek, Abrahamsson & Baar 2024 (PR, retrospective app data, n = 526)**, Sports Med Open 10:125, DOI 10.1186/s40798-024-00793-7:
  - "Abrahangs": feet on the floor, "small strain" (~40% of max), 10 s on / 20 s off, 6 hang types (~10 min), on an 18–22 mm edge, ≥3×/week, ≥6 h apart.
  - Max hangs: 6 × 10 s at 85–95% 1RM, 2 min rest, on 20 mm.
  - Strength:weight change over 4–16 weeks: **climbing only ~0%; Abrahangs +2.5% (n.s.); max hangs +3.2%; both +5.8% (additive)**.
  - Conflict of interest: Abrahamsson created the protocol and Klimek designs the Crimpd app. — [PMC11576708](https://pmc.ncbi.nlm.nih.gov/articles/PMC11576708/)
- **Devise et al. 2022 (PR)**, 12 mm edge, 4 weeks × 2 sessions/week, advanced/elite climbers. Max strength: **F100** (6 s one-hand max, 2 × 6 per hand, 3 min rest) **+14.3%**; **F80** (10:6 repeaters, 3 sets) **+12.4%**; **F60** (10:6 × 24, 2 sets) **+5.9% (n.s.)**; control +0.7%. Endurance improved most in F60/F80. Gains correlate negatively with baseline (r ≈ −0.5). — [PMC9039162](https://pmc.ncbi.nlm.nih.gov/articles/PMC9039162)
- As cited by Devise 2022:
  - López-Rivera & González-Badillo 2012: **+9.6% max strength**.
  - Medernach et al. 2015: ~+5% with bodyweight hangs of 3–10 s × 6–10.
  - López-Rivera & González-Badillo 2019: stamina **+10% at 4 weeks (n.s.), +34% at 8 weeks**.
  - Max-strength hangs are typically ~3 s near max × ~3 with 60 s rest (López-Rivera 2012; Levernier & Laffaye 2019; Mundry 2021). — [PMC9039162](https://pmc.ncbi.nlm.nih.gov/articles/PMC9039162)
- **Stien et al. (PR meta-analysis, Biol Sport 2022, searched to Jan 2021)**: 11 studies, 5 meta-analysed. Finger-flexor resistance training improved finger strength (**SMD 0.41, 95% CI 0.03–0.80**). Another abstract version reports no improvement in climbing-specific tests, so the two descriptions conflict. — [Biology of Sport (DOAJ)](https://doaj.org/article/1890096c8505475093718d99d4346003); [PMC9806751](https://pmc.ncbi.nlm.nih.gov/articles/PMC9806751)
- A Sports Med Open 2024 review advises limiting fingerboard and campus training in lower-grade climbers because of the high mechanical stress on the finger flexors. — [Springer PDF](https://link.springer.com/content/pdf/10.1186/s40798-024-00677-w.pdf)

### Inferences

- An **injury/tissue-stress** term should weight: intensity near max, small edges, crimp grip, one-hand hangs, and **week-on-week increases in load** (the acute:chronic idea; "monitoring the load" per Schöffl 2025). Because connective tissue adapts over years, chronic baselines should use long windows: weeks to months, not days.
- Low-intensity hangs (~40%) contribute little W′ cost (§3) but are not "free" for tendons: Gilmore suggests they do produce adaptation. Count them in a tissue-load term by time under tension, with a low weight.
- Per-session dose ranges from the studies: max-strength sessions ≈ 12 hangs × 6–10 s at 85–100% (≈ 60–120 s at high intensity); repeater sessions ≈ 36–48 hangs × 10 s at 60–80%.

### Gaps

- Not retrieved: López-Rivera 2014/2020 primary details, Levernier & Laffaye 2019 numbers, Medernach 2015 primary text, Hermans et al.
- No dose–response data linking hangboard load to pulley injury rate was found. The injury factors here come from mechanism and epidemiology, not a validated risk model.
- **Tyler Nelson / Camp4 "density hangs"** (practitioner): no source found in this pass, so no claims are made.
- Tendon recovery times between finger sessions (e.g. 48–72 h): no primary source found.

## 6. Board climbing load and published climbing training-load metrics

### Takeaway

I found **no validated published metric** for climbing or finger training load, and no peer-reviewed grade-to-intensity conversion for board climbing. sRPE is the de-facto general method but appears unreliable for lower-grade climbers.

### Cited Findings

- RPE tracked physiological demand in advanced climbers but not in intermediate and lower-grade ones, and may overestimate intensity in less-experienced climbers (n = 42). — [Frontiers Psychol 2020](https://www.frontiersin.org/article/10.3389/fpsyg.2020.00997/full)
- Bouldering training at 2 sessions/week was as or more effective than 4/week when volume was equated (JSSM). — [JSSM 20-438](https://www.jssm.org/jssm-20-438.xml-Fulltext)
- No study directly validating sRPE in climbing turned up in searches. — (absence noted from search: [PMC9968301](https://pmc.ncbi.nlm.nih.gov/articles/PMC9968301), [PMC10798940](https://pmc.ncbi.nlm.nih.gov/articles/PMC10798940/))
- Finger strength relative to body mass correlates with grade at r ≈ 0.71 ([Frontiers 2024](https://frontiersin.org/journals/sports-and-active-living/articles/10.3389/fspor.2024.1410636/pdf)), and Lattice's added load rises ~2.8× from V1–V4 to V12+ ([Lattice](https://latticetraining.com/blog/lattice_data_finger_strength_grades)).

### Inferences

- A board-problem intensity can be approximated as **relative difficulty = problem grade − the climber's max grade** (e.g. from their logged sends), mapped onto a %max scale. Problems at the climber's limit ≈ max-hang intensity. Each try is one high-intensity bout, with the number of hard moves as a proxy for duration.
- Combined with session sRPE (if Rivet ever asks for it), "tries × relative difficulty" could stand in for the board session's mechanical finger load. This is a design proposal, not a published method.

### Gaps

- No peer-reviewed data on finger forces during MoonBoard/Kilter climbing by grade, and no published point systems (8a.nu scores, Kilter) validated as training load.
- Draper and Watts work on climbing session load was not found in this pass.
