# Phase status
## Phase 0: Setup
- [x] Folder structure, README, requirements, `.gitignore` (updated with `models_previous/`)
- [x] Hello-world notebook file
- [x] Private GitHub repo created and pushed
- [ ] Each member runs `notebooks/00_hello.ipynb` on Colab
- [ ] Shared Drive folder
- [ ] Team approves SRD, with `reports/srd_changes.md`
- [ ] Roles agreed, daily 10-minute check-in

## Phase 1: Data collection and audit
- [x] Cleaning, Zenodo, audit and vocabulary scripts
- [x] Form 1 cleaned (`149` messages, `29` respondents) and Zenodo converted (`1,000` messages, `308` masked templates)
- [x] Form 2 collected (`1,500` synthetic slot-filled rows; `is_synthetic = 1`, `787` kept for training only)
- [ ] Collect 100+ **real received** messages as an untouched test set (Form 2 is synthetic)
- [ ] Get Daraz reviews file and extract vocabulary (`daraz_vocab.csv`)
- [x] Data audit updated in `reports/audit.md`

## Phase 2: Labelling
- [x] `build_dataset.py` and `build_v2.py` (kappa, respondent/template splits, frozen test IDs, leak guard)
- [x] Two members labelled Form 1 (`kappa = 0.353` raw; `0.778` mapping `unsure` chat to `legit`); remaining disputes and 3 agreed recheck rows were settled with AI assistance in `data/interim/form1_resolved.csv` (`6` `unsure` excluded)
- [x] Zero respondent overlap between `train` (`70`) and `test` (`70`) in `data/processed/messages_v2.csv`

## Phase 3: Normalizer & Rules
- [x] Normalizer + rules + 32 variant tests + rule/API fix tests (`84` tests pass)
- [x] Links and phone numbers masked via `for_model()` before TF-IDF vectorization; high-risk rule combinations never shown as `safe`

## Phase 4: Models & Experiments (v2)
- [x] `build_v2.py` run under `scikit-learn==1.10.0`: `models/fast.joblib` + `models/hybrid.json` (`model_weight=0.8`, `sus=45`, `scam=55`), `reports/results_v2.json`
- [x] `experiments.py` (E1–E5) run on `data/processed/messages_v2.csv` -> `reports/experiments.json`
- [x] Deployed hybrid on `70` test messages: `27/37` scams flagged (`73.0%`), `2/33` false alarms (`6.1%`). Form 2 synthetic training data produced no measured test improvement (`27/37` caught, `2/33` FA with and without Form 2).
- [ ] XLM-RoBERTa (`notebooks/01_xlmr_colab.ipynb`): not run (needs GPU on Colab; defer until real received test data is collected)

## Phase 5: API
- [x] `/predict`, `/health`, `/report`, `/admin/export`, rate limiting, no text logging, `Dockerfile`
- [x] Verified locally via TestClient and live Uvicorn probe
- [ ] Deploy to Hugging Face Space (`DEPLOY.md`, copying `models/{fast.joblib,hybrid.json}`); measure latency there (target < 2 s)

## Phase 6: UI
- [x] 5 screens, mock mode, Urdu RTL, Scam ya Safe game (`0/20` scams missed, `0/20` false alarms on v2), share card, Learn tab; `npm run build` passes cleanly
- [ ] Test on 3 real phones (Android Chrome, iPhone Safari, low-end Android)
- [ ] Native review of Roman Urdu and Urdu copy; verify NCCIA 1799 on an official page

## Phase 7: Evaluation, usability test, report
- [x] `reports/report_draft.md`, `reports/data_card.md`, `reports/model_card.md`, `reports/audit.md` updated with `v2` metrics and disclosures
- [ ] Run usability test (`reports/usability_test.md`) and fill Section 5 / helpline verification date in the report
- [ ] Rehearse demo and viva (`reports/demo_script.md`, `reports/viva_prep.md`)
