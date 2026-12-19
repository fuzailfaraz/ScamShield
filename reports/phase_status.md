# Phase status
## Phase 0: Setup
- [x] Folder structure, README, requirements, .gitignore
- [x] Hello-world notebook file
- [ ] Create private GitHub repo and push (team)
- [ ] Each member runs notebooks/00_hello.ipynb on Colab
- [ ] Shared Drive folder
- [ ] Team approves SRD, with reports/srd_changes.md
- [ ] Roles agreed, daily 10-minute check-in
## Phase 1: Data collection and audit
- [x] Cleaning, Zenodo, audit and vocabulary scripts
- [ ] Launch Form 2 (reports/form2.md), target 150+ responses
- [ ] Run cleaning on Form 1, check junk_review CSV and names by hand
- [ ] Download Zenodo file and run script
- [ ] Get Daraz reviews file and extract vocabulary
- [ ] Audit table made from real data, data/raw frozen
## Phase 2: Labelling (code ready, needs real data)
- [x] build_dataset.py (kappa, group splits, frozen ids), labelling guide
- [ ] Two members label form sheets, third settles `disputed_for_third_member.csv`, kappa >= 0.70
## Phase 3: Normalizer
- [x] normalizer + rules + 32 variant tests (all pass). Rule weights were tuned on invented examples only: re-check on real data.
## Phase 4: Models
- [x] train.py, experiments.py (E1-E5), finetune_xlmr.py
- [ ] NOT RUN on real data. XLM-R never run. No accuracy numbers exist yet.
## Phase 5: API
- [x] /predict /health /report, rate limit, no text logging, Dockerfile
- [ ] Deploy to Hugging Face Space; measure latency there (target < 2 s)
## Phase 6: UI
- [x] 5 screens, mock mode, Urdu RTL, game, share card, learn; checked in Chromium at 360 px
- [ ] Test on 3 real phones (Android Chrome, iPhone Safari, low-end Android); haptics/share need a real device
- [ ] Native review of Roman Urdu and Urdu copy; verify NCCIA 1799 on an official page
## Phase 7: Evaluation, usability test, report: team

## Update 19 Dec (no form labels yet)
- [x] Normalizer: 18 variants learned from Zenodo raw/normalized pairs (variants_zenodo.json); fixed wrong mappings found on real form text ("app", "kiya", "main/me/he" are left alone). 70 tests pass.
- [x] Zenodo-only baselines (zenodo_baseline.py): F1 = 1.000 for NB, LogReg and SVM under random split, group split AND capped templates. Zenodo is too easy to say anything about generalisation. Do not report it as a result.
- [x] Diagnostic (unlabelled form messages, nothing tuned on it): a Zenodo-trained LogReg gives low scam probability to English scam messages (about 0.06 to 0.37, e.g. "You have won a car plz click the link"). This confirms the English-means-safe shortcut. E1 on the labelled form test set will measure it properly.
- [ ] BLOCKED: two members label the form sheets -> build_dataset -> train -> experiments. Form 2 needed for a test set of 100+.

## Update 19 Dec (provisional, labels by Claude)
- [x] Provisional labels, Phase 2-4 pipeline run end to end in a scratch copy. Real repo test set NOT frozen.
- [x] Rules gaps fixed (English 'win' phrases, amounts without 'rupay', receipts no longer flagged). 78 tests pass. STOP rule changes before the real freeze.
- [x] Provisional model in models/ (see models/PROVISIONAL.txt). API + web app tested together in Chromium (real API, CORS ok, error state ok).
- [x] API latency (local, with LIME explanations): median about 0 s, p95 0.11 s. Hugging Face free CPU will be slower: measure there.
- Provisional test results (75 messages, labels by Claude): E1 recall 0.76 / FP 0.11; E2 recall 0.82 / FP 0.03; deployed hybrid recall 0.71 / FP 0.00; rules only recall 0.63 / FP 0.00. See experiments_PROVISIONAL.json. Too small to compare models.
- [ ] XLM-RoBERTa: not run (needs GPU on Colab).

## Update 19 Dec (evening)
- [x] notebooks/01_xlmr_colab.ipynb and finetune_xlmr.py (now saves validation probabilities). NOT RUN: needs a GPU and the real labelled data. Written without a test run, so expect small fixes on the first Colab run.
- [x] DEPLOY.md (Hugging Face Space + Netlify), deploy/hf_space_README.md. Not yet followed on a real account.

## Update 19 Dec (night): Phase 7 prep
- [x] report_draft.md (all [FILL] marks need real numbers), usability_test.md, demo_script.md, viva_prep.md
- [ ] Run the usability test, final test run once, finish the report, slides (after results), rehearse the viva.
