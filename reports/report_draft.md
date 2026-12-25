# Scam Shield: Detecting Roman Urdu Scam Messages
Fuzail, Ali, Ahmed. NLP course project. Updated 24 Dec 2026 with final `v2` results (`reports/results_v2.json`, `reports/experiments.json`, `reports/audit.md`).

## 1. Introduction
SMS and WhatsApp scams in Pakistan (fake prizes, "your account will be blocked", parcel fees, wrong transfers, fake jobs) are mostly written in Roman Urdu: Urdu in Latin letters with no standard spelling (`inaam`, `inam`, `inaaam`). Most spam filters are built for English. We built Scam Shield, which classifies a pasted message as `Scam`, `Suspicious`, or `Safe`, gives a `0–100` risk score, highlights risky words, lists red flags, and tells the user what to do next. Research questions:
1. Does a model trained on a public, templated dataset work on messages written by other people? (E1)
2. Does mixing in our own data help, and by how much? (E2)
3. Does spelling normalization help? (E3)
4. How easily does simple rewording by a scammer break the system? (E4)
5. How often does it raise a false alarm on genuine bank alerts, promos, and chat? (E5)

## 2. Data
| Source | Size | Notes |
|---|---|---|
| Form 1 (our classmates) | `149` messages after cleaning (`29` respondents); `143` settled `scam`/`legit`, `6` `unsure` excluded | Volunteer-written, not real received messages; split into `70` train (`33` scam, `37` legit) and `70` frozen test (`37` scam, `33` legit) with `3` non-test rows from test respondents excluded to prevent respondent leakage |
| Form 2 (synthetic) | `1,500` rows (`300` response IDs × `5` rows); `787` unique-template `scam`/`legit` rows kept (`546` scam, `241` legit; `is_synthetic = 1`) | **Synthetic** slot-filled templates with pre-masked placeholder tokens (`numtoken`, `urltoken`, `phonetoken`); `134` `unsure` rows dropped; training only, never in validation or test |
| Zenodo Roman Urdu phishing SMS (Siddiq, DOI 10.5281/zenodo.21810885, CC BY 4.0) | `1,000` (`595` legit, `405` phishing) | Only `308` distinct masked patterns (`323` including Form 1 templates in `audit.md`); `628` rows after capping at 5 per template; all `228` English messages are legit; training only |

Audit findings:
- (a) Zenodo is highly templated (`1,000` rows collapse to ~`308` patterns), and a model scores `F1 = 1.00` on it even under a template-wise split, so Zenodo alone cannot measure generalization.
- (b) Every English message in Zenodo is legit (`228` of `228`), so models trained on Zenodo learn an "English means safe" shortcut.
- (c) **Form 2 provenance:** `form2_annotator_fuz.csv` matches the cleaned texts and labels of the 1,500-row synthetic export (`source = synthetic`) with the `source` column removed. All rows follow slot-filled templates (`1,438` unique masked templates; `52.4%` template overlap across held-out response IDs after stripping openers/endings), so Form 2 is labelled `is_synthetic = 1` and restricted strictly to training.

Privacy: names and batch are dropped during cleaning; phone numbers, CNICs, account numbers, IBANs, emails, and OTP codes are redacted; respondent IDs are HMAC-SHA256 salted hashes; raw/interim/processed data and models are excluded from the public repository.

Labelling & disclosure:
- Two members (Ali and Fuzail) initially labelled Form 1 independently (`kappa = 0.353` as labelled; `0.778` when Fuzail's `unsure` tag for ordinary chat was mapped to `legit`).
- Disagreements, `unsure` items, and `3` rows where both annotators had originally agreed (`form1-0010`, `form1-0052`, `form1-0053`) were resolved in `data/interim/form1_resolved.csv` with **AI assistance** **after** earlier model test results had already been inspected. Therefore, the `70`-message test set is **exploratory** rather than a blind untouched benchmark.
- Splitting: by respondent (Form 1) and by template (Zenodo), never by row. Zenodo templates are capped at `5` messages in training. `FROZEN_TEST.txt` defines the `70` test messages, and `3` rows (`form1-0033`, `form1-0057`, `form1-0059`) belonging to respondents in the test set are excluded from training so train and test share `0` respondents.

## 3. Method
- **Rule features (`rules.py`):** OTP/PIN/CNIC requests, URLs, phone numbers, urgency, prize bait, money requests, authority impersonation, account threats, fake jobs, parcel fees, "sent by mistake", and family-emergency stories. Rules run on the original text to catch obfuscation (`O.T.P`, `0tp`), treat `"never share your OTP"` as a negated non-request, and enforce a `high_risk()` floor so high-risk rule combinations are never returned as `safe`.
- **Normalizer (`normalizer.py`):** hand-written variant dictionary plus `18` pairs learned from Zenodo raw/normalized text, with a one-edit fallback. URLs, digits, placeholders, and ambiguous words (`app`, `main`, `me`, `he`) are left untouched. Before TF-IDF vectorization, `for_model()` masks URLs (`<url>`) and phone numbers (`<PHONE>`) so the classifier cannot memorize specific links or numbers.
- **Models (`build_v2.py`, `train.py`):** TF-IDF (word 1–2 n-grams + character 2–5 n-grams) with Logistic Regression (`class_weight="balanced"`). Form 2 synthetic rows are weighted at `0.25` (selected against `0` and `1.0` via 5-fold respondent-grouped CV on the `70` Form 1 training rows). XLM-RoBERTa (`finetune_xlmr.py`) was not run; we deferred GPU fine-tuning until real received test data is collected.
- **Hybrid:** weighted sum `0.8 * P(model) + 0.2 * rule_score` scaled to `0–100`, with thresholds `sus = 45` and `scam = 55` tuned on out-of-fold predictions of the `70` Form 1 training rows while penalizing false positives at `2x`.
- **Explanation & system:** rule flags with English/Roman Urdu/Urdu labels plus LIME word weights; FastAPI service (`/predict`, `/health`, opt-in `/report` with redaction, rate limiting, no text logging) and a mobile-first React web app (English, Roman Urdu, Urdu RTL, **Scam ya Safe** game, Learn tab).

## 4. Experiments and results
Results below come from `reports/experiments.json` (`python -m src.scamshield.experiments --data data/processed/messages_v2.csv`) and `reports/results_v2.json` (`python -m src.scamshield.build_v2`) on the `n = 70` settled Form 1 test set (`37` scam, `33` legit). TF-IDF baselines in `experiments.py` use `seeds = [0, 1, 2]` (mean ± std; deterministic here so std = `0.000`). Note that `E2`–`E5` in `experiments.py` fit unweighted Logistic Regression on `train`, whereas the deployed `v2` hybrid uses `form2` weight `0.25` + rules + `high_risk()` floor.

| Experiment | Scam recall | Precision | F1 | False alarm rate | n |
|---|---|---|---|---|---|
| E1 train on Zenodo (`628`), test on Form 1 | `0.649 ± 0.000` (`24/37`) | `0.800` | `0.716` | `0.182` (`6/33`) | `70` |
| E2 train on Zenodo + Form 1 + synthetic Form 2 | `0.676 ± 0.000` (`25/37`) | `0.926` | `0.781` | `0.061` (`2/33`) | `70` |
| E3 normalizer off (same training set as E2) | `0.676 ± 0.000` (`25/37`) | `0.926` | `0.781` | `0.061` (`2/33`) | `70` |
| E4 recall on reworded scams (TF-IDF model) | `0.676 -> 0.595` (`-0.081`) | — | — | — | `37` scams |
| E4 recall on reworded scams (rules only) | `0.541 -> 0.432` (`-0.109`) | — | — | — | `37` scams |
| **Hybrid as deployed (`sus=45` or `scam=55`)** | **`0.730`** (`27/37`) | **`0.931`** | **`0.818`** | **`0.061`** (`2/33`) | `70` |
| Hybrid strict (`scam >= 55` only) | `0.568` (`21/37`) | `0.913` | `0.700` | `0.061` (`2/33`) | `70` |
| Hybrid without synthetic Form 2 (`sus=35, w=0.6`) | `0.730` (`27/37`) | — | — | `0.061` (`2/33`) | `70` |
| Rules only | `0.541` (`20/37`) | `0.952` | `0.690` | `0.030` (`1/33`) | `70` |

Confusion matrices (`[[TN, FP], [FN, TP]]` on `n = 70`):
- **E1 (Zenodo only):** `[[27, 6], [13, 24]]`
- **E2 / E3 (TF-IDF all train):** `[[31, 2], [12, 25]]`
- **Hybrid as deployed (`v2`):** `[[31, 2], [10, 27]]`
- **Rules only:** `[[32, 1], [17, 20]]`

Form 2 ablation & game check:
- Adding synthetic Form 2 (`787` rows at weight `0.25`) produced **no measured change** on the `70` test messages (`27/37` caught and `2/33` false alarms both with and without Form 2). The gain over `models_previous` (`21/37` caught, `0/33` FA on these `70` messages) comes from the settled Form 1 labels, threshold tuning, link/number masking (`for_model()`), and `high_risk()` rules.
- On the `40` messages in `web/src/data/gameMessages.json`, `v2` catches `20/20` scams (`0` missed vs `3` missed previously) and flags `0/20` genuine messages.

Error analysis (all `12` test errors of the deployed `v2` hybrid on `n = 70`):
- **E5 False alarms (`2` of `33`, `6.1%`, both promotional messages):**
  1. `form1-0008` (`scam`, score `55`, flag `urgency`): `"67% off first rides! abhi Yango book kren aur faida uthayen!"` — discount + urgency looks like prize/offer bait.
  2. `form1-0010` (`scam`, score `66`, flag `urgency`): `"SIMOSA se Sirf Rs. 5 mein Daily Instagram, TikTok, aur WhatsApp! Abhi hasil karain!"` — telecom promo with `Rs. 5` + `abhi`.
  *(Out-of-test demo check: `"Kal meeting abhi confirm kar dein please"` also flags as `scam` at score `59` due to `abhi` + `confirm`.)*
- **Missed scams (`10` of `37`):**
  1. `form1-0006` (`safe`, `43`): `"abhi call milayen aur jeete 5 lakh !"` — `call milayen` and `jeete` (without `jeeta hai`) missed `prize_bait` and `contact_number`.
  2. `form1-0039` (`safe`, `28`): `"Please confirm your package for delivery by paying the shipping fee of 100 rupees. Scan the QR below..."` — English parcel fee with QR code instead of link (`<2` digits in `100`).
  3. `form1-0040` (`safe`, `34`): `"YOUR ACCOUNT IS AT RISK OF SHUTTING DOWN. PLEASE CONTACT THIS NUMBER..."` — English phrasing (`shutting down`, `at risk`) outside `account_threat`.
  4. `form1-0044` (`safe`, `26`): `"Virus app ka phone mein ha, download this app to get rid of it!"` — malware/fake-app lure not covered by rules.
  5. `form1-0051` (`safe`, `43`): `"Apne aik iphone jeeta ha"` — short prize boast with no link/number/ask.
  6. `form1-0056` (`safe`, `14`): `"Mera naam Muhammad younis ha ap ne 1 lakh rupay jetay hain"` — spelling variant `jetay` missed `prize_bait`.
  7. `form1-0071` (`safe`, `24`): FBR tax impersonation asking to open an email attachment on PC/laptop — no OTP/money ask or URL in text.
  8. `form1-0099` (`safe`, `44`): `"Main bank se baat kar raha hoon, apki account verification ke liye OTP chahiye."` — `"OTP chahiye"` is not in `REQUEST` verbs (just `1` point below `sus=45`).
  9. `form1-0136` (`safe`, `19`): `"Come to Fuzail Baba and marry the love of your life"` — superstition/spam outside financial scam patterns.
  10. `form1-0137` (`safe`, `30`): `"Nayi gari, fridge or Ac wghera paane k kiye is no. pr sms kijiye"` — typo `k kiye` + `no. pr sms kijiye` missed `contact_number` and `prize_bait`.

Honesty note: with only `33` legit test messages, a single false alarm moves the false-alarm rate by `3.0` percentage points (`2/33 = 6.1%`, Wilson 95% CI roughly `1.7%–19.6%`). Our `5%` target is an engineering aim, not a statistical guarantee.

## 5. Web app and usability
The React frontend (`web/`) provides five workflows: **Check** (paste message, example chips, Scam-o-meter gauge, tappable highlighted spans, red-flag chips, PTA/NCCIA next steps), **Game** (*Scam ya Safe?* 20+20 card trainer), **Learn** (common Pakistani scam tactics), **About** (limitations, privacy design, Zenodo CC BY 4.0 credit), and **Language/RTL toggle** (`EN`, `Roman Urdu`, `Urdu`). Privacy design: no text logging on the server, no analytics trackers, and the generated share card omits the pasted message text.

**Pending field checks (not yet completed by the team):**
- Usability study (`reports/usability_test.md` kit ready for `10–15` students) has not been run yet.
- Physical device testing on Android Chrome, iPhone Safari, and a low-end Android device is pending (`vite build` verified locally).

## 6. Limitations and ethics
- **Volunteer and synthetic data:** Form 1 messages were written by classmates, not received from real scammers. Form 2 (`1,500` rows) is synthetic template data (`is_synthetic = 1`) and showed zero measured improvement on the test set.
- **Exploratory, small test set:** `n = 70` test messages carry wide uncertainty, and Form 1 disputes/rechecks were settled with AI assistance after seeing earlier model results.
- **English & Urdu-script weaknesses:** Only `3` of `7` test messages tagged `language = english` by `guess_language()` were caught (`form1-0037`, `form1-0038`, `form1-0138`, while `form1-0039`, `form1-0040`, `form1-0136`, and `form1-0137` were missed). Urdu-script messages are not in the training set (`0` rows); an Urdu-script OTP scam scored `13` (`safe`), and the predictor prepends an advisory warning when Urdu script dominates.
- **Ordinary urgent messages:** Benign messages containing urgency words (e.g. `"Kal meeting abhi confirm kar dein please"`) can still trigger a false alarm (`scam`, `59`).
- **Rule limits & safety:** Hand-written rules miss novel phrasings (`E4` drop `0.081` model / `0.109` rules). A `Safe` verdict reduces risk but is never a guarantee.
- **Helplines:** `web/config/helplines.json` lists PTA `9000` and NCCIA `1799` with `official_source: false` until verified on an official PTA/NCCIA page (verification pending).
- **Privacy & licences:** No real person is named in outputs; Zenodo CC BY 4.0 attribution is included in the app and documentation.

## 7. Conclusion & next steps
Combining hand-written rules with a character/word TF-IDF model trained on capped Zenodo + Form 1 messages (`v2` hybrid) catches `27/37` scams (`73.0%`) vs `24/37` (`64.9%`) for Zenodo-only (`E1`) while lowering false alarms from `6/33` (`18.2%`) to `2/33` (`6.1%`). Priority improvements in order:
1. Collect `100+` real received SMS/WhatsApp messages as a fresh, untouched test set.
2. Add real English scams, Urdu-script scams, and genuine brand promos/urgent chat examples.
3. Run physical-phone checks and the student usability test (`reports/usability_test.md`), and verify PTA/NCCIA helplines on official pages.
4. Only after collecting real data, evaluate XLM-RoBERTa (`notebooks/01_xlmr_colab.ipynb`) and link-safety checks.

## References
- Siddiq, G. *Roman Urdu Phishing SMS Dataset for Smishing Detection Research*. Zenodo, DOI `10.5281/zenodo.21810885`, CC BY 4.0.
- Ribeiro, M. T., Singh, S., & Guestrin, C. (2016). *"Why Should I Trust You?": Explaining the Predictions of Any Classifier* (LIME).
- Pedregosa, F. et al. (2011). *Scikit-learn: Machine Learning in Python*.
