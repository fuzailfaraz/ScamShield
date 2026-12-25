# Scam Shield

Scam and phishing message detection for **Roman Urdu and English**. Paste a message and get a verdict (safe, suspicious or scam), a risk score, the red flags found and advice on what to do.

NLP course project by Fuzail, Ali and Ahmed.

> Scam Shield is a learning project, not a security product. A "safe" result means no strong signs were found, not that the message is safe. Never share an OTP or PIN.

## Features

- **Check a message:** verdict, 0–100 risk score, highlighted words and reasons.
- **Three interface languages:** English, Roman Urdu and Urdu.
- **Spot-the-scam game** and a short learning section.
- **Share card** that leaves out the message text.
- **Privacy:** the API does not store or log pasted messages. Reporting is opt-in, off by default, and saves only redacted text.

## How it works

1. **Normalizer** maps Roman Urdu spelling variants to one form. Links and phone numbers become placeholders for the model.
2. **Rules** look for warning signs such as OTP requests, account threats, prize bait, parcel fees and links.
3. **Model:** TF-IDF (word and character n-grams) with Logistic Regression.
4. **Hybrid score:** a weighted mix of model and rules. High-risk combinations are never shown as safe.

## Data

| Source | Description | Used for |
|---|---|---|
| Form 1 | 149 volunteer-written messages, 143 with a final scam/legit label | 73 training, 70 testing |
| Form 2 | 1,500 **synthetic**, template-based rows, 787 kept after cleaning | Training only |
| [Zenodo dataset](https://zenodo.org/records/21810885) | 1,000 templated Roman Urdu and English messages, capped at 5 per template (628 rows) | Training only |

**Labelling:** two members labelled Form 1 independently. Cohen's kappa was 0.353 as labelled, and 0.778 after counting one annotator's "unsure" (used for ordinary chat) as legit. Disagreements and rechecked rows were then settled in a resolved sheet, with AI assistance.

Raw and processed data and trained models are **not included** in this repository, for privacy.

## Results

Test set: 70 volunteer-written Form 1 messages (37 scam, 33 legit).

| Model | Scams caught | False alarms |
|---|---|---|
| Current hybrid | 30 / 37 (81%) | 3 / 33 (9%) |
| Current approach without Form 2 | 27 / 37 (73%) | 2 / 33 (6%) |
| Earlier model | 21 / 37 (57%) | 0 / 33 (0%) |

Read these as **exploratory**:

- The test messages had been examined before the latest changes, and labels were settled after earlier results were seen.
- The test set is small, so the uncertainty is wide.
- A few training messages come from people who also have messages in the test set.

### Known limitations

- Weak on English scams (3 of 7 caught in the test set).
- Urdu-script messages are not reliably detected.
- Brand promotions and ordinary urgent messages can be flagged.
- XLM-RoBERTa code is included but has not been run.

## Project structure

| Path | Contents |
|---|---|
| `src/scamshield/` | Data preparation, rules, training and prediction |
| `api/` | FastAPI service |
| `web/` | React and Vite web app |
| `tests/` | Automated tests |
| `notebooks/` | Colab notebooks |
| `reports/` | Model card, data card, labelling guide and project reports |
| `deploy/` | Hugging Face Space settings |

## Getting started

You need Python 3.12 and Node.js 20.19+ or 22.12+.

```bash
git clone https://github.com/fuzailfaraz/ScamShield.git
cd ScamShield
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
pytest -q
```

### Run the API

```bash
uvicorn api.main:app --port 8000
```

Without `models/fast.joblib`, the API runs in **rules-only mode**, so results will differ from the table above.

### Run the web app

In a second terminal:

```bash
cd web
cp .env.example .env             # Windows: copy .env.example .env
npm install
npm run dev
```

Set `VITE_USE_MOCK=false` and `VITE_API_URL=http://127.0.0.1:8000` in `web/.env` to use the real API. Demo (mock) mode does not use the trained model.

## API

| Method and path | Purpose |
|---|---|
| `POST /predict` | Body: `{"text": "...", "ui_lang": "en" \| "rur" \| "ur"}`. Text is limited to 1,000 characters. |
| `GET /health` | Status, engine in use and whether reporting is on |
| `POST /report` | Opt-in report of a message |
| `GET /admin/export` | Export reports, requires the `X-Admin-Token` header |

| Environment variable | Purpose | Default |
|---|---|---|
| `ALLOWED_ORIGINS` | Web app addresses allowed to call the API | `http://localhost:5173` |
| `RATE_LIMIT` | POST requests per minute per IP | `30` |
| `MODEL_DIR` | Folder holding the trained model | `models` |
| `REPORT_FILE`, `ADMIN_TOKEN` | Turn on reporting and export | unset |

## Rebuilding the model (team only)

This needs the private data files:

```text
data/interim/form1_clean.csv
data/interim/form1_annotator_ali.xlsx
data/interim/form1_annotator1_fuz.csv
data/interim/form1_resolved.csv
data/interim/form2_annotator_fuz.csv
data/processed/messages.csv
data/processed/FROZEN_TEST.txt
```

```bash
python -m src.scamshield.build_v2
```

It writes `models/fast.joblib`, `models/hybrid.json`, `data/processed/messages_v2.csv` and `reports/results_v2.json`.

Do **not** run `src.scamshield.train` for the current model. It belongs to the earlier pipeline and overwrites the model files.

## Deployment

The API runs on a Hugging Face Docker Space and the web app on any static host. See [DEPLOY.md](DEPLOY.md). Create a `models/` folder before building the Docker image, and add the trained files if you want the full model.

## Credits

Roman Urdu Phishing SMS Dataset for Smishing Detection Research by Ghufran Siddiq, Zenodo, DOI [10.5281/zenodo.21810885](https://doi.org/10.5281/zenodo.21810885), CC BY 4.0.
