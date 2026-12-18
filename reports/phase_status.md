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
