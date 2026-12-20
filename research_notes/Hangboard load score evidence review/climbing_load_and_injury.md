# Climbing training load, finger-injury epidemiology and session-intensity measurement (2010–2026): evidence for Rivet's board score

Scope: a systematic literature review for Rivet, a local hangboard and MoonBoard app. It covers (a) whether load or changes in load predict finger injury in climbers, (b) how to score a board session (grade, tries, sends) on the same scale as hangboard load, and (c) which climbing-specific load measures have been validated. The draft under review scores each MoonBoard try as **30 × 1.065^(V−4) points, × 0.6 for a try that did not send**. One point = one second of two-handed bodyweight hanging on a 20 mm edge (`reports/Hangboard training load score.md`). Current as of 20 Dec 2026.

**Method.**

- Prior notes read first: `finger_strength_science.md` and `climbing_apps_load.md`.
- Databases: Europe PMC REST API (which covers PubMed/MEDLINE and PMC) for structured queries; NCBI E-utilities for PMC full texts; web search (Google-type) for Google Scholar-style lookups. Semantic Scholar was not queried directly.
- Full texts read: every open-access PMC article named "full" in the table, plus one Leeds Beckett eprint as a PDF. Everything else was read at abstract level, as marked. Nothing is cited from memory.
- Search strings, all limited to 2010–2026 unless noted:
  1. `(climb* OR boulder*) AND (injur*) AND ("training load" OR "workload" OR "training volume" OR "hangboard" OR "fingerboard")` (2,917 hits, mostly noise)
  2. `(climb* OR boulder*) AND ("acute:chronic" OR "acute chronic" OR ACWR OR "load spike")` (471 hits, **none of them climbing studies**)
  3. `(climb* OR boulder*) AND ("rating of perceived exertion" OR RPE OR sRPE)`
  4. `TITLE:(climber* OR climbing OR boulder*) AND TITLE:(injur* OR pulley OR finger)` (218 hits, sorted by citations, top 60 screened)
  5. `TITLE:(climber* OR climbing OR boulder*) AND ABSTRACT:("perceived exertion" OR "training load" OR "session RPE" OR "heart rate" OR "oxygen uptake")` (113)
  6. `TITLE:(bouldering OR boulderers OR "system board" OR moonboard OR kilter OR "board climbing")` (81)
  7. `TITLE:(climb*) AND ABSTRACT:("wall angle" OR inclination OR overhang* OR "instrumented hold*" OR "force sensor*" OR "contact time")` (57)
  8. `TITLE:(climb*) AND ABSTRACT:(IRCRA OR "grade conversion" OR "reporting scale" OR "ability grouping")` (17)
  9. `TITLE_ABS:(climber* OR climbing OR bouldering) AND TITLE_ABS:(injur*) AND PUB_YEAR:[2023 TO 2026]` (337, newest first)
  10. `(climb* OR boulder*) AND ("session rating of perceived exertion" OR "session-RPE" OR "sRPE" OR "internal training load" OR "internal load")` (253, **none of them climbing studies**)
  11. `TITLE_ABS:(climb*) AND TITLE_ABS:("instrumented" AND (hold* OR wall))` (9)
  12. `TITLE_ABS:(climb* OR boulder*) AND TITLE_ABS:(grade OR difficulty) AND TITLE_ABS:("finger force" OR "hold force" OR "contact force*" OR "force distribution")` (3)
  13. `TITLE_ABS:("climbing intensity score")`
  14. `TITLE_ABS:(climb*) AND prospective AND injur* AND (training OR exposure OR hours)` (21)
  15. author searches: Sjöman, Gáspari, Quaine/Vigouroux, Edlund/Nigicser
  16. web searches: "Draper 2015 IRCRA position statement"; "MoonBoard OR Kilter finger force peer-reviewed"; "session RPE climbers validity bouldering"; "Fuss Niegl instrumented climbing holds"; "MoonBoard grade prediction"; "hand hold force % body weight overhanging wall"

---

## 1. Do load, or changes in load, predict finger and pulley injury in climbers?

### Takeaway

**No climbing study has tested load spikes or acute:chronic ratios. None has followed load prospectively against finger injury.** The best evidence is cross-sectional or a 12-month prospective cohort with a single baseline. Volume, grade, years climbing, hangboard and campus board use each show associations, but these are weak, inconsistent and often point in opposite directions across studies. Three findings are consistent: previous injury predicts re-injury, overuse outnumbers acute injury in the fingers (about 2:1), and bouldering dominates where finger injuries happen. The 2026 study of 488 climbers exists and has been verified. It has no uninjured controls, so it cannot give risk, and it found that **weekly climbing hours did not differ between finger-injury types**.

### Cited Findings

**The 2026 study of 488 climbers (verified, full text read)**

- Schöffl VR, Heyer L, Klinder A, Iruretagoiena X, Lutter C. "Training composition and finger injuries in sport climbing: a 6-year multicenter registry analysis of 488 climbers." _Front Sports Act Living_ 2026, DOI 10.3389/fspor.2026.1994765. — [PMC13793008](https://pmc.ncbi.nlm.nih.gov/articles/PMC13793008/)
- Design: cross-sectional registry at two German referral clinics (Bamberg, Rostock), 2017–2022, using a validated 8-page questionnaire. Only injured climbers were included.
- Cohort: 488 climbers (372 male, 115 female), mean age 31.4 years, mean climbing 9.4 ± 7.3 h/week, mean boulder level V6.6 ± 3.8.
- Diagnoses: pulley 34.2%, capsulitis 28.1%, tenosynovitis 26.2%, lumbrical tear 8.0%, epiphyseal fracture 3.5%. **68% chronic overload, 32% acute.**
- Activity at injury: bouldering 49.0% vs rope 31.2% (1.6×).
- 29.9% had a previous finger injury.
- 36.1% used a campus board. Preferred grip: crimp 40%, open 30%, slope 12%.
- "Differences in climbing volume (pure climbing hours per week) did not differ significantly between injury types." Among campus-board users, campus hours did not differ between injury types either.
- Campus board use: fewer capsulitis cases, more lumbrical tears (χ² p = 0.013). Only 5% of lumbrical injuries happened on the campus board, and the authors suspect athlete profile, not cause.
- Strength training: fewer capsulitis cases (column-wise test only; overall p > 0.05).
- Coach: more epiphyseal and lumbrical injuries, read as selection.
- **"The absence of a structured written training plan was associated with significantly more pulley injuries."**
- The authors' own words on bouldering: "this finding describes the distribution among injured climbers rather than relative risk."
- They write: "Even rudimentary planning tools such as a session log of climbing minutes, perceived effort and finger-loading volume could provide coaches and athletes with a tractable basis for load management", and call for prospective studies. — [PMC13793008](https://pmc.ncbi.nlm.nih.gov/articles/PMC13793008/)

**Prospective cohorts**

- **van Middelkoop et al. 2015**, _Int J Sports Med_, DOI 10.1055/s-0035-1547224. 426 recreational indoor climbers followed for one year after a baseline questionnaire.
  - Incidence 42.4%, **13 injuries/1,000 h**; the finger was the most common site (36.0%).
  - Risk factors: age OR 1.03; cooling down OR 2.02; **campus board OR 2.48 (1.23–5.02)**; middle-finger strength OR 1.12; **previous injury OR 3.05 (2.01–4.83)**.
  - Source: [Europe PMC abstract](https://europepmc.org/search?query=DOI%3A10.1055%2Fs-0035-1547224)
- **Auer et al. 2021**, _Wilderness Environ Med_, DOI 10.1016/j.wem.2021.02.002. 507 indoor boulderers with monthly questionnaires for 12 months.
  - 222 (44%) had 305 injuries. 63% were upper-extremity and 78% were UIAA grade 1.
  - Lower-extremity injuries were more severe (OR 2.23) and more often from falls.
  - The abstract gives no load or volume risk factor.
  - Source: [Europe PMC abstract](https://europepmc.org/search?query=DOI%3A10.1016%2Fj.wem.2021.02.002)
- **Schöffl, Schöffl, Jones et al. 2025**, _BMJ Open SEM_, DOI 10.1136/bmjsem-2024-002212. Prospective clinic surveillance of under-18s, 2017–2020: 137 injuries in 95 patients.
  - 51.8% chronic. PPSI (finger growth-plate stress injury) made up 45.3% of injuries.
  - The hypothesis that PPSI correlates with training hours is stated, but the abstract reports only that females had more training hours and campus use.
  - The authors recommend "monitoring the load, ensuring adequate recovery".
  - Source: [PMC11848689](https://pmc.ncbi.nlm.nih.gov/articles/PMC11848689/)
- **Schöffl, Hoffmann & Küpper 2013**, _Wilderness Environ Med_. 515,337 electronically logged gym visits over 5 years: **0.02 acute injuries/1,000 h**. Only acute injuries were counted, so overuse is invisible here. — [Europe PMC](https://europepmc.org/search?query=DOI%3A10.1016%2Fj.wem.2013.03.020)

**Cross-sectional and retrospective studies of load-type variables**

- **Woollings, McKay & Emery 2015 (systematic review)**, _BJSM_, DOI 10.1136/bjsports-2014-094372. 19 studies and 35 candidate factors.
  - "Age, increasing years of climbing experience, highest climbing grade achieved (skill level), high climbing intensity score (CIS) and participating in lead climbing are potential risk factors."
  - Prevention measures were inconclusive. The authors call for prospective, high-quality studies.
  - Source: [Europe PMC](https://europepmc.org/search?query=DOI%3A10.1136%2Fbjsports-2014-094372)
- **Woollings et al. 2015 (youth)**, _BJSM_, DOI 10.1136/bjsports-2014-094067. 116 climbers aged 11–19.
  - 4.44 injuries/1,000 h. Overuse was the main mechanism (42%); hands and fingers were 21%.
  - Risk factors: age 15–19 vs 11–14 OR 11.30; injury in another sport OR 6.46; taping OR 5.09.
  - No volume variable was significant in the abstract.
  - Source: [Europe PMC](https://europepmc.org/search?query=DOI%3A10.1136%2Fbjsports-2014-094067)
- **Logan et al. 2004 (before 2010; included because it defines the CIS)**, _BJSM_. 545 members of the Climbers' Club.
  - The CIS combines grades with years spent at each grade.
  - "The climbing intensity scores were significantly higher in the injury group." The CIS is the only grade × time exposure score in the injury literature.
  - Abstract only; the PDF-only full text with the formula was not opened.
  - Source: [PMC1724952](https://pmc.ncbi.nlm.nih.gov/articles/PMC1724952/)
- **Neuhof et al. 2011**, _Int J Sports Med_. 1,962 climbers, retrospective, **acute** injuries only: 0.2 per 1,000 h. Years of experience, difficulty level, and weekly hours in summer and winter all correlated with injury rate (p < 0.01). — [Europe PMC](https://europepmc.org/search?query=DOI%3A10.1055%2Fs-0031-1279723)
- **Grønhaug 2018**, _BMJ Open SEM_, DOI 10.1136/bmjsem-2018-000406 (full text read). 667 climbers, web survey; chronic injuries in the past 6 months.
  - Fingers were 41.3% of chronic injuries.
  - By bouldering grade, the share of injuries in the fingers rose from 24.7% (recreational, f4–5+) to 46.8% (intermediate, 6A–6C+), 42.7% (7A–7C) and 52% (7C+–8A+).
  - Injury prevalence did not rise steadily with level (males on route grades: intermediate 62%, elite 52%).
  - Source: [PMC6059297](https://pmc.ncbi.nlm.nih.gov/articles/PMC6059297/)
- **Grønhaug 2019**, _BMJ Open SEM_, DOI 10.1136/bmjsem-2018-000437 (full text read). Same sample: "no associations between level of climbing, chronic injuries or training volume and BMI." — [PMC6326274](https://pmc.ncbi.nlm.nih.gov/articles/PMC6326274/)
- **Sjöman, Grønhaug & Julin 2023**, _Wilderness Environ Med_, DOI 10.1016/j.wem.2023.06.004. 434 Finnish climbers.
  - Regular fingerboard training was not associated with finger pain or injury overall.
  - With ≥6 years of climbing it was **negatively** associated (χ² = 4.57, p = 0.03, n = 200).
  - In men with <6 years who climb 7a or harder it was **positively** associated (χ² = 4.61, p = 0.03, n = 75).
  - The authors: climbers with fewer years "should be cautious with their training loads".
  - Source: [Europe PMC](https://europepmc.org/search?query=DOI%3A10.1016%2Fj.wem.2023.06.004)
- **den Hengst et al. 2026**, _BMJ Open SEM_, DOI 10.1136/bmjsem-2026-003239 (full text read). 745 recreational climbers; multivariable logistic regression.
  - 77% reported at least one injury; 70% of these involved the fingers or hand, and 47% were pulley injuries.
  - **Fingerboard use OR 1.98**; 4–10 years of experience OR 3.61; >11 years OR 3.07; male OR 1.98.
  - **Campus board OR 0.49**; elite boulderers (≥V10) **OR 0.20**.
  - Session duration, weekly frequency and grade were significant only in univariate analysis.
  - Source: [PMC13052765](https://pmc.ncbi.nlm.nih.gov/articles/PMC13052765/)
- **Grønhaug, Slagel & Saeterbakken 2026**, _Front Sports Act Living_, DOI 10.3389/fspor.2026.1886526. 417 climbers, adjusted for training and climbing frequency.
  - **Higher ability OR 2.10 (1.33–3.30)** for current injury.
  - Low-energy-availability (LEA) symptom burden OR 1.38.
  - Source: [PMC13526988](https://pmc.ncbi.nlm.nih.gov/articles/PMC13526988/)
- **Hlebš & Brezovar 2026**, _J Sports Med Phys Fitness_. 191 Slovenian federation climbers: 5.2 injuries/1,000 h. Injury count correlated **weakly** with weekly hours (ρ = 0.20) and with difficulty (ρ = 0.20). — [Europe PMC](https://europepmc.org/search?query=DOI%3A10.23736%2Fs0022-4707.25.17607-x)
- **Barrile et al. 2022**, _Wilderness Environ Med_. US competitive youth: 2.7 injuries/1,000 h. Risk factors: bouldering more than lead, climbing while in pain, taping, **more hours per session and per year**, higher bouldering grade, and unsupervised climbing. — [Europe PMC](https://europepmc.org/search?query=DOI%3A10.1016%2Fj.wem.2021.09.005)

**Reviews and incidence**

- **Jones & Johnson 2016**, _Curr Sports Med Rep_: fingers are the most common site, "previous injury a significant risk factor for reinjury", and annular pulleys are the most commonly injured structure. — [Europe PMC](https://europepmc.org/search?query=DOI%3A10.1249%2Fjsr.0000000000000304)
- **Jones, Schöffl & Johnson 2018**, _Curr Sports Med Rep_: pooled incidence **2.71 ± 4.49 per 1,000 h** across 8 studies. — [Europe PMC](https://europepmc.org/search?query=DOI%3A10.1249%2Fjsr.0000000000000534)
  - The earlier note quoted 5.81/1,000 h from the eprint version of this review. The published abstract says 2.71 ± 4.49, so the two **conflict**; the published abstract should take precedence.
- **Schöffl et al. 2015**, _Wilderness Environ Med_: 911 injuries, 2009–2012. 52% were finger injuries, pulley injuries the most common, and 531 of 911 were overstrain. — [Europe PMC](https://europepmc.org/search?query=DOI%3A10.1016%2Fj.wem.2014.08.013)
- **Lutter, Schöffl et al. 2020** (Swiss Med Wkly): pulley injuries were 12.3% of 633 injuries. Taken from the prior notes and not re-read in this pass. — [Swiss Med Wkly](https://www.smw.ch/index.php/smw/article/download/1599/2082/5520)
- **Saeterbakken et al. 2024 review**, _Sports Med Open_: "fingerboard and campus board training should be limited in lower-graded climbers." This is expert inference, not data. — [PMC10798940](https://pmc.ncbi.nlm.nih.gov/articles/PMC10798940/)
- **Kornienko et al. 2026**, _Sports Health_, narrative review (SORT C): hangboarding is a plausible but unproven way to prevent proximal overuse injuries. — [Europe PMC](https://europepmc.org/search?query=DOI%3A10.1177%2F19417381261486277)

**Acute:chronic ratios and load spikes in climbing**

- Jones, Sharples & Johnson's 2018 IRCRA conference paper (unpublished, full text read):
  - It cites Gabbett's finding that acute:chronic differences predict injury in other sports.
  - It calls current climbing exposure methods "likely to introduce significant measurement error". The UIAA default of 2 h per indoor day is one example.
  - It recommends recording "Acute & chronic load" as a measure of risk.
  - **It reports no data.**
  - Source: [Leeds Beckett eprint 5199](https://eprints.leedsbeckett.ac.uk/5199/)
- Searches 2 and 10 returned no climbing study of ACWR, load spikes or sRPE-based injury risk.

### Inferences

- An ACWR-style comparison for Rivet has **no climbing validation**. It can only be borrowed from team sports, and Rivet's report already notes that the ACWR is disputed even there.
- Volume shows weak and inconsistent associations:
  - Positive: Neuhof (acute injuries), Barrile, and Hlebš (ρ 0.20).
  - Null: Grønhaug 2019; Schöffl 2026 between injury types.
  - So "more hours → more finger injury" is at best weak.
- Grade and level conflict: Woollings and Grønhaug 2026 find risk going up with grade, while den Hengst finds ≥V10 protective and Grønhaug 2018 finds no gradient. A plausible reading is that higher grade means more finger exposure, but elite climbers have adapted tissue and survivor bias.
- Hangboard use conflicts as well. Sjöman suggests the sign depends on years of adaptation: harmful when someone is strong for their years, neutral or protective with ≥6 years. This fits the slow adaptation of connective tissue in the prior notes. It is also the best existing climbing argument for a **slow chronic baseline** and for worrying about _rapid_ rises in finger load in less experienced climbers. That argument is mechanistic, though, not a demonstrated spike effect.
- The only evidence that bears on Rivet's own purpose is Schöffl 2026's "no written plan → more pulley injuries". Its authors suggest that logging minutes, effort and finger-loading volume could help. That supports _logging and planning_, not any particular threshold.

### Gaps

- No prospective climbing study links week-to-week finger load to finger injury.
- No study of acute:chronic ratios or load spikes in climbers was found.
- No study separates board climbing (MoonBoard, Kilter, Tension) as an exposure. Schöffl 2026 has bouldering vs rope only.
- Logan 2004: the full CIS formula was not read (PDF only).
- The CLIMB cohort (Edlund 2023 protocol; 2-year prospective, overuse injuries in Swedish climbers) has published only baseline cross-sections so far ([Identeg 2024, PMC10863219](https://pmc.ncbi.nlm.nih.gov/articles/PMC10863219/)). No longitudinal load–injury results had appeared by Dec 2026.
- The table data for Woollings 2015, van Middelkoop 2015 and Auer 2021 was read only as abstracts. Auer's full risk-factor tables were not accessed.

---

## 2. How intense is a climbing session, and how has that been measured? (sRPE, HR/VO2, time on the wall, hold forces)

### Takeaway

- No climbing-specific validation of **session-RPE** exists.
- Single-ascent RPE tracks physiology only moderately (R² 0.14–0.45), and well only in advanced climbers.
- HR and VO2 rise with wall angle and speed, but HR misreads climbing's mostly isometric forearm load. Researchers explicitly say HR, lactate and gas-exchange thresholds have not worked for controlling climbing intensity.
- The most direct measures are instrumented holds (contact time, force, impulse) and time-motion analysis. These show the following:
  - Boulder attempts last about 20–40 s, and the hands grip almost continuously.
  - Better climbers put less force on the holds, more on the feet, and spend less time on each hold.
  - Steeper walls move load from feet to hands.

### Cited Findings

**RPE and sRPE**

- **Gajdošík, Baláš & Draper 2020**, _Front Psychol_, DOI 10.3389/fpsyg.2020.00997 (full text read). 42 climbers (lower-grade, intermediate and advanced, 14 each) climbed the same route on a treadwall and on a wall at height.
  - "RPE and physiological variables demonstrated a moderate relationship (R² = 0.14–0.45)." RPE vs HR: R² = 0.17–0.29.
  - "RPE appeared to be a good proxy measure of the physiological demands for advanced climbers but not for intermediate and lower-grade climbers… may perhaps overestimate actual exercise intensity."
  - Source: [PMC7289971](https://pmc.ncbi.nlm.nih.gov/articles/PMC7289971/)
- **Baláš, Gajdošík, Giles & Fryer 2021**, _Front Physiol_, DOI 10.3389/fphys.2021.792376.
  - "It has not proved effective to control intensity using measures typical of other sports, such as gas exchange thresholds, heart rate, or blood lactate."
  - The critical angle (a critical-power analogue) was −2.5 ± 3.8° (slightly overhanging) on a treadwall, model R² 0.99.
  - 2° below the critical angle, climbers lasted 20 min at RPE 12.1. 2° above it they failed after 15.9 min at RPE 16.4.
  - Source: [PMC8766676](https://pmc.ncbi.nlm.nih.gov/articles/PMC8766676/)
- Search 10 (sRPE / internal load × climbing) returned no climbing validation study. A general web search also found none. — [web search summary; general sRPE review PMC5673663](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5673663/)

**Heart rate and VO2 by wall angle, speed and ability**

- **Baláš et al. 2014**, _ScientificWorldJournal_, DOI 10.1155/2014/678387 (full text read). 26 men climbed at 90° and 105° at 25 moves/min.
  - VO2 and HR rose with inclination. Peak VO2 was 40.3 ± 3.5 mL·kg⁻¹·min⁻¹.
  - Ability correlated negatively with VO2 and HR: at 105°, r = −0.84 for VO2 and −0.78 for HR ("increased exercise economy").
  - Source: [PMC3921997](https://pmc.ncbi.nlm.nih.gov/articles/PMC3921997/)
- **Gajdošík et al. 2022**, _IJSPP_, DOI 10.1123/ijspp.2021-0110. 32 climbers: each +1 m/min of ascent speed added 2.4 mL·kg⁻¹·min⁻¹ of VO2 and lowered finger-flexor StO2 (muscle oxygen saturation) by 1.3%. To load the forearm locally, the authors suggest "manipulation of wall angle or reduction of hold size". — [Europe PMC](https://europepmc.org/search?query=DOI%3A10.1123%2Fijspp.2021-0110)
- **Limonta et al. 2018**, _Eur J Appl Physiol_. The HR–VO2 relationship differs between climbing and cycling, so "care should be taken when energy expenditure during climbing is estimated from the fH vs VO2 relationship determined in the laboratory." — [Europe PMC](https://europepmc.org/search?query=DOI%3A10.1007%2Fs00421-017-3779-6)
- **Fryer et al. 2013**, _Scand J Med Sci Sports_. 21 advanced climbers on routes at their limit: no VO2 or lactate difference between lead and top rope, and HR higher only near the top on lead. HR carries a psychological component. — [Europe PMC](https://europepmc.org/search?query=DOI%3A10.1111%2Fj.1600-0838.2011.01432.x)
- **Ferrara, Becker & Seifert 2020 (preprint, not peer-reviewed)**, medRxiv. 7° overhanging treadwall at IRCRA 9.
  - Advanced climbers produced 5.6 N/kg finger force vs 3.2 N/kg for novices.
  - After the protocol, novices lost 31% of force; advanced climbers +1.5%.
  - Source: [Europe PMC](https://europepmc.org/search?query=DOI%3A10.1101%2F2020.04.27.20077560)

**Time on the wall and work:rest in bouldering**

- **White & Olsen 2010**, _J Strength Cond Res_. 6 elite competitors: 3.0 attempts per problem, **28.9 ± 10.8 s per attempt**, 114 s rest between attempts, **7.9 s gripping each hold and 0.5 s between holds**. Forearm work:rest was ~13:1 during an attempt and ~1:4 across attempts. — [Europe PMC](https://europepmc.org/search?query=DOI%3A10.1519%2Fjsc.0b013e3181cf75bd)
- **Mckellar, Coates, Cohen & Burr 2023**, _J Hum Kinet_ (full text read). IFSC World Cup bouldering finals.
  - Mean attempt 19 ± 18 s (range 1–125). **An attempt that topped took 40 ± 18 s.**
  - Cumulative attempt time without a top was 88 ± 31 s over 5.4 ± 2.2 attempts.
  - 2.3 attempts per top.
  - Slab boulders had longer climbing time (92 vs 65 s cumulative).
  - Earlier studies are summarised as 15–30 s attempts, 27–115 s rests, and 34–41 s for a topping attempt.
  - Source: [PMC10170546](https://pmc.ncbi.nlm.nih.gov/articles/PMC10170546/)
- **Donath, Roesner, Schöffl & Gabriel 2013**, _Scand J Med Sci Sports_. 28 sport climbers, video analysis:
  - Overall hand work-relief ratio 5:1. Load-application time was left 47% vs right 53%.
  - Higher level meant more symmetric loading (r = −0.42).
  - Framed as a possible "link to overuse-induced injuries", not tested.
  - Source: [Europe PMC](https://europepmc.org/search?query=DOI%3A10.1111%2Fj.1600-0838.2011.01399.x)

**Instrumented holds and force on holds**

- **Donath & Wolf 2015**, _J Appl Biomech_. 11 Swiss elite climbers on 4 instrumented holds (2 crimps, an undercling, a sloper).
  - Walls were set steeper for men (25–35°) than women (20–30°) "to ensure comparable relative intensity".
  - Contact time, max and mean resultant force, impulse and load changes all had acceptable to good between-trial reliability.
  - Variability is higher on unfamiliar (onsight) problems than on rehearsed (redpoint) ones.
  - Source: [Europe PMC](https://europepmc.org/search?query=DOI%3A10.1123%2Fjab.2015-0019)
- **Fuss & Niegl** (book chapters; seen only as search snippets, not opened):
  - Experienced climbers show shorter contact time, lower hold force, lower impulse and higher friction.
  - Training lowers contact time, mean and max force, and impulse.
  - Higher climbing speed brings higher finger reaction forces and shorter contact.
  - Treat these as unverified. — [Springer chapter listing](https://link.springer.com/chapter/10.1007/978-2-287-09413-2_3) (404 on fetch); [Taylor & Francis chapter](https://www.taylorfrancis.com/chapters/edit/10.1201/9781439828427-118/fully-instrumented-climbing-wall-performance-analysis-route-grading-vector-diagrams-preliminary-study-fuss-niegl)
- **Fuss, Weizman, Niegl & Tan 2020**, _Front Psychol_. Instrumented hold in a bouldering route, 22 climbers: friction coefficient from 0.53 (Teflon) to 0.84 (rubber). — [PMC7088443](https://pmc.ncbi.nlm.nih.gov/articles/PMC7088443/)
- **Seifert et al. 2024**, _Sports Biomech_. 41 instrumented holds on a 6b route (IRCRA 13), 44 competitors: per-hold contact time picks out the crux points, and the fastest climbers at the cruxes had the shortest total time. — [Europe PMC](https://europepmc.org/search?query=DOI%3A10.1080%2F14763141.2020.1830161)
- **Bonelli et al. 2026**, _Eur J Appl Physiol_, DOI 10.1007/s00421-025-06047-y (full text read). 14 climbers (IRCRA 11–23), triaxial sensor holds, static stances at +5°, 0° and −5°.
  - "Greater steepness corresponds to a significant increase in HAND (mean diff.: 4–17%, p < 0.001)" of body weight, and a 3–12% BW decrease on the feet.
  - The straight-arm (DOWN) stance put 23–32% BW more on the hand than the bent-arm stance.
  - Source: [PMC13236747](https://pmc.ncbi.nlm.nih.gov/articles/PMC13236747/)
- **Baláš et al. 2014**, _J Hum Kinet_, DOI 10.2478/hukin-2014-0112 (full text read). 11 women with Pedar insoles at 85°, 90° and 98°.
  - The foot force–time integral **decreased with steepness** (p < 0.001).
  - Intermediate climbers loaded the feet more than novices and had lower VO2 and HR. Foot force–time integral vs VO2: R = −0.72.
  - Source: [PMC4327382](https://pmc.ncbi.nlm.nih.gov/articles/PMC4327382/)
- **Noé, Quaine & Martin 2001** (before 2010), _Gait Posture_: on an overhanging wall, the quadrupedal stance is "characterised by a significant involvement of the arms". — [Europe PMC](https://europepmc.org/search?query=DOI%3A10.1016%2Fs0966-6362%2800%2900098-9)
- **Vigouroux et al. 2019**, _J Sports Sci_: the number of pull-ups, power and work fell significantly as holds shrank from 22 to 10 mm, through finger-flexor fatigue. The authors see this as "useful for quantifying training loads more accurately". — [Europe PMC](https://europepmc.org/search?query=DOI%3A10.1080%2F02640414.2018.1532546)
- **Abreu et al. 2019**, _Sports Biomech_: on an instrumented campus board, peak force had ICC > 0.88 and SEM < 5%; impulse had ICC > 0.90. — [Europe PMC](https://europepmc.org/search?query=DOI%3A10.1080%2F14763141.2018.1456558)

**Recovery after bouldering**

- **Gáspari et al. 2024**, _Front Sports Act Living_ (full text skimmed): recovery markers (handgrip and others) after a national boulder championship. It does not use sRPE. — [PMC10885134](https://pmc.ncbi.nlm.nih.gov/articles/PMC10885134/)

### Inferences

- A board try is short and continuous for the fingers. About 20–40 s, with hands on holds ~94% of the attempt (7.9 s grip vs 0.5 s reach, White & Olsen), is in the range of two to four 10 s hangs, with no rest inside.
- Steeper boards move load from feet to hands. Bonelli's 4–17% BW covers only ±5°; MoonBoards are 25° or 40° overhanging, so the shift there is larger, but by an unmeasured amount.
- "Same problem, stronger climber, less finger force" has support from four directions: economy (Baláš 2014), foot loading (Baláš foot study), hold force and impulse (Fuss snippets) and fatigue (Ferrara preprint). An absolute-grade score therefore overstates the finger load of a strong climber on an easy problem.
- Because RPE is unreliable below the advanced level and sRPE is unvalidated, an objective count (tries × grade) is easier to defend for Rivet than asking for RPE.

### Gaps

- No data on finger force or contact time for **MoonBoard, Kilter or Tension** problems.
- No hand-force data above 5° overhang with dynamic moves.
- Fuss & Niegl numbers were not read in full.
- Watts' climbing physiology work (e.g. the 2004 review) and Draper's other climbing-load work were not retrieved in this pass. Nothing is claimed from them.

---

## 3. Grade and intensity: grade conversions, and how much a grade step adds

### Takeaway

- The IRCRA reporting scale (Draper et al. 2015) puts every system on a 1–33 integer scale.
- Each **Font** step is roughly one IRCRA unit. One **V** grade covers ~1–2 units: V4 = 18 → V10 = 25, so ~1.17 units per V grade over that range.
- MoonBoard grades are Font. Collapsing them to V throws away resolution (6B and 6B+ are both V4).
- No study measures how much finger force or load one grade step adds on a board.
- The only per-grade numbers are practitioner strength-by-grade data (~3% more finger strength per V grade, from the prior notes) and crowd-sourced grades that are noisy by about ±1 grade.

### Cited Findings

- **Draper, Giles, Schöffl, Fuss et al. 2015/2016 (IRCRA position statement)**, _Sports Technology_ 8(3–4):88–94, DOI 10.1080/19346182.2015.1107081. A universal numeric reporting scale plus reporting standards (training volume, years, indoor/outdoor). The original full text was not opened (HAL was bot-blocked). — [Derby repository record](https://repository.derby.ac.uk/item/9252w/comparative-grading-scales-statistical-analyses-climber-descriptors-and-ability-grouping-international-rock-climbing-research-association-position-statement)
- The IRCRA table as reproduced in **Saul et al. 2019**, _J Exerc Sci Fit_ (systematic review; table read from the PMC XML) — [PMC6527913](https://pmc.ncbi.nlm.nih.gov/articles/PMC6527913/):

  | IRCRA | Font   | V   | French |
  | ----- | ------ | --- | ------ |
  | 15    | 6A     | V2  | 6c     |
  | 16    | 6A+    |     | 6c+    |
  | 17    | 6B     | V3  | 7a     |
  | 18    | 6B+    | V4  | 7a+    |
  | 19    | 6C/6C+ | V5  | 7b     |
  | 20    |        | V6  | 7b+    |
  | 21    | 7A+    | V7  | 7c     |
  | 22    | 7B     | V8  | 7c+    |
  | 23    | 7B+    |     | 8a     |
  | 24    | 7C     | V9  | 8a+    |
  | 25    | 7C+    | V10 | 8b     |
  | 26    | 8A     | V11 | 8b+    |
  | 27    | 8A+    | V12 | 8c     |
  | 28    | 8B     | V13 | 8c+    |
  | 29    | 8B+    | V14 | 9a     |
  - Ability groups for men: intermediate 10–17, advanced 18–23, elite 24–27, higher elite 28+. Women: advanced from 15, elite from 21, higher elite from 27.
  - The table's merged cells make the exact rows for 6C+ and 7A uncertain; check them against the original PDF.

- **Jones, Sharples & Johnson 2018** (conference, full text read):
  - Proposed amendments to the IRCRA scale.
  - Under the original scale, British technical grade 6a could map to IRCRA 13–17, so the conversion error matters for some systems.
  - Recommends that load estimates control for "performance standard" and the "frequency and nature of ascents" so that "training load ratios" can be calculated.
  - Source: [eprint](https://eprints.leedsbeckett.ac.uk/5199/1/ImprovingDesignCharacteristictoEstimateLoadforFutureRockClimbingStudiesAM-JONES.pdf)
- Ability vs physiological cost of a fixed route: r = −0.82 to −0.84 (VO2) and −0.66 to −0.78 (HR). Grade is relative to the climber. — [Baláš 2014, PMC3921997](https://pmc.ncbi.nlm.nih.gov/articles/PMC3921997/)
- Lattice practitioner data (from the prior notes): two-arm added load rises from +19.0 kg (V1–V4) to +52.9 kg (V12+). That is the basis of the draft's "~3% per V grade". — [Lattice blog](https://latticetraining.com/blog/lattice_data_finger_strength_grades)
- Crowd-sourced MoonBoard grades: the best model predicts the user-consensus grade with **MAE 0.87 and RMSE 1.12 grades** on the 2016, 2017 and 2019 boards. Grading is called "a difficult and often biased task". This is an arXiv preprint, not peer-reviewed. — [Petashvili & Rodda 2023, arXiv 2311.12419](https://arxiv.org/abs/2311.12419v1)
- A practical sign of grade noise across boards: Donath & Wolf set different wall angles for men and women "to ensure comparable relative intensity". — [Europe PMC](https://europepmc.org/search?query=DOI%3A10.1123%2Fjab.2015-0019)

### Inferences

- The draft's 1.065 per V grade is equivalent to about **1.056 per IRCRA unit** (≈ 1.065^(6/7), using V4 = 18 → V10 = 25; my arithmetic). Scoring by Font, mapped to IRCRA, would keep the half-grade information MoonBoard records.
- Draft values (my arithmetic): V0 = 23.3, V4 = 30, V7 = 36.2, V10 = 43.8, V13 = 52.8. The ratio from easiest to hardest is modest (V13 is 1.76× V4). That fits the fact that the absolute force a climber puts through the fingers rises with strength only slowly, by ~1.4× from V1–V4 to V12+ in Lattice's total load for a 70 kg climber.
- **There is no peer-reviewed number for the grade-step factor.** The slope is set by practitioner data, and grade noise (~±1) is as large as one or two steps. Fine tuning of the exponent cannot be evidenced.

### Gaps

- The original IRCRA PDF was not opened; the table is from a secondary reproduction.
- No study relates the grade of a board problem to measured finger force, hold size or hand-force share.
- No peer-reviewed study of MoonBoard or Kilter grade reliability.

---

## 4. Board-specific studies (MoonBoard, Kilter, system boards) and validated climbing load monitoring

### Takeaway

I found **no peer-reviewed study that measures load, finger force, physiology or injury on a MoonBoard, Kilter or Tension board**. Peer-reviewed mentions are incidental. **No climbing-specific load metric has been validated against injury or adaptation.** Validated _tests_ exist (critical force, critical angle, instrumented-hold reliability), but no session-load _score_ does.

### Cited Findings

- Gilmore et al. 2024 mention boards only in passing: "MoonBoard, Tension Board, Kilter Board) that allow for a higher level of standardization than is possible through climbing alone". — [PMC11576708](https://pmc.ncbi.nlm.nih.gov/articles/PMC11576708/)
- Closest training study on a system-style board: **Stien et al. 2021**, _JSSM_. 16 advanced to elite climbers did 5 weeks of campus board training, 2 vs 4 sessions per week.
  - 2 per week improved bouldering performance (ES 2.59). 4 per week improved jug max force and RFD (rate of force development).
  - There were no differences between the training groups.
  - Source: [PMC8256519](https://pmc.ncbi.nlm.nih.gov/articles/PMC8256519/)
- Validated climbing measures:
  - **Critical force and W′ on a hangboard** (prior notes, Giles 2019/2021).
  - **Critical angle** on a treadwall, model R² 0.99, agreement with the muscle-oxygenation breakpoint ICC 0.80. — [PMC8766676](https://pmc.ncbi.nlm.nih.gov/articles/PMC8766676/)
  - **Instrumented-hold metrics**: reliable between trials. — [Donath & Wolf 2015](https://europepmc.org/search?query=DOI%3A10.1123%2Fjab.2015-0019)
  - **Campus board kinetics**: ICC > 0.88. — [Abreu 2019](https://europepmc.org/search?query=DOI%3A10.1080%2F14763141.2018.1456558)
- Exposure scores used in injury research:
  - The **Climbing Intensity Score** (Logan 2004), flagged as a risk factor in the Woollings 2015 review. — [PMC1724952](https://pmc.ncbi.nlm.nih.gov/articles/PMC1724952/); [Woollings SR](https://europepmc.org/search?query=DOI%3A10.1136%2Fbjsports-2014-094372)
  - Hours per 1,000 h, which Jones et al. call imprecise. — [eprint](https://eprints.leedsbeckett.ac.uk/5199/)
- Schöffl 2026: bouldering is the activity in 49% of finger injuries in the registry, but board climbing is not recorded separately. — [PMC13793008](https://pmc.ncbi.nlm.nih.gov/articles/PMC13793008/)

### Inferences

- A board score in Rivet would be a **design construct**, not a validated metric. The defensible way to present it is the same as for the hangboard score: "load handled, compared with your own norm".

### Gaps

- No board-specific physiology, force or injury data.
- Kilter and Tension app statistics were not studied (out of scope; see `climbing_apps_load.md`).

---

## 5. Source table, and recommendations for the board score and the injury wording

### Takeaway

Of the draft's four parts:

- **The structure** (per try × grade factor × failure factor) is reasonable and close to what the evidence can support.
- **The 30-point base** is a plausible upper-middle estimate; my own estimate gives 15–35 points.
- **The 0.6 failure factor** is within range, but competition timing points nearer 0.4–0.5 for duration alone.
- **The 1.065 per V grade** has no peer-reviewed support. It should at least run on Font/IRCRA steps.

The injury wording must not imply that load spikes predict finger injury: no climbing data says so.

### Cited Findings — source table

Read level: **Full** = full text read; **Abs** = abstract only; **Snip** = search snippet only; **2°** = through a secondary source. Relevance to the three objectives: a = load → injury, b = board scoring, c = validated monitoring.

| #   | Authors                                        | Year      | Journal                      | DOI / URL                                                                                                                                                                                     | Design                                  | n              | Key numbers                                                                                                             | Read         | Relevance    |
| --- | ---------------------------------------------- | --------- | ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- | -------------- | ----------------------------------------------------------------------------------------------------------------------- | ------------ | ------------ |
| 1   | Schöffl, Heyer, Klinder, Iruretagoiena, Lutter | 2026      | Front Sports Act Living      | 10.3389/fspor.2026.1994765 · [PMC13793008](https://pmc.ncbi.nlm.nih.gov/articles/PMC13793008/)                                                                                                | Registry, cross-sectional, injured only | 488            | pulley 34.2%; 68% overuse; bouldering 49% vs rope 31%; volume n.s. across types; no written plan → more pulley injuries | Full         | a (high)     |
| 2   | Grønhaug                                       | 2018      | BMJ Open SEM                 | 10.1136/bmjsem-2018-000406 · [PMC6059297](https://pmc.ncbi.nlm.nih.gov/articles/PMC6059297/)                                                                                                  | Web survey                              | 667            | fingers 41.3% of chronic injuries; finger share 25%→47–52% by bouldering level                                          | Full         | a            |
| 3   | Grønhaug                                       | 2019      | BMJ Open SEM                 | 10.1136/bmjsem-2018-000437 · [PMC6326274](https://pmc.ncbi.nlm.nih.gov/articles/PMC6326274/)                                                                                                  | Web survey                              | 667            | no association of level, chronic injury, training volume, BMI                                                           | Full         | a            |
| 4   | Woollings, McKay, Emery                        | 2015      | BJSM                         | 10.1136/bjsports-2014-094372                                                                                                                                                                  | Systematic review                       | 19 studies     | risk: age, years, top grade, CIS, lead                                                                                  | Abs          | a            |
| 5   | Woollings, McKay, Kang, Meeuwisse, Emery       | 2015      | BJSM                         | 10.1136/bjsports-2014-094067                                                                                                                                                                  | Cross-sectional youth                   | 116            | 4.44/1,000 h; overuse 42%; age OR 11.3                                                                                  | Abs          | a            |
| 6   | van Middelkoop et al.                          | 2015      | Int J Sports Med             | 10.1055/s-0035-1547224                                                                                                                                                                        | Prospective 1 y                         | 426            | 13/1,000 h; campus OR 2.48; previous injury OR 3.05                                                                     | Abs          | a (high)     |
| 7   | Auer, Schöffl et al.                           | 2021      | Wilderness Environ Med       | 10.1016/j.wem.2021.02.002                                                                                                                                                                     | Prospective 12 mo                       | 507            | 44% injured; 63% upper extremity                                                                                        | Abs          | a            |
| 8   | Schöffl, Schöffl, Jones et al.                 | 2025      | BMJ Open SEM                 | 10.1136/bmjsem-2024-002212 · [PMC11848689](https://pmc.ncbi.nlm.nih.gov/articles/PMC11848689/)                                                                                                | Prospective clinic, <18                 | 95 (137 inj.)  | PPSI 45.3%; recommends load monitoring                                                                                  | Abs          | a            |
| 9   | Schöffl, Hoffmann, Küpper                      | 2013      | Wilderness Environ Med       | 10.1016/j.wem.2013.03.020                                                                                                                                                                     | Prospective gym logs                    | 515,337 visits | 0.02 acute/1,000 h                                                                                                      | Abs          | a (exposure) |
| 10  | Schöffl, Popp, Küpper, Schöffl                 | 2015      | Wilderness Environ Med       | 10.1016/j.wem.2014.08.013                                                                                                                                                                     | Prospective case series                 | 836 (911 inj.) | fingers 52%; 531/911 overstrain                                                                                         | Abs          | a            |
| 11  | Neuhof, Hennig, Schöffl, Schöffl               | 2011      | Int J Sports Med             | 10.1055/s-0031-1279723                                                                                                                                                                        | Retrospective web                       | 1,962          | 0.2/1,000 h acute; hours/week and grade correlate                                                                       | Abs          | a            |
| 12  | Jones, Johnson                                 | 2016      | Curr Sports Med Rep          | 10.1249/jsr.0000000000000304                                                                                                                                                                  | Critical review                         | —              | previous injury → reinjury; pulleys most common                                                                         | Abs          | a            |
| 13  | Jones, Schöffl, Johnson                        | 2018      | Curr Sports Med Rep          | 10.1249/jsr.0000000000000534                                                                                                                                                                  | Critical review                         | 8 studies      | 2.71 ± 4.49/1,000 h (conflicts with 5.81 in the eprint)                                                                 | Abs          | a            |
| 14  | Jones, Sharples, Johnson                       | 2018      | IRCRA Congress (unpublished) | [eprint 5199](https://eprints.leedsbeckett.ac.uk/5199/)                                                                                                                                       | Methods appraisal                       | —              | calls for acute & chronic load; amended IRCRA scale                                                                     | Full         | a, b, c      |
| 15  | Logan, Makwana, Mason, Dias                    | 2004      | BJSM                         | [PMC1724952](https://pmc.ncbi.nlm.nih.gov/articles/PMC1724952/)                                                                                                                               | Retrospective survey                    | 545            | CIS higher in the injured                                                                                               | Abs          | a, c         |
| 16  | Sjöman, Grønhaug, Julin                        | 2023      | Wilderness Environ Med       | 10.1016/j.wem.2023.06.004                                                                                                                                                                     | Web survey                              | 434            | fingerboard − with ≥6 y; + if <6 y and ≥7a (both p = 0.03)                                                              | Abs          | a (high)     |
| 17  | den Hengst, Powis, Cooper, Diamond, Tuaño      | 2026      | BMJ Open SEM                 | 10.1136/bmjsem-2026-003239 · [PMC13052765](https://pmc.ncbi.nlm.nih.gov/articles/PMC13052765/)                                                                                                | Surveys, multivariable                  | 745            | fingerboard OR 1.98; campus OR 0.49; ≥V10 OR 0.20                                                                       | Full         | a            |
| 18  | Grønhaug, Slagel, Saeterbakken                 | 2026      | Front Sports Act Living      | 10.3389/fspor.2026.1886526 · [PMC13526988](https://pmc.ncbi.nlm.nih.gov/articles/PMC13526988/)                                                                                                | Survey                                  | 417            | higher ability OR 2.10; LEA OR 1.38                                                                                     | Abs+         | a            |
| 19  | Hlebš, Brezovar                                | 2026      | J Sports Med Phys Fitness    | 10.23736/s0022-4707.25.17607-x                                                                                                                                                                | Survey                                  | 191            | 5.2/1,000 h; hours ρ 0.20; grade ρ 0.20                                                                                 | Abs          | a            |
| 20  | Barrile, Feng, Nesiama, Huang                  | 2022      | Wilderness Environ Med       | 10.1016/j.wem.2021.09.005                                                                                                                                                                     | Survey, youth comp                      | n/s            | 2.7/1,000 h; hours/session and per year; boulder > lead                                                                 | Abs          | a            |
| 21  | Saeterbakken et al.                            | 2024      | Sports Med Open              | 10.1186/s40798-024-00677-w · [PMC10798940](https://pmc.ncbi.nlm.nih.gov/articles/PMC10798940/)                                                                                                | Narrative review                        | —              | limit fingerboard/campus in lower grades (opinion)                                                                      | Full (grep)  | a            |
| 22  | Kornienko et al.                               | 2026      | Sports Health                | 10.1177/19417381261486277                                                                                                                                                                     | Narrative review                        | —              | hangboard prevention unproven (SORT C)                                                                                  | Abs          | a            |
| 23  | Identeg et al. (CLIMB)                         | 2024      | BMC Sports Sci Med Rehabil   | [PMC10863219](https://pmc.ncbi.nlm.nih.gov/articles/PMC10863219/)                                                                                                                             | Cohort baseline                         | 183 + 180      | no load–injury results yet                                                                                              | Abs          | a (gap)      |
| 24  | Gajdošík, Baláš, Draper                        | 2020      | Front Psychol                | 10.3389/fpsyg.2020.00997 · [PMC7289971](https://pmc.ncbi.nlm.nih.gov/articles/PMC7289971/)                                                                                                    | Crossover lab                           | 42             | RPE–physiology R² 0.14–0.45; valid only in advanced                                                                     | Full         | c (high)     |
| 25  | Baláš, Gajdošík, Giles, Fryer                  | 2021      | Front Physiol                | 10.3389/fphys.2021.792376 · [PMC8766676](https://pmc.ncbi.nlm.nih.gov/articles/PMC8766676/)                                                                                                   | Lab, treadwall                          | 27             | critical angle −2.5°; HR/lactate not effective for intensity                                                            | Abs+         | c            |
| 26  | Baláš, Panáčková, Strejcová et al.             | 2014      | ScientificWorldJournal       | 10.1155/2014/678387 · [PMC3921997](https://pmc.ncbi.nlm.nih.gov/articles/PMC3921997/)                                                                                                         | Lab                                     | 26             | VO2 and HR rise with angle; ability r = −0.84                                                                           | Full         | b, c         |
| 27  | Baláš, Panáčková, Jandová et al.               | 2014      | J Hum Kinet                  | 10.2478/hukin-2014-0112 · [PMC4327382](https://pmc.ncbi.nlm.nih.gov/articles/PMC4327382/)                                                                                                     | Lab, insoles                            | 11             | foot load falls with steepness; R = −0.72 with VO2                                                                      | Full         | b            |
| 28  | Gajdošík, Baláš, Krupková, Psohlavec, Draper   | 2022      | IJSPP                        | 10.1123/ijspp.2021-0110                                                                                                                                                                       | Lab                                     | 32             | +2.4 mL/kg/min VO2 per m/min                                                                                            | Abs          | c            |
| 29  | Limonta et al.                                 | 2018      | Eur J Appl Physiol           | 10.1007/s00421-017-3779-6                                                                                                                                                                     | Lab                                     | 13             | HR–VO2 differs from cycling                                                                                             | Abs          | c            |
| 30  | Fryer, Dickson, Draper et al.                  | 2013      | Scand J Med Sci Sports       | 10.1111/j.1600-0838.2011.01432.x                                                                                                                                                              | Lab/field                               | 21             | lead vs top rope: no VO2 difference; HR up near the top                                                                 | Abs          | c            |
| 31  | Ferrara, Becker, Seifert                       | 2020      | medRxiv (preprint)           | 10.1101/2020.04.27.20077560                                                                                                                                                                   | Lab                                     | 15             | 5.6 vs 3.2 N/kg; novices −31% force                                                                                     | Abs          | b            |
| 32  | White, Olsen                                   | 2010      | J Strength Cond Res          | 10.1519/jsc.0b013e3181cf75bd                                                                                                                                                                  | Time-motion                             | 6              | 28.9 s per attempt; 7.9 s per hold; 13:1 forearm                                                                        | Abs          | b (high)     |
| 33  | Mckellar, Coates, Cohen, Burr                  | 2023      | J Hum Kinet                  | [PMC10170546](https://pmc.ncbi.nlm.nih.gov/articles/PMC10170546/)                                                                                                                             | Video, World Cup                        | finals         | attempt 19 s; top 40 s; 2.3 attempts per top                                                                            | Full         | b (high)     |
| 34  | Donath, Roesner, Schöffl, Gabriel              | 2013      | Scand J Med Sci Sports       | 10.1111/j.1600-0838.2011.01399.x                                                                                                                                                              | Video                                   | 28             | work-relief 5:1; L/R 47/53%                                                                                             | Abs          | b, a         |
| 35  | Donath, Wolf                                   | 2015      | J Appl Biomech               | 10.1123/jab.2015-0019                                                                                                                                                                         | Instrumented holds                      | 11             | contact time, force, impulse reliable                                                                                   | Abs          | c            |
| 36  | Fuss, Weizman, Niegl, Tan                      | 2020      | Front Psychol                | [PMC7088443](https://pmc.ncbi.nlm.nih.gov/articles/PMC7088443/)                                                                                                                               | Instrumented hold                       | 22             | friction coefficient 0.53–0.84                                                                                          | Abs          | c            |
| 37  | Fuss, Niegl                                    | 2008–2010 | Book chapters                | [T&F](https://www.taylorfrancis.com/chapters/edit/10.1201/9781439828427-118/fully-instrumented-climbing-wall-performance-analysis-route-grading-vector-diagrams-preliminary-study-fuss-niegl) | Instrumented wall                       | small          | experts: lower force, impulse, contact time                                                                             | Snip         | b            |
| 38  | Seifert, Hacques, Rivet, Legreneur             | 2024      | Sports Biomech               | 10.1080/14763141.2020.1830161                                                                                                                                                                 | Instrumented holds                      | 44             | contact time picks out the crux                                                                                         | Abs          | c            |
| 39  | Bonelli et al.                                 | 2026      | Eur J Appl Physiol           | 10.1007/s00421-025-06047-y · [PMC13236747](https://pmc.ncbi.nlm.nih.gov/articles/PMC13236747/)                                                                                                | Lab, sensor holds                       | 14             | hand +4–17% BW with steepness (±5°)                                                                                     | Full         | b (high)     |
| 40  | Noé, Quaine, Martin                            | 2001      | Gait Posture                 | 10.1016/s0966-6362(00)00098-9                                                                                                                                                                 | Lab                                     | n/s            | arms carry more on overhangs                                                                                            | Abs          | b            |
| 41  | Vigouroux, Devise, Cartier, Aubert, Berton     | 2019      | J Sports Sci                 | 10.1080/02640414.2018.1532546                                                                                                                                                                 | Lab                                     | n/s            | work falls from 22→10 mm holds                                                                                          | Abs          | b            |
| 42  | Abreu et al.                                   | 2019      | Sports Biomech               | 10.1080/14763141.2018.1456558                                                                                                                                                                 | Reliability                             | 22             | campus board peak force ICC > 0.88                                                                                      | Abs          | c            |
| 43  | Stien et al.                                   | 2021      | J Sports Sci Med             | 10.52082/jssm.2021.438 · [PMC8256519](https://pmc.ncbi.nlm.nih.gov/articles/PMC8256519/)                                                                                                      | RCT                                     | 16             | 2 vs 4 campus sessions per week: no difference between groups                                                           | Abs          | b            |
| 44  | Gilmore, Klimek, Abrahamsson, Baar             | 2024      | Sports Med Open              | 10.1186/s40798-024-00793-7 · [PMC11576708](https://pmc.ncbi.nlm.nih.gov/articles/PMC11576708/)                                                                                                | Retrospective app data                  | 526            | boards named as standardising (no data)                                                                                 | Full (grep)  | b            |
| 45  | Draper, Giles, Schöffl, Fuss et al.            | 2015/16   | Sports Technology            | 10.1080/19346182.2015.1107081                                                                                                                                                                 | Position statement                      | —              | IRCRA 1–33 scale                                                                                                        | 2°           | b (high)     |
| 46  | Saul, Steinmetz, Lehmann, Schilling            | 2019      | J Exerc Sci Fit              | 10.1016/j.jesf.2019.04.002 · [PMC6527913](https://pmc.ncbi.nlm.nih.gov/articles/PMC6527913/)                                                                                                  | Systematic review                       | —              | reproduces the IRCRA table                                                                                              | Full (table) | b            |
| 47  | Gáspari et al.                                 | 2024      | Front Sports Act Living      | [PMC10885134](https://pmc.ncbi.nlm.nih.gov/articles/PMC10885134/)                                                                                                                             | Field, competition                      | elite          | recovery markers; no sRPE                                                                                               | Full (skim)  | c            |
| 48  | Petashvili, Rodda                              | 2023      | arXiv (preprint)             | [2311.12419](https://arxiv.org/abs/2311.12419v1)                                                                                                                                              | ML on MoonBoard grades                  | 3 boards       | MAE 0.87 grade                                                                                                          | Abs          | b            |
| 49  | Manjunathan, Liem                              | 2026      | Curr Sports Med Rep          | 10.1249/jsr.0000000000001348                                                                                                                                                                  | Review                                  | —              | pulleys up to 20% of injuries                                                                                           | Abs          | a            |

### Inferences — recommendations

**A. Board score (draft: 30 × 1.065^(V−4), × 0.6 if no send)**

1. **Keep the structure of points per try × grade factor × failure factor.** _Confidence: moderate._
   - Tries are the natural unit. A boulder attempt is a ~20–40 s continuous finger effort (White & Olsen; Mckellar).
   - This is the same building block KAYA and Crimpd use, though their formulas are not published.
   - No peer-reviewed alternative exists.
2. **Base of 30 points per sent try: keep it as a stated guess, but give a range of 15–35 and say why.** _Confidence: low._
   - My estimate, not a published figure: a 25–40 s send with the hands gripping ~94% of the time. On a 25–40° board the hands carry a large share of bodyweight. Bonelli shows +4–17% BW over just ±5°, and Noé reports heavy arm involvement on overhangs. One-hand phases and dynamic peaks raise r².
   - Under Rivet's r² unit (1 point = 1 s at bodyweight on 20 mm), that works out to roughly 0.5–1.0 points per second. For a sent try that is ~15–35 points, so 30 is plausible but near the top.
   - No study measures the hand-force share on a 40° board, so this cannot be settled from the literature.
3. **Failure factor: 0.5 is slightly better supported than 0.6, but the difference is within noise.** _Confidence: low to moderate._
   - In World Cup finals, a topping attempt lasted 40 ± 18 s, while failed attempts averaged ~16 s (88 s over 5.4 attempts; my arithmetic). By duration alone that is a factor of ~0.4.
   - Failed board tries often end at the crux, the hardest move, so peak finger load per second is if anything higher. That argues for not going below ~0.4–0.5.
   - Option: if Rivet ever logs "high point" or "fell at move k", scale by the fraction of moves completed instead.
4. **Grade factor: use Font or IRCRA steps, not V.** _Confidence: moderate on the mapping, low on the slope._
   - MoonBoard grades are Font. V collapses pairs of Font grades (6B and 6B+ are both V4; 7B and 7B+ are V8), so the score would jump at arbitrary points.
   - Equivalent slope: 30 × **1.056^(IRCRA − 18)**, where IRCRA 18 = 6B+/V4 (Draper 2015 via Saul 2019). This matches the draft's 1.065 per V over V4–V10.
   - The slope itself is practitioner-derived (Lattice). There is no peer-reviewed per-grade force increment, and crowd grades carry about ±1 grade of noise (arXiv MAE 0.87). So do not refine the exponent: the data cannot support finer tuning.
5. **Absolute vs relative grade: keep absolute (it matches the hangboard's "load handled"), and say plainly what it misses.** _Confidence: low._
   - The same problem costs a stronger or more skilled climber less: lower VO2 and HR (r ≈ −0.8), more load on the feet, and lower hold force and impulse (Fuss, snippets).
   - So an absolute score overstates load on easy problems for strong climbers. Within one climber over weeks this mostly cancels. A relative variant (grade minus personal max, as in KAYA) would track effort better but would deflate as the climber improves.
   - Do not mix the two.
6. **Keep board load as its own segment, and consider a separate ratio.** _Confidence: moderate._
   - Evidence for putting board and hangboard on one scale is absent: there are no board force data. Showing the two segments separately keeps the uncertainty visible, and Crescive's fallback (separate series) stays available.
7. **Do not ask for RPE to adjust the board score.** _Confidence: moderate._ RPE tracks physiology only moderately and fails below the advanced level (Gajdošík 2020), and sRPE has never been validated in climbing.

**B. Injury-related wording**

1. **Never say or imply that the range, a ratio or a spike predicts finger injury.** _Confidence: high._ No climbing study has tested acute:chronic or spike effects. Jones et al. 2018 only recommend that future studies collect such data.
2. **Acceptable factual statements** _(confidence high: consistent across studies)_:
   - "Most finger injuries in climbers come on gradually from overuse, not from one move." Sources: 68% in Schöffl 2026; 531 of 911 overstrain in Schöffl 2015; overuse the main mechanism in Woollings and Barrile.
   - "A previous finger injury is the most consistent risk factor for another." Sources: van Middelkoop OR 3.05; Jones & Johnson 2016.
3. **Acceptable with a hedge** _(confidence moderate)_:
   - "Finger tissue adapts over years. Climbers with fewer years in the sport may need to raise finger training more gradually." Source: Sjöman 2023, with the prior notes on tendon adaptation.
   - Frame this as caution, not a threshold.
   - Optionally note that the clinic study found climbers without a written plan had more pulley injuries (Schöffl 2026). This is an association among injured climbers only and must not be presented as Rivet's own effect.
4. **Avoid these** _(confidence high that they are unsupported)_:
   - "Hangboarding is safe" or "hangboarding is risky". Studies conflict: OR 1.98 in den Hengst; opposite signs by experience in Sjöman.
   - "Board climbing / bouldering is riskier". The 1.6× in Schöffl 2026 is a distribution among injured climbers, not a rate.
   - "More hours means more injury". Associations are weak (ρ 0.20) or null.
   - Any grade-based risk statement. Studies conflict: higher ability OR 2.10 in Grønhaug 2026 vs ≥V10 OR 0.20 in den Hengst.
5. **Recommended framing of the range** _(confidence moderate)_: "Your usual range shows how this week compares with your recent weeks. It describes change. It does not predict injury." This fits Crescive's wording and matches what the evidence permits.

### Gaps

- Everything in recommendation A (base, failure factor, grade slope) remains unvalidated. Directly measuring hand force on a 40° MoonBoard would settle the base constant; no such study exists.
- Full texts of Woollings 2015 (both), van Middelkoop 2015, Auer 2021, Sjöman 2023, Logan 2004 and the original IRCRA statement were not opened.
- Watts and Draper's own climbing-load papers, and Fuss & Niegl's quantitative hold data, were not retrieved.
- Semantic Scholar and Google Scholar were not queried through their own interfaces. Coverage depends on Europe PMC, which indexes PubMed/PMC, plus general web search.
