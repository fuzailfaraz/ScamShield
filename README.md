# Scam Shield
Roman Urdu scam and phishing message detection (NLP course project). Team: Fuzail, Ali, Ahmed.

## Setup
    python -m venv .venv
    source .venv/bin/activate        # Windows: .venv\Scripts\activate
    pip install -r requirements.txt
    pytest -q

## Folders
| Folder | Content |
|---|---|
| data/raw | Original files. Never edited, never committed |
| data/interim | Cleaned, waiting for labels |
| data/processed | Unified schema |
| src/scamshield | Python code |
| notebooks | Colab notebooks |
| api, web | Phase 5 and 6 |
| reports | Guides, audit, SRD changes, report draft, usability kit, demo script, viva prep |

## Phase 1 commands (run from the repo root)
1. Save the Google Form export as `data/raw/form1.csv`.
2. See the column names:

       python -m src.scamshield.prepare_form data/raw/form1.csv --list-columns

3. Clean it. Only the columns given in `--text-cols` are kept:

       python -m src.scamshield.prepare_form data/raw/form1.csv --source form1 \
         --text-cols "Message 1" "Message 2" --name-col "Name"

4. Download `phishing_dataset_1000.xlsx` from https://zenodo.org/records/21810885 into data/raw, then:

       python -m src.scamshield.prepare_zenodo data/raw/phishing_dataset_1000.xlsx

5. Audit table:

       python -m src.scamshield.audit

6. Daraz vocabulary (normalizer only):

       python -m src.scamshield.daraz_vocab data/raw/daraz.csv --text-col "review"

The first run of step 3 creates `.respondent_salt`. Share it privately with the team and do not commit it.
Run form cleaning on one laptop, so that everyone labels the same ids.

## Phase 2-4: build dataset, train, evaluate
    python -m src.scamshield.build_dataset          # kappa, group splits, frozen test ids
    python -m src.scamshield.train                  # baselines + hybrid tuning -> models/
    python -m src.scamshield.experiments            # E1-E5, run ONCE at the end
    # Colab GPU: python -m src.scamshield.finetune_xlmr --seed 0   (not run yet)

## API (Phase 5)
    pip install -r requirements-api.txt
    uvicorn api.main:app --port 8000     # rules-only until models/fast.joblib exists
    # env: ALLOWED_ORIGINS, RATE_LIMIT, MODEL_DIR, REPORT_FILE + ADMIN_TOKEN (opt-in reports)
Deploy: Hugging Face Space (Docker), uses `Dockerfile`. Set ALLOWED_ORIGINS to the web app domain.

## Web app (Phase 6)
    cd web && cp .env.example .env && npm install && npm run dev   # VITE_USE_MOCK=true works without the API
    # real API: VITE_USE_MOCK=false, VITE_API_URL=https://<your-space>.hf.space, then npm run build
Deploy `web/dist` to Netlify, Vercel or GitHub Pages. Helpline numbers live in `web/config/helplines.json`
and `reports/srd_changes.md` lists what to verify. Game messages: `web/src/data/gameMessages.json`
(invented examples), copy: `web/src/lib/i18n.js`.

## Credits
Roman Urdu Phishing SMS Dataset for Smishing Detection Research, Ghufran Siddiq, Zenodo,
DOI 10.5281/zenodo.21810885, CC BY 4.0.
