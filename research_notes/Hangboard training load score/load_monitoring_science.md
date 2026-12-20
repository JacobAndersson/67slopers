# Training-load monitoring and acute:chronic load: what the science supports (for a hangboard "load score")

Notes as of December 2026. Each citation says how it was checked: **[fetched/search-verified]** means the claim was confirmed in a search result or fetched page during this research. **[bibliographic, not re-fetched]** means a well-known paper cited from the researcher's own knowledge of the literature, with its DOI or URL; the report writer should treat those as needing a spot-check before being quoted word for word.

---

## 1. Quantifying session load without sensors: session-RPE, volume-load, RPE/RIR for isometrics

### Takeaway

Session-RPE (CR-10 rating × minutes) is the best-validated sensor-free measure of _internal_ load. It is reliable for resistance training too, but it compresses very different sessions into one arbitrary-unit number and is driven more by total work than by intensity. For hangboarding, a computed external measure (time under tension × relative load, or "impulse") is a defensible complement, but no study has validated any such score for finger training, so it should be presented as a descriptive estimate, not a measure of risk.

### Cited Findings

- **Definition.** sRPE load = CR-10 session rating × session duration in minutes, in arbitrary units (AU). Haddad et al.'s worked example is 87 min at RPE 4 = 348 AU. The rating is taken about 30 min after the session, in Foster's protocol. — [Haddad et al. 2017, _Front Neurosci_, doi:10.3389/fnins.2017.00612](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5673663/) [fetched/search-verified]
- **Validity and reliability.** Haddad et al.'s review (2001–2016 literature) found 36 studies examining sRPE validity and reliability with the modified CR-10. These "confirmed the validity and good reliability and internal consistency" across sports, both sexes, age groups and expertise levels. Some authors recommend pairing it with heart rate. — [Haddad et al. 2017](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5673663/) [fetched/search-verified]
- **Original method, monotony and strain.** Foster et al. 2001, "A new approach to monitoring exercise training", _J Strength Cond Res_ 15(1):109–115. It introduced sRPE validated against heart-rate (Edwards TRIMP) methods, plus weekly monotony and strain. — [doi:10.1519/00124278-200102000-00019](https://journals.lww.com/nsca-jscr/abstract/2001/02000/a_new_approach_to_monitoring_exercise_training.19.aspx) [bibliographic, not re-fetched]. The 1998 origin is Foster 1998, "Monitoring training in athletes with reference to overtraining syndrome", _Med Sci Sports Exerc_ 30(7):1164–1168. That paper linked high weekly load × high monotony to illness and minor injury in speed skaters. [bibliographic, not re-fetched]
- **sRPE in resistance training: reliability.** Day, McGuigan, Brice & Foster 2004 (_JSCR_ 18(2)) found an ICC of 0.88 for session RPE across low-, moderate- and high-intensity resistance sessions. They concluded sRPE "is a reliable method to quantify various intensities of resistance training". — [Day et al. 2004 (search record)](https://paulogentil.com/pdf/TREINO%20DE%20FORC%CC%A7A/Monitoring%20Exercise%20Intensity%20During%20Resistance%20Training%20Using%20the%20Session%20RPE%20Scale.pdf) [search-verified]
- **What drives sRPE in strength work.** Sweet et al. 2004 compared bouts to failure at 60% and 90% 1RM. They concluded "total work influences acute and session RPE more so than percentage 1RM". sRPE therefore tracks something like volume-load or total work more than peak intensity. — [Sweet et al. 2004, _JSCR_ 18(4)](https://jssm.org/jssm-03-8.xml-Fulltext) [search-verified via snippet]
- **sRPE versus volume-load.** An Edith Cowan University honours thesis found sRPE a "simple way of monitoring VL" in undulating-periodised resistance training. It found that sRPE × duration "did not provide the same information as volume load", possibly because of its dependence on session duration. This is not peer-reviewed, and no correlation coefficients were retrieved. — [ECU thesis](https://ro.ecu.edu.au/theses_hons/1419) [search-verified]
- **The duration term is a known weak point for strength and interval work.** Long rests inflate minutes without adding load. This is the reason the ECU thesis gives for the sRPE–volume-load mismatch. — [ECU thesis](https://ro.ecu.edu.au/theses_hons/1419)
- **RIR-based RPE scale for resistance training.** Zourdos et al. 2016, "Novel resistance training–specific RPE scale measuring repetitions in reserve", _JSCR_ 30(1):267–275. RPE 10 means 0 reps in reserve, RPE 9 means 1 rep in reserve, and so on. Ratings were more accurate in experienced lifters and close to failure. — [doi:10.1519/JSC.0000000000001049](https://journals.lww.com/nsca-jscr/fulltext/2016/01000/novel_resistance_training_specific_rating_of.31.aspx) [bibliographic, not re-fetched]
- **Hangboard intensity control in research is done with force sensors, not RPE.** Devise/Vigouroux 2022 trained 54 climbers at 100%, 80% or 60% of maximal finger strength using force sensors on a hangboard. — [Front Sports Act Living 2022, doi:10.3389/fspor.2022.862782](https://www.frontiersin.org/articles/10.3389/fspor.2022.862782/full) [search-verified]
- **Hangboard training outcomes.** Hermans et al. 2022: a 10-week hangboard RCT in intermediate/advanced climbers was "highly effective" for max finger strength compared with climbing alone. — [PMC9092147](https://pmc.ncbi.nlm.nih.gov/articles/PMC9092147/) [search-verified]. A 2024 retrospective study ("Abrahangs") found frequent low-intensity finger loading as effective for grip strength as maximal loads. — [Sports Med Open 2024, doi:10.1186/s40798-024-00793-7](https://link.springer.com/article/10.1186/s40798-024-00793-7) [search-verified]
- **Intermittent versus maximal dead-hangs.** In 26 advanced climbers, grip endurance improved after 4 weeks with intermittent hangs and after 8 weeks with both protocols. Intermittent hangs looked more effective for endurance. — [PMC6458579](https://pmc.ncbi.nlm.nih.gov/articles/PMC6458579/) [search-verified]

### Inferences

- For a hangboard app, sRPE × minutes has two problems. Rest-heavy protocols (e.g. 10 s hang / 3 min rest max hangs) inflate minutes. A 7-on/3-off repeater and a max-hang session can both score "RPE 8 × 30 min" while loading tissue very differently. A better basis is the _hang time actually performed_ (the app already logs `performedMs` per hang), multiplied by a relative-intensity factor (added weight relative to body weight, or an edge-size proxy) and optionally by a post-session effort rating.
- RPE/RIR suits isometrics if it is phrased as "seconds in reserve" or "could you have held X s longer?". This is an analogy to Zourdos's RIR scale and has not been validated for finger hangs.
- Any number should be labelled in arbitrary units, as a "training load estimate". It should not be called "strain" in a physiological sense, and it should not be compared between users.

### Gaps

- No peer-reviewed study validating sRPE, RIR or any composite load score specifically for hangboard or finger-flexor isometric training was found.
- No head-to-head comparison of volume-load, time under tension and impulse as predictors of finger-strength adaptation or fatigue was found. The general resistance-training literature (Sweet 2004) suggests total work drives perceived load, but tissue-specific (pulley/tendon) dose–response is unknown.
- The sRPE–volume-load correlation coefficients in resistance training were not retrieved.

---

## 2. Banister fitness–fatigue model: evidence and limits

### Takeaway

The impulse-response (fitness–fatigue) model is a useful idea: training produces a slow, long-lasting "fitness" effect and a fast, short-lived "fatigue" effect. It underlies the ACWR and EWMA metrics. Its fitted parameters are unstable and ill-conditioned in real athletes, though, and it models performance, not injury.

### Cited Findings

- Hellard et al. 2006 (_J Sports Sci_) fitted the Banister model to one season of 9 elite swimmers. The fit was reasonable (R² = 0.79 ± 0.13), but bootstrap 95% CIs on the time constants were very wide, e.g. fitness τa = 38 days (17–59) and fatigue τf = 19 days (6–32). Parameters were "highly correlated making their interpretation worthless" (ill-conditioning). The authors suggested alternative modelling methods could be more useful. — [Hellard et al. 2006 (abstract)](https://pmc.ncbi.nlm.nih.gov/articles/pmid/16608765); [full summary](https://coachsci.sdsu.edu/csa/vol161/hellard.htm) [search-verified]
- Gabbett 2016 explicitly grounded the ACWR in the fitness–fatigue model: acute load stands for "fatigue", chronic load for "fitness". — [Zouhal et al. 2021 editorial summarising Gabbett 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC8138569) [fetched]
- Wang et al. 2020 noted that EWMA-based ACWR (a Banister-style exponential decay) has an "initial load problem" and questioned its fit for sports where athletes taper. — [Wang et al. 2020, _Sports Med_ 50(7):1243–1254, doi:10.1007/s40279-020-01280-1](https://link.springer.com/article/10.1007%2Fs40279-020-01280-1) [search-verified]

### Inferences

- An app can use exponential decay as a _display_ smoother: a "recent" curve with a time constant of about 7 days and a "background" curve of about 28 days. It should not claim the curves are personalised fitness or fatigue estimates. The fitted time constants are not stable even in well-measured elite athletes.
- The model needs a performance criterion to fit, such as a max-hang test. Without regular tests, personalised parameters cannot be estimated at all.

### Gaps

- No application of the Banister model to climbing or finger-strength performance was found.

---

## 3. Acute:chronic workload ratio: claims, "sweet spot", rolling average vs EWMA, critiques, current status

### Takeaway

The ACWR "sweet spot" of 0.8–1.3 and "danger zone" above 1.5 come from observational team-sport cohorts. They were popularised by Gabbett 2016 and recommended in the 2016 IOC consensus. Since 2019 there have been major methodological critiques: mathematical coupling, the ratio's statistical properties, arbitrary windows, lack of a causal framework, and a finding that the chronic term adds almost nothing. Some authors call for the metric to be dismissed. Meta-analyses still find that big spikes are associated with injury, but the thresholds are not validated, the evidence is low-quality and heterogeneous, and none of it comes from climbing. The defensible core is narrow: avoid large, sudden increases relative to what you have recently been doing. Do not present precise thresholds as safe or unsafe zones.

### Cited Findings

**Original claims**

- Gabbett 2016, "The training–injury prevention paradox: should athletes be training smarter _and_ harder?", _Br J Sports Med_ 50:273–280. He argued that high chronic load is protective, that spikes are harmful, and that an ACWR of 0.8–1.3 is the "sweet spot" with ≥1.5 the "danger zone". — [doi:10.1136/bjsports-2015-095788](https://bjsm.bmj.com/content/50/5/273) [bibliographic, not re-fetched]. The 0.8–1.3 and ≥1.5 values are confirmed in [Zouhal et al. 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8138569) [fetched]
- Hulin et al. 2016, "The acute:chronic workload ratio predicts injury: high chronic workload may decrease injury risk in elite rugby league players", _Br J Sports Med_ 50:231–236. — [doi:10.1136/bjsports-2015-094817](https://bjsm.bmj.com/content/50/4/231) [bibliographic, not re-fetched]
- The IOC consensus (Soligard et al. 2016, "How much is too much? (Part 1) IOC consensus statement on load in sport and risk of injury", _Br J Sports Med_ 50:1030–1041) recommended ACWR monitoring. It said thresholds can help minimise risk, and it also recommended sRPE as a practical internal-load measure. — [doi:10.1136/bjsports-2016-096581](https://bjsm.bmj.com/content/50/17/1030) [bibliographic]. That the IOC recommended ACWR with thresholds is confirmed in [Wang et al. 2020 abstract](https://link.springer.com/article/10.1007%2Fs40279-020-01280-1) and [Zouhal 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8138569) [search-verified]

**Rolling average vs EWMA**

- Williams et al. 2017 (BJSM letter, "Better way to determine the acute:chronic workload ratio?") argued that rolling averages ignore the decaying nature of fitness and fatigue and proposed EWMA. Their demonstration used fictitious athletes. — [BJSM 51:209–210, doi:10.1136/bjsports-2016-096589](https://typeset.io/pdf/better-way-to-determine-the-acute-chronic-workload-ratio-21wkg6dbsr.pdf) [search-verified, title and argument only]
- Murray et al. 2017, _BJSM_ 51(9):749–754, studied 59 elite Australian footballers over 2 seasons. Spikes were associated with injury under both models, but EWMA was "more sensitive" at high ACWR and explained significantly more variance. — [USQ record](https://research.usq.edu.au/item/q4385/calculating-acute-chronic-workload-ratios-using-exponentially-weighted-moving-averages-provides-a-more-sensitive-indicator-of-injury-likelihood-than-rolling-averages) [search-verified]
- Sampson, Fullagar & Murray 2017 (letter) argued the question was unresolved and that there was "currently no evidence that one method is better". — [UOW record](https://ro.uow.edu.au/smhpapers/4579) [search-verified]
- Arazi et al. 2020 (U-18 soccer) found EWMA correlated more strongly with injury than rolling averages. Sedeaud et al. 2020 (elite soccer and pentathlon) found ratios associated with injury but "no evidence supported the 0.8–1.3 sweet spot". — [Zouhal et al. 2021 editorial](https://pmc.ncbi.nlm.nih.gov/articles/PMC8138569) [fetched]

**Critiques**

- **Mathematical coupling.** Lolli et al. (_BJSM_ 2019, 53(15):921–922, online 2017): the acute week is part of the 4-week chronic window, which creates spurious correlation. Their example: a coupled ACWR of 1.45 becomes 1.71 when uncoupled. Uncoupled ratios were proposed. — [doi:10.1136/bjsports-2017-098110](https://bjsm.bmj.com/content/53/15/921.abstract) [search-verified]. A 2019 counter-analysis (basketball and weightlifting data) found the coupled–uncoupled differences mostly trivial (g = 0.04–0.21). — [PubMed 31672929](https://www.pubmed.gov/31672929/) [search-verified]
- **Conceptual and causal problems.** Impellizzeri et al. 2020, "Acute:Chronic Workload Ratio: Conceptual Issues and Fundamental Pitfalls", _IJSPP_ 15:907–913. Recommending that a prognostic factor be manipulated assumes a causal effect. Ratio data have known statistical problems, and the ACWR rests on unrecognised assumptions. — [doi:10.1123/ijspp.2019-0864](https://opus.lib.uts.edu.au/handle/10453/141898) [search-verified]
- **"Time to dismiss."** Impellizzeri, Woodcock, Coutts, Fanchini, McCall & Vigotsky 2021 (online Dec 2020), "What Role Do Chronic Workloads Play in the Acute to Chronic Workload Ratio? Time to Dismiss ACWR and Its Underlying Theory", _Sports Med_ 51:581–592. They re-ran ACWR–injury associations with the real chronic load replaced by contrived or random values. The associations persisted, which suggests the chronic term contributes little. Ratio transformations "further inflate the OR of AL [acute load] alone". They concluded the ACWR and its underlying "fitness protects" theory should be dismissed. — [doi:10.1007/s40279-020-01378-6](https://opus.lib.uts.edu.au/handle/10453/145169) [search-verified for title, authors, aim and the OR-inflation quote; the detailed random-value results come from the researcher's own reading]
- **Wang, Trejo Vargas, Stokes, Steele & Shrier 2020** (_Sports Med_ 50:1243–1254): a ratio may not appropriately represent changes in activity, EWMA has an initial-load problem, and causal-inference methods are needed instead. — [doi:10.1007/s40279-020-01280-1](https://link.springer.com/article/10.1007%2Fs40279-020-01280-1) [search-verified]
- **Arbitrary windows and wrong construct.** There is no rationale for the 7-day/28-day spans. ACWR measures _training_ load (often GPS), whereas tissue damage relates to _mechanical_ load on the specific tissue. — [Zouhal et al. 2021, summarising Impellizzeri](https://pmc.ncbi.nlm.nih.gov/articles/PMC8138569) [fetched]
- **Individual sports.** Boullosa et al. 2020 found no validation of ACWR in individual sports. — [Zouhal et al. 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8138569) [fetched]
- A 2020 _J Athl Train_ viewpoint (Part 2 of a training-load series) argued that existing studies are unsuitable for deciding how to use acute load, chronic load or their ratio to reduce injury risk. — [PMC7534938](https://pmc.ncbi.nlm.nih.gov/articles/PMC7534938) [search-verified]

**Corrections and retractions**

- No retraction of the core ACWR papers (Gabbett 2016, Hulin 2016, Murray 2017) was found. One correction exists: "Increase in the Acute:Chronic Workload Ratio relates to Injury Risk in Competitive Runners", _Int J Sports Med_ 2020; 41(14): e15, which changed affiliations and the presentation of Tables 2 and 4 and is not a retraction. — [Thieme erratum](https://www.thieme-connect.de/products/ejournals/abstract/10.1055/a-1208-9920) [search-verified]

**Systematic reviews and meta-analyses**

- Andrade et al. 2020 (_Sports Med_): in professional team sports, a higher ACWR compared with low or moderate ratios suggests greater time-loss injury risk. No clear association was found for a low ACWR. — [Sports Med 2020 PDF](https://link.springer.com/content/pdf/10.1007/s40279-020-01333-5.pdf) [search-verified]
- Griffin et al. 2020 (_Sports Med_): supports an association with non-contact injury. The best windows and load variables may be sport-specific. — [Surrey record](https://openresearch.surrey.ac.uk/permalink/44SUR_INST/15d8lgh/alma99829965702346) [search-verified]
- Maupin et al. 2020 (_Open Access J Sports Med_ 11): 27 studies with quality scores of only 48–64%. There was a trend for 0.80–1.30 to have the lowest risk, but high between-study variability. — [Dovepress](https://www.dovepress.com/the-relationship-between-acute-chronic-workload-ratios-and-injury-risk-peer-reviewed-article-OAJSM) [search-verified]
- 2025 meta-analysis (_BMC Sports Sci Med Rehabil_ 17:285; PROSPERO CRD42024615589): 22 single-arm cohorts (16 high, 6 moderate quality on the Newcastle-Ottawa Scale). The pooled injury _incidence_ in the 0.8–1.3 band was 56%, with a very wide 95% CI of 0.14–0.94. The authors noted heterogeneity, possible publication bias and differing ACWR calculation methods. These are pooled incidences, not relative risks. — [doi:10.1186/s13102-025-01332-x](https://link.springer.com/article/10.1186/s13102-025-01332-x) [search-verified, abstract only]
- The Zouhal et al. 2021 editorial calls the literature "controversial". It argues against abandoning simple tools but calls for causal study, justified windows and validated load measures. — [PMC8138569](https://pmc.ncbi.nlm.nih.gov/articles/PMC8138569) [fetched]

**Week-to-week change limits (the "10% rule")**

- Buist et al. 2008 RCT (novice runners): a graded program with under 10% weekly increases over 13 weeks gave 20.8% injured; a standard 8-week program with over 10% increases gave 20.3%; p = 0.90. The 10% rule showed no protective effect. — [review table, PMC9528699](https://pmc.ncbi.nlm.nih.gov/articles/PMC9528699) [search-verified]
- Nielsen et al. 2014 (_JOSPT_, 1-year cohort of novice runners): >30% weekly progression vs <10% gave HR 1.59 (95% CI 0.96–2.66; p = 0.07), which is not significant. The authors suggested some runners may be vulnerable above about 30%. — [AAU record / PDF](https://vbn.aau.dk/ws/files/284775170/e000333.full.pdf) [search-verified for the HR]
- A later, larger Nielsen-group study (1,820 runners) looked at _single-session_ spikes relative to the longest run of the previous 30 days and suggested that large single-session jumps matter more. It is reported only via a BJSM blog and popular press here and was not fetched. — [BJSM blog](https://blogs.bmj.com/bjsm/?p=11751) [search-verified link only]

### Inferences

- The finding that survives the critiques is that large, abrupt increases in load relative to an athlete's recent norm are _associated_ with injury in several team-sport cohorts. Whether the ratio adds anything over acute load alone is disputed, and causality is not established.
- The numerical bands (0.8–1.3, >1.5) should not appear in the app as "safe" or "danger" zones. If shown at all, they belong in an explanation, attributed to "team-sport studies", alongside the critique.
- If a ratio is computed, use an uncoupled version (acute week vs the _preceding_ 3–4 weeks) or EWMA, and suppress it until about 4 weeks of history exist. Ratios are unstable when chronic load is small: one session after a break gives a huge ratio. The low-history case is common for app users.
- Fixed percentage-per-week rules (e.g. 10%) have no RCT support even in running. A relative "bigger than usual" flag is more defensible than a hard cap.

### Gaps

- No ACWR, spike or injury data for climbing or finger injuries (pulley, flexor tendon) were found.
- Whether the IOC has formally revised its 2016 ACWR recommendation was not confirmed. Searches found no IOC statement withdrawing it. Soligard 2016 is cited here bibliographically, not fetched.
- The full numbers from the Impellizzeri 2021 random-chronic-load re-analysis could not be fetched (the PDF returned 403).

---

## 4. Monotony and strain (Foster)

### Takeaway

Monotony (weekly mean daily load ÷ SD of daily load) and strain (weekly load × monotony) are simple and widely used, and Foster's original work linked high values to illness and minor injury. The evidence is old, small and observational, and the metric behaves badly with few sessions per week, which is typical for hangboarding.

### Cited Findings

- Monotony and strain are defined from a week of sRPE data and covered as derived indices in the sRPE review literature. — [Haddad et al. 2017](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5673663/) [search-verified]
- Zemková et al. 2020 (scoping review) found limited evidence linking ACWR to back pain, but trunk fatigue from high or _monotonous_ loading appeared to be a factor. — [Zouhal et al. 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8138569) [fetched]
- Original definitions: Foster 1998 (_MSSE_ 30:1164) and Foster et al. 2001 (_JSCR_ 15:109). — [Foster 2001](https://journals.lww.com/nsca-jscr/abstract/2001/02000/a_new_approach_to_monitoring_exercise_training.19.aspx) [bibliographic, not re-fetched]

### Inferences

- Rest days enter monotony as zeros. With 2–3 hangboard sessions a week, the SD is dominated by rest days and monotony is low by construction, so the metric says little for this use case. Recommendation: do not show monotony or strain.

### Gaps

- No modern validation of monotony and strain thresholds was found, and none in climbing.

---

## 5. How capacity grows: does high chronic load protect?

### Takeaway

The claim that "fitter athletes with high chronic load are protected" (Gabbett 2016, Hulin 2016) is plausible and widely repeated, but it rests on observational team-sport data. The most direct test, Impellizzeri 2021, found the chronic-load term contributes little to the ACWR–injury association. It is reasonable to say that gradually built training history is generally associated with tolerating more. Saying "your capacity is X" is not supported.

### Cited Findings

- Hulin et al. 2016's title claim was that "high chronic workload may decrease injury risk" in elite rugby league. — [BJSM 50:231](https://bjsm.bmj.com/content/50/4/231) [bibliographic]
- Andrade 2020 found no clear injury association for _low_ ACWR, i.e. no evidence that undertraining increases risk on the ratio axis. — [Andrade et al. 2020](https://link.springer.com/content/pdf/10.1007/s40279-020-01333-5.pdf) [search-verified]
- Impellizzeri et al. 2021: when chronic load was replaced with contrived values the associations remained, which challenges the "chronic load as protective fitness" theory. — [doi:10.1007/s40279-020-01378-6](https://opus.lib.uts.edu.au/handle/10453/145169) [search-verified, aim and title]
- Suarez-Arrones et al. 2020 (15 professional soccer players): ACWR spikes were unrelated to subsequent injury. Differences in match exposure produced chronic-load imbalances. — [Zouhal 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8138569) [fetched]

### Inferences

- A "range" shown in the app can honestly be framed as "your recent typical load", e.g. the 4-week average ± variability, with the advice that increases are best made gradually. It should not be framed as a capacity or a protective threshold.
- Gradual progression is supported more by tissue biology (Section 6) than by the ACWR epidemiology.

### Gaps

- No interventional or randomised evidence was found that deliberately building chronic load reduces injury.

---

## 6. Connective tissue (tendon, ligament, pulley) adaptation timescales

### Takeaway

Tendon adapts to loading, but more slowly than muscle. Measurable stiffness and material changes typically need high-intensity loading for more than 12 weeks. The bulk collagen core turns over very little in adulthood. Muscle strength and neural gains come within weeks, so a strength–tendon mismatch is plausible, especially in adolescents. Climbers show thicker A2/A4 pulleys and flexor tendons than non-climbers, with thickness still increasing over about 10 years. This supports slow, sustained progression of finger load, though no ramp-rate figure has been validated.

### Cited Findings

- **Dose–response.** Bohm, Mersmann & Arampatzis 2015 (_Sports Med Open_) pooled 27 studies (37 interventions, 264 participants, Achilles and patellar tendons). Stiffness changes depend on loading _intensity_ (I² = 0%) but not on contraction type. An effective tendon intervention should apply high intensity for more than 12 weeks. Stiffness gains come more from material than from morphological (size) changes. — [doi:10.1186/s40798-015-0009-9](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4532714/) [search-verified]
- **Muscle–tendon imbalance.** Mersmann et al. 2017 (_Front Physiol_) proposed that imbalanced muscle and tendon adaptation contributes to tendinopathy in youth sport, and proposed a high-intensity loading program to raise tendon stiffness. — [doi:10.3389/fphys.2017.00987](https://www.frontiersin.org/articles/10.3389/fphys.2017.00987/full) [search-verified]
- **Collagen core turnover is very slow.** Heinemeier et al. 2013 (_J Physiol_), using ¹⁴C from bomb-pulse atmospheric levels: Achilles tendon core collagen retained ¹⁴C levels matching the person's adolescence, so there was essentially no turnover in adulthood, whereas muscle turned over continuously. — [PMC3633810](https://pmc.ncbi.nlm.nih.gov/articles/PMC3633810) [search-verified]. A 2019 review reports that tendon ¹⁴C tracks atmospheric levels only through about age 17, so size changes at the tissue level may be largely limited to puberty. — [J Musculoskelet Neuronal Interact 2019, PMC6737558](https://pmc.ncbi.nlm.nih.gov/articles/PMC6737558) [search-verified]
- **Response to loading.** Training raises collagen turnover and, to some degree, net collagen synthesis; inactivity markedly reduces turnover. — [Kjaer et al., "From mechanical loading to collagen synthesis, structural changes and function in human tendon", Scand J Med Sci Sports 2009](https://research.regionh.dk/da/publications/from-mechanical-loading-to-collagen-synthesis-structural-changes-/) [search-verified]. Magnusson & Kjaer 2019, "The impact of loading, unloading, ageing and injury on the human tendon", _J Physiol_ 597:1283–1298. — [doi:10.1113/JP275450, PMC6395417](https://pmc.ncbi.nlm.nih.gov/articles/PMC6395417) [bibliographic; the PMC ID appeared in search but the content was not fetched]
- **Acute time course** (bibliographic, not re-fetched; verify before quoting): Miller et al. 2005 (_J Physiol_ 567:1021) found tendon collagen synthesis rises after a single bout and stays elevated for about 3 days. Langberg et al. 1999 (_J Physiol_) found that early after exercise, collagen degradation exceeds synthesis (net loss for about 1–1.5 days), then net synthesis follows. This is the usual basis for advice of 48–72 h between hard connective-tissue sessions. — [Miller 2005, doi:10.1113/jphysiol.2005.093690](https://physoc.onlinelibrary.wiley.com/doi/10.1113/jphysiol.2005.093690)
- **Climbing-specific evidence.**
  - Hahn et al. 2012 found that elite climbers had thicker A2/A4 pulleys and flexor tendons than controls, by ultrasound. The 10-year follow-up (Bern group, 2021) found A2/A4 pulley and flexor-tendon thickness _kept increasing_ over the decade, while palmar-plate thickness did not, and stayed larger than in age-matched controls. Non-climbers show no significant 10-year increase in previous studies. — [Follow-up, J Sci Med Sport / Phys Ther Sport 2021](https://boris.unibe.ch/162356/1/1-s2.0-S1466853X21001528-main.pdf) [search-verified]
  - Extreme climbers had significantly thicker flexor tendons and pulley systems without impaired gliding. — [Radiology, doi:10.1148/radiol.2223010752](https://pubs.rsna.org/doi/10.1148/radiol.2223010752) [search-verified]
  - Rock climbing has the highest A2-pulley injury incidence of any sport. — [PMC9292555 (2021 review)](https://pmc.ncbi.nlm.nih.gov/articles/PMC9292555) [search-verified]

### Inferences

- Connective-tissue adaptation runs on a scale of months to years, not weeks. This is the strongest scientific argument for showing load against a 4+ week background and nudging users towards gradual increases. It is better grounded than the ACWR thresholds themselves.
- Hangboard finger strength can rise noticeably within about 4–10 weeks (Hermans 2022; the intermittent-hang study), which is faster than tendon and pulley material adaptation (more than 12 weeks per Bohm 2015). That mismatch is a reasonable, explicitly _hypothesised_ reason to caution against rapid load jumps. It is an extrapolation from Achilles and patellar data plus the youth imbalance hypothesis, not a demonstrated finger mechanism.
- A day or two between hard finger sessions is consistent with the acute collagen time course. Present it as conventional guidance, not proven.

### Gaps

- No study was found that measures pulley or flexor-tendon adaptation _rate_ in response to a defined hangboard dose, or that links finger load progression to pulley injury.
- Schöffl's pulley-injury epidemiology and rehabilitation timelines were not retrieved in this pass.

---

## 7. Strength-training load metrics: volume-load, relative intensity, TUT, impulse

### Takeaway

No single metric is established for predicting both fatigue and adaptation. Volume-load (sets × reps × kg) is the standard in resistance training. sRPE tracks total work more than intensity. Tendon adaptation depends on intensity (Bohm 2015). For isometric hangs, hang time × relative load (an impulse-like quantity) is the natural analogue of volume-load, and relative intensity should be weighted heavily for connective-tissue relevance.

### Cited Findings

- Total work drives perceived session effort more than %1RM. — [Sweet et al. 2004](https://jssm.org/jssm-03-8.xml-Fulltext) [search-verified snippet]
- Tendon stiffness adaptation depends on loading intensity (high), not contraction type. — [Bohm et al. 2015](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4532714/) [search-verified]
- Training load is not mechanical tissue load; tissue damage relates to mechanical load. — [Zouhal 2021 summarising Impellizzeri; Brüggemann & Niehoff 2011](https://pmc.ncbi.nlm.nih.gov/articles/PMC8138569) [fetched]
- Low-intensity, frequent finger loading improved grip strength as much as maximal loading in a retrospective logbook study. Adaptation is therefore not purely intensity-driven for strength outcomes. — [Sports Med Open 2024](https://link.springer.com/article/10.1186/s40798-024-00793-7) [search-verified]

### Inferences

- Suggested app formula, as a design proposal not a validated metric: session load = Σ over hangs of (performed hang seconds × relative intensity factor), optionally × (1 + effort-rating adjustment).
  - The relative intensity factor could be (bodyweight + added weight) ÷ bodyweight, adjusted by edge depth or grip when known. Without weight data, use 1.0 and state the limitation.
  - Use _performed_ seconds, not planned seconds, and exclude rest time. Rest time is the duration-inflation flaw of sRPE for interval work.
- Show it as a relative trend for that user only: "this week vs your last 4 weeks". Absolute AU have no meaning across people.

### Gaps

- No validated weighting of intensity versus duration for finger-flexor or pulley load exists. Any exponent or factor would be an assumption.

---

## Recommended wording and caveats for the app (synthesised from the above)

- **Solid enough to state:** "Tendons and pulleys adapt more slowly than muscle, over months rather than weeks." [Bohm 2015; Heinemeier 2013; pulley follow-up 2021] "Big, sudden jumps in training are commonly linked to injury in sports research." [Andrade 2020; Griffin 2020; Murray 2017]
- **Present as contested or avoid:** precise ACWR "zones" (0.8–1.3 safe, >1.5 danger), "your injury risk is X", "your capacity is X", and the 10% rule. [Impellizzeri 2020/2021; Wang 2020; Lolli 2019; Maupin 2020; Buist 2008]
- **Suggested phrasings:**
  - "Load score: an estimate of this session's finger work from hang time and added weight. It isn't a measure of injury risk."
  - "Your usual range: what you've done over the last 4 weeks. Stepping well above it in one go is a bigger jump than usual. Research in other sports links big jumps with more injuries, but the exact thresholds are debated."
  - "Below your usual range is fine. Rest and lighter weeks are part of training." (No evidence that a low ratio harms; Andrade 2020.)
  - Avoid colours that read as danger or safety, especially red and green. This also fits the app's rule that red is not used for status.
- **Display rules:** wait for about 4 weeks of history before showing a range or ratio, and say why ("building your baseline"). Use an uncoupled or EWMA calculation. Never compare users. Label units as points or arbitrary units.
