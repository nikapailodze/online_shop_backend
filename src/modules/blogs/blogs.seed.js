// Starter articles. Written by the Endopai editorial team from the
// sources credited at the top and bottom of each article.
const AUTHOR = 'Endopai Editorial Team';
const NOTE =
  'This article is for general education and is not medical advice. Talk to your doctor before starting, changing or stopping any medicine.';

const articles = [
  {
    id: 'glp1-basics',
    title: 'Ozempic, Wegovy, Mounjaro: what GLP-1 medicines actually do',
    excerpt:
      'A plain-language guide to how semaglutide and tirzepatide work, who they are for, and what to expect in the first months.',
    category: 'GLP-1 & Ozempic',
    readTime: '6 min',
    featured: true,
    tags: ['ozempic', 'semaglutide', 'tirzepatide', 'glp-1', 'obesity', 'diabetes'],
    coverImage: '/blog/glp1-basics.svg',
    createdAtUtc: '2026-12-16T09:00:00.000Z',
    content: `Based on reporting by NPR/Associated Press and CNN, and patient information from Roswell Park Comprehensive Cancer Center.

## One hormone, many brand names
GLP-1 is a hormone your gut releases after you eat. It tells the brain you are full, helps the pancreas release insulin when blood sugar rises, and slows how quickly the stomach empties. GLP-1 medicines copy this signal, but they last much longer than the natural hormone.

Several familiar names contain the same active ingredient:
- Semaglutide: Ozempic (weekly injection for type 2 diabetes), Wegovy (weekly injection, and now a daily pill, for weight management) and Rybelsus (daily pill for diabetes).
- Tirzepatide: Mounjaro (diabetes) and Zepbound (weight management). It acts on two hormone receptors, GIP and GLP-1.

## What they are used for
- Type 2 diabetes: lowering blood sugar and HbA1c.
- Obesity, or overweight with a related health problem: long-term weight management together with diet and activity.
- Heart and kidney protection in some patients, based on large trials covered in our other articles.

## The first months
Doses start low and rise every few weeks. This slow climb is there to reduce side effects, which are mostly digestive: nausea, fullness, constipation or diarrhoea. Eating smaller meals, stopping when you feel full and drinking enough water help most people through this phase.

### Who should not take them
- People with a personal or family history of medullary thyroid cancer or MEN2 syndrome.
- Anyone who is pregnant or trying to become pregnant.
- People with a history of pancreatitis need a careful discussion with their doctor first.

## The bottom line
These medicines are powerful tools, not quick fixes. They work best as part of a long-term plan that includes regular check-ups, enough protein, movement you enjoy and realistic goals.

## Sources
- CNN via ABC7: [With FDA approval of Wegovy pill, new era of oral GLP-1 weight loss drugs begins](https://abc7.com/post/fda-approval-wegovy-pill-new-era-oral-glp-1-weight-loss-drugs-begins/18307709/)
- NPR / Associated Press: [U.S. regulators approve Wegovy pill for weight loss](https://www.npr.org/2025/12/23/g-s1-103424/us-approve-pill-for-weight-loss)
- Roswell Park: [How to weigh the benefits against the risks of popular weight-loss drugs](https://www.roswellpark.org/cancertalk/202409/ozempic-thyroid-cancer)

${NOTE}`,
  },
  {
    id: 'select-heart',
    title: 'Semaglutide and the heart: what the SELECT trial found',
    excerpt:
      'In 17,604 adults with heart disease and excess weight but no diabetes, weekly semaglutide cut major heart events by 20%.',
    category: 'Research',
    readTime: '5 min',
    tags: ['semaglutide', 'wegovy', 'heart', 'cardiovascular', 'clinical-trial'],
    coverImage: '/blog/select-heart.svg',
    createdAtUtc: '2026-12-14T09:00:00.000Z',
    content: `Based on research by A. Michael Lincoff, MD, and the SELECT trial investigators, published in the New England Journal of Medicine (2023).

## The question
Weight-loss medicines were known to lower blood sugar and body weight. What nobody knew was whether they also prevent heart attacks and strokes in people who do not have diabetes.

## Who took part
- 17,604 adults aged 45 or older from 41 countries.
- All had a BMI of 27 or more and already had heart or blood-vessel disease.
- None had diabetes.
- They received weekly semaglutide 2.4 mg (the Wegovy dose) or placebo, on top of their usual heart treatment, for an average of about 40 months.

## What happened
- Heart attack, stroke or death from heart disease was 20% less common with semaglutide.
- All three parts of that outcome contributed to the reduction.
- People on semaglutide lost on average 9.4% of their body weight, and blood pressure and inflammation markers improved.
- Semaglutide was not linked to higher rates of pancreatitis or serious kidney problems.

## What it means for patients
SELECT changed how doctors think about obesity: treating weight can be heart treatment, not only a cosmetic goal. The results apply to people who already have heart disease. Whether the same benefit holds for people with excess weight but no heart disease was not studied.

## Sources
- Lincoff AM, et al. Semaglutide and Cardiovascular Outcomes in Obesity without Diabetes. N Engl J Med 2023. [doi:10.1056/NEJMoa2307563](https://doi.org/10.1056/NEJMoa2307563)
- Cleveland Clinic Newsroom: [Semaglutide reduced cardiovascular events by 20% in adults with overweight or obesity](https://newsroom.clevelandclinic.org/2023/11/11/international-clinical-trial-finds-that-semaglutide-reduced-cardiovascular-events-by-20-in-adults-with-overweight-or-obesity-who-dont-have-diabetes/)
- American College of Cardiology: [SELECT: Semaglutide Reduces Risk of MACE in Adults With Overweight or Obesity](https://www.acc.org/Latest-in-Cardiology/Articles/2023/08/10/14/29/SELECT-Semaglutide-Reduces-Risk-of-MACE-in-Adults-With-Overweight-or-Obesity)

${NOTE}`,
  },
  {
    id: 'flow-kidneys',
    title: 'Can Ozempic protect the kidneys? The FLOW trial explained',
    excerpt:
      'In people with type 2 diabetes and chronic kidney disease, semaglutide lowered the risk of serious kidney events by 24%.',
    category: 'Research',
    readTime: '5 min',
    tags: ['ozempic', 'semaglutide', 'kidney', 'diabetes', 'clinical-trial'],
    coverImage: '/blog/flow-kidneys.svg',
    createdAtUtc: '2026-12-12T09:00:00.000Z',
    content: `Based on research by Vlado Perkovic, MB BS, PhD, Katherine R. Tuttle, MD, and the FLOW trial investigators, published in the New England Journal of Medicine (2024).

## Why kidneys matter in diabetes
Diabetes is one of the most common causes of kidney failure. People with both type 2 diabetes and chronic kidney disease (CKD) face a high risk of dialysis, heart events and early death.

## The trial
- 3,533 adults with type 2 diabetes and CKD.
- Weekly semaglutide 1.0 mg (the Ozempic dose) or placebo.
- Median follow-up of 3.4 years. The trial was stopped early because the benefit was clear.

## The results
- Major kidney disease events (kidney failure, a large drop in kidney function, or death from kidney or heart causes) were 24% less common with semaglutide.
- Major heart events were about 18% less common.
- Death from any cause was about 20% lower.
- Kidney function declined more slowly each year.

## What it means
For people with type 2 diabetes and kidney disease, semaglutide is now another treatment that can protect the kidneys, alongside blood-pressure medicines and SGLT2 inhibitors. Richard Pratley, MD, co-chair of FLOW, called the findings practice changing. If you have diabetes, ask your doctor to check your kidney function and urine albumin at least once a year.

## Sources
- Perkovic V, et al. Effects of Semaglutide on Chronic Kidney Disease in Patients with Type 2 Diabetes. N Engl J Med 2024. [doi:10.1056/NEJMoa2403347](https://doi.org/10.1056/NEJMoa2403347)
- Healio: [Semaglutide slowed progression of CKD, cut cardiovascular events and mortality risk](https://www.healio.com/news/nephrology/20240708/study-semaglutide-slowed-progression-of-ckd-cut-cardiovascular-events-mortality-risk)
- American College of Cardiology: [Evaluate Renal Function With Semaglutide Once Weekly - FLOW](https://www.acc.org/Latest-in-Cardiology/Clinical-Trials/2024/05/29/17/23/flow)

${NOTE}`,
  },
  {
    id: 'surmount-5',
    title: 'Mounjaro vs Wegovy: the first head-to-head trial',
    excerpt:
      'SURMOUNT-5 compared tirzepatide and semaglutide directly: 20.2% vs 13.7% average weight loss after 72 weeks.',
    category: 'Research',
    readTime: '5 min',
    tags: ['tirzepatide', 'semaglutide', 'mounjaro', 'wegovy', 'weight-loss', 'clinical-trial'],
    coverImage: '/blog/surmount-5.svg',
    createdAtUtc: '2026-12-10T09:00:00.000Z',
    content: `Based on research by Louis J. Aronne, MD (Weill Cornell Medicine), and the SURMOUNT-5 trial investigators, published in the New England Journal of Medicine (2025).

## The question
Tirzepatide (Mounjaro, Zepbound) and semaglutide (Ozempic, Wegovy) had each been tested against placebo. SURMOUNT-5 was the first trial to put them side by side.

## How it was done
- 751 adults with obesity, or overweight with a weight-related condition, and no diabetes.
- Each person took the highest dose they could tolerate: tirzepatide 10 or 15 mg, or semaglutide 1.7 or 2.4 mg, once a week.
- 72 weeks of treatment.

## The results
- Average weight loss: 20.2% with tirzepatide vs 13.7% with semaglutide (about 50 lb vs 33 lb).
- Waist circumference: down 18.4 cm vs 13.0 cm.
- People on tirzepatide were more likely to reach every weight-loss target: at least 10%, 15%, 20% and 25%.
- The most common side effects with both drugs were digestive.

## Reading it carefully
- The trial was open-label (people knew which drug they took) and funded by Eli Lilly, the maker of tirzepatide. Dr. Aronne has also advised Novo Nordisk, the maker of semaglutide.
- Dr. Aronne noted that the results were almost identical to what earlier trials of each drug had shown separately.
- Both medicines produced large weight loss. The best choice still depends on your health conditions, side effects, availability and cost.

## Sources
- Aronne LJ, et al. Tirzepatide as Compared with Semaglutide for the Treatment of Obesity. N Engl J Med 2025. [doi:10.1056/NEJMoa2416394](https://doi.org/10.1056/NEJMoa2416394)
- Weill Cornell Medicine: [Head-to-Head Trial Compares Weight Loss Drugs](https://news.weill.cornell.edu/news/2025/05/head-to-head-trial-compares-weight-loss-drugs)

${NOTE}`,
  },
  {
    id: 'stopping-semaglutide',
    title: 'What happens when you stop Ozempic or Wegovy?',
    excerpt:
      'One year after stopping semaglutide, people in the STEP 1 extension regained about two-thirds of the weight they had lost.',
    category: 'GLP-1 & Ozempic',
    readTime: '5 min',
    tags: ['semaglutide', 'weight-regain', 'obesity', 'stopping-treatment'],
    coverImage: '/blog/stopping-semaglutide.svg',
    createdAtUtc: '2026-12-08T09:00:00.000Z',
    content: `Based on research by John P. H. Wilding, DM (University of Liverpool), Rachel L. Batterham, MBBS, and the STEP 1 Study Group, published in Diabetes, Obesity and Metabolism (2022).

## The study
In the STEP 1 trial, adults with obesity but without diabetes took weekly semaglutide 2.4 mg or placebo for 68 weeks, together with lifestyle support. Then all treatment stopped, and 327 participants were followed for another year.

## What the researchers saw
- During treatment, people on semaglutide lost on average 17.3% of their body weight, compared with 2.0% on placebo.
- One year after stopping, they had regained about two-thirds of that loss.
- Improvements in blood pressure, blood sugar and cholesterol also drifted back toward where they started.

## Why this happens
After weight loss, the body fights back: hunger hormones rise and energy use falls. This is biology, not a lack of willpower. The authors concluded that obesity is a chronic disease and that ongoing treatment is usually needed to keep the benefits.

## If you are thinking about stopping
- Talk to your doctor first. Some people can move to a lower maintenance dose instead of stopping completely.
- Keep the habits you built: regular meals with enough protein, strength training and good sleep.
- Weigh yourself regularly and agree on a plan in advance for what to do if weight starts to come back.

## Sources
- Wilding JPH, et al. Weight regain and cardiometabolic effects after withdrawal of semaglutide: the STEP 1 trial extension. Diabetes Obes Metab 2022;24:1553-1564. [doi:10.1111/dom.14725](https://doi.org/10.1111/dom.14725)
- Full text: [PubMed Central](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9542252/)

${NOTE}`,
  },
  {
    id: 'compounded-glp1-risks',
    title: 'Cheap "Ozempic" online: the risks of compounded and fake GLP-1s',
    excerpt:
      'The FDA has warned about fraudulent labels, overdoses from multi-dose vials and products that arrive warm. Here is how to stay safe.',
    category: 'Safety',
    readTime: '5 min',
    tags: ['ozempic', 'compounded', 'counterfeit', 'safety', 'fda'],
    coverImage: '/blog/compounded-glp1-risks.svg',
    createdAtUtc: '2026-12-06T09:00:00.000Z',
    content: `Based on safety communications from the U.S. Food and Drug Administration (FDA).

## Why this is a problem
High demand for semaglutide and tirzepatide created a market for cheaper copies. Compounded medicines are mixed by pharmacies and are not reviewed by the FDA for safety, effectiveness or quality before they are sold. Some products sold online are outright fakes.

## What the FDA has seen
- Fraudulent compounded semaglutide and tirzepatide with false labels, sometimes naming pharmacies that do not exist.
- Overdoses: in several reports, people drew up five to twenty times the intended dose from multi-dose vials. Some needed hospital care.
- Confusion between milligrams, millilitres and "units" on a syringe.
- Injectable products that need refrigeration but were not shipped cold, or arrived broken, damaged or without instructions.
- Multi-dose vials used for longer than 28 days, which raises the risk of contamination.

## Warning signs
- Prices that seem too good to be true.
- Claims that a compounded product is "the same as" Ozempic or Wegovy.
- Spelling mistakes or wrong addresses on the label.
- No prescription or doctor visit required.

## How to stay safe
- Get a prescription from a doctor and fill it at a licensed pharmacy.
- Do not use an injectable that arrives warm or damaged, and do not keep using a multi-dose vial after 28 days.
- If you were given a vial and syringe, ask the pharmacist to show you exactly how much to draw up.
- Report side effects to your doctor straight away.

## Sources
- U.S. FDA: [FDA's Concerns with Unapproved GLP-1 Drugs Used for Weight Loss](https://www.fda.gov/drugs/drug-alerts-and-statements/fdas-concerns-unapproved-glp-1-drugs-used-weight-loss)

${NOTE}`,
  },
  {
    id: 'wegovy-pill',
    title: 'The Wegovy pill: a daily tablet instead of a weekly injection',
    excerpt:
      'In December 2025 the FDA approved oral semaglutide 25 mg for weight management. What is different, and who might prefer it?',
    category: 'GLP-1 & Ozempic',
    readTime: '4 min',
    tags: ['wegovy', 'semaglutide', 'oral', 'pill', 'obesity'],
    coverImage: '/blog/wegovy-pill.svg',
    createdAtUtc: '2026-12-04T09:00:00.000Z',
    content: `Based on reporting by NPR/Associated Press and CNN on the U.S. approval of the Wegovy pill.

## What was approved
On 22 December 2025 the U.S. FDA approved a once-daily Wegovy pill for chronic weight management in adults with obesity, or overweight with at least one related health condition. It contains 25 mg of semaglutide, the same active ingredient as the Wegovy and Ozempic injections and the lower-dose diabetes pill Rybelsus.

## How it compares
- In its main trial, people taking the pill lost 13.6% of their body weight on average over about 15 months, compared with 2.2% on placebo. That is close to the roughly 15% seen with the Wegovy injection.
- Side effects were roughly similar to the injection.
- Like the injection, it starts low and steps up: 1.5 mg, 4 mg, 9 mg and then 25 mg.
- Nausea and other digestive symptoms are the most common side effects.
- Eli Lilly's oral GLP-1, orforglipron, was still under FDA review at the time of the approval. In its trial, the highest dose led to about 11.2% average weight loss.

## Who might prefer a pill
Dr. Fatima Cody Stanford of Massachusetts General Hospital told the AP that a whole group of people could benefit from pills. Doctors also expect them to help people who do not want injections, and to be used to maintain weight after injections. Oral semaglutide has to be taken in a specific way (on an empty stomach with a little water, before food and other medicines) for it to be absorbed, so it needs daily routine.

## Availability
Approval in the United States does not mean the pill is available everywhere. Ask your doctor or pharmacist what is registered and available in your country.

## Sources
- NPR / Associated Press: [U.S. regulators approve Wegovy pill for weight loss](https://www.npr.org/2025/12/23/g-s1-103424/us-approve-pill-for-weight-loss)
- CNN via ABC7: [With FDA approval of Wegovy pill, new era of oral GLP-1 weight loss drugs begins](https://abc7.com/post/fda-approval-wegovy-pill-new-era-oral-glp-1-weight-loss-drugs-begins/18307709/)

${NOTE}`,
  },
  {
    id: 'evoke-alzheimers',
    title: "Semaglutide and Alzheimer's: why the EVOKE trials matter",
    excerpt:
      "Two large trials found that oral semaglutide did not slow early Alzheimer's disease, despite hopeful early signals.",
    category: 'Research',
    readTime: '4 min',
    tags: ['semaglutide', 'alzheimers', 'brain', 'clinical-trial'],
    coverImage: '/blog/evoke-alzheimers.svg',
    createdAtUtc: '2026-12-02T09:00:00.000Z',
    content: `Based on the evoke and evoke+ results announced by Novo Nordisk (November 2025) and presented at CTAD (December 2025), as reported by Alzheimer Europe and Scientific American.

## Why researchers were hopeful
Studies in animals and in large health databases suggested that people with diabetes or obesity who used GLP-1 medicines had a lower risk of dementia. That led to two big trials.

## The trials
- evoke and evoke+ together enrolled 3,808 people aged 55 to 85 with mild cognitive impairment or mild dementia due to Alzheimer's disease, confirmed by amyloid tests.
- Participants took once-daily oral semaglutide (up to 14 mg) or placebo for two years.

## The result
- Semaglutide did not slow the progression of Alzheimer's disease on the main memory-and-function score (CDR-SB).
- Some Alzheimer's-related biomarkers improved, but this did not translate into a clinical benefit.
- The planned one-year extension was stopped.

## What it means
Endocrinologist Daniel Drucker, one of the pioneers of GLP-1 research, called the result a setback for the field. GLP-1 medicines remain valuable for diabetes, obesity, the heart and the kidneys, but they should not be taken in the hope of preventing or treating Alzheimer's disease.

## Sources
- Alzheimer Europe: [Novo Nordisk announces topline results from the Evoke and Evoke+ trials of semaglutide in early AD](https://www.alzheimer-europe.org/news/novo-nordisk-announces-topline-results-evoke-and-evoke-trials-semaglutide-early-ad)
- Alzheimer Europe: [Results of EVOKE and EVOKE+ trials show no effect of oral semaglutide on AD progression](https://www.alzheimer-europe.org/news/results-evoke-and-evoke-trials-show-no-effect-oral-semaglutide-ad-progression)
- Scientific American: [GLP-1 Pill Fails to Slow Alzheimer's Progression in Clinical Trial](https://www.scientificamerican.com/article/glp-1-pill-fails-to-slow-alzheimers-progression-in-clinical-trial/)

${NOTE}`,
  },
  {
    id: 'naion-eyes',
    title: 'Semaglutide and sudden vision loss: what is NAION?',
    excerpt:
      "Europe's medicines regulator lists NAION, an optic nerve condition, as a very rare side effect of semaglutide. Here is what to watch for.",
    category: 'Safety',
    readTime: '4 min',
    tags: ['semaglutide', 'ozempic', 'eyes', 'naion', 'side-effects', 'safety'],
    coverImage: '/blog/naion-eyes.svg',
    createdAtUtc: '2026-11-30T09:00:00.000Z',
    content: `Based on the conclusion of the European Medicines Agency's safety committee (PRAC), June 2025.

## What NAION is
Non-arteritic anterior ischaemic optic neuropathy (NAION) happens when blood flow to the optic nerve drops. It usually causes sudden, painless loss of vision in one eye, often noticed on waking.

## What the regulator concluded
- After reviewing trials, post-marketing reports and published studies, the PRAC concluded that NAION is a very rare side effect of semaglutide (Ozempic, Rybelsus and Wegovy), affecting up to 1 in 10,000 people.
- Large population studies in adults with type 2 diabetes suggested roughly a two-fold higher risk with semaglutide. In absolute terms, that is about one extra case per 10,000 people treated for a year.
- Product information is being updated, and treatment should be stopped if NAION is confirmed.

## What to do
- Seek urgent eye care if you notice sudden vision loss or rapidly worsening sight in one eye.
- Tell your doctor if you already have optic nerve problems, sleep apnoea or other eye conditions before starting treatment.
- Keep the risk in proportion: it is very rare, and for most patients the benefits of treatment are far larger.

## Sources
- European Medicines Agency: [PRAC concludes eye condition NAION is a very rare side effect of semaglutide medicines Ozempic, Rybelsus and Wegovy](https://www.ema.europa.eu/en/news/prac-concludes-eye-condition-naion-very-rare-side-effect-semaglutide-medicines-ozempic-rybelsus-wegovy)

${NOTE}`,
  },
  {
    id: 'glp1-thyroid',
    title: 'GLP-1 medicines and the thyroid: understanding the boxed warning',
    excerpt:
      'Why Ozempic and Wegovy carry a thyroid cancer warning, who should avoid them, and what human studies show so far.',
    category: 'Thyroid',
    readTime: '5 min',
    tags: ['thyroid', 'ozempic', 'semaglutide', 'thyroid-cancer', 'men2'],
    coverImage: '/blog/glp1-thyroid.svg',
    createdAtUtc: '2026-11-28T09:00:00.000Z',
    content: `Based on patient information from Roswell Park Comprehensive Cancer Center (Ryan McSpadden, MD), a 2024 review of GLP-1 receptor agonists and thyroid cancer, and Endocrine News.

## Where the warning comes from
In two-year studies in mice and rats, semaglutide and related medicines caused growth of thyroid C-cells and C-cell tumours. Because of this, the U.S. FDA put a boxed warning on these medicines about medullary thyroid cancer (MTC).

## Who should not use them
- People with a personal or family history of medullary thyroid cancer.
- People with multiple endocrine neoplasia type 2 (MEN2), an inherited condition that causes MTC.

MTC is rare: about 3% of thyroid cancer diagnoses, according to Endocrine News. The most common type, papillary thyroid cancer, comes from different cells. Dr. McSpadden of Roswell Park noted there has been no evidence of a substantial risk of non-medullary thyroid cancer with these drugs.

## What human studies show
- In randomised trials, thyroid cancer was uncommon in people taking GLP-1 medicines.
- Observational studies give mixed results and are more prone to bias.
- The review authors concluded there is no conclusive evidence that these medicines cause thyroid cancer in humans, and warned that excessive worry could lead to unnecessary scans, overdiagnosis and people missing out on useful treatment.
- Long-term registry studies are continuing.

## Practical advice
- Tell your doctor about any family history of thyroid cancer or MEN2.
- Routine thyroid ultrasound is not needed just because you take a GLP-1 medicine.
- Report a new lump in the neck, hoarseness that does not go away, or trouble swallowing.

## Sources
- Roswell Park: [How to weigh the benefits against the risks of popular weight-loss drugs](https://www.roswellpark.org/cancertalk/202409/ozempic-thyroid-cancer)
- Systematic review: [GLP-1 receptor agonists and thyroid cancer risk](https://pmc.ncbi.nlm.nih.gov/articles/PMC10998705/)
- Endocrine News: [New Research Challenges Fears of Semaglutide-Linked Thyroid Cancer Risk](https://endocrinenews.endocrine.org/new-research-challenges-fears-of-semaglutide-linked-thyroid-cancer-risk/)

${NOTE}`,
  },
  {
    id: 'pcos-glp1',
    title: 'PCOS and GLP-1 medicines: what the evidence says',
    excerpt:
      'Semaglutide and similar drugs can help with weight and insulin resistance in PCOS, but they need careful planning around pregnancy.',
    category: "Women's Health",
    readTime: '5 min',
    tags: ['pcos', 'glp-1', 'insulin-resistance', 'fertility', 'women-health'],
    coverImage: '/blog/pcos-glp1.svg',
    createdAtUtc: '2026-11-26T09:00:00.000Z',
    content: `Based on 2025 reviews in Obesity Facts (Dereli, Celik, Ciudin and colleagues) and Endocrine Connections (Monney, Mavromati, Leboulleux and Gariani).

## PCOS in brief
Polycystic ovary syndrome is the most common hormonal disorder in women of reproductive age. It often comes with irregular periods, higher androgen levels, insulin resistance and weight gain, and it raises the long-term risk of type 2 diabetes and heart disease.

## Where GLP-1 medicines fit
- Weight loss is a key part of PCOS care. International guidelines recommend lifestyle changes and metformin, and suggest GLP-1 medicines for weight management in adults with PCOS and higher weight.
- Semaglutide can deliver 10 to 15% weight loss over one to two years.
- Studies suggest improvements in insulin sensitivity, lipid levels and cycle regularity, and researchers are exploring direct effects on ovulation.
- PCOS-specific evidence is still limited, so more and larger trials are needed.

## The pregnancy question
Many women with PCOS hope to conceive. GLP-1 medicines must not be used in pregnancy, so effective contraception is needed during treatment, followed by a wash-out period before trying to conceive (at least two months for semaglutide). Weight loss itself can restore ovulation, so unplanned pregnancies can happen.

## Talk to your endocrinologist about
- Your goals: cycle regularity, fertility, weight or diabetes prevention.
- Whether metformin, a GLP-1 medicine or both suit you.
- A contraception and pregnancy-planning timeline.

## Sources
- Review: [GLP-1 Receptor Analogs: Evidence Linking to Effect on Metabolic and Reproductive Functions in Patients with PCOS and Obesity](https://pubmed.ncbi.nlm.nih.gov/40743996/), Obesity Facts 2025
- Monney M, Mavromati M, Leboulleux S, Gariani K. [Endocrine and metabolic effects of GLP-1 receptor agonists on women with PCOS, a narrative review](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11949528/), Endocrine Connections 2025

${NOTE}`,
  },
  {
    id: 'glp1-pregnancy',
    title: "Pregnancy, birth control and GLP-1 medicines: what to plan for",
    excerpt:
      'Stop at least two months before trying to conceive, and know how tirzepatide can affect the pill. A practical checklist.',
    category: "Women's Health",
    readTime: '4 min',
    tags: ['pregnancy', 'contraception', 'ozempic', 'tirzepatide', 'fertility', 'women-health'],
    coverImage: '/blog/glp1-pregnancy.svg',
    createdAtUtc: '2026-11-24T09:00:00.000Z',
    content: `Based on U.S. prescribing information for semaglutide and tirzepatide, reporting by Cathy Cassata for Healthline, and GoodRx Health.

## Why timing matters
GLP-1 medicines are not used during pregnancy because there is not enough information about their effects on a developing baby. Semaglutide stays in the body for weeks (its half-life is about one week), so the labels advise stopping at least two months before a planned pregnancy.

## If you become pregnant while taking one
Stop the medicine and contact your doctor promptly. Many people have shared stories of unexpected pregnancies, nicknamed "Ozempic babies", partly because weight loss can restore ovulation.

## Birth control
- Tirzepatide (Mounjaro, Zepbound) slows stomach emptying and can reduce how well birth-control pills are absorbed. The label recommends switching to a non-oral method, or adding a barrier method such as condoms, for four weeks after starting and for four weeks after each dose increase.
- With semaglutide the effect on the pill appears smaller, but ask your doctor which method is best for you.

## Breastfeeding
These medicines are not recommended while breastfeeding. Restart only after discussing it with your doctor.

## A simple checklist
- Planning a pregnancy in the next year? Tell your doctor before you start.
- On tirzepatide and the pill? Use backup contraception as advised.
- Stop the medicine at least two months before trying to conceive, with medical guidance.

## Sources
- Healthline (Cathy Cassata): [Ozempic's Effects on Pregnancy and Fertility: Experts Answer 4 Common Questions](https://www.healthline.com/health-news/ozempics-effects-on-pregnancy-and-fertility-experts-answer-4-common-questions)
- GoodRx Health: [Semaglutide and fertility](https://www.goodrx.com/classes/glp-1-agonists/semaglutide-and-fertility)
- GoodRx Health: [Ozempic and pregnancy](https://www.goodrx.com/ozempic/ozempic-and-pregnancy)

${NOTE}`,
  },
  {
    id: 'glp1-muscle',
    title: 'Keeping muscle while losing weight on GLP-1 medicines',
    excerpt:
      'About a quarter of the weight lost can be lean mass. Protein and strength training make the difference.',
    category: 'Nutrition & Lifestyle',
    readTime: '5 min',
    tags: ['muscle', 'protein', 'exercise', 'glp-1', 'nutrition'],
    coverImage: '/blog/glp1-muscle.svg',
    createdAtUtc: '2026-11-22T09:00:00.000Z',
    content: `Based on reporting by National Geographic and by Melanie Radzicki McManus for CNN.

## Is muscle loss a real concern?
Whenever you lose weight, part of it is lean mass: muscle, but also water, bone and organ tissue. Some estimates suggest lean mass can make up to 40% of the weight lost on GLP-1 medicines. Experts quoted by National Geographic point out that this may reflect very large calorie deficits and fast weight loss rather than the drugs themselves, and that losing lean mass is not the same as losing muscle.

## Who should pay most attention
Strength matters at every age, but experts say it is especially important for people aged 65 and older, who already have less muscle to spare. Strong muscles protect bones, prevent falls and support long-term metabolic health.

## What helps
- Strength training: two to three sessions a week, working all major muscle groups. Research suggests resistance training can help people keep or even build strength while they lose weight. Start slowly, because nausea and low appetite are common early on.
- Enough protein: include a protein food at every meal, for example eggs, yogurt, beans, lentils, fish, chicken or cheese. Your doctor or dietitian can give you a personal target.
- Do not skip meals: a smaller appetite makes it easy to under-eat. Small, regular, protein-first meals help.
- Measure more than weight: strength, waist size and how you feel day to day matter too.

## Sources
- National Geographic: [How to Build Muscle and Stay Strong While Taking GLP-1s](https://www.nationalgeographic.com/health/article/glp-1-weight-loss-maintain-muscle-strength)
- CNN (Melanie Radzicki McManus): [Taking GLP-1s for weight loss? Here's why strength training is key](https://abc17news.com/news/2025/08/18/taking-glp-1s-for-weight-loss-heres-why-strength-training-is-key/)

${NOTE}`,
  },
];

module.exports = articles.map((article) => ({ author: AUTHOR, ...article }));
