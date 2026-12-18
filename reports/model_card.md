# Model card (fill the numbers after Phase 4)
- **Task:** Roman Urdu / English SMS and WhatsApp text -> scam / suspicious / safe + 0-100 risk.
- **Engine:** rule features (`rules.py`) + TF-IDF logistic regression/NB/SVM (`train.py`), optional XLM-RoBERTa (`finetune_xlmr.py`). Hybrid weights and thresholds are tuned on validation only.
- **Status:** NO trained model yet. The API runs in rules-only mode until `models/fast.joblib` exists.
- **Results:** run `python -m src.scamshield.experiments` once after the test set is frozen, paste `reports/experiments.json` here.
- **Known limits:** small, templated Zenodo data; volunteer-written form messages; Urdu script not used as model input; rules are hand-written and tuned on a few dozen examples, so they will miss new scam styles; scammers can reword. Not a guarantee of safety.
- **Out of scope:** inbox access, blocking, voice or image scams.
